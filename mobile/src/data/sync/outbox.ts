import { getDb } from '../db/database';

/** Types d'opérations mises en attente lorsque le téléphone est hors connexion. */
export type OutboxType = 'incident.create' | 'incident.stage' | 'incident.photo' | 'incident.comment';

export async function enqueue(type: OutboxType, payload: unknown) {
  const db = await getDb();
  await db.runAsync('INSERT INTO outbox (type, payload, created_at) VALUES (?, ?, ?)', [
    type,
    JSON.stringify(payload),
    new Date().toISOString(),
  ]);
}

export async function pendingCount(): Promise<number> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM outbox');
  return row?.n ?? 0;
}

// TODO (22/12) : flush() — envoyer les opérations dans l'ordre, supprimer celles acceptées,
// incrémenter attempts en cas d'échec, puis tirer les changements serveur (updated_since).
