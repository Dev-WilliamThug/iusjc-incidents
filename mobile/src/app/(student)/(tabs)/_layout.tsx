import { Tabs } from 'expo-router';
import { floatingTabsOptions, tabOptions } from '../../../components/FloatingTabs';
import { useTabBarBottom } from '../../../theme/tabBar';

/** Barre d'onglets flottante de l'étudiant : Accueil, Incidents, Scanner, Profil. */
export default function StudentTabs() {
  const bottom = useTabBarBottom();
  return (
    <Tabs screenOptions={floatingTabsOptions(bottom)}>
      <Tabs.Screen name="index" options={tabOptions('Accueil', 'home')} />
      <Tabs.Screen name="incidents" options={tabOptions('Incidents', 'file-text')} />
      <Tabs.Screen name="scanner" options={tabOptions('Scanner', 'maximize')} />
      <Tabs.Screen name="profile" options={tabOptions('Profil', 'user')} />
    </Tabs>
  );
}
