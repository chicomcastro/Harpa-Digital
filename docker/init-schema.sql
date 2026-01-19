-- Create hymns table
CREATE TABLE IF NOT EXISTS hymns (
  id SERIAL PRIMARY KEY,
  number INTEGER NOT NULL UNIQUE,
  title TEXT NOT NULL,
  chorus TEXT,
  verses JSONB NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_hymns_number ON hymns(number);
CREATE INDEX IF NOT EXISTS idx_hymns_title ON hymns(title);

