import { useMemo, useState } from 'react';
import { floorLabel, statusOf, useCityData } from './useCityData';

/** « Jordan T. », « Jordan T. +1 » ou « Libre » : tient en une ligne sur la tuile. */
function occupantLabel(names: string[]): string {
  if (names.length === 0) return 'Libre';
  const [first, ...rest] = names[0].split(' ');
  const short = rest.length ? `${first} ${rest[0][0]}.` : first;
  return names.length > 1 ? `${short} +${names.length - 1}` : short;
}

/** Bâtiment : sélecteur d'étages et « plan » des chambres colorées selon leur état. */
export function useBuildingViewModel(building: string) {
  const data = useCityData();
  const rooms = useMemo(() => data.rooms.filter((r) => r.building === building), [data.rooms, building]);
  const floorNumbers = useMemo(() => [...new Set(rooms.map((r) => r.floor))].sort((a, b) => a - b), [rooms]);
  const [selected, setSelected] = useState<number | null>(null);
  const floor = selected ?? floorNumbers[0] ?? null;

  const floors = floorNumbers.map((f) => ({
    key: String(f),
    label: floorLabel(f),
    count: rooms.filter((r) => r.floor === f).flatMap((r) => data.openByRoom.get(r.id) ?? []).length,
  }));

  const tiles = rooms
    .filter((r) => r.floor === floor)
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((r) => {
      const open = data.openByRoom.get(r.id) ?? [];
      const occupants = data.students.filter((s) => s.roomId === r.id);
      return {
        id: r.id,
        name: r.name,
        occupants: occupants.length,
        occupantLabel: occupantLabel(occupants.map((o) => o.name)),
        openCount: open.length,
        status: statusOf(open),
      };
    });

  return {
    loading: data.loading,
    exists: rooms.length > 0,
    floors,
    floor: floor === null ? null : String(floor),
    selectFloor: (key: string) => setSelected(Number(key)),
    floorTitle: floor === null ? '' : floorLabel(floor),
    tiles,
    summary: {
      rooms: rooms.length,
      openCount: rooms.flatMap((r) => data.openByRoom.get(r.id) ?? []).length,
    },
  };
}
