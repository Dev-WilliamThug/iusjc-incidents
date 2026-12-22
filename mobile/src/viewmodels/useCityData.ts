import { useEffect, useMemo, useState } from 'react';
import { backend } from '../data/backend';
import type { Equipment, Incident, Room, Student } from '../models';
import { useAuthStore } from '../stores/auth.store';
import { useIncidentsStore } from '../stores/incidents.store';

const DONE = new Set(['resolved', 'closed']);

/** État d'un lieu : rien à signaler, incident ouvert, ou urgence. */
export type PlaceStatus = 'ok' | 'open' | 'urgent';

export const statusOf = (open: Incident[]): PlaceStatus =>
  open.some((i) => i.priority === '3') ? 'urgent' : open.length > 0 ? 'open' : 'ok';

export const floorLabel = (floor: number) => (floor === 0 ? 'RDC' : `${floor}${floor === 1 ? 'er' : 'e'} étage`);

/**
 * Données de l'onglet Cité : chambres, équipements, occupants et incidents.
 * Bâtiments et étages sont déduits des chambres (pas de donnée supplémentaire côté backend).
 */
export function useCityData() {
  const user = useAuthStore((s) => s.user);
  const { items, loadedAt, load } = useIncidentsStore();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [equipments, setEquipments] = useState<Equipment[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!user) return;
    if (!loadedAt) load(user);
    let alive = true;
    Promise.all([backend.listRooms(), backend.listEquipments(), backend.listStudents(user)])
      .then(([r, e, s]) => {
        if (!alive) return;
        setRooms(r);
        setEquipments(e);
        setStudents(s);
      })
      .catch(() => undefined)
      .finally(() => alive && setLoaded(true));
    return () => {
      alive = false;
    };
  }, [user, loadedAt, load]);

  // Incidents ouverts regroupés par chambre et par équipement.
  const openIncidents = useMemo(() => items.filter((i) => !DONE.has(i.stage)), [items]);
  const openByRoom = useMemo(() => {
    const m = new Map<number, Incident[]>();
    for (const i of openIncidents) m.set(i.roomId, [...(m.get(i.roomId) ?? []), i]);
    return m;
  }, [openIncidents]);
  const openByEquipment = useMemo(() => {
    const m = new Map<number, Incident[]>();
    for (const i of openIncidents) if (i.equipmentId) m.set(i.equipmentId, [...(m.get(i.equipmentId) ?? []), i]);
    return m;
  }, [openIncidents]);

  return { rooms, equipments, students, incidents: items, openIncidents, openByRoom, openByEquipment, loading: !loaded };
}
