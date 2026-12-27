import { isAuthRetryableFetchError } from '@supabase/supabase-js';
import type { Role, User } from '../../models';
import { clearSupabaseSession, getSupabase } from '../supabase/client';
import { BackendError, type Backend } from './types';

const OFFLINE = 'Serveur injoignable. Vérifiez votre connexion internet et réessayez.';

/** Supabase garde lui-même les vrais jetons : l'appli retient seulement qu'une session existe. */
const TOKEN = 'supabase';

interface ProfileRow {
  id: string;
  role: Role;
  full_name: string;
  room_id: number | null;
  is_active: boolean;
}

/** Lit le profil de la personne connectée (la base ne renvoie que le sien). */
async function loadProfile(id: string): Promise<User> {
  const { data, error, status } = await getSupabase()
    .from('profiles')
    .select('id, role, full_name, room_id, is_active')
    .eq('id', id)
    .maybeSingle<ProfileRow>();
  if (error) {
    if (status === 0) throw new BackendError(OFFLINE, 'network');
    if (status === 401) throw new BackendError('Session expirée. Reconnectez-vous.', 'unauthorized');
    console.warn('Lecture du profil impossible', error.code, error.message);
    throw new BackendError('Votre profil n’a pas pu être chargé. Réessayez plus tard.');
  }
  if (!data) throw new BackendError('Ce compte n’a pas de profil SJI FIX. Contactez le responsable.', 'unauthorized');
  if (!data.is_active) throw new BackendError('Ce compte est désactivé. Contactez le responsable.', 'unauthorized');
  return { id: data.id, name: data.full_name, role: data.role, partnerId: data.id, roomId: data.room_id };
}

async function closeSession() {
  // « local » : ferme la session de ce téléphone seulement.
  await getSupabase()
    .auth.signOut({ scope: 'local' })
    .catch(() => undefined);
  await clearSupabaseSession();
}

const notYet = async (): Promise<never> => {
  throw new BackendError('Cette action n’est pas encore reliée à Supabase.', 'invalid');
};

/**
 * Backend Supabase, branché étape par étape.
 * Fait : connexion, session, déconnexion. À venir : lieux, incidents, comptes (listes vides en attendant).
 */
export const supabaseBackend: Backend = {
  name: 'Supabase',

  async login(email, password) {
    const { data, error } = await getSupabase().auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });
    if (error) {
      if (isAuthRetryableFetchError(error)) throw new BackendError(OFFLINE, 'network');
      if (error.code === 'invalid_credentials' || error.code === 'validation_failed') {
        throw new BackendError('Adresse e-mail ou mot de passe incorrect.', 'unauthorized');
      }
      if (error.status === 429) throw new BackendError('Trop de tentatives. Patientez quelques minutes.');
      console.warn('Connexion refusée', error.code, error.message);
      throw new BackendError('Connexion impossible pour le moment. Réessayez plus tard.');
    }
    try {
      return { token: TOKEN, user: await loadProfile(data.user.id) };
    } catch (e) {
      await closeSession(); // pas de session ouverte sans profil valide
      throw e;
    }
  },

  async me() {
    const { data, error } = await getSupabase().auth.getSession();
    if (error && isAuthRetryableFetchError(error)) throw new BackendError(OFFLINE, 'network');
    if (!data.session) throw new BackendError('Session expirée. Reconnectez-vous.', 'unauthorized');
    try {
      return await loadProfile(data.session.user.id);
    } catch (e) {
      if (e instanceof BackendError && e.code === 'unauthorized') await closeSession();
      throw e;
    }
  },

  logout: closeSession,

  listRooms: async () => [],
  listEquipments: async () => [],
  listIncidents: async () => [],
  listStudents: async () => [],
  listTechnicians: async () => [],
  createIncident: notYet,
  assignIncident: notYet,
  updateStage: notYet,
};
