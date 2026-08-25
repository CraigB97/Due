create table if not exists users (
  id uuid primary key,
  email text not null unique,
  created_at timestamptz not null
);

create table if not exists sessions (
  id uuid primary key,
  user_id uuid not null references users(id) on delete cascade,
  token_hash text not null unique,
  created_at timestamptz not null,
  expires_at timestamptz not null
);

create index if not exists idx_sessions_token_hash
  on sessions(token_hash);

create table if not exists expiry_items (
  id uuid primary key,
  user_id uuid not null references users(id) on delete cascade,
  asset_name text not null,
  asset_type text not null,
  expiry_date timestamptz not null,
  source_type text not null,
  source_details text not null,
  confidence integer not null,
  created_at timestamptz not null,
  updated_at timestamptz not null,
  status text not null
);

create index if not exists idx_expiry_items_user_date
  on expiry_items(user_id, expiry_date);

create table if not exists reminders (
  id uuid primary key,
  expiry_item_id uuid not null references expiry_items(id) on delete cascade,
  scheduled_date timestamptz not null,
  reminder_type text not null,
  status text not null,
  sent_at timestamptz,
  created_at timestamptz not null,
  unique (expiry_item_id, reminder_type)
);

create index if not exists idx_reminders_due
  on reminders(status, scheduled_date);

create index if not exists idx_reminders_expiry_item
  on reminders(expiry_item_id);

create table if not exists notification_deliveries (
  id uuid primary key,
  reminder_id uuid not null references reminders(id) on delete cascade,
  user_id uuid not null references users(id) on delete cascade,
  channel text not null,
  provider text not null,
  status text not null,
  provider_message_id text,
  error_message text,
  created_at timestamptz not null,
  sent_at timestamptz
);

create index if not exists idx_notification_deliveries_reminder
  on notification_deliveries(reminder_id);

create index if not exists idx_notification_deliveries_user
  on notification_deliveries(user_id);
