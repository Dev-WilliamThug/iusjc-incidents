import { useNetInfo } from '@react-native-community/netinfo';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { backend } from '../data/backend';
import type { Incident, Room } from '../models';
import { techStatusOf } from '../models/techStatus';
import { useAuthStore } from '../stores/auth.store';
import { useIncidentsStore } from '../stores/incidents.store';

export const isActive = (i: Incident) => i.stage === 'assigned' || i.stage === 'in_progress';

/** « B · 2e · 204 » à partir d'une chambre. */
function locationOf(incident: Incident, rooms: Room[]) {
  const room = rooms.find((r) => r.id === incident.roomId);
  if (!room) return incident.roomName;
  const floor = room.floor === 0 ? 'RDC' : room.floor === 1 ? '1er' : `${room.floor}e`;
  return `${room.building} · ${floor} · ${room.name.split('-').pop()}`;
}

/** Interventions du technicien connecté, communes aux onglets Accueil, Interventions et Historique. */
export function useTechViewModel() {
  const user = useAuthStore((s) => s.user);
  const { items, loading, error, loadedAt, load } = useIncidentsStore();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [now, setNow] = useState(() => Date.now());
  const { isConnected } = useNetInfo();

  useEffect(() => {
    backend.listRooms().then(setRooms).catch(() => setRooms([]));
  }, []);

  useFocusEffect(
    useCallback(() => {
      setNow(Date.now());
      if (user) load(user).then(() => setNow(Date.now()));
    }, [user, load]),
  );

  const active = items.filter(isActive);
  // Prochaine mission : la plus prioritaire des missions à démarrer, sinon celle en cours.
  const byPriority = [...active].sort((a, b) => b.priority.localeCompare(a.priority));
  const next = byPriority.find((i) => i.stage === 'assigned') ?? byPriority[0] ?? null;
  const minutes = loadedAt ? Math.max(0, Math.floor((now - loadedAt) / 60000)) : null;

  return {
    firstName: user?.name.split(' ')[0] ?? '',
    initial: (user?.name[0] ?? '?').toUpperCase(),
    active,
    done: items.filter((i) => !isActive(i)),
    inProgress: active.filter((i) => techStatusOf(i) === 'in_progress'),
    next,
    loading,
    error,
    online: isConnected !== false,
    syncedLabel: minutes === null ? 'En attente…' : minutes === 0 ? 'à l’instant' : `il y a ${minutes} min`,
    location: (i: Incident) => locationOf(i, rooms),
    reload: () => {
      if (user) load(user);
    },
  };
}
