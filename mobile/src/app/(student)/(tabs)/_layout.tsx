import { Feather } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { StyleSheet, View, type ColorValue } from 'react-native';
import { colors, fonts } from '../../../theme';
import { TAB_BAR, useTabBarBottom } from '../../../theme/tabBar';

type Icon = keyof typeof Feather.glyphMap;

const tab = (title: string, icon: Icon) => ({
  title,
  tabBarAccessibilityLabel: title,
  // Onglet actif : l'icône est posée sur une pastille bleu clair.
  tabBarIcon: ({ color, focused }: { color: ColorValue; focused: boolean }) => (
    <View style={[styles.iconPill, focused && styles.iconPillActive]}>
      <Feather name={icon} size={20} color={color as string} />
    </View>
  ),
});

/** Barre d'onglets flottante de l'étudiant : Accueil, Incidents, Scanner, Profil. */
export default function StudentTabs() {
  const bottom = useTabBarBottom();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.eyebrow,
        tabBarLabelStyle: styles.label,
        tabBarItemStyle: styles.item,
        tabBarStyle: [styles.bar, { bottom }],
        sceneStyle: { backgroundColor: colors.background },
      }}
    >
      <Tabs.Screen name="index" options={tab('Accueil', 'home')} />
      <Tabs.Screen name="incidents" options={tab('Incidents', 'file-text')} />
      <Tabs.Screen name="scanner" options={tab('Scanner', 'maximize')} />
      <Tabs.Screen name="profile" options={tab('Profil', 'user')} />
    </Tabs>
  );
}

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
    // Ombre douce : la barre semble posée au-dessus du contenu.
    shadowColor: colors.navy,
    shadowOpacity: 0.14,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 12,
  },
  item: { height: TAB_BAR.height - 16, paddingVertical: 0 },
  label: { fontFamily: fonts.semibold, fontSize: 11, lineHeight: 15, marginTop: 2 },
  iconPill: { width: 50, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  iconPillActive: { backgroundColor: colors.primaryLight },
});
