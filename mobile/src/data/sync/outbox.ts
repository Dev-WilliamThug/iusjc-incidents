import { db } from '../db/database';

/** Types d'opérations mises en attente lorsque le téléphone est hors connexion. */
export type OutboxType = 'incident.create' | 'incident.stage' | 'incident.photo' | 'incident.comment';

export function enqueue(type: OutboxType, payload: unknown) {
  db.runSync('INSERT INTO outbox (type, payload, created_at) VALUES (?, ?, ?)', [
    type,
    JSON.stringify(payload),
    new Date().toISOString(),
  ]);
}

export function pendingCount(): number {
  return db.getFirstSync<{ n: number }>('SELECT COUNT(*) AS n FROM outbox')?.n ?? 0;
}

// TODO (22/12) : flush() — envoyer les opérations dans l'ordre, supprimer celles acceptées,
// incrémenter attempts en cas d'échec, puis tirer les changements serveur (updated_since).
