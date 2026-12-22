import { useMemo, useState } from 'react';
import { normalize } from '../models/search';
import { statusOf, useCityData } from './useCityData';

/** Vue d'ensemble de la cité : synthèse, bâtiments, recherche de chambre ou d'équipement. */
export function useCityViewModel() {
  const data = useCityData();
  const [query, setQuery] = useState('');

  const buildings = useMemo(() => {
    const names = [...new Set(data.rooms.map((r) => r.building))].sort();
    return names.map((name) => {
      const rooms = data.rooms.filter((r) => r.building === name);
      const open = rooms.flatMap((r) => data.openByRoom.get(r.id) ?? []);
      return {
        name,
        floors: new Set(rooms.map((r) => r.floor)).size,
        rooms: rooms.length,
        openCount: open.length,
        status: statusOf(open),
      };
    });
  }, [data.rooms, data.openByRoom]);

  const results = useMemo(() => {
    const q = normalize(query.trim());
    if (!q) return null;
    const rooms = data.rooms.filter((r) => normalize(r.name).includes(q)).slice(0, 8);
    const equipments = data.equipments
      .filter((e) => normalize(e.name).includes(q) || normalize(data.rooms.find((r) => r.id === e.roomId)?.name ?? '').includes(q))
      .slice(0, 8)
      .map((e) => ({ ...e, roomName: data.rooms.find((r) => r.id === e.roomId)?.name ?? '—' }));
    return { rooms, equipments };
  }, [query, data.rooms, data.equipments]);

  return {
    loading: data.loading,
    summary: {
      buildings: buildings.length,
      rooms: data.rooms.length,
      equipments: data.equipments.length,
      roomsWithIssue: data.rooms.filter((r) => data.openByRoom.has(r.id)).length,
    },
    buildings,
    query,
    setQuery,
    results,
  };
}
