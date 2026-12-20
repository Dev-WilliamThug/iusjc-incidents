import { create } from 'zustand';
import { backend, BackendError } from '../data/backend';
import type { User } from '../models';
import { secureStorage } from '../services/secureStorage';

const KEY = 'sjifix.session';

interface AuthState {
  user: User | null;
  token: string | null;
  ready: boolean;
  restore: () => Promise<void>;
  signIn: (token: string, user: User) => Promise<void>;
  signOut: () => Promise<void>;
  /** À appeler quand le backend refuse la session (jeton expiré ou révoqué). */
  handleBackendError: (e: unknown) => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: null,
  ready: false,

  restore: async () => {
    try {
      const raw = await secureStorage.get(KEY);
      if (raw) {
        const { token, user } = JSON.parse(raw);
        set({ token, user });
        // Vérification en arrière-plan. Hors connexion, la session locale est conservée
        // (mode hors ligne) ; une session refusée renvoie à l'écran de connexion.
        backend
          .me(token)
          .then((fresh) => get().signIn(token, fresh))
          .catch((e) => get().handleBackendError(e));
      }
    } catch (e) {
      console.warn('Session illisible, reconnexion nécessaire', e);
    } finally {
      set({ ready: true });
    }
  },

  signIn: async (token, user) => {
    await secureStorage.set(KEY, JSON.stringify({ token, user }));
    set({ token, user });
  },

  signOut: async () => {
    const token = get().token;
    if (token) await backend.logout(token).catch(() => undefined);
    await secureStorage.remove(KEY);
    set({ token: null, user: null });
  },

  handleBackendError: (e) => {
    if (e instanceof BackendError && e.code === 'unauthorized' && get().token) {
      secureStorage.remove(KEY).catch(() => undefined);
      set({ token: null, user: null });
    }
  },
}));
