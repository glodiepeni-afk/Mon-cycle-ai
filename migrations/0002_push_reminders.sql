-- Rappels Push programmés (aucune donnée détaillée du cycle n'est stockée ici).
CREATE TABLE IF NOT EXISTS push_reminders (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind TEXT NOT NULL,
  send_at TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  sent_at TEXT,
  created_at TEXT NOT NULL,
  UNIQUE(user_id, kind, send_at)
);
CREATE INDEX IF NOT EXISTS push_reminders_due_idx ON push_reminders(sent_at, send_at);
CREATE INDEX IF NOT EXISTS push_reminders_user_idx ON push_reminders(user_id, sent_at);
