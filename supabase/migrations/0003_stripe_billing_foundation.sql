create table if not exists user_subscriptions (
  id uuid primary key,
  user_id uuid not null unique references users(id) on delete cascade,
  provider text not null,
  customer_id text not null,
  subscription_id text not null unique,
  status text not null check (
    status in ('active', 'cancelled', 'past_due', 'inactive')
  ),
  created_at timestamptz not null,
  updated_at timestamptz not null
);

create index if not exists idx_user_subscriptions_customer
  on user_subscriptions(provider, customer_id);

create index if not exists idx_user_subscriptions_subscription
  on user_subscriptions(provider, subscription_id);
