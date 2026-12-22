import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState } from '../../../components/EmptyState';
import { IncidentCard } from '../../../components/IncidentCard';
import { ScreenHeader } from '../../../components/ScreenHeader';
import { colors, fonts, type } from '../../../theme';
import { useStudentDetailViewModel } from '../../../viewmodels/useStudentDetailViewModel';

/** Fiche étudiant consultée par le responsable : informations + désactivation du compte. */
export default function StudentDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const vm = useStudentDetailViewModel(Number(id));

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <ScreenHeader eyebrow="Fiche étudiant" title={vm.student?.name ?? 'Étudiant'} />
      </View>

      {vm.loading ? (
        <ActivityIndicator color={colors.primary} style={{ marginTop: 40 }} />
      ) : !vm.student ? (
        <EmptyState icon="user-x" title="Étudiant introuvable" text="Ce compte n’existe pas ou n’est plus accessible." />
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          {/* Identité */}
          <View style={styles.identity}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{vm.initials}</Text>
            </View>
            <Text style={styles.name}>{vm.student.name}</Text>
            <Text style={styles.role}>Étudiant résident</Text>
            <View style={[styles.badge, vm.student.active ? styles.badgeOn : styles.badgeOff]}>
              <View style={[styles.dot, { backgroundColor: vm.student.active ? colors.success : colors.muted }]} />
              <Text style={[styles.badgeText, { color: vm.student.active ? colors.success : colors.muted }]}>
                {vm.student.active ? 'Compte actif' : 'Compte désactivé'}
              </Text>
            </View>
          </View>

          {/* Informations */}
          <Text style={styles.sectionLabel}>Informations</Text>
          <View style={styles.group}>
            <InfoRow icon="hash" label="Matricule" value={vm.student.matricule} />
            <InfoRow icon="home" label={vm.roomLabel} value={vm.roomDetail} last />
          </View>

          {/* Signalements */}
          <Text style={styles.sectionLabel}>Signalements</Text>
          <View style={styles.stats}>
            <Stat value={vm.stats.total} label="Au total" />
            <Stat value={vm.stats.open} label="Ouverts" color="#B66D00" divider />
            <Stat value={vm.stats.resolved} label="Résolus" color={colors.success} divider />
          </View>

          {vm.incidents.length > 0 ? (
            <View style={styles.list}>
              {vm.incidents.map((incident, i) => (
                <IncidentCard
                  key={incident.clientUuid}
                  incident={incident}
                  last={i === vm.incidents.length - 1}
                  onPress={() => router.push(`/(manager)/incident/${incident.clientUuid}`)}
                />
              ))}
            </View>
          ) : (
            <View style={styles.none}>
              <Text style={type.body}>Aucun signalement pour cet étudiant.</Text>
            </View>
          )}

          {/* Seule action proposée : désactiver le compte */}
          {vm.student.active ? (
            <Pressable
              onPress={vm.deactivate}
              accessibilityRole="button"
              style={({ pressed }) => [styles.deactivate, pressed && { opacity: 0.8 }]}
            >
              <Feather name="user-x" size={18} color={colors.danger} />
              <Text style={styles.deactivateText}>Désactiver le compte</Text>
            </Pressable>
          ) : null}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

function InfoRow({
  icon,
  label,
  value,
  last,
}: {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  value: string;
  last?: boolean;
}) {
  return (
    <View style={[styles.row, !last && styles.rowDivider]}>
      <View style={styles.rowIcon}>
        <Feather name={icon} size={17} color={colors.navy} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.rowLabel}>{label}</Text>
        <Text style={styles.rowValue}>{value}</Text>
      </View>
    </View>
  );
}

function Stat({ value, label, color, divider }: { value: number; label: string; color?: string; divider?: boolean }) {
  return (
    <View style={[styles.stat, divider && styles.statDivider]}>
      <Text style={[styles.statValue, color ? { color } : null]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 8 },
  content: { padding: 20, paddingTop: 8, gap: 14, paddingBottom: 40 },
  identity: {
    alignItems: 'center',
    gap: 4,
    paddingVertical: 22,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 22,
    backgroundColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  avatarText: { fontFamily: fonts.bold, fontSize: 22, color: '#fff' },
  name: { fontFamily: fonts.bold, fontSize: 20, color: colors.text },
  role: { fontFamily: fonts.medium, fontSize: 13, color: colors.muted },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 10,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  badgeOn: { backgroundColor: colors.successLight },
  badgeOff: { backgroundColor: colors.input },
  dot: { width: 7, height: 7, borderRadius: 4 },
  badgeText: { fontFamily: fonts.bold, fontSize: 12 },
  sectionLabel: { ...StyleSheet.flatten(type.eyebrow), marginTop: 6 },
  group: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    overflow: 'hidden',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 14 },
  rowDivider: { borderBottomWidth: 1, borderBottomColor: colors.border },
  rowIcon: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: '#F1F4F8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowLabel: { fontFamily: fonts.semibold, fontSize: 14, color: colors.text },
  rowValue: { fontFamily: fonts.regular, fontSize: 13, color: colors.muted, marginTop: 2 },
  stats: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    paddingVertical: 14,
  },
  stat: { flex: 1, alignItems: 'center', gap: 4, paddingHorizontal: 6 },
  statDivider: { borderLeftWidth: 1, borderLeftColor: colors.border },
  statValue: { fontFamily: fonts.extrabold, fontSize: 22, color: colors.text },
  statLabel: { fontFamily: fonts.medium, fontSize: 11, color: colors.muted, textAlign: 'center' },
  list: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    overflow: 'hidden',
  },
  none: { backgroundColor: colors.input, borderRadius: 14, padding: 14 },
  deactivate: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    height: 54,
    marginTop: 10,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#FBD5D5',
    backgroundColor: colors.dangerLight,
  },
  deactivateText: { fontFamily: fonts.bold, fontSize: 15, color: colors.danger },
});
