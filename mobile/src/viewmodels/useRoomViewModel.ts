import { useMemo } from 'react';
import { floorLabel, statusOf, useCityData } from './useCityData';
import { initialsOf } from './useTechniciansViewModel';

const DONE = new Set(['resolved', 'closed']);

/** Fiche chambre : occupants, équipements et leur état, incidents en cours et historique. */
export function useRoomViewModel(roomId: number) {
  const data = useCityData();
  const room = data.rooms.find((r) => r.id === roomId) ?? null;

  return useMemo(() => {
    const incidents = data.incidents
      .filter((i) => i.roomId === roomId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const open = incidents.filter((i) => !DONE.has(i.stage));
    return {
      loading: data.loading,
      room,
      location: room ? `Bâtiment ${room.building} · ${floorLabel(room.floor)}` : '',
      status: statusOf(open),
      occupants: data.students
        .filter((s) => s.roomId === roomId)
        .map((s) => ({ id: s.id, name: s.name, matricule: s.matricule, initials: initialsOf(s.name) })),
      equipments: data.equipments
        .filter((e) => e.roomId === roomId)
        .map((e) => ({ ...e, openCount: data.openByEquipment.get(e.id)?.length ?? 0 })),
      open,
      history: incidents.filter((i) => DONE.has(i.stage)),
    };
  }, [data, room, roomId]);
}
