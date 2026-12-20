import { Feather } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Incident } from '../models';
import { categoryOf, formatDateTime } from '../models/labels';
import { colors, fonts } from '../theme';
import { StatusBadge } from './StatusBadge';

interface Props {
  incident: Incident;
  onPress?: () => void;
  /** Supprime la bordure basse (dernier élément d'une liste groupée). */
  last?: boolean;
}

/** Ligne d'incident : icône de catégorie, titre, référence · chambre, date et statut. */
export function IncidentCard({ incident, onPress, last }: Props) {
  const cat = categoryOf(incident.category);
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${incident.name}, ${incident.reference}`}
      style={({ pressed }) => [styles.row, !last && styles.divider, pressed && { opacity: 0.7 }]}
    >
      <View style={styles.icon}>
        <Feather name={cat.icon} size={18} color={colors.navy} />
      </View>
      <View style={styles.body}>
        <View style={styles.titleRow}>
          <Text style={styles.title} numberOfLines={1}>
            {incident.name}
          </Text>
          <Feather name="chevron-right" size={18} color={colors.eyebrow} />
        </View>
        <Text style={styles.meta}>
          {incident.reference} · Ch. {incident.roomName}
        </Text>
        <View style={styles.footer}>
          <Text style={styles.date}>{formatDateTime(incident.createdAt)}</Text>
          <StatusBadge stage={incident.stage} />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 14, paddingVertical: 16, paddingHorizontal: 16 },
  divider: { borderBottomWidth: 1, borderBottomColor: colors.border },
  icon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#F1F4F8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { flex: 1, gap: 4 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { flex: 1, fontFamily: fonts.bold, fontSize: 15, color: colors.text },
  meta: { fontFamily: fonts.medium, fontSize: 12, color: colors.muted },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 },
  date: { fontFamily: fonts.regular, fontSize: 12, color: colors.eyebrow },
});
