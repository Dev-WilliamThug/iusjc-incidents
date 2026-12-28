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

// v2 : jeu de données enrichi pour le tableau de bord du responsable.
const STORE_KEY = 'sjifix.demo.incidents.v2';
const PASSWORD = 'demo1234';
const LATENCY_MS = 350;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const ACCOUNTS: { login: string; user: User }[] = [
  { login: 'sji2026001', user: { id: 101, name: 'Jordan Tchinda', role: 'student', partnerId: 101, roomId: 2 } },
  { login: 'sji2026002', user: { id: 102, name: 'Awa Ndiaye', role: 'student', partnerId: 102, roomId: 1 } },
  { login: 'tech', user: { id: 201, name: 'Alain Mbarga', role: 'technician', partnerId: 201, roomId: null } },
  { login: 'tech2', user: { id: 202, name: 'Paul Ngono', role: 'technician', partnerId: 202, roomId: null } },
  { login: 'responsable', user: { id: 301, name: 'Claire Essomba', role: 'manager', partnerId: 301, roomId: null } },
];

// Chambres d'origine (ids 1 à 4, utilisées par les incidents et les comptes de démo) + le reste de la cité.
const BASE_ROOMS: Room[] = [
  { id: 1, name: 'B-104', floor: 1, building: 'B', qrCode: 'IUSJC:ROOM:B104' },
  { id: 2, name: 'B-204', floor: 2, building: 'B', qrCode: 'IUSJC:ROOM:B204' },
  { id: 3, name: 'B-205', floor: 2, building: 'B', qrCode: 'IUSJC:ROOM:B205' },
  { id: 4, name: 'B-305', floor: 3, building: 'B', qrCode: 'IUSJC:ROOM:B305' },
];

/** Génère les autres chambres : bâtiment A (RDC → 2e) et bâtiment B (1er → 3e), 5 chambres par étage. */
function buildRooms(): Room[] {
  const rooms = [...BASE_ROOMS];
  let id = 10;
  const plan: [string, number[]][] = [
    ['A', [0, 1, 2]],
    ['B', [1, 2, 3]],
  ];
  for (const [building, floors] of plan) {
    for (const floor of floors) {
      for (let n = 1; n <= 5; n++) {
        const name = `${building}-${floor}${String(n).padStart(2, '0')}`;
        if (rooms.some((r) => r.name === name)) continue;
        rooms.push({ id: id++, name, floor, building, qrCode: `IUSJC:ROOM:${name.replace('-', '')}` });
      }
    }
  }
  return rooms;
}

const ROOMS: Room[] = buildRooms();

const BASE_EQUIPMENTS: Equipment[] = [
  { id: 1, name: 'Lit', roomId: 1, category: 'furniture', qrCode: 'IUSJC:EQ:LIT-B104' },
  { id: 2, name: 'Ventilateur', roomId: 1, category: 'ventilation', qrCode: 'IUSJC:EQ:VEN-B104' },
  { id: 3, name: 'Lavabo', roomId: 2, category: 'plumbing', qrCode: 'IUSJC:EQ:LAV-B204' },
  { id: 4, name: 'Prise murale', roomId: 2, category: 'electricity', qrCode: 'IUSJC:EQ:PRI-B204' },
  { id: 5, name: 'Armoire', roomId: 2, category: 'furniture', qrCode: 'IUSJC:EQ:ARM-B204' },
  { id: 6, name: 'Éclairage', roomId: 3, category: 'electricity', qrCode: 'IUSJC:EQ:ECL-B205' },
  { id: 7, name: 'Ventilateur', roomId: 4, category: 'ventilation', qrCode: 'IUSJC:EQ:VEN-B305' },
];

/** Équipement standard des chambres générées (lit, armoire, éclairage, ventilateur). */
const STANDARD_KIT: [string, string, string][] = [
  ['Lit', 'furniture', 'LIT'],
  ['Armoire', 'furniture', 'ARM'],
  ['Éclairage', 'electricity', 'ECL'],
  ['Ventilateur', 'ventilation', 'VEN'],
];

