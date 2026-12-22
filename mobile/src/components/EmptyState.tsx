import { Feather } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts, type } from '../theme';

/** Message affiché quand une liste est vide (aucun résultat, aucun élément…). */
export function EmptyState({ icon, title, text }: { icon: keyof typeof Feather.glyphMap; title: string; text: string }) {
  return (
    <View style={styles.empty}>
      <View style={styles.icon}>
        <Feather name={icon} size={24} color={colors.muted} />
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={[type.body, { textAlign: 'center' }]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  empty: { alignItems: 'center', gap: 8, paddingVertical: 48, paddingHorizontal: 24 },
  icon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: colors.input,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  title: { fontFamily: fonts.bold, fontSize: 16, color: colors.text },
});
