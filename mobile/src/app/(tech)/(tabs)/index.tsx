import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';
import { EmptyState } from '../../../components/EmptyState';
import { StatCard } from '../../../components/StatCard';
import { InterventionList } from '../../../components/tech/InterventionList';
import { TechHeader } from '../../../components/tech/TechHeader';
import { colors, fonts, type } from '../../../theme';
import { useTechViewModel } from '../../../viewmodels/useTechViewModel';

/** Anneau avec l'heure de la mission au centre. */
function TimeRing({ iso }: { iso: string }) {
  const date = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  const length = 2 * Math.PI * 30;
  return (
    <View style={styles.ring} accessibilityLabel={`${date.getHours()} heures ${pad(date.getMinutes())}`}>
      <Svg width={68} height={68} style={StyleSheet.absoluteFill}>
        <Circle cx={34} cy={34} r={30} stroke="rgba(255,255,255,0.18)" strokeWidth={4} fill="none" />
        <Circle
          cx={34}
          cy={34}
          r={30}
          stroke="#5B8CFF"
          strokeWidth={4}
          strokeLinecap="round"
          strokeDasharray={`${length * 0.3} ${length}`}
          transform="rotate(-100 34 34)"
          fill="none"
        />
      </Svg>
      <Text style={styles.ringHour}>{pad(date.getHours())}</Text>
      <Text style={styles.ringMinute}>:{pad(date.getMinutes())}</Text>
    </View>
  );
}

export default function TechHome() {
  const vm = useTechViewModel();
  const count = vm.active.length;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={vm.loading} onRefresh={vm.reload} />}
      >
        <TechHeader
          eyebrow={`Votre journée · ${count} mission${count > 1 ? 's' : ''}`}
          title={`Bonjour ${vm.firstName}`}
          initial={vm.initial}
        />

        <View style={[styles.sync, !vm.online && styles.syncOff]}>
          <View style={styles.syncIcon}>
            <Feather name={vm.online ? 'wifi' : 'wifi-off'} size={17} color={vm.online ? colors.success : colors.muted} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.syncTitle}>
              {vm.error ? 'Synchronisation impossible' : vm.online ? 'Données synchronisées' : 'Mode hors ligne'}
            </Text>
            <Text style={styles.syncSub}>Dernière mise à jour {vm.syncedLabel}</Text>
          </View>
          <View style={styles.pill}>
            <View style={[styles.pillDot, !vm.online && { backgroundColor: colors.muted }]} />
            <Text style={[styles.pillText, !vm.online && { color: colors.muted }]}>
              {vm.online ? 'En ligne' : 'Hors ligne'}
            </Text>
          </View>
        </View>

        {vm.next ? (
          <Pressable
            onPress={() => router.push(`/(tech)/incident/${vm.next!.clientUuid}`)}
            accessibilityRole="button"
            style={({ pressed }) => [styles.hero, pressed && { opacity: 0.9 }]}
          >
            <Text style={styles.heroEyebrow}>Prochaine mission</Text>
            <View style={styles.heroRow}>
              <View style={{ flex: 1, gap: 10 }}>
                <Text style={styles.heroTitle}>{vm.next.name}</Text>
                <Text style={styles.heroSub}>{vm.location(vm.next)}</Text>
              </View>
              <TimeRing iso={vm.next.createdAt} />
            </View>
            <View style={styles.heroLink}>
              <Text style={styles.heroLinkText}>Voir la mission</Text>
              <Feather name="chevron-right" size={15} color="#8FB2FF" />
            </View>
          </Pressable>
        ) : null}

        <View style={styles.stats}>
          <StatCard value={count} label="Affectées" icon="file-text" color={colors.primary} background={colors.primaryLight} />
          <StatCard value={vm.inProgress.length} label="En cours" icon="clock" color={colors.warning} background="#FFF6DF" />
          <StatCard value={vm.done.length} label="Terminées" icon="check" color={colors.success} background={colors.successLight} />
        </View>

        <View style={styles.sectionHeader}>
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={type.eyebrow}>Aujourd’hui</Text>
            <Text style={styles.sectionTitle}>Interventions</Text>
          </View>
          <Pressable onPress={() => router.navigate('/(tech)/(tabs)/interventions')} hitSlop={8}>
            <Text style={styles.link}>Tout voir</Text>
          </Pressable>
        </View>
        {count > 0 ? (
          <InterventionList items={vm.active.slice(0, 3)} location={vm.location} />
        ) : (
          <EmptyState icon="check-circle" title="Aucune intervention" text="Aucune mission ne vous est affectée." />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, paddingTop: 12, gap: 14 },
  sync: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#D5F0DE',
    backgroundColor: '#F3FBF5',
  },
  syncOff: { borderColor: colors.border, backgroundColor: colors.input },
  syncIcon: { width: 34, height: 34, borderRadius: 11, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  syncTitle: { fontFamily: fonts.bold, fontSize: 12.5, color: colors.text },
  syncSub: { fontFamily: fonts.regular, fontSize: 11, color: colors.muted },
  pill: { alignItems: 'center', gap: 3, backgroundColor: colors.successLight, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 5 },
  pillDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.success },
  pillText: { fontFamily: fonts.bold, fontSize: 11, color: colors.success },
  hero: { backgroundColor: colors.navy, borderRadius: 22, padding: 18, gap: 12 },
  heroEyebrow: { fontFamily: fonts.bold, fontSize: 10, letterSpacing: 1.2, textTransform: 'uppercase', color: '#9FB0C8' },
  heroRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  heroTitle: { fontFamily: fonts.bold, fontSize: 18, color: '#fff' },
  heroSub: { fontFamily: fonts.medium, fontSize: 12, color: '#C3CEDF' },
  heroLink: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  heroLinkText: { fontFamily: fonts.bold, fontSize: 12, color: '#8FB2FF' },
  ring: { width: 68, height: 68, alignItems: 'center', justifyContent: 'center' },
  ringHour: { fontFamily: fonts.extrabold, fontSize: 20, lineHeight: 22, color: '#fff' },
  ringMinute: { fontFamily: fonts.semibold, fontSize: 11, color: '#C3CEDF' },
  stats: { flexDirection: 'row', gap: 10 },
  sectionHeader: { flexDirection: 'row', alignItems: 'flex-end', marginTop: 8 },
  sectionTitle: { fontFamily: fonts.medium, fontSize: 18, color: colors.text },
  link: { fontFamily: fonts.bold, fontSize: 12, color: colors.primary },
});
