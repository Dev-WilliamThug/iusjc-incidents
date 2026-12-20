import { Text } from 'react-native';
import { Screen } from '../../../components/Screen';
import { type } from '../../../theme';

export default function StudentScanner() {
  return (
    <Screen eyebrow="Scanner QR" title="Identifier un équipement">
      <Text style={type.body}>Scanner de QR Code (étape suivante).</Text>
    </Screen>
  );
}
