import { Feather } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import type { IncidentStage } from '../models';
import { STAGES } from '../models/labels';
import { colors, fonts } from '../theme';

/** Progression du workflow : Nouveau → Affecté → En cours → Résolu → Clôturé. */
export function StageTimeline({ stage }: { stage: IncidentStage }) {
  const current = STAGES.findIndex((s) => s.key === stage);
  return (
    <View
      style={styles.row}
      accessible
      accessibilityLabel={`Étape ${current + 1} sur ${STAGES.length} : ${STAGES[current]?.label}`}
    >
      {STAGES.map((s, i) => {
        const done = i <= current;
        return (
          <View key={s.key} style={styles.step}>
            <View style={styles.track}>
              <View style={[styles.line, i === 0 && styles.hidden, i <= current && styles.lineDone]} />
              <View style={[styles.dot, done && styles.dotDone, i === current && styles.dotCurrent]}>
                {done ? <Feather name="check" size={12} color="#fff" /> : null}
              </View>
              <View
                style={[styles.line, i === STAGES.length - 1 && styles.hidden, i < current && styles.lineDone]}
              />
            </View>
            <Text style={[styles.label, done && styles.labelDone]} numberOfLines={1}>
              {s.label}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
  step: { flex: 1, alignItems: 'center', gap: 8 },
  track: { flexDirection: 'row', alignItems: 'center', alignSelf: 'stretch' },
  line: { flex: 1, height: 2, backgroundColor: colors.border },
  lineDone: { backgroundColor: colors.primary },
  hidden: { opacity: 0 },
  dot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotDone: { backgroundColor: colors.primary, borderColor: colors.primary },
  dotCurrent: { shadowColor: colors.primary, shadowOpacity: 0.35, shadowRadius: 6, elevation: 3 },
  label: { fontFamily: fonts.medium, fontSize: 11, color: colors.eyebrow },
  labelDone: { fontFamily: fonts.bold, color: colors.text },
});
