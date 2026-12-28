
import { useEffect, useMemo } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Button } from '../../../components/Button';
import { Screen } from '../../../components/Screen';
import { useAuthStore } from '../../../stores/auth.store';
import { useIncidentsStore } from '../../../stores/incidents.store';
import { colors } from '../../../theme/colors';

const stageLabels: Record<string, string> = {
  new: 'Nouveau',
  assigned: 'Affecté',
  in_progress: 'En cours',
  resolved: 'Résolu',
  closed: 'Clôturé',
};

export default function Home() {
  const user = useAuthStore((state) => state.user);
  const signOut = useAuthStore((state) => state.signOut);

  const { items, loading, loadedAt, load, error } = useIncidentsStore();

  useEffect(() => {
    if (user && !loadedAt) {
      load(user);
    }
  }, [user, loadedAt, load]);

  // On conserve uniquement les interventions du technicien connecté.
  const myIncidents = useMemo(
    () => items.filter((incident) => incident.technicianId === user?.id),
    [items, user?.id],
  );

  const stats = useMemo(
    () => ({
      total: myIncidents.length,
      assigned: myIncidents.filter((i) => i.stage === 'assigned').length,
      inProgress: myIncidents.filter((i) => i.stage === 'in_progress').length,
      resolved: myIncidents.filter(
        (i) => i.stage === 'resolved' || i.stage === 'closed',
      ).length,
    }),
    [myIncidents],
  );

  return (
    <Screen title="Espace technicien">
      <View style={styles.container}>
        <Text style={styles.greeting}>
          Bonjour {user?.name ?? 'Technicien'} !
        </Text>

        <Text style={styles.subtitle}>
          Voici le résumé de vos interventions.
        </Text>

        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{stats.total}</Text>
            <Text style={styles.statLabel}>Total</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{stats.assigned}</Text>
            <Text style={styles.statLabel}>Affectées</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{stats.inProgress}</Text>
            <Text style={styles.statLabel}>En cours</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{stats.resolved}</Text>
            <Text style={styles.statLabel}>Résolues</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Mes interventions</Text>

        {loading && myIncidents.length === 0 ? (
          <ActivityIndicator size="large" color={colors.primary} />
        ) : error ? (
          <Text style={styles.error}>{error}</Text>
        ) : myIncidents.length === 0 ? (
          <Text style={styles.empty}>
            Aucune intervention ne vous est actuellement affectée.
          </Text>
        ) : (
          myIncidents.map((incident) => (
            <View key={incident.clientUuid} style={styles.incidentCard}>
              <View style={styles.cardHeader}>
                <Text style={styles.reference}>{incident.reference}</Text>
                <Text style={styles.status}>
                  {stageLabels[incident.stage] ?? incident.stage}
                </Text>
              </View>

              <Text style={styles.incidentName}>{incident.name}</Text>

              <Text style={styles.location}>
                Salle : {incident.roomName}
              </Text>

              <Text style={styles.priority}>
                Priorité : {incident.priority}
              </Text>
            </View>
          ))
        )}

        <View style={styles.logout}>
          <Button
            label="Se déconnecter"
            variant="secondary"
            onPress={signOut}
          />
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 14,
  },
  greeting: {
    fontSize: 23,
    fontWeight: '700',
    color: colors.text,
  },
  subtitle: {
    fontSize: 14,
    color: colors.label,
  },
  statsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  statCard: {
    width: '48%',
    flexGrow: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 16,
  },
  statNumber: {
    fontSize: 25,
    fontWeight: '700',
    color: colors.primary,
  },
  statLabel: {
    marginTop: 4,
    fontSize: 13,
    color: colors.label,
  },
  sectionTitle: {
    marginTop: 8,
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
  },
  incidentCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 14,
    gap: 8,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 6,
  },
  reference: {
    fontWeight: '700',
    color: colors.primary,
  },
  status: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.success,
  },
  incidentName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  location: {
    fontSize: 13,
    color: colors.label,
  },
  priority: {
    fontSize: 13,
    color: colors.label,
  },
  empty: {
    padding: 16,
    color: colors.muted,
    backgroundColor: colors.input,
    borderRadius: 10,
  },
  error: {
    color: colors.danger,
  },
  logout: {
    marginTop: 12,
  },
});
