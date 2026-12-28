import { create } from 'zustand';
import { localStore } from '../services/localStore';

const keyOf = (userId: string) => `sjifix.avatar.${userId}`;

interface AvatarState {
  /** Photo de profil par utilisateur (image encodée), gardée sur le téléphone. */
  photos: Record<string, string | null>;
  load: (userId: string) => Promise<void>;
  save: (userId: string, photo: string | null) => Promise<void>;
}

export const useAvatarStore = create<AvatarState>((set) => ({
  photos: {},
  load: async (userId) => {
    const photo = await localStore.get(keyOf(userId)).catch(() => null);
    set((s) => ({ photos: { ...s.photos, [userId]: photo } }));
  },
  save: async (userId, photo) => {
    if (photo) await localStore.set(keyOf(userId), photo);
    else await localStore.remove(keyOf(userId));
    set((s) => ({ photos: { ...s.photos, [userId]: photo } }));
  },
}));
