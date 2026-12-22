import { Tabs } from 'expo-router';
import { floatingTabsOptions, tabOptions } from '../../../components/FloatingTabs';
import { useTabBarBottom } from '../../../theme/tabBar';

/** Barre d'onglets flottante du responsable (maquette) : Dashboard, Incidents, Cité, Comptes, Profil. */
export default function ManagerTabs() {
  const bottom = useTabBarBottom();
  return (
    <Tabs screenOptions={floatingTabsOptions(bottom, true)}>
      <Tabs.Screen name="index" options={tabOptions('Dashboard', 'bar-chart-2')} />
      <Tabs.Screen name="incidents" options={tabOptions('Incidents', 'file-text')} />
      <Tabs.Screen name="city" options={tabOptions('Cité', 'home')} />
      <Tabs.Screen name="accounts" options={tabOptions('Comptes', 'users')} />
      <Tabs.Screen name="profile" options={tabOptions('Profil', 'user')} />
    </Tabs>
  );
}
