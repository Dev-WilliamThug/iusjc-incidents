import { colors } from '../theme/colors';
import type { Incident } from './index';

/** Les trois statuts affichés au technicien, identiques dans les filtres et sur les pastilles. */
export type TechStatus = 'urgent' | 'in_progress' | 'done';

export const TECH_STATUS: Record<TechStatus, { label: string; color: string; background: string }> = {
  urgent: { label: 'Urgente', color: colors.danger, background: colors.dangerLight },
  in_progress: { label: 'En cours', color: colors.primary, background: '#EAF2FF' },
  done: { label: 'Terminée', color: colors.success, background: colors.successLight },
};

/** Terminée si résolue ou clôturée ; sinon urgente selon la priorité ; sinon en cours. */
export function techStatusOf(incident: Incident): TechStatus {
  if (incident.stage === 'resolved' || incident.stage === 'closed') return 'done';
  return incident.priority === '3' ? 'urgent' : 'in_progress';
}
