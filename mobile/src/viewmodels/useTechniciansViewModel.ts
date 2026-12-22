import { useCallback, useEffect, useMemo, useState } from 'react';
import { backend } from '../data/backend';
import type { Incident, Technician } from '../models';
import { normalize } from '../models/search';
import { useAuthStore } from '../stores/auth.store';
import { useIncidentsStore } from '../stores/incidents.store';

const DAY_MS = 24 * 60 * 60 * 1000;
const OPEN = new Set(['assigned', 'in_progress']);
const DONE = new Set(['resolved', 'closed']);

/** Indicateurs d'un technicien, calculés à partir des incidents visibles par le responsable. */
export function technicianStats(techId: number, items: Incident[]) {
  const mine = items.filter((i) => i.technicianId === techId);
  const open = mine.filter((i) => OPEN.has(i.stage));
  const now = Date.now();
  return {
    open,
    openCount: open.length,
    urgentCount: open.filter((i) => i.priority === '3').length,
    resolved30: mine.filter((i) => DONE.has(i.stage) && now - new Date(i.updatedAt).getTime() <= 30 * DAY_MS),
    done: mine.filter((i) => DONE.has(i.stage)).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
  };
}

export const initialsOf = (name: string) =>
  name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

/** Onglet « Techniciens » : l'équipe et la charge de travail de chacun. */
export function useTechniciansViewModel() {
  const user = useAuthStore((s) => s.user);
  const { items, loadedAt, load } = useIncidentsStore();
  const [technicians, setTechnicians] = useState<Technician[] | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [query, setQuery] = useState('');
  const [error, setError] = useState<string | null>(null);

  const fetchTechnicians = useCallback(async () => {
    if (!user) return;
    try {
      setTechnicians(await backend.listTechnicians(user));
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Chargement impossible.');
    }
  }, [user]);

  // Chargement initial : l'état n'est mis à jour qu'à la réponse (pas de setState synchrone dans l'effet).
  useEffect(() => {
    if (!user) return;
    let alive = true;
    backend
      .listTechnicians(user)
      .then((techs) => {
        if (!alive) return;
        setTechnicians(techs);
        setError(null);
      })
      .catch((e) => alive && setError(e instanceof Error ? e.message : 'Chargement impossible.'));
    if (!loadedAt) load(user);
    return () => {
      alive = false;
    };
  }, [user, loadedAt, load]);

  /** Glisser pour actualiser : techniciens + incidents. */
  const refresh = useCallback(async () => {
    if (!user) return;
    setRefreshing(true);
    await Promise.all([fetchTechnicians(), load(user)]);
    setRefreshing(false);
  }, [user, fetchTechnicians, load]);

  const rows = useMemo(
    () =>
      (technicians ?? [])
        .map((t) => {
          const s = technicianStats(t.id, items);
          return {
            id: t.id,
            name: t.name,
            initials: initialsOf(t.name),
            openCount: s.openCount,
            urgentCount: s.urgentCount,
            resolvedCount: s.resolved30.length,
            available: s.openCount === 0,
          };
        })
        // Les plus chargés en premier : c'est là que le responsable doit regarder.
        .sort((a, b) => b.openCount - a.openCount || a.name.localeCompare(b.name)),
    [technicians, items],
  );

  // Recherche par nom (sans accents ni majuscules) ; la synthèse reste calculée sur toute l'équipe.
  const visibleRows = useMemo(() => {
    const q = normalize(query.trim());
    return q ? rows.filter((r) => normalize(r.name).includes(q)) : rows;
  }, [rows, query]);

  return {
    rows: visibleRows,
    query,
    setQuery,
    summary: {
      team: rows.length,
      open: rows.reduce((s, r) => s + r.openCount, 0),
      available: rows.filter((r) => r.available).length,
    },
    unassigned: items.filter((i) => i.stage === 'new').length,
    loading: technicians === null && !error,
    refreshing,
    error,
    refresh,
  };
}
