import type { Equipment, Incident, NewIncident, Room, User } from '../../models';
import { localStore } from '../../services/localStore';
import { BackendError, type Backend, type Session } from './types';

/**
 * Backend de démonstration, entièrement sur le téléphone.
 *
 * Il permet de développer et de présenter toute l'interface sans serveur, en attendant le choix
 * Firebase / Supabase. Les incidents créés sont conservés localement entre deux lancements.
 * Comptes : SJI2026001 / SJI2026002 (étudiants), tech (technicien), responsable — mot de passe demo1234.
 */

const STORE_KEY = 'sjifix.demo.incidents.v1';
const PASSWORD = 'demo1234';
const LATENCY_MS = 350;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const ACCOUNTS: { login: string; user: User }[] = [
  { login: 'sji2026001', user: { id: 101, name: 'Jordan Tchinda', role: 'student', partnerId: 101, roomId: 2 } },
  { login: 'sji2026002', user: { id: 102, name: 'Awa Ndiaye', role: 'student', partnerId: 102, roomId: 1 } },
  { login: 'tech', user: { id: 201, name: 'Alain Mbarga', role: 'technician', partnerId: 201, roomId: null } },
  { login: 'responsable', user: { id: 301, name: 'Claire Essomba', role: 'manager', partnerId: 301, roomId: null } },
];

const ROOMS: Room[] = [
  { id: 1, name: 'B-104', floor: 1, building: 'B', qrCode: 'IUSJC:ROOM:B104' },
  { id: 2, name: 'B-204', floor: 2, building: 'B', qrCode: 'IUSJC:ROOM:B204' },
  { id: 3, name: 'B-205', floor: 2, building: 'B', qrCode: 'IUSJC:ROOM:B205' },
  { id: 4, name: 'B-305', floor: 3, building: 'B', qrCode: 'IUSJC:ROOM:B305' },
];

const EQUIPMENTS: Equipment[] = [
  { id: 1, name: 'Lit', roomId: 1, category: 'furniture', qrCode: 'IUSJC:EQ:LIT-B104' },
  { id: 2, name: 'Ventilateur', roomId: 1, category: 'ventilation', qrCode: 'IUSJC:EQ:VEN-B104' },
  { id: 3, name: 'Lavabo', roomId: 2, category: 'plumbing', qrCode: 'IUSJC:EQ:LAV-B204' },
  { id: 4, name: 'Prise murale', roomId: 2, category: 'electricity', qrCode: 'IUSJC:EQ:PRI-B204' },
  { id: 5, name: 'Armoire', roomId: 2, category: 'furniture', qrCode: 'IUSJC:EQ:ARM-B204' },
  { id: 6, name: 'Éclairage', roomId: 3, category: 'electricity', qrCode: 'IUSJC:EQ:ECL-B205' },
  { id: 7, name: 'Ventilateur', roomId: 4, category: 'ventilation', qrCode: 'IUSJC:EQ:VEN-B305' },
];

function daysAgo(days: number, hour: number, minute: number) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

