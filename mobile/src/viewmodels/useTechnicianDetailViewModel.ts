import { useEffect, useMemo, useState } from 'react';
import { backend } from '../data/backend';
import type { Technician } from '../models';
import { useAuthStore } from '../stores/auth.store';
import { useIncidentsStore } from '../stores/incidents.store';
import { initialsOf, technicianStats } from './useTechniciansViewModel';

/** Fiche d'un technicien : interventions en cours et terminées. */
export function useTechnicianDetailViewModel(id: number) {
  const user = useAuthStore((s) => s.user);
  const { items, loadedAt, load } = useIncidentsStore();
  const [technician, setTechnician] = useState<Technician | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!user) return;
    if (!loadedAt) load(user);
    backend
      .listTechnicians(user)
      .then((techs) => setTechnician(techs.find((t) => t.id === id) ?? null))
      .catch(() => setTechnician(null))
      .finally(() => setLoaded(true));
  }, [user, id, loadedAt, load]);

  const stats = useMemo(() => technicianStats(id, items), [id, items]);

  return {
    technician,
    initials: technician ? initialsOf(technician.name) : '',
    loading: !loaded,
    open: stats.open,
    done: stats.done.slice(0, 5),
    urgentCount: stats.urgentCount,
    resolvedCount: stats.resolved30.length,
  };
}
