import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, type } from '../theme';

/** Carte blanche numérotée du formulaire (« 1 · LOCALISATION »). */
export function FormSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.card}>
      <Text style={type.eyebrow}>{title}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    padding: 16,
    gap: 14,
  },
});
