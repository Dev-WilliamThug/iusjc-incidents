import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../theme';
import type { PlaceStatus } from '../viewmodels/useCityData';

/** Couleurs et libellés de l'état d'un lieu (chambre, bâtiment, équipement). */
export const PLACE_STATUS: Record<PlaceStatus, { label: string; color: string; background: string; border: string }> = {
  ok: { label: 'RAS', color: colors.success, background: colors.successLight, border: '#BBE5C8' },
  open: { label: 'Incident', color: '#B66D00', background: '#FFF6DF', border: '#F5D9A0' },
  urgent: { label: 'Urgent', color: colors.danger, background: colors.dangerLight, border: '#F6B8B8' },
};

/** Pastille d'état : « RAS », « 2 incidents » ou « Urgent ». */
export function PlaceStatusBadge({ status, count }: { status: PlaceStatus; count?: number }) {
  const s = PLACE_STATUS[status];
  const label =
    status === 'ok' ? 'Rien à signaler' : status === 'urgent' ? 'Urgent' : `${count ?? 1} incident${(count ?? 1) > 1 ? 's' : ''}`;
  return (
    <View style={[styles.badge, { backgroundColor: s.background }]}>
      <View style={[styles.dot, { backgroundColor: s.color }]} />
      <Text style={[styles.text, { color: s.color }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5, alignSelf: 'flex-start' },
  dot: { width: 6, height: 6, borderRadius: 3 },
  text: { fontFamily: fonts.bold, fontSize: 11 },
});
