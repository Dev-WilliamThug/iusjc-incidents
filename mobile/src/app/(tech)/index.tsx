import { Text } from 'react-native';
import { Button } from '../../components/Button';
import { Screen } from '../../components/Screen';
import { useAuthStore } from '../../stores/auth.store';

export default function Home() {
  const { user, signOut } = useAuthStore();
  return (
    <Screen title="Mes interventions">
      <Text>Bonjour {user?.name}.</Text>
      <Text>Incidents qui vous sont affectés : accepter, traiter, résoudre.</Text>
      <Button label="Se déconnecter" variant="secondary" onPress={signOut} />
    </Screen>
  );
}
