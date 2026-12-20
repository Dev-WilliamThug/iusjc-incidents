import { Text } from 'react-native';
import { Button } from '../../../components/Button';
import { Screen } from '../../../components/Screen';
import { useAuthStore } from '../../../stores/auth.store';
import { type } from '../../../theme';

export default function StudentProfile() {
  const { user, signOut } = useAuthStore();
  return (
    <Screen eyebrow="Compte & préférences" title="Mon profil">
      <Text style={type.body}>{user?.name}</Text>
      <Button label="Se déconnecter" icon="log-out" variant="secondary" onPress={signOut} />
    </Screen>
  );
}
