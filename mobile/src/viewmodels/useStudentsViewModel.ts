import { useCallback, useEffect, useMemo, useState } from 'react';
import { backend } from '../data/backend';
import type { Student } from '../models';
import { normalize } from '../models/search';
import { useAuthStore } from '../stores/auth.store';
import { useIncidentsStore } from '../stores/incidents.store';
import { initialsOf } from './useTechniciansViewModel';

const DONE = new Set(['resolved', 'closed']);

/** Segment « Étudiants » de l'onglet Comptes : liste des résidents et leurs signalements ouverts. */
export function useStudentsViewModel() {
  const user = useAuthStore((s) => s.user);
  const { items } = useIncidentsStore();
  const [students, setStudents] = useState<Student[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  // Chargement initial : l'état n'est mis à jour qu'à la réponse.
  useEffect(() => {
    if (!user) return;
    let alive = true;
    backend
      .listStudents(user)
      .then((list) => alive && setStudents(list))
      .catch((e) => alive && setError(e instanceof Error ? e.message : 'Chargement impossible.'));
    return () => {
      alive = false;
    };
  }, [user]);

  const refresh = useCallback(async () => {
    if (!user) return;
    try {
      setStudents(await backend.listStudents(user));
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Chargement impossible.');
    }
  }, [user]);

  const rows = useMemo(() => {
    const q = normalize(query.trim());
    return (students ?? [])
      .filter((s) => !q || [s.name, s.matricule, s.roomName ?? ''].some((f) => normalize(f).includes(q)))
      .map((s) => ({
        ...s,
        initials: initialsOf(s.name),
        openCount: items.filter((i) => i.reporterPartnerId === s.id && !DONE.has(i.stage)).length,
      }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [students, items, query]);

  return {
    rows,
    total: students?.length ?? 0,
    query,
    setQuery,
    loading: students === null && !error,
    error,
    refresh,
  };
}
