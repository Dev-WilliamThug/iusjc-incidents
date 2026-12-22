import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { colors, fonts } from '../theme';

export interface DonutSlice {
  value: number;
  color: string;
}

interface Props {
  slices: DonutSlice[];
  size?: number;
  thickness?: number;
  centerValue: string;
  centerLabel: string;
}

/** Anneau de répartition (catégories) avec le total au centre. */
export function DonutChart({ slices, size = 132, thickness = 18, centerValue, centerLabel }: Props) {
  const r = (size - thickness) / 2;
  const circumference = 2 * Math.PI * r;
  const total = slices.reduce((s, x) => s + x.value, 0) || 1;
  // Longueur et point de départ de chaque arc, calculés avant le rendu.
  const arcs = slices.map((s, i) => {
    const length = (s.value / total) * circumference;
    const start = slices.slice(0, i).reduce((sum, x) => sum + (x.value / total) * circumference, 0);
    return { color: s.color, length, start };
  });
  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} style={{ transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={colors.input} strokeWidth={thickness} fill="none" />
        {arcs.map((a, i) => (
          <Circle
            key={i}
            cx={size / 2}
            cy={size / 2}
            r={r}
            stroke={a.color}
            strokeWidth={thickness}
            fill="none"
            strokeDasharray={`${Math.max(a.length - 2, 0)} ${circumference}`}
            strokeDashoffset={-a.start}
          />
        ))}
      </Svg>
      <View style={[StyleSheet.absoluteFill, styles.center]}>
        <Text style={styles.value}>{centerValue}</Text>
        <Text style={styles.label}>{centerLabel}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
  value: { fontFamily: fonts.extrabold, fontSize: 24, color: colors.text },
  label: { fontFamily: fonts.medium, fontSize: 11, color: colors.muted },
});
