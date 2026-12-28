import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Incident, Priority } from '../../models';
import { formatDateTime, priorityOf, STAGE_STYLE } from '../../models/labels';
import { colors, fonts } from '../../theme';

const BADGE_BG: Record<Priority, string> = { '0': '#EEF1F5', '1': '#EAF2FF', '2': '#FFF6DF', '3': colors.dangerLight };
const BADGE_TEXT: Record<Priority, string> = { '0': colors.label, '1': colors.primary, '2': '#B66D00', '3': colors.danger };

/** Liste groupée des interventions : liseré de priorité, référence et lieu, titre, date, pastille. */
export function InterventionList({
  items,
  location,
  showStage,
}: {
  items: Incident[];
  location: (i: Incident) => string;
  /** Historique : la pastille indique le statut au lieu de la priorité. */
  showStage?: boolean;
}) {
  return (
    <View style={styles.group}>
      {items.map((i, index) => {
        const priority = priorityOf(i.priority);
        const badge = showStage
          ? STAGE_STYLE[i.stage]
          : { label: priority.label, color: BADGE_TEXT[i.priority], background: BADGE_BG[i.priority] };
        return (
          <Pressable
            key={i.clientUuid}
            onPress={() => router.push(`/(tech)/incident/${i.clientUuid}`)}
            accessibilityRole="button"
            accessibilityLabel={`${i.name}, ${badge.label}`}
            style={({ pressed }) => [styles.row, index > 0 && styles.divider, pressed && { opacity: 0.7 }]}
          >
            <View style={[styles.stripe, { backgroundColor: priority.color }]} />
            <View style={styles.body}>
              <Text style={styles.meta}>
                {i.reference} · {location(i)}
              </Text>
              <Text style={styles.title} numberOfLines={1}>
                {i.name}
              </Text>
              <Text style={styles.date}>{formatDateTime(i.createdAt).replace(', ', ' · ')}</Text>
            </View>
            <View style={[styles.badge, { backgroundColor: badge.background }]}>
              <View style={[styles.dot, { backgroundColor: badge.color }]} />
              <Text style={[styles.badgeText, { color: badge.color }]}>{badge.label}</Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  group: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    overflow: 'hidden',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  divider: { borderTopWidth: 1, borderTopColor: colors.border },
  stripe: { width: 3, alignSelf: 'stretch', borderRadius: 2 },
  body: { flex: 1, gap: 3 },
  meta: { fontFamily: fonts.medium, fontSize: 10.5, color: colors.eyebrow },
  title: { fontFamily: fonts.bold, fontSize: 13.5, color: colors.text },
  date: { fontFamily: fonts.regular, fontSize: 11, color: colors.eyebrow },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 5, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 6 },
  dot: { width: 5, height: 5, borderRadius: 3 },
  badgeText: { fontFamily: fonts.bold, fontSize: 11 },
});
