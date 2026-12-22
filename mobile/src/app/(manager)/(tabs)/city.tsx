import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState } from '../../../components/EmptyState';
import { PlaceStatusBadge } from '../../../components/PlaceStatus';
import { SearchBar } from '../../../components/SearchBar';
import { colors, fonts, type } from '../../../theme';
import { useTabBarSpace } from '../../../theme/tabBar';
import { useCityViewModel } from '../../../viewmodels/useCityViewModel';

/** Onglet « Cité » du responsable : consultation des bâtiments, étages, chambres et équipements. */
export default function ManagerCity() {
  const vm = useCityViewModel();
  const tabBarSpace = useTabBarSpace();

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: tabBarSpace }]} keyboardShouldPersistTaps="handled">
        <View>
          <Text style={type.eyebrow}>Cité universitaire</Text>
          <Text style={type.h1}>Bâtiments</Text>
        </View>

        {/* Synthèse */}
        <View style={styles.summary}>
          <Summary value={vm.summary.buildings} label="Bâtiments" />
          <Summary value={vm.summary.rooms} label="Chambres" divider />
          <Summary value={vm.summary.equipments} label="Équipements" divider />
          <Summary value={vm.summary.roomsWithIssue} label="À surveiller" divider highlight />
        </View>

        <SearchBar value={vm.query} onChange={vm.setQuery} placeholder="Chambre ou équipement (ex. B-204, lit)" />

        {vm.loading ? (
          <ActivityIndicator color={colors.primary} style={{ marginTop: 24 }} />
        ) : vm.results ? (
          /* Résultats de recherche */
          vm.results.rooms.length + vm.results.equipments.length === 0 ? (
            <EmptyState icon="search" title="Aucun résultat" text={`Rien ne correspond à « ${vm.query} ».`} />
          ) : (
            <>
              {vm.results.rooms.length > 0 ? (
                <>
                  <Text style={styles.sectionLabel}>Chambres</Text>
                  <View style={styles.list}>
                    {vm.results.rooms.map((r, i) => (
                      <ResultRow
                        key={r.id}
                        icon="home"
                        title={`Chambre ${r.name}`}
                        subtitle={`Bâtiment ${r.building}`}
                        last={i === vm.results!.rooms.length - 1}
                        onPress={() => router.push(`/(manager)/room/${r.id}`)}
                      />
                    ))}
                  </View>
                </>
              ) : null}
              {vm.results.equipments.length > 0 ? (
                <>
                  <Text style={styles.sectionLabel}>Équipements</Text>
                  <View style={styles.list}>
                    {vm.results.equipments.map((e, i) => (
                      <ResultRow
                        key={e.id}
                        icon="box"
                        title={e.name}
                        subtitle={`Chambre ${e.roomName}`}
                        last={i === vm.results!.equipments.length - 1}
                        onPress={() => router.push(`/(manager)/equipment/${e.id}`)}
                      />
                    ))}
                  </View>
                </>
              ) : null}
            </>
          )
        ) : (
          /* Bâtiments */
          <View style={{ gap: 12 }}>
            {vm.buildings.map((b) => (
              <Pressable
                key={b.name}
                onPress={() => router.push(`/(manager)/building/${b.name}`)}
                accessibilityRole="button"
                accessibilityLabel={`Bâtiment ${b.name}, ${b.rooms} chambres, ${b.openCount} incidents ouverts`}
                style={({ pressed }) => [styles.building, pressed && { opacity: 0.85 }]}
              >
                <View style={styles.buildingIcon}>
                  <Text style={styles.buildingLetter}>{b.name}</Text>
                </View>
                <View style={{ flex: 1, gap: 6 }}>
                  <Text style={styles.buildingName}>Bâtiment {b.name}</Text>
                  <Text style={styles.meta}>
                    {b.floors} étage{b.floors > 1 ? 's' : ''} · {b.rooms} chambres
                  </Text>
                  <PlaceStatusBadge status={b.status} count={b.openCount} />
                </View>
                <Feather name="chevron-right" size={20} color={colors.eyebrow} />
              </Pressable>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function Summary({ value, label, divider, highlight }: { value: number; label: string; divider?: boolean; highlight?: boolean }) {
  return (
    <View style={[styles.summaryItem, divider && styles.summaryDivider]}>
      <Text style={[styles.summaryValue, highlight && value > 0 && { color: '#FCD34D' }]}>{value}</Text>
      <Text style={styles.summaryLabel}>{label}</Text>
    </View>
  );
}

function ResultRow({
  icon,
  title,
  subtitle,
  last,
  onPress,
}: {
  icon: keyof typeof Feather.glyphMap;
  title: string;
  subtitle: string;
  last?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.row, !last && styles.divider, pressed && { backgroundColor: colors.input }]}
    >
      <View style={styles.rowIcon}>
        <Feather name={icon} size={17} color={colors.navy} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.rowTitle}>{title}</Text>
        <Text style={styles.meta}>{subtitle}</Text>
      </View>
      <Feather name="chevron-right" size={18} color={colors.eyebrow} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, paddingTop: 12, gap: 16 },
  summary: { flexDirection: 'row', backgroundColor: colors.navy, borderRadius: 20, paddingVertical: 16 },
  summaryItem: { flex: 1, alignItems: 'center', gap: 4 },
  summaryDivider: { borderLeftWidth: 1, borderLeftColor: 'rgba(255,255,255,0.12)' },
  summaryValue: { fontFamily: fonts.extrabold, fontSize: 22, color: '#fff' },
  summaryLabel: { fontFamily: fonts.medium, fontSize: 11, color: 'rgba(255,255,255,0.6)' },
  sectionLabel: { ...StyleSheet.flatten(type.eyebrow), marginTop: 4 },
  building: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    padding: 16,
  },
  buildingIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buildingLetter: { fontFamily: fonts.extrabold, fontSize: 24, color: '#fff' },
  buildingName: { fontFamily: fonts.bold, fontSize: 17, color: colors.text },
  meta: { fontFamily: fonts.regular, fontSize: 12, color: colors.muted },
  list: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    overflow: 'hidden',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 12 },
  divider: { borderBottomWidth: 1, borderBottomColor: colors.border },
  rowIcon: { width: 36, height: 36, borderRadius: 11, backgroundColor: '#F1F4F8', alignItems: 'center', justifyContent: 'center' },
  rowTitle: { fontFamily: fonts.semibold, fontSize: 14, color: colors.text },
});
