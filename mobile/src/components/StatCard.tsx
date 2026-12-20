import { Feather } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../theme';

interface Props {
  value: number;
  label: string;
  icon: keyof typeof Feather.glyphMap;
  color: string;
  background: string;
}

/** Compteur du tableau de bord : pastille icône + nombre + libellé. */
export function StatCard({ value, label, icon, color, background }: Props) {
  return (
    <View style={styles.card} accessible accessibilityLabel={`${value} ${label}`}>
      <View style={styles.top}>
        <View style={[styles.icon, { backgroundColor: background }]}>
          <Feather name={icon} size={16} color={color} />
        </View>
        <Text style={styles.value}>{String(value).padStart(2, '0')}</Text>
      </View>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    padding: 14,
    gap: 12,
  },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  icon: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  value: { fontFamily: fonts.extrabold, fontSize: 22, color: colors.text },
  label: { fontFamily: fonts.medium, fontSize: 12, color: colors.muted },
});
