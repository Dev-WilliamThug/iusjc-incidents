import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts, type } from '../../theme';

/** En-tête des onglets technicien : surtitre, grand titre et avatar avec point « en ligne ». */
export function TechHeader({ eyebrow, title, initial }: { eyebrow: string; title: string; initial: string }) {
  return (
    <View style={styles.row}>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={type.eyebrow}>{eyebrow}</Text>
        <Text style={type.h1}>{title}</Text>
      </View>
      <View style={styles.avatar}>
        <Text style={styles.initial}>{initial}</Text>
        <View style={styles.dot} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initial: { fontFamily: fonts.bold, fontSize: 15, color: '#fff' },
  dot: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.success,
    borderWidth: 2,
    borderColor: colors.background,
  },
});
