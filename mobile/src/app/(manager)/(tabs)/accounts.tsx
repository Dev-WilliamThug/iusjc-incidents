import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState } from '../../../components/EmptyState';
import { SearchBar } from '../../../components/SearchBar';
import { SegmentedControl } from '../../../components/SegmentedControl';
import { colors, fonts, type } from '../../../theme';
import { useTabBarSpace } from '../../../theme/tabBar';
import { useStudentsViewModel } from '../../../viewmodels/useStudentsViewModel';
import { useTechniciansViewModel } from '../../../viewmodels/useTechniciansViewModel';

type Segment = 'students' | 'technicians';

/**
 * Onglet « Comptes » du responsable : étudiants et techniciens au même endroit.
 * Segment Techniciens = charge de travail de l'équipe ; création et import CSV accessibles en haut.
 */
export default function ManagerAccounts() {
  const [segment, setSegment] = useState<Segment>('students');
  const students = useStudentsViewModel();
  const techs = useTechniciansViewModel();
  const tabBarSpace = useTabBarSpace();

  const refreshing = segment === 'technicians' ? techs.refreshing : false;
  const refresh = segment === 'technicians' ? techs.refresh : students.refresh;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: tabBarSpace }]}
        keyboardShouldPersistTaps="handled"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
      >
        {/* En-tête : titre + actions de création */}
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={type.eyebrow}>Gestion des comptes</Text>
            <Text style={type.h1}>Comptes</Text>
          </View>
          {segment === 'students' ? (
            <Pressable
              onPress={() => router.push('/(manager)/account/import')}
              accessibilityRole="button"
              accessibilityLabel="Importer des étudiants depuis un fichier CSV"
              style={({ pressed }) => [styles.importBtn, pressed && { opacity: 0.8 }]}
            >
              <Feather name="upload" size={16} color={colors.primary} />
              <Text style={styles.importText}>CSV</Text>
            </Pressable>
          ) : null}
          <Pressable
            onPress={() =>
              router.push({
                pathname: '/(manager)/account/new',
                params: { type: segment === 'students' ? 'student' : 'technician' },
              })
            }
            accessibilityRole="button"
            accessibilityLabel={segment === 'students' ? 'Créer un compte étudiant' : 'Créer un compte technicien'}
            style={({ pressed }) => [styles.add, pressed && { backgroundColor: colors.primaryPressed }]}
          >
            <Feather name="plus" size={22} color="#fff" />
          </Pressable>
        </View>

        <SegmentedControl
          options={[
            { key: 'students', label: 'Étudiants', count: students.total },
            { key: 'technicians', label: 'Techniciens', count: techs.summary.team },
          ]}
          value={segment}
          onChange={setSegment}
        />

        {segment === 'students' ? <StudentsPanel vm={students} /> : <TechniciansPanel vm={techs} />}
      </ScrollView>
    </SafeAreaView>
  );
}

/* ------------------------------------------------------------------ Étudiants */

function StudentsPanel({ vm }: { vm: ReturnType<typeof useStudentsViewModel> }) {
  return (
    <>
      <SearchBar value={vm.query} onChange={vm.setQuery} placeholder="Nom, matricule ou chambre" />
      {vm.error ? <Text style={styles.error}>{vm.error}</Text> : null}
      {vm.loading ? (
        <ActivityIndicator color={colors.primary} style={{ marginTop: 24 }} />
      ) : vm.rows.length === 0 ? (
        vm.query ? (
          <EmptyState icon="search" title="Aucun résultat" text={`Aucun étudiant ne correspond à « ${vm.query} ».`} />
        ) : (
          <EmptyState
            icon="users"
            title="Aucun étudiant"
            text="Créez un compte avec le bouton + ou importez la liste des résidents (CSV)."
          />
        )
      ) : (
        <View style={styles.list}>
          {vm.rows.map((s, i) => (
            <Pressable
              key={s.id}
              onPress={() => router.push(`/(manager)/student/${s.id}`)}
              accessibilityRole="button"
              accessibilityLabel={`${s.name}, ${s.matricule}`}
              style={({ pressed }) => [
                styles.studentRow,
                i < vm.rows.length - 1 && styles.divider,
                pressed && { backgroundColor: colors.input },
              ]}
            >
              <View style={[styles.avatar, styles.avatarSmall]}>
                <Text style={styles.avatarText}>{s.initials}</Text>
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={styles.name}>{s.name}</Text>
                <Text style={styles.meta}>
                  {s.matricule} · {s.roomName ? `Ch. ${s.roomName}` : 'Sans chambre'}
                </Text>
              </View>
              {s.openCount > 0 ? (
                <View style={[styles.badge, styles.badgeBusy]}>
                  <Text style={[styles.badgeText, { color: '#B66D00' }]}>
                    {s.openCount} ouvert{s.openCount > 1 ? 's' : ''}
                  </Text>
                </View>
              ) : (
                <View style={[styles.badge, styles.badgeFree]}>
                  <Text style={[styles.badgeText, { color: colors.success }]}>Actif</Text>
                </View>
              )}
              <Feather name="chevron-right" size={18} color={colors.eyebrow} />
            </Pressable>
          ))}
        </View>
      )}
    </>
  );
}

/* ---------------------------------------------------------------- Techniciens */

