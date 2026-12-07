import path from "path";
import fs from "fs";
import Database from "better-sqlite3";

export type ContactStatus = "pending" | "accepted" | "denied";

export interface Contact {
  id: number;
  name: string;
  phoneE164: string;
  status: ContactStatus;
}

// The database file lives at the repo root as `rsvp.db`. Override with the
// DB_PATH environment variable if needed.
const DB_PATH =
  process.env.DB_PATH || path.join(__dirname, "..", "..", "rsvp.db");

let db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (db) return db;
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  db = new Database(DB_PATH);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  return db;
}

/**
 * Create the `contacts` table if it does not already exist. The status column
 * is constrained at the database level to the three allowed values.
 */
export function initSchema(database: Database.Database = getDb()): void {
  database.exec(`
    CREATE TABLE IF NOT EXISTS contacts (
      id        INTEGER PRIMARY KEY,
      name      TEXT NOT NULL,
      phoneE164 TEXT NOT NULL UNIQUE,
      status    TEXT NOT NULL DEFAULT 'pending'
                CHECK (status IN ('pending', 'accepted', 'denied'))
    );
  `);
}
