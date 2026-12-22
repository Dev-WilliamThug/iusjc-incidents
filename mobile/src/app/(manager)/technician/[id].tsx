import { router, useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState } from '../../../components/EmptyState';
import { IncidentCard } from '../../../components/IncidentCard';
import { ScreenHeader } from '../../../components/ScreenHeader';
import { colors, fonts, type } from '../../../theme';
import { useTechnicianDetailViewModel } from '../../../viewmodels/useTechnicianDetailViewModel';

/** Fiche d'un technicien : charge actuelle et interventions récentes. */
export default function TechnicianDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const vm = useTechnicianDetailViewModel(Number(id));

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <ScreenHeader eyebrow="Fiche technicien" title={vm.technician?.name ?? 'Technicien'} />
      </View>

      {vm.loading ? (
        <ActivityIndicator color={colors.primary} style={{ marginTop: 40 }} />
      ) : !vm.technician ? (
        <EmptyState icon="user-x" title="Technicien introuvable" text="Ce compte n’existe plus ou n’est plus actif." />
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.identity}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{vm.initials}</Text>
            </View>
            <View style={styles.stats}>
              <Stat value={vm.open.length} label="En cours" />
              <Stat value={vm.urgentCount} label="Urgents" />
              <Stat value={vm.resolvedCount} label="Résolus (30 j)" />
            </View>
          </View>

          <Text style={styles.sectionTitle}>Interventions en cours</Text>
          {vm.open.length > 0 ? (
            <View style={styles.list}>
              {vm.open.map((incident, i) => (
                <IncidentCard
                  key={incident.clientUuid}
                  incident={incident}
                  last={i === vm.open.length - 1}
                  onPress={() => router.push(`/(manager)/incident/${incident.clientUuid}`)}
                />
              ))}
            </View>
          ) : (
            <View style={styles.free}>
              <Text style={type.body}>Aucune intervention en cours : ce technicien est disponible.</Text>
            </View>
          )}

          {vm.done.length > 0 ? (
            <>
              <Text style={styles.sectionTitle}>Dernières interventions terminées</Text>
              <View style={styles.list}>
                {vm.done.map((incident, i) => (
                  <IncidentCard
                    key={incident.clientUuid}
                    incident={incident}
                    last={i === vm.done.length - 1}
                    onPress={() => router.push(`/(manager)/incident/${incident.clientUuid}`)}
                  />
                ))}
              </View>
            </>
          ) : null}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 8 },
  content: { padding: 20, paddingTop: 8, gap: 14, paddingBottom: 40 },
  identity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    backgroundColor: colors.navy,
    borderRadius: 20,
    padding: 18,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontFamily: fonts.bold, fontSize: 18, color: '#fff' },
  stats: { flex: 1, flexDirection: 'row' },
  stat: { flex: 1, alignItems: 'center', gap: 2 },
  statValue: { fontFamily: fonts.extrabold, fontSize: 22, color: '#fff' },
  statLabel: { fontFamily: fonts.medium, fontSize: 11, color: 'rgba(255,255,255,0.6)', textAlign: 'center' },
  sectionTitle: { fontFamily: fonts.bold, fontSize: 18, color: colors.text, marginTop: 6 },
  list: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    overflow: 'hidden',
  },
  free: {
    backgroundColor: colors.successLight,
    borderRadius: 14,
    padding: 14,
  },
});
