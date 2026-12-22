import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Incident } from '../models';
import { matchesQuery, normalize } from '../models/search';
import { useAuthStore } from '../stores/auth.store';
import { useIncidentsStore } from '../stores/incidents.store';

export type ManagerFilter = 'all' | 'urgent' | 'new' | 'in_progress' | 'done';

const DONE = new Set(['resolved', 'closed']);

const PREDICATES: Record<Exclude<ManagerFilter, 'all'>, (i: Incident) => boolean> = {
  urgent: (i) => i.priority === '3' && !DONE.has(i.stage),
  new: (i) => i.stage === 'new',
  in_progress: (i) => i.stage === 'assigned' || i.stage === 'in_progress',
  done: (i) => DONE.has(i.stage),
};

export const MANAGER_FILTERS: { key: ManagerFilter; label: string }[] = [
  { key: 'all', label: 'Tous' },
  { key: 'urgent', label: 'Urgents' },
  { key: 'new', label: 'Nouveaux' },
  { key: 'in_progress', label: 'En cours' },
  { key: 'done', label: 'Résolus' },
];

const isFilter = (v: unknown): v is ManagerFilter => MANAGER_FILTERS.some((f) => f.key === v);

/**
 * « Tous les incidents » du responsable : recherche + filtres (urgents, à affecter, en cours, résolus).
 * `requested` / `requestKey` : filtre imposé par un lien (ex. « 3 incidents en attente » → Nouveaux).
 * La clé change à chaque navigation, pour réappliquer le filtre même si l'onglet était déjà ouvert.
 */
export function useManagerIncidentsViewModel(requested?: string, requestKey?: string) {
  const user = useAuthStore((s) => s.user);
  const { items, loading, error, loadedAt, load } = useIncidentsStore();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<ManagerFilter>(isFilter(requested) ? requested : 'all');
  const [appliedKey, setAppliedKey] = useState(requestKey);

  // Nouvelle demande de filtre : on l'applique pendant le rendu (motif recommandé par React,
  // plutôt qu'un setState dans un effet).
  if (requestKey !== appliedKey) {
    setAppliedKey(requestKey);
    if (isFilter(requested)) {
      setFilter(requested);
      setQuery('');
    }
  }

  const refresh = useCallback(() => {
    if (user) load(user);
  }, [user, load]);

  useEffect(() => {
    if (!loadedAt) refresh();
  }, [loadedAt, refresh]);

  const counts = useMemo(() => {
    const c = { all: items.length } as Record<ManagerFilter, number>;
    for (const [key, test] of Object.entries(PREDICATES)) c[key as ManagerFilter] = items.filter(test).length;
    return c;
  }, [items]);

  const visible = useMemo(() => {
    const q = normalize(query.trim());
    return items.filter((i) => (filter === 'all' || PREDICATES[filter](i)) && matchesQuery(i, q));
  }, [items, filter, query]);

  const now = new Date();
  const thisMonth = items.filter((i) => {
    const d = new Date(i.createdAt);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  }).length;

  return { thisMonth, counts, visible, query, setQuery, filter, setFilter, loading, error, refresh };
}