function TechniciansPanel({ vm }: { vm: ReturnType<typeof useTechniciansViewModel> }) {
  return (
    <>
      {/* Synthèse de l'équipe */}
      <View style={styles.summary}>
        <Summary value={vm.summary.team} label="Techniciens" />
        <Summary value={vm.summary.open} label="En cours" divider />
        <Summary value={vm.summary.available} label="Disponibles" divider />
      </View>

      <SearchBar value={vm.query} onChange={vm.setQuery} placeholder="Rechercher un technicien" />

      {vm.unassigned > 0 ? (
        <Pressable
          onPress={() =>
            router.navigate({
              pathname: '/(manager)/(tabs)/incidents',
              params: { filter: 'new', t: String(Date.now()) },
            })
          }
          accessibilityRole="button"
          style={({ pressed }) => [styles.alert, pressed && { opacity: 0.85 }]}
        >
          <Feather name="alert-circle" size={18} color="#B66D00" />
          <Text style={styles.alertText}>
            {vm.unassigned} incident{vm.unassigned > 1 ? 's' : ''} en attente d’affectation
          </Text>
          <Feather name="chevron-right" size={18} color="#B66D00" />
        </Pressable>
      ) : null}

      {vm.error ? <Text style={styles.error}>{vm.error}</Text> : null}

      {vm.loading ? (
        <ActivityIndicator color={colors.primary} style={{ marginTop: 24 }} />
      ) : vm.rows.length === 0 ? (
        vm.query ? (
          <EmptyState icon="search" title="Aucun résultat" text={`Aucun technicien ne correspond à « ${vm.query} ».`} />
        ) : (
          <EmptyState icon="users" title="Aucun technicien" text="Les techniciens de maintenance apparaîtront ici." />
        )
      ) : (
        <View style={{ gap: 12 }}>
          {vm.rows.map((t) => (
            <Pressable
              key={t.id}
              onPress={() => router.push(`/(manager)/technician/${t.id}`)}
              accessibilityRole="button"
              accessibilityLabel={`${t.name}, ${t.openCount} interventions en cours, ${t.resolvedCount} résolues sur 30 jours`}
              style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }]}
            >
              <View style={styles.cardTop}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{t.initials}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.name}>{t.name}</Text>
                  <Text style={styles.meta}>Technicien de maintenance</Text>
                </View>
                <View style={[styles.badge, t.available ? styles.badgeFree : styles.badgeBusy]}>
                  <View style={[styles.dot, { backgroundColor: t.available ? colors.success : colors.warning }]} />
                  <Text style={[styles.badgeText, { color: t.available ? colors.success : '#B66D00' }]}>
                    {t.available ? 'Disponible' : 'Occupé'}
                  </Text>
                </View>
              </View>
              <View style={styles.metrics}>
                <Metric icon="tool" value={t.openCount} label="En cours" color={colors.primary} />
                <Metric icon="alert-triangle" value={t.urgentCount} label="Urgents" color={colors.danger} />
                <Metric icon="check-circle" value={t.resolvedCount} label="Résolus" color={colors.success} />
              </View>
            </Pressable>
          ))}
        </View>
      )}
    </>
  );
}

function Summary({ value, label, divider }: { value: number; label: string; divider?: boolean }) {
  return (
    <View style={[styles.summaryItem, divider && styles.summaryDivider]}>
      <Text style={styles.summaryValue}>{value}</Text>
      <Text style={styles.summaryLabel}>{label}</Text>
    </View>
  );
}

function Metric({
  icon,
  value,
  label,
  color,
}: {
  icon: keyof typeof Feather.glyphMap;
  value: number;
  label: string;
  color: string;
}) {
  return (
    <View style={styles.metric}>
      <Feather name={icon} size={14} color={color} />
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, paddingTop: 12, gap: 16 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  importBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 44,
    paddingHorizontal: 14,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  importText: { fontFamily: fonts.bold, fontSize: 13, color: colors.primary },
  add: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summary: {
    flexDirection: 'row',
    backgroundColor: colors.navy,
    borderRadius: 20,
    paddingVertical: 18,
  },
  summaryItem: { flex: 1, alignItems: 'center', gap: 4 },
  summaryDivider: { borderLeftWidth: 1, borderLeftColor: 'rgba(255,255,255,0.12)' },
  summaryValue: { fontFamily: fonts.extrabold, fontSize: 26, color: '#fff' },
  summaryLabel: { fontFamily: fonts.medium, fontSize: 12, color: 'rgba(255,255,255,0.6)' },
  alert: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FFF6DF',
    borderRadius: 14,
    padding: 14,
  },
  alertText: { flex: 1, fontFamily: fonts.semibold, fontSize: 13, color: '#8A5300' },
  error: { fontFamily: fonts.medium, fontSize: 13, color: colors.danger },
  list: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    overflow: 'hidden',
  },
  studentRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 14 },
  divider: { borderBottomWidth: 1, borderBottomColor: colors.border },
  card: {
    gap: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    padding: 16,
  },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarSmall: { width: 42, height: 42, borderRadius: 13 },
  avatarText: { fontFamily: fonts.bold, fontSize: 14, color: '#fff' },
  name: { fontFamily: fonts.bold, fontSize: 15, color: colors.text },
  meta: { fontFamily: fonts.regular, fontSize: 12, color: colors.muted },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5 },
  badgeFree: { backgroundColor: colors.successLight },
  badgeBusy: { backgroundColor: '#FFF6DF' },
  dot: { width: 6, height: 6, borderRadius: 3 },
  badgeText: { fontFamily: fonts.bold, fontSize: 11 },
  metrics: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 12,
  },
  metric: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 5 },
  metricValue: { fontFamily: fonts.extrabold, fontSize: 15, color: colors.text },
  metricLabel: { fontFamily: fonts.medium, fontSize: 11, color: colors.muted, flexShrink: 1 },
});
