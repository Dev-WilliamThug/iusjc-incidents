import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Incident } from '../../models';
import { formatDateTime } from '../../models/labels';
import { TECH_STATUS, techStatusOf } from '../../models/techStatus';
import { colors, fonts } from '../../theme';

/** Liste groupée des interventions : liseré de statut, référence et lieu, titre, date, pastille. */
export function InterventionList({
  items,
  location,
}: {
  items: Incident[];
  location: (i: Incident) => string;
}) {
  return (
    <View style={styles.group}>
      {items.map((i, index) => {
        const badge = TECH_STATUS[techStatusOf(i)];
        return (
          <Pressable
            key={i.clientUuid}
            onPress={() => router.push(`/(tech)/incident/${i.clientUuid}`)}
            accessibilityRole="button"
            accessibilityLabel={`${i.name}, ${badge.label}`}
            style={({ pressed }) => [styles.row, index > 0 && styles.divider, pressed && { opacity: 0.7 }]}
          >
            <View style={[styles.stripe, { backgroundColor: badge.color }]} />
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
