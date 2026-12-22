import { useEffect, useMemo, useState } from 'react';
import { backend } from '../data/backend';
import type { Room } from '../models';
import { STAGES, categoryOf, priorityOf } from '../models/labels';
import { useAuthStore } from '../stores/auth.store';
import { useIncidentsStore } from '../stores/incidents.store';

/** Détail d'un incident (identifié par son clientUuid, stable même avant synchronisation). */
export function useIncidentDetailViewModel(id: string) {
  const user = useAuthStore((s) => s.user);
  const { items, loading, loadedAt, load } = useIncidentsStore();
  const incident = items.find((i) => i.clientUuid === id) ?? null;
  const [room, setRoom] = useState<Room | null>(null);

  // Ouverture directe (lien, notification) : la liste n'est peut-être pas encore chargée.
  useEffect(() => {
    if (!loadedAt && user) load(user);
  }, [loadedAt, user, load]);

  useEffect(() => {
    if (!incident) return;
    backend.listRooms().then((rooms) => setRoom(rooms.find((r) => r.id === incident.roomId) ?? null));
  }, [incident]);

  const details = useMemo(() => {
    if (!incident) return null;
    const stageIndex = STAGES.findIndex((s) => s.key === incident.stage);
    const created = new Date(incident.createdAt);
    return {
      category: categoryOf(incident.category),
      priority: priorityOf(incident.priority),
      progress: Math.round((stageIndex / (STAGES.length - 1)) * 100),
      location: room
        ? `Bâtiment ${room.building} · ${room.floor === 0 ? 'RDC' : `${room.floor}${room.floor === 1 ? 'er' : 'e'} étage`}`
        : '—',
      date: created.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }),
      time: created.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
    };
  }, [incident, room]);

  return { incident, details, loading: loading && !incident };
}
