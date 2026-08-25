create table if not exists user_plans (
  id uuid primary key,
  user_id uuid not null unique references users(id) on delete cascade,
  plan_type text not null check (plan_type in ('free', 'pro')),
  status text not null check (status in ('active', 'cancelled', 'inactive')),
  created_at timestamptz not null,
  updated_at timestamptz not null
);

create index if not exists idx_user_plans_user
  on user_plans(user_id);
