import { Feather } from '@expo/vector-icons';
import { StyleSheet, View, type ColorValue } from 'react-native';
import { colors, fonts } from '../theme';
import { TAB_BAR } from '../theme/tabBar';

type Icon = keyof typeof Feather.glyphMap;

/** Options d'un onglet : libellé + icône posée sur une pastille bleu clair quand il est actif. */
export const tabOptions = (title: string, icon: Icon) => ({
  title,
  tabBarAccessibilityLabel: title,
  tabBarIcon: ({ color, focused }: { color: ColorValue; focused: boolean }) => (
    <View style={[styles.iconPill, focused && styles.iconPillActive]}>
      <Feather name={icon} size={20} color={color as string} />
    </View>
  ),
});

/**
 * Options communes de la barre d'onglets flottante (coins arrondis, ombre, décollée des bords).
 * `compact` : libellés plus petits, pour 5 onglets (« Techniciens », « Équipements » tiennent en entier).
 */
export const floatingTabsOptions = (bottom: number, compact = false) => ({
  headerShown: false,
  tabBarActiveTintColor: colors.primary,
  tabBarInactiveTintColor: colors.eyebrow,
  tabBarLabelStyle: [styles.label, compact && styles.labelCompact],
  tabBarItemStyle: styles.item,
  tabBarStyle: [styles.bar, { bottom }],
  sceneStyle: { backgroundColor: colors.background },
});

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    // La bibliothèque d'onglets impose sa propre position gauche/droite selon la plateforme :
    // on occupe toute la largeur puis on décolle la barre des bords avec des marges.
    left: 0,
    right: 0,
    marginHorizontal: TAB_BAR.margin,
    height: TAB_BAR.height,
    paddingTop: 8,
    paddingBottom: 8,
    borderRadius: TAB_BAR.radius,
    borderTopWidth: 0,
    backgroundColor: colors.surface,
    shadowColor: colors.navy,
    shadowOpacity: 0.14,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 12,
  },
  item: { height: TAB_BAR.height - 16, paddingVertical: 0 },
  label: { fontFamily: fonts.semibold, fontSize: 11, lineHeight: 15, marginTop: 2 },
  labelCompact: { fontSize: 9.5, letterSpacing: -0.2 },
  iconPill: { width: 46, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  iconPillActive: { backgroundColor: colors.primaryLight },
});