function seed(): Incident[] {
  const base = (i: Partial<Incident> & Pick<Incident, 'id' | 'name' | 'roomId' | 'stage'>): Incident => {
    const room = ROOMS.find((r) => r.id === i.roomId)!;
    const eq = EQUIPMENTS.find((e) => e.id === i.equipmentId);
    return {
      clientUuid: `seed-${i.id}`,
      reference: `INC-${String(i.id).padStart(4, '0')}`,
      description: '',
      roomName: room.name,
      equipmentId: null,
      equipmentName: eq?.name ?? null,
      category: 'other',
      priority: '1',
      technicianId: null,
      technicianName: null,
      reporterPartnerId: 101,
      photos: [],
      createdAt: daysAgo(0, 8, 42),
      updatedAt: daysAgo(0, 8, 42),
      syncStatus: 'synced',
      ...i,
    };
  };
  return [
    base({
      id: 248, name: 'Fuite sous le lavabo', roomId: 2, equipmentId: 3, equipmentName: 'Lavabo',
      category: 'plumbing', priority: '2', stage: 'in_progress', technicianId: 201, technicianName: 'Alain Mbarga',
      description: 'Une fuite d’eau est visible sous le lavabo depuis ce matin. Le sol commence à être humide.',
      createdAt: daysAgo(0, 8, 42), updatedAt: daysAgo(0, 10, 5),
    }),
    base({
      id: 231, name: 'Prise murale défectueuse', roomId: 2, equipmentId: 4, equipmentName: 'Prise murale',
      category: 'electricity', stage: 'resolved', technicianId: 201, technicianName: 'Alain Mbarga',
      description: 'La prise près du bureau ne fonctionne plus.',
      createdAt: daysAgo(6, 16, 20), updatedAt: daysAgo(5, 11, 0),
    }),
    base({
      id: 219, name: 'Poignée de porte cassée', roomId: 2, equipmentId: null, category: 'furniture',
      priority: '0', stage: 'new', description: 'La poignée de la porte d’entrée s’est détachée.',
      createdAt: daysAgo(10, 9, 15), updatedAt: daysAgo(10, 9, 15),
    }),
    base({
      id: 242, name: 'Lit cassé', roomId: 1, equipmentId: 1, equipmentName: 'Lit', category: 'furniture',
      stage: 'assigned', technicianId: 201, technicianName: 'Alain Mbarga', reporterPartnerId: 102,
      description: 'Un pied du lit est cassé.', createdAt: daysAgo(1, 17, 15), updatedAt: daysAgo(1, 18, 0),
    }),
  ];
}

let cache: Incident[] | null = null;

async function load(): Promise<Incident[]> {
  if (cache) return cache;
  const raw = await localStore.get(STORE_KEY).catch(() => null);
  cache = raw ? (JSON.parse(raw) as Incident[]) : seed();
  return cache;
}

async function save(items: Incident[]) {
  cache = items;
  await localStore.set(STORE_KEY, JSON.stringify(items)).catch(() => undefined);
}

const userFromToken = (token: string) => ACCOUNTS.find((a) => `demo:${a.login}` === token)?.user;

export const demoBackend: Backend = {
  name: 'Démo (sur le téléphone)',

  async login(login, password): Promise<Session> {
    await sleep(LATENCY_MS);
    const account = ACCOUNTS.find((a) => a.login === login.trim().toLowerCase());
    if (!account || password !== PASSWORD) {
      throw new BackendError('Identifiant ou mot de passe incorrect.', 'unauthorized');
    }
    return { token: `demo:${account.login}`, user: account.user };
  },

  async me(token) {
    const user = userFromToken(token);
    if (!user) throw new BackendError('Session expirée.', 'unauthorized');
    return user;
  },

  async logout() {
    // Rien à révoquer côté serveur en mode démo.
  },

  async listRooms() {
    return ROOMS;
  },

  async listEquipments() {
    return EQUIPMENTS;
  },

  async listIncidents(user) {
    await sleep(LATENCY_MS);
    const all = await load();
    const visible =
      user.role === 'student'
        ? all.filter((i) => i.reporterPartnerId === user.partnerId)
        : user.role === 'technician'
          ? all.filter((i) => i.technicianId === user.id)
          : all;
    return [...visible].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async createIncident(user, input: NewIncident, clientUuid) {
    await sleep(LATENCY_MS);
    const all = await load();
    const existing = all.find((i) => i.clientUuid === clientUuid);
    if (existing) return existing; // déjà reçu (renvoi après coupure réseau)
    const room = ROOMS.find((r) => r.id === input.roomId);
    if (!room) throw new BackendError('Chambre inconnue.', 'invalid');
    const id = Math.max(0, ...all.map((i) => i.id ?? 0)) + 1;
    const now = new Date().toISOString();
    const incident: Incident = {
      ...input,
      id,
      clientUuid,
      reference: `INC-${String(id).padStart(4, '0')}`,
      roomName: room.name,
      equipmentName: EQUIPMENTS.find((e) => e.id === input.equipmentId)?.name ?? null,
      stage: 'new',
      technicianId: null,
      technicianName: null,
      reporterPartnerId: user.partnerId,
      createdAt: now,
      updatedAt: now,
      syncStatus: 'synced',
    };
    await save([incident, ...all]);
    return incident;
  },

  resetDemoData: () => resetDemoData(),
};

/** Remet les données de démo à zéro (bouton dans le profil). */
export async function resetDemoData() {
  cache = null;
  await localStore.remove(STORE_KEY);
}
