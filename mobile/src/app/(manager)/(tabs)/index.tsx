import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DonutChart } from '../../../components/DonutChart';
import { IncidentCard } from '../../../components/IncidentCard';
import { MiniBars } from '../../../components/MiniBars';
import { colors, fonts, type } from '../../../theme';
import { useTabBarSpace } from '../../../theme/tabBar';
import { useManagerDashboardViewModel } from '../../../viewmodels/useManagerDashboardViewModel';

/** Tableau de bord du responsable (écran « Vue d'ensemble » de la maquette). */
export default function ManagerDashboard() {
  const vm = useManagerDashboardViewModel();
  const tabBarSpace = useTabBarSpace();

  const counters = [
    { label: 'Urgents', value: vm.stats.urgent, color: colors.danger },
    { label: 'En cours', value: vm.stats.inProgress, color: colors.primary },
    { label: 'Résolus', value: vm.stats.resolved, color: colors.success },
    { label: 'Nouveaux', value: vm.stats.fresh, color: colors.warning },
  ];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: tabBarSpace }]}
        refreshControl={<RefreshControl refreshing={vm.loading} onRefresh={vm.refresh} />}
      >
        {/* En-tête */}
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={type.eyebrow}>{vm.period}</Text>
            <Text style={type.h1}>Vue d’ensemble</Text>
          </View>
          <Pressable
            style={styles.avatar}
            onPress={() => router.navigate('/(manager)/(tabs)/profile')}
            accessibilityRole="button"
            accessibilityLabel="Mon profil"
          >
            <Text style={styles.avatarText}>{vm.initials}</Text>
            <View style={styles.online} />
          </Pressable>
        </View>

        {/* Incidents du mois + activité 7 jours */}
        <View style={styles.hero}>
          <View style={{ flex: 1, gap: 6 }}>
            <Text style={styles.heroEyebrow}>Incidents ce mois</Text>
            <Text style={styles.heroValue}>{vm.thisMonth}</Text>
            {vm.trend !== null ? (
              <View style={styles.trend}>
                <Feather
                  name={vm.trend > 0 ? 'trending-up' : 'trending-down'}
                  size={13}
                  color={vm.trend > 0 ? '#FCA5A5' : '#86EFAC'}
                />
                <Text style={[styles.trendText, { color: vm.trend > 0 ? '#FCA5A5' : '#86EFAC' }]}>
                  {vm.trend > 0 ? '+' : ''}
                  {vm.trend}% vs. mois dernier
                </Text>
              </View>
            ) : (
              <Text style={styles.trendText}>Premier mois de suivi</Text>
            )}
          </View>
          <MiniBars values={vm.activity} labels={vm.activityLabels} highlight={vm.activity.length - 1} />
        </View>

        {/* Compteurs par statut */}
        <View style={styles.counters}>
          {counters.map((c, i) => (
            <View key={c.label} style={[styles.counter, i > 0 && styles.counterDivider]}>
              <View style={styles.counterTop}>
                <View style={[styles.counterDot, { backgroundColor: c.color }]} />
                <Text style={styles.counterValue}>{c.value}</Text>
              </View>
              <Text style={styles.counterLabel}>{c.label}</Text>
            </View>
          ))}
        </View>

        {/* Répartition par catégorie */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={type.eyebrow}>Répartition</Text>
            <Text style={styles.sectionTitle}>Par catégorie</Text>
          </View>
          <Text style={styles.sectionHint}>30 derniers jours</Text>
        </View>
        <View style={styles.card}>
          {vm.total30 > 0 ? (
            <View style={styles.donutRow}>
              <DonutChart slices={vm.categories} centerValue={String(vm.total30)} centerLabel="total" />
              <View style={styles.legend}>
                {vm.categories.map((c) => (
                  <View key={c.label} style={styles.legendRow}>
                    <View style={[styles.legendDot, { backgroundColor: c.color }]} />
                    <Text style={styles.legendLabel}>{c.label}</Text>
                    <Text style={styles.legendValue}>{c.percent}%</Text>
                  </View>
                ))}
              </View>
            </View>
          ) : (
            <Text style={type.body}>Aucun incident sur les 30 derniers jours.</Text>
          )}
        </View>

        {/* À traiter */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={type.eyebrow}>À traiter</Text>
            <Text style={styles.sectionTitle}>Dernières déclarations</Text>
          </View>
          <Pressable onPress={() => router.navigate('/(manager)/(tabs)/incidents')} hitSlop={8}>
            <Text style={styles.link}>Tout voir</Text>
          </Pressable>
        </View>
        {vm.error ? <Text style={styles.error}>{vm.error}</Text> : null}
        {vm.toHandle.length > 0 ? (
          <View style={styles.list}>
            {vm.toHandle.map((incident, i) => (
              <IncidentCard
                key={incident.clientUuid}
                incident={incident}
                last={i === vm.toHandle.length - 1}
                onPress={() => router.push(`/(manager)/incident/${incident.clientUuid}`)}
              />
            ))}
          </View>
        ) : !vm.loading ? (
          <View style={[styles.card, { alignItems: 'center', gap: 8 }]}>
            <Feather name="check-circle" size={24} color={colors.success} />
            <Text style={type.body}>Tout est traité. Bravo à l’équipe !</Text>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, paddingTop: 12, gap: 16 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontFamily: fonts.bold, fontSize: 14, color: '#fff' },
  online: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.success,
    borderWidth: 2,
    borderColor: colors.background,
  },
  hero: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 12,
    backgroundColor: colors.navy,
    borderRadius: 22,
    padding: 20,
  },
  heroEyebrow: {
    fontFamily: fonts.bold,
    fontSize: 11,
    letterSpacing: 1.1,
    textTransform: 'uppercase',
    color: 'rgba(255,255,255,0.55)',
  },
  heroValue: { fontFamily: fonts.extrabold, fontSize: 46, lineHeight: 52, color: '#fff' },
  trend: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  trendText: { fontFamily: fonts.semibold, fontSize: 12, color: 'rgba(255,255,255,0.6)' },
  counters: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    paddingVertical: 14,
  },
  counter: { flex: 1, alignItems: 'center', gap: 4 },
  counterDivider: { borderLeftWidth: 1, borderLeftColor: colors.border },
  counterTop: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  counterDot: { width: 7, height: 7, borderRadius: 4 },
  counterValue: { fontFamily: fonts.extrabold, fontSize: 20, color: colors.text },
  counterLabel: { fontFamily: fonts.medium, fontSize: 11, color: colors.muted },
  sectionHeader: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: 4 },
  sectionTitle: { fontFamily: fonts.bold, fontSize: 20, color: colors.text, marginTop: 2 },
  sectionHint: { fontFamily: fonts.bold, fontSize: 12, color: colors.primary },
  link: { fontFamily: fonts.bold, fontSize: 13, color: colors.primary },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    padding: 16,
  },
  donutRow: { flexDirection: 'row', alignItems: 'center', gap: 18 },
  legend: { flex: 1, gap: 10 },
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  legendDot: { width: 10, height: 10, borderRadius: 3 },
  legendLabel: { flex: 1, fontFamily: fonts.medium, fontSize: 13, color: colors.text },
  legendValue: { fontFamily: fonts.bold, fontSize: 13, color: colors.text },
  list: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    overflow: 'hidden',
  },
  error: { fontFamily: fonts.medium, fontSize: 13, color: colors.danger },
});
