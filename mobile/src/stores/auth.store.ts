import * as SecureStore from 'expo-secure-store';
import { create } from 'zustand';
import { setAuthToken } from '../data/api/client';
import type { User } from '../models';

const KEY = 'iusjc.session';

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
    const raw = await SecureStore.getItemAsync(KEY);
    if (raw) {
      const { token, user } = JSON.parse(raw);
      setAuthToken(token);
      set({ token, user });
    }
    set({ ready: true });
  },
  signIn: async (token, user) => {
    await SecureStore.setItemAsync(KEY, JSON.stringify({ token, user }));
    setAuthToken(token);
    set({ token, user });
  },
  signOut: async () => {
    await SecureStore.deleteItemAsync(KEY);
    setAuthToken(null);
    set({ token: null, user: null });
  },
}));
