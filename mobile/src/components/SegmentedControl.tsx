import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../theme';

interface Props<T extends string> {
  options: { key: T; label: string; count?: number }[];
  value: T;
  onChange: (value: T) => void;
}

/** Sélecteur à segments (ex. Étudiants | Techniciens), segment actif en blanc sur fond gris. */
export function SegmentedControl<T extends string>({ options, value, onChange }: Props<T>) {
  return (
    <View style={styles.wrap} accessibilityRole="tablist">
      {options.map((o) => {
        const active = o.key === value;
        return (
          <Pressable
            key={o.key}
            onPress={() => onChange(o.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            aria-selected={active}
            style={[styles.segment, active && styles.active]}
          >
            <Text style={[styles.label, active && styles.activeLabel]}>{o.label}</Text>
            {o.count !== undefined ? (
              <View style={[styles.count, active && styles.activeCount]}>
                <Text style={[styles.countText, active && { color: colors.primary }]}>{o.count}</Text>
              </View>
            ) : null}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', backgroundColor: '#EEF1F5', borderRadius: 14, padding: 4 },
  segment: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 40,
    borderRadius: 11,
  },
  active: {
    backgroundColor: colors.surface,
    shadowColor: colors.navy,
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  label: { fontFamily: fonts.semibold, fontSize: 14, color: colors.muted },
  activeLabel: { color: colors.text },
  count: { minWidth: 22, paddingHorizontal: 6, height: 20, borderRadius: 10, backgroundColor: '#E2E7EE', alignItems: 'center', justifyContent: 'center' },
  activeCount: { backgroundColor: colors.primaryLight },
  countText: { fontFamily: fonts.bold, fontSize: 11, color: colors.muted },
});
