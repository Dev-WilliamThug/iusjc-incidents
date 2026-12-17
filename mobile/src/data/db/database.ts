import * as SQLite from 'expo-sqlite';

// Base locale : cache des données Odoo + file d'attente (outbox) pour le mode hors connexion.
let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

export function getDb(): Promise<SQLite.SQLiteDatabase> {
  dbPromise ??= SQLite.openDatabaseAsync('sji_fix.db');
  return dbPromise;
}

const MIGRATIONS: string[] = [
  `CREATE TABLE IF NOT EXISTS rooms (
     id INTEGER PRIMARY KEY, name TEXT NOT NULL, floor INTEGER, building TEXT, qr_code TEXT UNIQUE
   );
   CREATE TABLE IF NOT EXISTS equipments (
     id INTEGER PRIMARY KEY, name TEXT NOT NULL, room_id INTEGER, category TEXT, qr_code TEXT UNIQUE
   );
   CREATE TABLE IF NOT EXISTS incidents (
     client_uuid TEXT PRIMARY KEY, id INTEGER UNIQUE, name TEXT, description TEXT,
     room_id INTEGER, equipment_id INTEGER, category TEXT, priority TEXT, stage TEXT,
     technician_id INTEGER, reporter_partner_id INTEGER,
     created_at TEXT, updated_at TEXT, sync_status TEXT DEFAULT 'synced'
   );
   CREATE TABLE IF NOT EXISTS outbox (
     id INTEGER PRIMARY KEY AUTOINCREMENT, type TEXT NOT NULL, payload TEXT NOT NULL,
     created_at TEXT NOT NULL, attempts INTEGER DEFAULT 0, last_error TEXT
   );
   CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT);`,
];

export async function migrate() {
  const db = await getDb();
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  let version = row?.user_version ?? 0;
  while (version < MIGRATIONS.length) {
    await db.execAsync(MIGRATIONS[version]);
    version += 1;
    await db.execAsync(`PRAGMA user_version = ${version}`);
  }
}
