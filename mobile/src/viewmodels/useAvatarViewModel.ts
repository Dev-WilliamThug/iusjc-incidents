import * as ImagePicker from 'expo-image-picker';
import { useEffect, useState } from 'react';
import { useAuthStore } from '../stores/auth.store';
import { useAvatarStore } from '../stores/avatar.store';

const OPTIONS: ImagePicker.ImagePickerOptions = {
  mediaTypes: ['images'],
  allowsEditing: true,
  aspect: [1, 1],
  quality: 0.3,
  base64: true,
};

/** Photo de profil : lecture, choix (galerie ou appareil photo) et suppression. */
export function useAvatarViewModel() {
  const id = useAuthStore((s) => s.user?.id);
  const userId = id === undefined ? undefined : String(id);
  const photo = useAvatarStore((s) => (userId ? s.photos[userId] : null)) ?? null;
  const { load, save } = useAvatarStore();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (userId) load(userId);
  }, [userId, load]);

  const pick = async (source: 'camera' | 'library') => {
    if (!userId) return;
    setError(null);
    try {
      if (source === 'camera') {
        const permission = await ImagePicker.requestCameraPermissionsAsync();
        if (!permission.granted) {
          setError('Autorisez la caméra pour prendre une photo.');
          return;
        }
      }
      const result =
        source === 'camera'
          ? await ImagePicker.launchCameraAsync(OPTIONS)
          : await ImagePicker.launchImageLibraryAsync(OPTIONS);
      const asset = result.canceled ? null : result.assets[0];
      if (asset?.base64) await save(userId, `data:${asset.mimeType ?? 'image/jpeg'};base64,${asset.base64}`);
    } catch {
      setError('Impossible d’enregistrer cette photo.');
    }
  };

  return { photo, error, pick, remove: () => userId && save(userId, null) };
}
