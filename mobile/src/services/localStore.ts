import { Platform } from 'react-native';
import { AsyncStorage as SQLiteKV } from 'expo-sqlite/kv-store';

/** Stockage clé/valeur non sensible (données de démo, cache). localStorage sur le web. */
export const localStore = {
  get: (key: string): Promise<string | null> =>
    Platform.OS === 'web' ? Promise.resolve(localStorage.getItem(key)) : SQLiteKV.getItemAsync(key),
  set: (key: string, value: string): Promise<void> =>
    Platform.OS === 'web' ? Promise.resolve(localStorage.setItem(key, value)) : SQLiteKV.setItemAsync(key, value),
  remove: async (key: string): Promise<void> => {
    if (Platform.OS === 'web') localStorage.removeItem(key);
    else await SQLiteKV.removeItemAsync(key);
  },
};
