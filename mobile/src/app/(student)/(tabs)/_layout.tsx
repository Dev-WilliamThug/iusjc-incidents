import { Feather } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import type { ColorValue } from 'react-native';
import { colors, fonts } from '../../../theme';

type Icon = keyof typeof Feather.glyphMap;

const tab = (title: string, icon: Icon) => ({
  title,
  tabBarIcon: ({ color, size }: { color: ColorValue; size: number }) => (
    <Feather name={icon} size={size - 2} color={color as string} />
  ),
});

/** Barre d'onglets de l'étudiant, reprise de la maquette : Accueil, Incidents, Scanner, Profil. */
export default function StudentTabs() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.eyebrow,
        tabBarLabelStyle: { fontFamily: fonts.semibold, fontSize: 11 },
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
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
