import * as SQLite from 'expo-sqlite';

// Base locale : cache des données Odoo + file d'attente (outbox) pour le mode hors connexion.
export const db = SQLite.openDatabaseSync('iusjc_incidents.db');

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

export function migrate() {
  const row = db.getFirstSync<{ user_version: number }>('PRAGMA user_version');
  let version = row?.user_version ?? 0;
  while (version < MIGRATIONS.length) {
    db.execSync(MIGRATIONS[version]);
    version += 1;
    db.execSync(`PRAGMA user_version = ${version}`);
  }
}