const EQUIPMENTS: Equipment[] = [
  ...BASE_EQUIPMENTS,
  ...ROOMS.filter((r) => r.id >= 10).flatMap((r, i) =>
    STANDARD_KIT.map(([name, category, code], k) => ({
      id: 100 + i * STANDARD_KIT.length + k,
      name,
      roomId: r.id,
      category,
      qrCode: `IUSJC:EQ:${code}-${r.name.replace('-', '')}`,
    })),
  ),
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
    // Incidents d'autres résidents : alimentent le tableau de bord du responsable.
    ...[
      { id: 247, name: 'Climatiseur hors service', roomId: 4, equipmentId: 7, category: 'ventilation', priority: '3', stage: 'assigned', tech: 202, d: 0, h: 7, r: 103 },
      { id: 246, name: 'Wi-Fi coupé dans la chambre', roomId: 3, category: 'reseau', priority: '2', stage: 'new', d: 0, h: 6, r: 104 },
      { id: 245, name: 'Luminaire défectueux', roomId: 3, equipmentId: 6, category: 'electricity', priority: '1', stage: 'in_progress', tech: 202, d: 1, h: 17, r: 104 },
      { id: 244, name: 'Robinet qui goutte', roomId: 4, category: 'plumbing', priority: '1', stage: 'resolved', tech: 201, d: 2, h: 9, r: 103 },
      { id: 243, name: 'Court-circuit prise bureau', roomId: 1, category: 'electricity', priority: '3', stage: 'in_progress', tech: 201, d: 2, h: 20, r: 102 },
      { id: 241, name: 'Douche bouchée', roomId: 3, category: 'plumbing', priority: '2', stage: 'new', d: 3, h: 8, r: 104 },
      { id: 240, name: 'Chaise cassée', roomId: 4, category: 'furniture', priority: '0', stage: 'closed', tech: 202, d: 4, h: 14, r: 103 },
      { id: 239, name: 'Ventilateur bruyant', roomId: 1, equipmentId: 2, category: 'ventilation', priority: '1', stage: 'resolved', tech: 202, d: 5, h: 11, r: 102 },
      { id: 238, name: 'Fuite WC', roomId: 3, category: 'plumbing', priority: '3', stage: 'closed', tech: 201, d: 8, h: 10, r: 104 },
      { id: 237, name: 'Câble réseau arraché', roomId: 4, category: 'reseau', priority: '1', stage: 'resolved', tech: 201, d: 12, h: 15, r: 103 },
      { id: 236, name: 'Armoire sans porte', roomId: 2, equipmentId: 5, category: 'furniture', priority: '0', stage: 'closed', tech: 202, d: 18, h: 9, r: 101 },
      { id: 235, name: 'Ampoule grillée couloir', roomId: 3, category: 'electricity', priority: '1', stage: 'closed', tech: 201, d: 24, h: 18, r: 104 },
      { id: 234, name: 'Canalisation bouchée', roomId: 4, category: 'plumbing', priority: '2', stage: 'closed', tech: 202, d: 33, h: 8, r: 103 },
      { id: 233, name: 'Fenêtre bloquée', roomId: 1, category: 'other', priority: '1', stage: 'closed', tech: 201, d: 40, h: 16, r: 102 },
    ].map((x) =>
      base({
        id: x.id,
        name: x.name,
        roomId: x.roomId,
        equipmentId: x.equipmentId ?? null,
        category: x.category as Incident['category'],
        priority: x.priority as Incident['priority'],
        stage: x.stage as Incident['stage'],
        technicianId: x.tech ?? null,
        technicianName: x.tech ? ACCOUNTS.find((a) => a.user.id === x.tech)!.user.name : null,
        reporterPartnerId: x.r,
        createdAt: daysAgo(x.d, x.h, 10),
        updatedAt: daysAgo(Math.max(0, x.d - 1), x.h, 40),
      }),
    ),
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

// Noms et mots de passe modifiés depuis « Paramètres du compte » (démo : gardés sur le téléphone).
const ACCOUNTS_KEY = 'sjifix.demo.accounts';
type Overrides = Record<string, { name?: string; password?: string }>;

async function loadOverrides(): Promise<Overrides> {
  const raw = await localStore.get(ACCOUNTS_KEY).catch(() => null);
  const overrides = raw ? (JSON.parse(raw) as Overrides) : {};
  for (const account of ACCOUNTS) {
    const name = overrides[account.user.id]?.name;
    if (name) account.user = { ...account.user, name };
  }
  return overrides;
}

async function saveOverride(userId: string, change: Overrides[string]) {
  const overrides = await loadOverrides();
  overrides[userId] = { ...overrides[userId], ...change };
  await localStore.set(ACCOUNTS_KEY, JSON.stringify(overrides));
}

const userFromToken = (token: string) => ACCOUNTS.find((a) => `demo:${a.login}` === token)?.user;

export const demoBackend: Backend = {
  name: 'Démo (sur le téléphone)',

  async login(login, password): Promise<Session> {
    await sleep(LATENCY_MS);
    const overrides = await loadOverrides();
    const account = ACCOUNTS.find((a) => a.login === login.trim().toLowerCase());
    if (!account || password !== (overrides[account.user.id]?.password ?? PASSWORD)) {
      throw new BackendError('Identifiant ou mot de passe incorrect.', 'unauthorized');
    }
    return { token: `demo:${account.login}`, user: account.user };
  },

  async me(token) {
    await loadOverrides();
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

  async listStudents(user) {
    if (user.role !== 'manager') throw new BackendError('Action réservée au responsable.', 'invalid');
    return ACCOUNTS.filter((a) => a.user.role === 'student').map((a) => {
      const room = ROOMS.find((r) => r.id === a.user.roomId);
      return {
        id: a.user.partnerId,
        name: a.user.name,
        matricule: a.login.toUpperCase(),
        roomId: room?.id ?? null,
        roomName: room?.name ?? null,
        active: true,
      };
    });
  },

  async listTechnicians(user) {
    if (user.role !== 'manager') throw new BackendError('Action réservée au responsable.', 'invalid');
    const all = await load();
    return ACCOUNTS.filter((a) => a.user.role === 'technician').map((a) => ({
      id: a.user.id,
      name: a.user.name,
      openCount: all.filter((i) => i.technicianId === a.user.id && !['resolved', 'closed'].includes(i.stage)).length,
    }));
  },

  async assignIncident(user, clientUuid, technicianId) {
    await sleep(LATENCY_MS);
    if (user.role !== 'manager') throw new BackendError('Seul le responsable peut affecter un incident.', 'invalid');
    const tech = ACCOUNTS.find((a) => a.user.id === technicianId && a.user.role === 'technician')?.user;
    if (!tech) throw new BackendError('Technicien inconnu.', 'invalid');
    return update(clientUuid, (i) => {
      if (['resolved', 'closed'].includes(i.stage)) {
        throw new BackendError('Cet incident est déjà résolu : il ne peut plus être affecté.', 'invalid');
      }
      return { technicianId: tech.id, technicianName: tech.name, stage: i.stage === 'new' ? 'assigned' : i.stage };
    });
  },

  async updateStage(user, clientUuid, stage) {
    await sleep(LATENCY_MS);
    return update(clientUuid, (i) => {
      const allowed =
        user.role === 'technician'
          ? i.technicianId === user.id &&
            ((i.stage === 'assigned' && stage === 'in_progress') || (i.stage === 'in_progress' && stage === 'resolved'))
          : user.role === 'manager'
            ? i.stage === 'resolved' && stage === 'closed'
            : false;
      if (!allowed) throw new BackendError('Cette action n’est pas possible pour cet incident.', 'invalid');
      return { stage };
    });
  },

  async updateName(user, name) {
    await sleep(LATENCY_MS);
    await saveOverride(String(user.id), { name });
    await loadOverrides();
    // Le nom du technicien est recopié sur ses incidents.
    const all = await load();
    await save(all.map((i) => (i.technicianId === user.id ? { ...i, technicianName: name } : i)));
    return { ...user, name };
  },

  async changePassword(user, current, next) {
    await sleep(LATENCY_MS);
    const overrides = await loadOverrides();
    if (current !== (overrides[user.id]?.password ?? PASSWORD)) {
      throw new BackendError('Le mot de passe actuel est incorrect.', 'invalid');
    }
    await saveOverride(String(user.id), { password: next });
  },

  resetDemoData: () => resetDemoData(),
};

/** Applique une modification à un incident et la sauvegarde. */
async function update(clientUuid: string, change: (i: Incident) => Partial<Incident>): Promise<Incident> {
  const all = await load();
  const current = all.find((i) => i.clientUuid === clientUuid);
  if (!current) throw new BackendError('Incident introuvable.', 'invalid');
  const updated: Incident = { ...current, ...change(current), updatedAt: new Date().toISOString() };
  await save(all.map((i) => (i.clientUuid === clientUuid ? updated : i)));
  return updated;
}

/** Remet les données de démo à zéro (bouton dans le profil). */
export async function resetDemoData() {
  cache = null;
  await localStore.remove(STORE_KEY);
}
