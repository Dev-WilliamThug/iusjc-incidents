import { useMemo } from 'react';
import { categoryOf } from '../models/labels';
import type { IncidentCategory } from '../models';
import { floorLabel, statusOf, useCityData } from './useCityData';

const DONE = new Set(['resolved', 'closed']);

/** Fiche équipement : chambre, état actuel et historique des pannes. */
export function useEquipmentViewModel(id: number) {
  const data = useCityData();

  return useMemo(() => {
    const equipment = data.equipments.find((e) => e.id === id) ?? null;
    const room = equipment ? (data.rooms.find((r) => r.id === equipment.roomId) ?? null) : null;
    const incidents = data.incidents
      .filter((i) => i.equipmentId === id)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const open = incidents.filter((i) => !DONE.has(i.stage));
    return {
      loading: data.loading,
      equipment,
      category: equipment ? categoryOf(equipment.category as IncidentCategory) : null,
      room,
      location: room ? `Chambre ${room.name} · Bâtiment ${room.building} · ${floorLabel(room.floor)}` : '',
      status: statusOf(open),
      incidents,
      failures: incidents.length,
    };
  }, [data, id]);
}
