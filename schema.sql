-- The database for "Test with real people" (functions/api/test.js). Run once on a new, empty D1 database.
CREATE TABLE IF NOT EXISTS tests (id TEXT PRIMARY KEY, key_hash TEXT NOT NULL, at INTEGER NOT NULL, w INTEGER NOT NULL, h INTEGER NOT NULL, parts TEXT NOT NULL, bytes INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS tests_at ON tests (at, bytes);
CREATE TABLE IF NOT EXISTS pics (id TEXT PRIMARY KEY, pic TEXT NOT NULL);
-- x and y go from 0 to 1. Both are empty when nothing stood out
CREATE TABLE IF NOT EXISTS answers (test TEXT NOT NULL, x REAL, y REAL);
CREATE INDEX IF NOT EXISTS answers_test ON answers (test);
-- fair-use counts for today: who = a scrambled network address, made with a random word that is thrown away the next day
CREATE TABLE IF NOT EXISTS salts (day TEXT PRIMARY KEY, salt TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS uses (day TEXT NOT NULL, who TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (day, who));
-- totals of where people stop (functions/api/count.js): one number per day and step, nothing about anyone
CREATE TABLE IF NOT EXISTS counts (day TEXT NOT NULL, what TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (day, what));
