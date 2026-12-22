import type { Incident } from './index';

/** Minuscules sans accents, pour une recherche tolérante (« electricite » trouve « Électricité »). */
export const normalize = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

/** Vrai si l'incident correspond à la recherche (déjà normalisée) : titre, référence, chambre, équipement… */
export const matchesQuery = (i: Incident, normalizedQuery: string) =>
  !normalizedQuery ||
  [i.name, i.reference, i.roomName, i.equipmentName ?? '', i.description, i.technicianName ?? ''].some((f) =>
    normalize(f).includes(normalizedQuery),
  );
