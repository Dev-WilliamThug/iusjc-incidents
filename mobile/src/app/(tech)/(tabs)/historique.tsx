
import { useEffect } from 'react';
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

export default function TechnicianHistory() {
  const user = useAuthStore((state) => state.user);
  const items = useIncidentsStore((state) => state.items);
  const loading = useIncidentsStore((state) => state.loading);
  const loadedAt = useIncidentsStore((state) => state.loadedAt);
  const load = useIncidentsStore((state) => state.load);

  useEffect(() => {
    if (user && !loadedAt) {
      load(user);
    }
  }, [user, loadedAt, load]);

  const history = items.filter(
    (incident) =>
      incident.technicianId === user?.id &&
      (incident.stage === 'resolved' || incident.stage === 'closed'),
  );

  return (
    <Screen eyebrow="ESPACE TECHNICIEN" title="Historique">
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <Text style={styles.description}>
          Retrouvez les interventions que vous avez terminées.
        </Text>

        {loading ? (
          <ActivityIndicator color={colors.primary} size="large" />
        ) : history.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>
              Aucun historique disponible
            </Text>
            <Text style={styles.emptyText}>
              Vos interventions résolues ou clôturées apparaîtront ici.
            </Text>
          </View>
        ) : (
          history.map((incident) => (
            <View key={incident.clientUuid} style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.reference}>
                  {incident.reference}
                </Text>

                <View
                  style={[
                    styles.badge,
                    incident.stage === 'closed'
                      ? styles.closed
                      : styles.resolved,
                  ]}
                >
                  <Text style={styles.badgeText}>
                    {incident.stage === 'closed'
                      ? 'Clôturée'
                      : 'Résolue'}
                  </Text>
                </View>
              </View>

              <Text style={styles.name}>{incident.name}</Text>

              <Text style={styles.location}>
                {incident.roomName}
              </Text>

              <Text style={styles.date}>
                Mise à jour :{' '}
                {new Date(incident.updatedAt).toLocaleDateString('fr-FR')}
              </Text>
            </View>
          ))
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingBottom: 24,
    gap: 14,
  },
  description: {
    color: colors.label,
    fontSize: 14,
    marginBottom: 4,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    gap: 9,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  reference: {
    color: colors.label,
    fontSize: 12,
    fontWeight: '600',
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  resolved: {
    backgroundColor: colors.successLight,
  },
  closed: {
    backgroundColor: colors.primaryLight,
  },
  badgeText: {
    color: colors.text,
    fontSize: 11,
    fontWeight: '600',
  },
  name: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
  },
  location: {
    color: colors.label,
    fontSize: 13,
  },
  date: {
    color: colors.muted,
    fontSize: 12,
  },
  empty: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 24,
    gap: 8,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
  },
  emptyText: {
    color: colors.label,
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 20,
  },
});
