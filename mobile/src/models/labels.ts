import type { Feather } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import type { IncidentCategory, IncidentStage, Priority } from './index';

type Icon = keyof typeof Feather.glyphMap;

export const STAGES: { key: IncidentStage; label: string }[] = [
  { key: 'new', label: 'Nouveau' },
  { key: 'assigned', label: 'Affecté' },
  { key: 'in_progress', label: 'En cours' },
  { key: 'resolved', label: 'Résolu' },
  { key: 'closed', label: 'Clôturé' },
];

export const STAGE_STYLE: Record<IncidentStage, { label: string; color: string; background: string }> = {
  new: { label: 'Nouveau', color: '#B66D00', background: '#FFF6DF' },
  assigned: { label: 'Affecté', color: '#7C3AED', background: '#F3EEFF' },
  in_progress: { label: 'En cours', color: colors.primary, background: '#EAF2FF' },
  resolved: { label: 'Résolu', color: colors.success, background: colors.successLight },
  closed: { label: 'Clôturé', color: colors.muted, background: '#EEF1F5' },
};

export const CATEGORIES: { key: IncidentCategory; label: string; icon: Icon }[] = [
  { key: 'plumbing', label: 'Plomberie', icon: 'droplet' },
  { key: 'electricity', label: 'Électricité', icon: 'zap' },
  { key: 'furniture', label: 'Mobilier', icon: 'box' },
  { key: 'ventilation', label: 'Ventilation', icon: 'wind' },
  { key: 'reseau', label: 'Réseau', icon: 'server' },
  { key: 'other', label: 'Autre', icon: 'alert-triangle' },
];

export const categoryOf = (key: IncidentCategory) => CATEGORIES.find((c) => c.key === key) ?? CATEGORIES.find((c) => c.key === 'other')!;

export const PRIORITIES: { key: Priority; label: string; color: string }[] = [
  { key: '0', label: 'Faible', color: '#9AA4B2' },
  { key: '1', label: 'Moyenne', color: colors.primary },
  { key: '2', label: 'Élevée', color: colors.warning },
  { key: '3', label: 'Urgente', color: colors.danger },
];

export const priorityOf = (key: Priority) => PRIORITIES.find((p) => p.key === key) ?? PRIORITIES[1];

/** « Aujourd'hui, 08:42 », « Hier, 17:15 » ou « 12 juin, 16:20 ». */
export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  const time = d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return `Aujourd’hui, ${time}`;
  if (d.toDateString() === yesterday.toDateString()) return `Hier, ${time}`;
  return `${d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}, ${time}`;
}

export const formatLongDate = (iso: string) =>
  new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

/** Couleurs des catégories dans les graphiques (palette de la maquette). */
export const CATEGORY_COLORS: Record<IncidentCategory, string> = {
  plumbing: colors.primary,
  electricity: colors.navy,
  furniture: colors.warning,
  ventilation: '#14B8A6',
  reseau: '#8B5CF6',
  other: '#CBD5E1',
};
