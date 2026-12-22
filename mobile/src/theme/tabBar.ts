import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** Dimensions de la barre d'onglets flottante. */
export const TAB_BAR = { height: 68, margin: 16, radius: 26 };

/** Écart entre le bas de l'écran et la barre flottante (zone système comprise). */
export function useTabBarBottom() {
  const insets = useSafeAreaInsets();
  return Math.max(insets.bottom, 8) + 8;
}

/**
 * Espace à réserver en bas des écrans à onglets : la barre flotte au-dessus du contenu,
 * sans cette marge les derniers éléments seraient cachés.
 */
export function useTabBarSpace() {
  return useTabBarBottom() + TAB_BAR.height + 16;
}
