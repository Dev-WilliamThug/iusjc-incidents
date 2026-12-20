import { Feather } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../theme';

export interface Chip<T> {
  value: T;
  label: string;
  icon?: keyof typeof Feather.glyphMap;
  dot?: string; // pastille de couleur (priorités)
}

interface Props<T> {
  options: Chip<T>[];
  value: T | null;
  onChange: (value: T) => void;
  /** Nombre de colonnes (2 pour une grille comme dans la maquette). */
  columns?: number;
}

/** À partir de 3 colonnes, l'icône passe au-dessus du libellé pour tenir dans la largeur. */
const STACK_FROM = 3;

/** Choix unique sous forme de « puces » (catégorie, priorité). */
export function ChipGroup<T extends string>({ options, value, onChange, columns }: Props<T>) {
  return (
    <View style={[styles.wrap, columns ? { justifyContent: 'space-between' } : null]} accessibilityRole="radiogroup">
      {options.map((o) => {
        const active = o.value === value;
        const stacked = !!columns && columns >= STACK_FROM;
        return (
          <Pressable
            key={o.value}
            onPress={() => onChange(o.value)}
            accessibilityRole="radio"
            accessibilityState={{ checked: active }}
            style={[
              styles.chip,
              columns ? { width: `${100 / columns - 2}%` } : null,
              stacked && styles.stacked,
              active && styles.active,
            ]}
          >
            {o.dot ? <View style={[styles.dot, { backgroundColor: o.dot }]} /> : null}
            {o.icon ? (
              <Feather name={o.icon} size={stacked ? 18 : 15} color={active ? colors.primary : colors.muted} />
            ) : null}
            <Text
              style={[styles.label, stacked && styles.stackedLabel, active && { color: colors.primary }]}
              numberOfLines={1}
              adjustsFontSizeToFit
            >
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  stacked: { flexDirection: 'column', justifyContent: 'center', gap: 6, minHeight: 68, paddingHorizontal: 4 },
  stackedLabel: { fontSize: 12, textAlign: 'center' },
  active: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
  dot: { width: 8, height: 8, borderRadius: 4 },
  label: { fontFamily: fonts.semibold, fontSize: 13, color: colors.label },
});
