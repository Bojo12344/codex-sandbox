import Database from "better-sqlite3";
import { config } from "./config";

const db = new Database(config.databasePath);

function initSchema() {
  db.exec(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      channel_name TEXT NOT NULL,
      channel_id TEXT,
      user_name TEXT NOT NULL,
      display_name TEXT,
      user_id TEXT,
      message TEXT NOT NULL,
      timestamp INTEGER NOT NULL,
      mod INTEGER DEFAULT 0,
      broadcaster INTEGER DEFAULT 0,
      message_id TEXT
    );
    CREATE TABLE IF NOT EXISTS decisions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      message_id INTEGER,
      action TEXT NOT NULL,
      reason TEXT,
      confidence REAL,
      category TEXT,
      created_at INTEGER NOT NULL,
      FOREIGN KEY(message_id) REFERENCES messages(id)
    );
    CREATE TABLE IF NOT EXISTS actions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      decision_id INTEGER,
      action TEXT NOT NULL,
      status TEXT NOT NULL,
      details TEXT,
      created_at INTEGER NOT NULL,
      FOREIGN KEY(decision_id) REFERENCES decisions(id)
    );
    CREATE TABLE IF NOT EXISTS strikes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      channel_name TEXT NOT NULL,
      user_name TEXT NOT NULL,
      category TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS profiles (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      data TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      data TEXT NOT NULL
    );
  `);
}

initSchema();

export { db };
