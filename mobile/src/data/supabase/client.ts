import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';
import { secureStorage } from '../../services/secureStorage';

// Valeurs lues dans mobile/.env (non versionné). Expo n'expose que les variables EXPO_PUBLIC_*.
const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_KEY; // clé publique ; jamais la clé secrète

const STORAGE_KEY = 'sjifix.supabase';

let client: SupabaseClient | null = null;

/** Point d'accès unique à Supabase, créé au premier appel (le mode démo n'en a pas besoin). */
export function getSupabase(): SupabaseClient {
  if (client) return client;
  if (!url || !key) {
    throw new Error('Supabase non configuré : vérifiez le fichier mobile/.env.');
  }
  const created = createClient(url, key, {
    auth: {
      // Session gardée dans le stockage chiffré du téléphone.
      storage: { getItem: secureStorage.get, setItem: secureStorage.set, removeItem: secureStorage.remove },
      storageKey: STORAGE_KEY,
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false,
    },
  });
  if (Platform.OS !== 'web') {
    // Le renouvellement de la session ne tourne que lorsque l'appli est à l'écran.
    AppState.addEventListener('change', (state) => {
      if (state === 'active') created.auth.startAutoRefresh();
      else created.auth.stopAutoRefresh();
    });
  }
  client = created;
  return created;
}

/** Efface la session du téléphone, même sans réseau. */
export const clearSupabaseSession = () => secureStorage.remove(STORAGE_KEY);
