import { Feather } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import type { ColorValue } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts } from '../../../theme';

const options = (title: string, icon: keyof typeof Feather.glyphMap) => ({
  title,
  tabBarIcon: ({ color }: { color: ColorValue }) => <Feather name={icon} size={21} color={color as string} />,
});

/** Onglets du technicien (maquette) : barre blanche fixe en bas, sans pastille. */
export default function TechTabs() {
  const insets = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.eyebrow,
        tabBarLabelStyle: { fontFamily: fonts.semibold, fontSize: 10, lineHeight: 14 },
        tabBarItemStyle: { paddingVertical: 0 },
        tabBarStyle: {
          height: 68 + insets.bottom,
          paddingTop: 10,
          paddingBottom: insets.bottom + 6,
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
        },
        sceneStyle: { backgroundColor: colors.background },
      }}
    >
      <Tabs.Screen name="index" options={options('Accueil', 'home')} />
      <Tabs.Screen name="interventions" options={options('Interventions', 'file-text')} />
      <Tabs.Screen name="historique" options={options('Historique', 'clock')} />
      <Tabs.Screen name="profile" options={options('Profil', 'user')} />
    </Tabs>
  );
}
