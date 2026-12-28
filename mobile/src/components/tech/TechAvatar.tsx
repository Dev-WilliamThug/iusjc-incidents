import { Image, StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../../theme';
import { useAvatarViewModel } from '../../viewmodels/useAvatarViewModel';

/** Avatar : la photo de profil si elle existe, sinon les initiales. */
export function TechAvatar({ initials, size, ring = colors.background }: { initials: string; size: number; ring?: string }) {
  const { photo } = useAvatarViewModel();
  const radius = Math.round(size * 0.32);
  return (
    <View style={[styles.box, { width: size, height: size, borderRadius: radius }]}>
      {photo ? (
        <Image source={{ uri: photo }} style={{ width: size, height: size, borderRadius: radius }} />
      ) : (
        <Text style={[styles.initials, { fontSize: Math.round(size * 0.32) }]}>{initials}</Text>
      )}
      <View style={[styles.dot, { borderColor: ring }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { backgroundColor: colors.navy, alignItems: 'center', justifyContent: 'center' },
  initials: { fontFamily: fonts.bold, color: '#fff' },
  dot: {
    position: 'absolute',
    right: -3,
    bottom: -3,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: colors.success,
    borderWidth: 2,
  },
});
