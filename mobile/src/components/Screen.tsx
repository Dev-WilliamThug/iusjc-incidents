import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, type } from '../theme';

export function Screen({ eyebrow, title, children }: { eyebrow?: string; title?: string; children?: ReactNode }) {
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.body}>
        {eyebrow ? <Text style={type.eyebrow}>{eyebrow}</Text> : null}
        {title ? <Text style={type.h1}>{title}</Text> : null}
        {children}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  body: { flex: 1, paddingHorizontal: 20, paddingTop: 16, gap: 12 },
});
