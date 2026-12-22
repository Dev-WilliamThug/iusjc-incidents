import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Incident, IncidentStage } from '../models';
import { useAuthStore } from '../stores/auth.store';
import { useIncidentsStore } from '../stores/incidents.store';

export type IncidentFilter = 'all' | 'pending' | 'in_progress' | 'done';

const FILTER_STAGES: Record<Exclude<IncidentFilter, 'all'>, IncidentStage[]> = {
  pending: ['new', 'assigned'],
  in_progress: ['in_progress'],
  done: ['resolved', 'closed'],
};

export const FILTERS: { key: IncidentFilter; label: string }[] = [
  { key: 'all', label: 'Tous' },
  { key: 'pending', label: 'En attente' },
  { key: 'in_progress', label: 'En cours' },
  { key: 'done', label: 'Résolus' },
];

/** Minuscules sans accents, pour une recherche tolérante (« electricite » trouve « Électricité »). */
const normalize = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

const matches = (i: Incident, q: string) =>
  [i.name, i.reference, i.roomName, i.equipmentName ?? '', i.description].some((f) => normalize(f).includes(q));

/** Liste « Mes incidents » : recherche + filtre par statut. */
export function useStudentIncidentsViewModel() {
  const user = useAuthStore((s) => s.user);
  const { items, loading, error, loadedAt, load } = useIncidentsStore();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<IncidentFilter>('all');

  const refresh = useCallback(() => {
    if (user) load(user);
  }, [user, load]);

  useEffect(() => {
    if (!loadedAt) refresh();
  }, [loadedAt, refresh]);

  const counts = useMemo(() => {
    const c: Record<IncidentFilter, number> = { all: items.length, pending: 0, in_progress: 0, done: 0 };
    for (const i of items) {
      for (const [key, stages] of Object.entries(FILTER_STAGES)) {
        if (stages.includes(i.stage)) c[key as IncidentFilter] += 1;
      }
    }
    return c;
  }, [items]);

  const visible = useMemo(() => {
    const q = normalize(query.trim());
    return items.filter(
      (i) => (filter === 'all' || FILTER_STAGES[filter].includes(i.stage)) && (!q || matches(i, q)),
    );
  }, [items, filter, query]);

  return { total: items.length, counts, visible, query, setQuery, filter, setFilter, loading, error, refresh };
}
