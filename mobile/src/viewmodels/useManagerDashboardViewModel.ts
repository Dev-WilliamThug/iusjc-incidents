import { useCallback, useEffect, useMemo } from 'react';
import type { Incident, IncidentCategory } from '../models';
import { CATEGORY_COLORS, categoryOf } from '../models/labels';
import { useAuthStore } from '../stores/auth.store';
import { useIncidentsStore } from '../stores/incidents.store';

const DAY_MS = 24 * 60 * 60 * 1000;
const DONE = new Set(['resolved', 'closed']);
const DAY_LETTERS = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

/** Tableau de bord du responsable : volume du mois, activité, statuts, catégories, incidents à traiter. */
export function useManagerDashboardViewModel() {
  const user = useAuthStore((s) => s.user);
  const { items, loading, error, loadedAt, load } = useIncidentsStore();

  const refresh = useCallback(() => {
    if (user) load(user);
  }, [user, load]);

  useEffect(() => {
    if (!loadedAt) refresh();
  }, [loadedAt, refresh]);

  return useMemo(() => {
    const now = new Date();
    const created = (i: Incident) => new Date(i.createdAt);

    // Volume du mois et évolution par rapport au mois précédent.
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const prevStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const thisMonth = items.filter((i) => created(i) >= monthStart).length;
    const lastMonth = items.filter((i) => created(i) >= prevStart && created(i) < monthStart).length;
    const trend = lastMonth ? Math.round(((thisMonth - lastMonth) / lastMonth) * 100) : null;

    // Activité des 7 derniers jours (aujourd'hui en dernier).
    const today = startOfDay(now).getTime();
    const days = Array.from({ length: 7 }, (_, k) => today - (6 - k) * DAY_MS);
    const activity = days.map((d) => items.filter((i) => startOfDay(created(i)).getTime() === d).length);
    const activityLabels = days.map((d) => DAY_LETTERS[new Date(d).getDay()]);

    // Compteurs par statut.
    const stats = {
      urgent: items.filter((i) => i.priority === '3' && !DONE.has(i.stage)).length,
      inProgress: items.filter((i) => i.stage === 'in_progress').length,
      resolved: items.filter((i) => DONE.has(i.stage)).length,
      fresh: items.filter((i) => i.stage === 'new').length,
    };

    // Répartition par catégorie sur 30 jours : 4 premières catégories + « Autres ».
    const recent30 = items.filter((i) => now.getTime() - created(i).getTime() <= 30 * DAY_MS);
    const counts = new Map<IncidentCategory, number>();
    for (const i of recent30) counts.set(i.category, (counts.get(i.category) ?? 0) + 1);
    const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1]);
    const top = sorted.slice(0, 4);
    const rest = sorted.slice(4).reduce((s, [, n]) => s + n, 0);
    const total30 = recent30.length || 1;
    const categories = [
      ...top.map(([key, n]) => ({ label: categoryOf(key).label, value: n, color: CATEGORY_COLORS[key] })),
      ...(rest ? [{ label: 'Autres', value: rest, color: CATEGORY_COLORS.other }] : []),
    ].map((c) => ({ ...c, percent: Math.round((c.value / total30) * 100) }));

    // À traiter : non affectés d'abord, puis par urgence et ancienneté.
    const toHandle = items
      .filter((i) => !DONE.has(i.stage))
      .sort(
        (a, b) =>
          Number(a.stage !== 'new') - Number(b.stage !== 'new') ||
          Number(b.priority) - Number(a.priority) ||
          b.createdAt.localeCompare(a.createdAt),
      )
      .slice(0, 4);

    const monthLabel = now.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });

    return {
      initials: (user?.name ?? '?')
        .split(' ')
        .map((p) => p[0])
        .slice(0, 2)
        .join('')
        .toUpperCase(),
      period: `Campus IUSJC · ${monthLabel}`,
      thisMonth,
      trend,
      activity,
      activityLabels,
      stats,
      categories,
      total30: recent30.length,
      toHandle,
      loading,
      error,
      refresh,
    };
  }, [items, loading, error, refresh, user?.name]);
}
