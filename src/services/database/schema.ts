export const schema = `
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sessions (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    token_hash TEXT NOT NULL UNIQUE,
    created_at TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS user_plans (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL UNIQUE,
    plan_type TEXT NOT NULL,
    status TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_user_plans_user
    ON user_plans(user_id);

  CREATE TABLE IF NOT EXISTS user_subscriptions (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL UNIQUE,
    provider TEXT NOT NULL,
    customer_id TEXT NOT NULL,
    subscription_id TEXT NOT NULL UNIQUE,
    status TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_user_subscriptions_customer
    ON user_subscriptions(provider, customer_id);

  CREATE INDEX IF NOT EXISTS idx_user_subscriptions_subscription
    ON user_subscriptions(provider, subscription_id);

  CREATE TABLE IF NOT EXISTS expiry_items (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    asset_name TEXT NOT NULL,
    asset_type TEXT NOT NULL,
    expiry_date TEXT NOT NULL,
    source_type TEXT NOT NULL,
    source_details TEXT NOT NULL,
    confidence INTEGER NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    status TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_expiry_items_user_date
    ON expiry_items(user_id, expiry_date);

  CREATE TABLE IF NOT EXISTS reminders (
    id TEXT PRIMARY KEY,
    expiry_item_id TEXT NOT NULL,
    scheduled_date TEXT NOT NULL,
    reminder_type TEXT NOT NULL,
    status TEXT NOT NULL,
    sent_at TEXT,
    created_at TEXT NOT NULL,
    FOREIGN KEY (expiry_item_id) REFERENCES expiry_items(id) ON DELETE CASCADE,
    UNIQUE (expiry_item_id, reminder_type)
  );

  CREATE INDEX IF NOT EXISTS idx_reminders_due
    ON reminders(status, scheduled_date);

  CREATE INDEX IF NOT EXISTS idx_reminders_expiry_item
    ON reminders(expiry_item_id);

  CREATE TABLE IF NOT EXISTS notification_deliveries (
    id TEXT PRIMARY KEY,
    reminder_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    channel TEXT NOT NULL,
    provider TEXT NOT NULL,
    status TEXT NOT NULL,
    provider_message_id TEXT,
    error_message TEXT,
    created_at TEXT NOT NULL,
    sent_at TEXT,
    FOREIGN KEY (reminder_id) REFERENCES reminders(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_notification_deliveries_reminder
    ON notification_deliveries(reminder_id);

  CREATE INDEX IF NOT EXISTS idx_notification_deliveries_user
    ON notification_deliveries(user_id);

  CREATE INDEX IF NOT EXISTS idx_sessions_token_hash
    ON sessions(token_hash);
`;
