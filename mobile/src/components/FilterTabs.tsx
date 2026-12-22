import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { colors, fonts } from '../theme';

interface Props<T extends string> {
  options: { key: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  counts?: Partial<Record<T, number>>;
}

/** Filtres en pilules défilant horizontalement (actif : fond bleu nuit, comme la maquette). */
export function FilterTabs<T extends string>({ options, value, onChange, counts }: Props<T>) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      {options.map((o) => {
        const active = o.key === value;
        const count = counts?.[o.key];
        return (
          <Pressable
            key={o.key}
            onPress={() => onChange(o.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            aria-selected={active}
            style={[styles.pill, active && styles.active]}
          >
            <Text style={[styles.label, active && styles.activeLabel]}>
              {o.label}
              {count !== undefined ? ` · ${count}` : ''}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { gap: 8 },
  pill: {
    paddingHorizontal: 16,
    height: 38,
    justifyContent: 'center',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  active: { backgroundColor: colors.navy, borderColor: colors.navy },
  label: { fontFamily: fonts.semibold, fontSize: 13, color: colors.label },
  activeLabel: { color: '#fff' },
});
