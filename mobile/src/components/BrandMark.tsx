import { Feather } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../theme';

/** Logo SJI FIX : clé à molette dans un carré bleu nuit + nom en deux lignes. */
export function BrandMark() {
  return (
    <View style={styles.row} accessibilityRole="header" accessibilityLabel="SJI FIX">
      <View style={styles.badge}>
        <Feather name="tool" size={22} color="#fff" />
      </View>
      <View>
        <Text style={styles.name}>SJI</Text>
        <Text style={styles.suffix}>FIX</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  badge: {
    width: 50,
    height: 50,
    borderRadius: 16,
    backgroundColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.navy,
    shadowOpacity: 0.2,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 5 },
    elevation: 5,
  },
  name: { fontFamily: fonts.extrabold, fontSize: 20, letterSpacing: 1, color: colors.navy },
  suffix: { fontFamily: fonts.extrabold, fontSize: 11, letterSpacing: 4, color: colors.primary },
});
