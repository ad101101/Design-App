-- The database for "Prove it" (functions/api/proof.js and count.js). Run once on a new, empty D1 database.
-- host = the website being counted. goal = JSON: what counts as a success. changes = JSON list of the days (YYYY-MM-DD, UTC) its owner fixed the page
CREATE TABLE IF NOT EXISTS proofs (id TEXT PRIMARY KEY, key_hash TEXT NOT NULL, host TEXT NOT NULL, goal TEXT NOT NULL, changes TEXT NOT NULL, at INTEGER NOT NULL, seen TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS proofs_seen ON proofs (seen);
-- one row per website per day, only totals. full = 1 when a limit was reached, so that day is left out of the comparison
CREATE TABLE IF NOT EXISTS days (proof TEXT NOT NULL, day TEXT NOT NULL, visits INTEGER NOT NULL DEFAULT 0, wins INTEGER NOT NULL DEFAULT 0, full INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (proof, day)) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS days_day ON days (day, visits);
-- fair-use counts for today, the same as in schema.sql
CREATE TABLE IF NOT EXISTS salts (day TEXT PRIMARY KEY, salt TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS uses (day TEXT NOT NULL, who TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (day, who));
