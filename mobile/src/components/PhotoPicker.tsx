import { Feather } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { Alert, Image, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../theme';

interface Props {
  photos: string[];
  onChange: (photos: string[]) => void;
  max?: number;
}

const PICK_OPTIONS: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 0.6 };

/** Ajout de photos (appareil photo ou galerie) avec aperçu et suppression. */
export function PhotoPicker({ photos, onChange, max = 3 }: Props) {
  const add = (uri?: string) => {
    if (uri) onChange([...photos, uri].slice(0, max));
  };

  const fromCamera = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Caméra', "L'accès à la caméra est nécessaire pour photographier l'incident.");
      return;
    }
    const res = await ImagePicker.launchCameraAsync(PICK_OPTIONS);
    if (!res.canceled) add(res.assets[0]?.uri);
  };

  const fromLibrary = async () => {
    const res = await ImagePicker.launchImageLibraryAsync(PICK_OPTIONS);
    if (!res.canceled) add(res.assets[0]?.uri);
  };

  const choose = () => {
    if (Platform.OS === 'web') return fromLibrary();
    Alert.alert('Ajouter une photo', undefined, [
      { text: 'Appareil photo', onPress: fromCamera },
      { text: 'Galerie', onPress: fromLibrary },
      { text: 'Annuler', style: 'cancel' },
    ]);
  };

  return (
    <View style={styles.wrap}>
      {photos.length < max ? (
        <Pressable onPress={choose} accessibilityRole="button" style={styles.add}>
          <View style={styles.addIcon}>
            <Feather name="camera" size={18} color={colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.addTitle}>Ajouter des photos</Text>
            <Text style={styles.addHint}>
              Appareil photo ou galerie · {photos.length}/{max}
            </Text>
          </View>
          <Feather name="plus" size={20} color={colors.primary} />
        </Pressable>
      ) : null}

      {photos.length > 0 ? (
        <View style={styles.grid}>
          {photos.map((uri) => (
            <View key={uri} style={styles.thumbWrap}>
              <Image source={{ uri }} style={styles.thumb} accessibilityLabel="Photo de l'incident" />
              <Pressable
                onPress={() => onChange(photos.filter((p) => p !== uri))}
                accessibilityRole="button"
                accessibilityLabel="Retirer la photo"
                hitSlop={8}
                style={styles.remove}
              >
                <Feather name="x" size={14} color="#fff" />
              </Pressable>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 12 },
  add: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.primary,
    backgroundColor: colors.surface,
  },
  addIcon: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addTitle: { fontFamily: fonts.bold, fontSize: 14, color: colors.text },
  addHint: { fontFamily: fonts.regular, fontSize: 12, color: colors.muted, marginTop: 2 },
  grid: { flexDirection: 'row', gap: 10 },
  thumbWrap: { width: 90, height: 90 },
  thumb: { width: 90, height: 90, borderRadius: 12, backgroundColor: colors.input },
  remove: {
    position: 'absolute',
    top: -6,
    right: -6,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
