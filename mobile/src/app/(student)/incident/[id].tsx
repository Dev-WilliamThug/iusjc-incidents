import { router, useLocalSearchParams } from 'expo-router';
import { Text } from 'react-native';
import { Button } from '../../../components/Button';
import { Screen } from '../../../components/Screen';
import { useIncidentsStore } from '../../../stores/incidents.store';
import { type } from '../../../theme';

// Écran provisoire : le détail complet (photo, progression, technicien) est une étape à venir.
export default function IncidentDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const incident = useIncidentsStore((s) => s.items.find((i) => i.clientUuid === id));
  return (
    <Screen eyebrow="Détail du signalement" title={incident ? `Incident ${incident.reference}` : 'Incident'}>
      <Text style={type.body}>{incident?.name ?? 'Incident introuvable.'}</Text>
      <Button label="Retour" variant="secondary" icon="arrow-left" onPress={() => router.back()} />
    </Screen>
  );
}
