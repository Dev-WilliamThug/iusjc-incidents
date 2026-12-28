
import { Tabs } from 'expo-router';
import { floatingTabsOptions, tabOptions } from '../../../components/FloatingTabs';
import { useTabBarBottom } from '../../../theme/tabBar';

/** Navigation principale de l'espace technicien. */
export default function TechnicianTabs() {
  const bottom = useTabBarBottom();

  return (
    <Tabs screenOptions={floatingTabsOptions(bottom, true)}>
      <Tabs.Screen name="index" options={tabOptions('Accueil', 'home')} />
      <Tabs.Screen name="interventions" options={tabOptions('Interventions', 'clipboard')} />
      <Tabs.Screen name="scanner" options={tabOptions('Scanner', 'maximize')} />
      <Tabs.Screen name="historique" options={tabOptions('Historique', 'clock')} />
      <Tabs.Screen name="profile" options={tabOptions('Profil', 'user')} />
    </Tabs>
  );
}
