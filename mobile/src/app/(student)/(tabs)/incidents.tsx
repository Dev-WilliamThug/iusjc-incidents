import { Text } from 'react-native';
import { Screen } from '../../../components/Screen';
import { type } from '../../../theme';

export default function StudentIncidents() {
  return (
    <Screen eyebrow="Mes signalements" title="Mes incidents">
      <Text style={type.body}>Liste des incidents (étape suivante).</Text>
    </Screen>
  );
}
