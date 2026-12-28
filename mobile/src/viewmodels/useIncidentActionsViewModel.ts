import { useEffect, useState } from 'react';
import { backend } from '../data/backend';
import type { Incident, Technician } from '../models';
import { confirm } from '../services/confirm';
import { useAuthStore } from '../stores/auth.store';
import { useIncidentsStore } from '../stores/incidents.store';

/**
 * Actions possibles sur un incident selon le rôle connecté.
 * Responsable : affecter / réaffecter un technicien (tant que l'incident n'est pas résolu),
 * clôturer un incident résolu.
 * Technicien : démarrer une intervention affectée, puis la déclarer résolue.
 * Le backend revérifie chaque action.
 */
export function useIncidentActionsViewModel(incident: Incident | null) {
  const user = useAuthStore((s) => s.user);
  const { assign, setStage } = useIncidentsStore();
  const [technicians, setTechnicians] = useState<Technician[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isManager = user?.role === 'manager';
  const canAssign = isManager && !!incident && !['resolved', 'closed'].includes(incident.stage);
  const canClose = isManager && incident?.stage === 'resolved';
  const isMine = user?.role === 'technician' && incident?.technicianId === user.id;
  const canStart = isMine && incident?.stage === 'assigned';
  const canResolve = isMine && incident?.stage === 'in_progress';

  // Liste des techniciens (avec leur charge) chargée seulement si l'affectation est possible.
  useEffect(() => {
    if (!canAssign || !user) return;
    backend.listTechnicians(user).then(setTechnicians).catch(() => setTechnicians([]));
  }, [canAssign, user, incident?.technicianId]);

  const run = async (action: () => Promise<unknown>) => {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Action impossible. Réessayez.');
    } finally {
      setBusy(false);
    }
  };

  return {
    canAssign,
    canClose,
    canStart,
    canResolve,
    start: () => {
      if (user && incident) run(() => setStage(user, incident.clientUuid, 'in_progress'));
    },
    resolve: async () => {
      if (!user || !incident) return;
      const ok = await confirm(
        'Marquer comme résolu',
        `Confirmez-vous la résolution de l’incident ${incident.reference} ?`,
        'Résolu',
      );
      if (ok) run(() => setStage(user, incident.clientUuid, 'resolved'));
    },
    technicianOptions: technicians.map((t) => ({
      value: t.id,
      label: t.name,
      hint: t.openCount === 0 ? 'Disponible' : `${t.openCount} intervention${t.openCount > 1 ? 's' : ''} en cours`,
    })),
    assign: (technicianId: number) => {
      if (!user || !incident || technicianId === incident.technicianId) return;
      run(() => assign(user, incident.clientUuid, technicianId));
    },
    close: async () => {
      if (!user || !incident) return;
      const ok = await confirm(
        'Clôturer l’incident',
        `L’incident ${incident.reference} est résolu. Le clôturer l’archive définitivement.`,
        'Clôturer',
      );
      if (ok) run(() => setStage(user, incident.clientUuid, 'closed'));
    },
    busy,
    error,
  };
}
