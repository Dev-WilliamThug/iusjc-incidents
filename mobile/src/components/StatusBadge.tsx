import { StyleSheet, Text, View } from 'react-native';
import type { IncidentStage } from '../models';
import { STAGE_STYLE } from '../models/labels';
import { fonts } from '../theme';

/** Pastille de statut (point + libellé), couleurs de la maquette. */
export function StatusBadge({ stage }: { stage: IncidentStage }) {
  const s = STAGE_STYLE[stage];
  return (
    <View style={[styles.badge, { backgroundColor: s.background }]}>
      <View style={[styles.dot, { backgroundColor: s.color }]} />
      <Text style={[styles.label, { color: s.color }]}>{s.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 5,
    alignSelf: 'flex-start',
  },
  dot: { width: 6, height: 6, borderRadius: 3 },
  label: { fontFamily: fonts.bold, fontSize: 11 },
});
