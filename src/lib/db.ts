import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';

const dbPath = path.join(process.cwd(), '.overlay-storage', 'overlays.db');
fs.mkdirSync(path.dirname(dbPath), { recursive: true });

const sqlite = new Database(dbPath);
sqlite.pragma('journal_mode = WAL');

// ponytail: no explicit close on shutdown — WAL recovers on reopen and the OS closes the fd.
export const db = drizzle(sqlite);
