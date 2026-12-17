import { Text } from 'react-native';
import { Button } from '../../components/Button';
import { Screen } from '../../components/Screen';
import { useAuthStore } from '../../stores/auth.store';

export default function Home() {
  const { user, signOut } = useAuthStore();
  return (
    <Screen title="Tableau de bord">
      <Text>Bonjour {user?.name}.</Text>
      <Text>Affecter les incidents, suivre les interventions et les statistiques.</Text>
      <Button label="Se déconnecter" variant="secondary" onPress={signOut} />
    </Screen>
  );
}
