-- Contact form messages (owner-accounts.md: Contact form). The owner's Studio inbox reads production's table.
CREATE TABLE IF NOT EXISTS shipsite_contact_messages (
  id TEXT PRIMARY KEY,
  path TEXT NOT NULL,
  payload TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS shipsite_contact_messages_created ON shipsite_contact_messages (created_at);

-- First-party events from the kit's POST /api/_site/events: aggregate rows, no visitor identifier.
CREATE TABLE IF NOT EXISTS shipsite_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  path TEXT NOT NULL,
  props TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS shipsite_events_created ON shipsite_events (created_at);
