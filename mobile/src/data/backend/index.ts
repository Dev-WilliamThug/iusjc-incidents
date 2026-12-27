import Constants from 'expo-constants';
import { demoBackend } from './demoBackend';
import { supabaseBackend } from './supabaseBackend';
import type { Backend } from './types';

export type { Backend, Session } from './types';
export { BackendError } from './types';

/**
 * Backend utilisé par l'application, choisi dans app.json (`extra.backend`).
 * - "demo" : données sur le téléphone (développement, démonstration hors ligne)
 * - "supabase" : vraie base en ligne (configuration dans mobile/.env)
 */
const BACKENDS: Record<string, Backend> = {
  demo: demoBackend,
  supabase: supabaseBackend,
};

const selected = (Constants.expoConfig?.extra?.backend as string | undefined) ?? 'demo';

export const backend: Backend = BACKENDS[selected] ?? demoBackend;
