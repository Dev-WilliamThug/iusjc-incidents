import { StyleSheet, Text, View } from 'react-native';
import { fonts } from '../theme';

interface Props {
  values: number[];
  labels?: string[];
  height?: number;
  /** Index de la barre mise en avant (aujourd'hui). */
  highlight?: number;
}

/** Petit histogramme sur fond sombre (activité des 7 derniers jours). */
export function MiniBars({ values, labels, height = 74, highlight }: Props) {
  const max = Math.max(1, ...values);
  return (
    <View style={styles.wrap} accessible accessibilityLabel={`Activité : ${values.join(', ')}`}>
      {values.map((v, i) => (
        <View key={i} style={styles.col}>
          <View style={[styles.track, { height }]}>
            <View
              style={[
                styles.bar,
                { height: Math.max(6, (v / max) * height) },
                i === highlight ? styles.barHighlight : null,
              ]}
            />
          </View>
          {labels ? <Text style={[styles.label, i === highlight && styles.labelHighlight]}>{labels[i]}</Text> : null}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', alignItems: 'flex-end', gap: 6 },
  col: { alignItems: 'center', gap: 6 },
  track: { justifyContent: 'flex-end' },
  bar: { width: 14, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.22)' },
  barHighlight: { backgroundColor: '#5B8CFF' },
  label: { fontFamily: fonts.semibold, fontSize: 10, color: 'rgba(255,255,255,0.45)' },
  labelHighlight: { color: '#fff' },
});
