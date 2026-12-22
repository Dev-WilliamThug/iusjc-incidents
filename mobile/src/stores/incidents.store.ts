import { create } from 'zustand';
import { backend } from '../data/backend';
import type { Incident, IncidentStage, NewIncident, User } from '../models';
import { useAuthStore } from './auth.store';

interface IncidentsState {
  items: Incident[];
  loading: boolean;
  error: string | null;
  loadedAt: number | null;
  load: (user: User) => Promise<void>;
  create: (user: User, input: NewIncident) => Promise<Incident>;
  assign: (user: User, clientUuid: string, technicianId: number) => Promise<Incident>;
  setStage: (user: User, clientUuid: string, stage: IncidentStage) => Promise<Incident>;
  reset: () => void;
}

/** Incidents visibles par l'utilisateur connecté (déjà filtrés par rôle par le backend). */
export const useIncidentsStore = create<IncidentsState>((set) => ({
  items: [],
  loading: false,
  error: null,
  loadedAt: null,

  load: async (user) => {
    set({ loading: true, error: null });
    try {
      const items = await backend.listIncidents(user);
      set({ items, loadedAt: Date.now() });
    } catch (e) {
      useAuthStore.getState().handleBackendError(e);
      set({ error: e instanceof Error ? e.message : 'Chargement impossible.' });
    } finally {
      set({ loading: false });
    }
  },

  create: async (user, input) => {
    // Identifiant généré sur le téléphone : un renvoi après coupure réseau ne crée pas de doublon.
    const clientUuid = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    try {
      const incident = await backend.createIncident(user, input, clientUuid);
      set((s) => ({ items: [incident, ...s.items.filter((i) => i.clientUuid !== clientUuid)] }));
      return incident;
    } catch (e) {
      useAuthStore.getState().handleBackendError(e);
      throw e;
    }
  },

  assign: (user, clientUuid, technicianId) =>
    apply(set, () => backend.assignIncident(user, clientUuid, technicianId)),

  setStage: (user, clientUuid, stage) => apply(set, () => backend.updateStage(user, clientUuid, stage)),

  reset: () => set({ items: [], loadedAt: null, error: null }),
}));

/** Exécute une action du backend puis remplace l'incident modifié dans la liste. */
async function apply(
  set: (fn: (s: IncidentsState) => Partial<IncidentsState>) => void,
  action: () => Promise<Incident>,
): Promise<Incident> {
  try {
    const updated = await action();
    set((s) => ({ items: s.items.map((i) => (i.clientUuid === updated.clientUuid ? updated : i)) }));
    return updated;
  } catch (e) {
    useAuthStore.getState().handleBackendError(e);
    throw e;
  }
}

// À la déconnexion, on vide la liste pour ne rien montrer au compte suivant.
useAuthStore.subscribe((state, prev) => {
  if (prev.user && !state.user) useIncidentsStore.getState().reset();
});
