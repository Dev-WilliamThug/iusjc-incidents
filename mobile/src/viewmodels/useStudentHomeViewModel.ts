import { useCallback, useEffect, useMemo } from 'react';
import { useAuthStore } from '../stores/auth.store';
import { useIncidentsStore } from '../stores/incidents.store';

const PENDING = new Set(['new', 'assigned', 'in_progress']);
const DONE = new Set(['resolved', 'closed']);

/** Données de l'accueil étudiant : compteurs et derniers signalements. */
export function useStudentHomeViewModel() {
  const user = useAuthStore((s) => s.user);
  const { items, loading, error, loadedAt, load } = useIncidentsStore();

  const refresh = useCallback(() => {
    if (user) load(user);
  }, [user, load]);

  useEffect(() => {
    if (!loadedAt) refresh();
  }, [loadedAt, refresh]);

  const stats = useMemo(
    () => ({
      total: items.length,
      pending: items.filter((i) => PENDING.has(i.stage)).length,
      resolved: items.filter((i) => DONE.has(i.stage)).length,
    }),
    [items],
  );

  const today = new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });

  return {
    firstName: user?.name.split(' ')[0] ?? '',
    initials: (user?.name ?? '?')
      .split(' ')
      .map((p) => p[0])
      .slice(0, 2)
      .join('')
      .toUpperCase(),
    today,
    stats,
    recent: items.slice(0, 3),
    loading,
    error,
    refresh,
  };
}
