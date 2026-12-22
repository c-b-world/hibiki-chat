CREATE TABLE IF NOT EXISTS users(
  id TEXT PRIMARY KEY, username TEXT UNIQUE NOT NULL, display_name TEXT NOT NULL,
  pass_hash TEXT NOT NULL, salt TEXT NOT NULL, profile TEXT DEFAULT '{}', created_at INTEGER,
  google_sub TEXT UNIQUE, coins INTEGER DEFAULT 0, is_admin INTEGER DEFAULT 0);
CREATE TABLE IF NOT EXISTS servers(
  id TEXT PRIMARY KEY, name TEXT NOT NULL, icon TEXT, grad TEXT, banner TEXT,
  banner_img TEXT, icon_img TEXT, owner_id TEXT, invite TEXT UNIQUE,
  boost INTEGER DEFAULT 0, automod TEXT DEFAULT '[]', emojis TEXT DEFAULT '[]', created_at INTEGER,
  extras TEXT DEFAULT '{}');
CREATE TABLE IF NOT EXISTS members(
  server_id TEXT NOT NULL, user_id TEXT NOT NULL, role TEXT DEFAULT 'member',
  PRIMARY KEY(server_id, user_id));
CREATE TABLE IF NOT EXISTS channels(
  id TEXT PRIMARY KEY, server_id TEXT NOT NULL, name TEXT NOT NULL, type TEXT DEFAULT 'text',
  topic TEXT DEFAULT '', category TEXT DEFAULT 'テキストチャンネル', position INTEGER DEFAULT 0);
CREATE TABLE IF NOT EXISTS messages(
  id TEXT PRIMARY KEY, channel_id TEXT NOT NULL, author_id TEXT NOT NULL, text TEXT DEFAULT '',
  reply_to TEXT, pinned INTEGER DEFAULT 0, edited INTEGER DEFAULT 0,
  reactions TEXT DEFAULT '{}', thread TEXT DEFAULT '[]', title TEXT, sticker TEXT,
  image TEXT, effect TEXT, poll TEXT, created_at INTEGER);
CREATE INDEX IF NOT EXISTS idx_messages_channel ON messages(channel_id, created_at);
CREATE INDEX IF NOT EXISTS idx_channels_server ON channels(server_id, position);
CREATE INDEX IF NOT EXISTS idx_members_user ON members(user_id);
