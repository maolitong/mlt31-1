
-- 档位表
CREATE TABLE IF NOT EXISTS tiers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  price INTEGER NOT NULL,
  currency TEXT NOT NULL DEFAULT 'CNY',
  cycle TEXT NOT NULL CHECK (cycle IN ('one_time', 'monthly')),
  benefits TEXT NOT NULL DEFAULT '[]',
  is_recommended INTEGER NOT NULL DEFAULT 0,
  is_active INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- 订单表
CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  order_no TEXT UNIQUE NOT NULL,
  tier_id TEXT REFERENCES tiers(id),
  amount INTEGER NOT NULL,
  currency TEXT NOT NULL DEFAULT 'CNY',
  cycle TEXT NOT NULL CHECK (cycle IN ('one_time', 'monthly')),
  display_name TEXT,
  is_anonymous INTEGER NOT NULL DEFAULT 0,
  email TEXT,
  message TEXT,
  message_status TEXT NOT NULL DEFAULT 'none' CHECK (message_status IN ('none', 'pending', 'approved', 'rejected')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'failed', 'refunded')),
  subscription_id TEXT REFERENCES subscriptions(id),
  paid_at TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at);

-- 赞助者展示表
CREATE TABLE IF NOT EXISTS sponsors (
  id TEXT PRIMARY KEY,
  order_id TEXT UNIQUE NOT NULL REFERENCES orders(id),
  display_name TEXT,
  is_anonymous INTEGER NOT NULL DEFAULT 0,
  amount INTEGER NOT NULL,
  tier_id TEXT REFERENCES tiers(id),
  message TEXT,
  message_status TEXT NOT NULL DEFAULT 'none' CHECK (message_status IN ('none', 'pending', 'approved', 'rejected')),
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_sponsors_status ON sponsors(message_status);
CREATE INDEX IF NOT EXISTS idx_sponsors_created_at ON sponsors(created_at);

-- 订阅表（月付）
CREATE TABLE IF NOT EXISTS subscriptions (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES orders(id),
  tier_id TEXT NOT NULL REFERENCES tiers(id),
  locked_price INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'canceled', 'past_due')),
  next_billing_at TEXT NOT NULL,
  canceled_at TEXT,
  created_at TEXT NOT NULL
);

-- 幂等记录表
CREATE TABLE IF NOT EXISTS idempotency (
  idempotency_key TEXT PRIMARY KEY,
  event_type TEXT NOT NULL,
  created_at TEXT NOT NULL
);

-- Webhook 日志表
CREATE TABLE IF NOT EXISTS webhook_logs (
  id TEXT PRIMARY KEY,
  delivery_id TEXT,
  event_type TEXT,
  status_code INTEGER,
  payload TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_webhook_logs_created_at ON webhook_logs(created_at);

-- 管理员表
CREATE TABLE IF NOT EXISTS admin_users (
  id TEXT PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TEXT NOT NULL
);

-- API Key 表
CREATE TABLE IF NOT EXISTS api_keys (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  key_hash TEXT UNIQUE NOT NULL,
  key_prefix TEXT NOT NULL,
  last_used_at TEXT,
  created_at TEXT NOT NULL
);

-- 赞助目标配置表
CREATE TABLE IF NOT EXISTS goals (
  id TEXT PRIMARY KEY,
  target_amount INTEGER NOT NULL,
  currency TEXT NOT NULL DEFAULT 'CNY',
  period TEXT NOT NULL DEFAULT 'monthly',
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- 初始数据：默认管理员 admin/admin123 (bcrypt hash)
INSERT OR IGNORE INTO admin_users (id, username, password_hash, created_at)
VALUES ('admin_default', 'admin', '$2a$10$meB.ZK3kPL31Mwqc3g97cOI7ipEvitYO4zFmDBQkTDAMVYTwP15f2', datetime('now'));

-- 初始数据：示例档位
INSERT OR IGNORE INTO tiers (id, name, description, price, currency, cycle, benefits, is_recommended, is_active, sort_order, created_at, updated_at)
VALUES
  ('tier_coffee', '请我喝杯咖啡', '小额支持，表达心意', 1000, 'CNY', 'one_time', '["感谢名单提名","项目徽章"]', 0, 1, 1, datetime('now'), datetime('now')),
  ('tier_supporter', '支持者', '每月一杯咖啡的支持', 3000, 'CNY', 'monthly', '["赞助者墙展示","优先回复 Issue","月度更新邮件"]', 1, 1, 2, datetime('now'), datetime('now')),
  ('tier_sponsor', '金牌赞助商', '大额月度赞助', 50000, 'CNY', 'monthly', '["Logo 展示在项目主页","专属技术支持","定制功能优先开发","季度报告"]', 0, 1, 3, datetime('now'), datetime('now'));

-- 初始数据：赞助目标
INSERT OR IGNORE INTO goals (id, target_amount, currency, period, is_active, created_at, updated_at)
VALUES ('goal_default', 1000000, 'CNY', 'monthly', 1, datetime('now'), datetime('now'));
