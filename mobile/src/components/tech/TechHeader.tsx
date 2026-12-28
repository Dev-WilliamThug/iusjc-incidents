import { StyleSheet, Text, View } from 'react-native';
import { type } from '../../theme';
import { TechAvatar } from './TechAvatar';

/** En-tête des onglets technicien : surtitre, grand titre et avatar. */
export function TechHeader({ eyebrow, title, initial }: { eyebrow: string; title: string; initial: string }) {
  return (
    <View style={styles.row}>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={type.eyebrow}>{eyebrow}</Text>
        <Text style={type.h1}>{title}</Text>
      </View>
      <TechAvatar initials={initial} size={44} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
});
