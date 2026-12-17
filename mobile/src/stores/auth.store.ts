import { create } from 'zustand';
import { setAuthToken } from '../data/api/client';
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
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  ready: false,
  restore: async () => {
    try {
      const raw = await secureStorage.get(KEY);
      if (raw) {
        const { token, user } = JSON.parse(raw);
        setAuthToken(token);
        set({ token, user });
      }
    } catch (e) {
      console.warn('Session illisible, reconnexion nécessaire', e);
    } finally {
      set({ ready: true });
    }
  },
  signIn: async (token, user) => {
    await secureStorage.set(KEY, JSON.stringify({ token, user }));
    setAuthToken(token);
    set({ token, user });
  },
  signOut: async () => {
    await secureStorage.remove(KEY);
    setAuthToken(null);
    set({ token: null, user: null });
  },
}));
