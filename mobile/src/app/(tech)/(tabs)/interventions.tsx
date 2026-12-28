
import { useEffect, useMemo } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Screen } from '../../../components/Screen';
import { useAuthStore } from '../../../stores/auth.store';
import { useIncidentsStore } from '../../../stores/incidents.store';
import { colors } from '../../../theme/colors';

const stageLabels: Record<string, string> = {
  new: 'Nouveau',
  assigned: 'Affectée',
  in_progress: 'En cours',
  resolved: 'Résolue',
  closed: 'Clôturée',
};

export default function Interventions() {
  const user = useAuthStore((state) => state.user);
  const { items, loading, loadedAt, load, error } = useIncidentsStore();

  useEffect(() => {
    if (user && !loadedAt) {
      load(user);
    }
  }, [user, loadedAt, load]);

  const myIncidents = useMemo(
    () => items.filter((incident) => incident.technicianId === user?.id),
    [items, user?.id],
  );

  return (
    <Screen>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.container}
      >
        <Text style={styles.title}>Mes interventions</Text>
        <Text style={styles.subtitle}>
          Retrouvez ici les interventions qui vous sont affectées.
        </Text>

        <Text style={styles.count}>
          {myIncidents.length} intervention(s)
        </Text>

        {loading && myIncidents.length === 0 ? (
          <ActivityIndicator size="large" color={colors.primary} />
        ) : error ? (
          <Text style={styles.error}>{error}</Text>
        ) : myIncidents.length === 0 ? (
          <Text style={styles.empty}>
            Aucune intervention ne vous est affectée pour le moment.
          </Text>
        ) : (
          myIncidents.map((incident) => (
            <View key={incident.clientUuid} style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.reference}>{incident.reference}</Text>
                <Text style={styles.status}>
                  {stageLabels[incident.stage] ?? incident.stage}
                </Text>
              </View>

              <Text style={styles.name}>{incident.name}</Text>

              <Text style={styles.detail}>
                Salle : {incident.roomName}
              </Text>

              <Text style={styles.detail}>
                Priorité : {incident.priority}
              </Text>
            </View>
          ))
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingBottom: 110,
    gap: 15,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.navy,
  },
  subtitle: {
    fontSize: 14,
    color: colors.label,
  },
  count: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.primary,
  },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 13,
    padding: 15,
    gap: 10,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  reference: {
    color: colors.primary,
    fontWeight: '700',
  },
  status: {
    color: colors.success,
    fontSize: 12,
    fontWeight: '600',
  },
  name: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
  },
  detail: {
    fontSize: 13,
    color: colors.label,
  },
  empty: {
    padding: 16,
    backgroundColor: colors.input,
    color: colors.muted,
    borderRadius: 10,
  },
  error: {
    color: colors.danger,
  },
});
