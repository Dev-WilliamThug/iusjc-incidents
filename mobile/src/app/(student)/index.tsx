import { Text } from 'react-native';
import { Button } from '../../components/Button';
import { Screen } from '../../components/Screen';
import { useAuthStore } from '../../stores/auth.store';

export default function Home() {
  const { user, signOut } = useAuthStore();
  return (
    <Screen title="Mes incidents">
      <Text>Bonjour {user?.name}.</Text>
      <Text>Déclarer un incident, scanner un QR Code et suivre vos déclarations.</Text>
      <Button label="Se déconnecter" variant="secondary" onPress={signOut} />
    </Screen>
  );
}
