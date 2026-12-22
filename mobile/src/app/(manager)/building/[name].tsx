import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState } from '../../../components/EmptyState';
import { FilterTabs } from '../../../components/FilterTabs';
import { PLACE_STATUS } from '../../../components/PlaceStatus';
import { ScreenHeader } from '../../../components/ScreenHeader';
import { colors, fonts } from '../../../theme';
import { useBuildingViewModel } from '../../../viewmodels/useBuildingViewModel';

/** Bâtiment : sélection de l'étage et plan des chambres colorées selon leur état. */
export default function BuildingScreen() {
  const { name } = useLocalSearchParams<{ name: string }>();
  const vm = useBuildingViewModel(name);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <ScreenHeader eyebrow="Cité universitaire" title={`Bâtiment ${name}`} />
      </View>

      {vm.loading ? (
        <ActivityIndicator color={colors.primary} style={{ marginTop: 40 }} />
      ) : !vm.exists ? (
        <EmptyState icon="home" title="Bâtiment introuvable" text="Ce bâtiment n’existe pas dans la cité." />
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.subtitle}>
            {vm.summary.rooms} chambres · {vm.summary.openCount} incident{vm.summary.openCount > 1 ? 's' : ''} ouvert
            {vm.summary.openCount > 1 ? 's' : ''}
          </Text>

          {vm.floor !== null ? (
            <FilterTabs
              options={vm.floors.map((f) => ({ key: f.key, label: f.label }))}
              value={vm.floor}
              onChange={vm.selectFloor}
              counts={Object.fromEntries(vm.floors.map((f) => [f.key, f.count]))}
            />
          ) : null}

          {/* Légende */}
          <View style={styles.legend}>
            {(['ok', 'open', 'urgent'] as const).map((s) => (
              <View key={s} style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: PLACE_STATUS[s].color }]} />
                <Text style={styles.legendText}>
                  {s === 'ok' ? 'Rien à signaler' : s === 'open' ? 'Incident ouvert' : 'Urgence'}
                </Text>
              </View>
            ))}
          </View>

          {/* Plan de l'étage */}
          <Text style={styles.floorTitle}>{vm.floorTitle}</Text>
          <View style={styles.grid}>
            {vm.tiles.map((t) => {
              const s = PLACE_STATUS[t.status];
              return (
                <Pressable
                  key={t.id}
                  onPress={() => router.push(`/(manager)/room/${t.id}`)}
                  accessibilityRole="button"
                  accessibilityLabel={`Chambre ${t.name}, ${t.occupants} occupant(s), ${t.openCount} incident(s) ouvert(s)`}
                  style={({ pressed }) => [
                    styles.tile,
                    { backgroundColor: s.background, borderColor: s.border },
                    pressed && { opacity: 0.8 },
                  ]}
                >
                  {/* Haut : nom de la chambre + nombre d'incidents ouverts */}
                  <View style={styles.tileTop}>
                    <Text style={styles.tileName} numberOfLines={1}>
                      {t.name}
                    </Text>
                    {t.openCount > 0 ? (
                      <View style={[styles.tileCount, { backgroundColor: s.color }]}>
                        <Text style={styles.tileCountText}>{t.openCount}</Text>
                      </View>
                    ) : null}
                  </View>

                  {/* Centre : maison aux couleurs de l'état */}
                  <View style={[styles.tileHouse, { backgroundColor: s.color }]}>
                    <Feather name="home" size={22} color="#fff" />
                  </View>

                  {/* Bas : occupant(s) */}
                  <View style={styles.tileBottom}>
                    <Feather name={t.occupants ? 'user' : 'user-x'} size={11} color={colors.muted} />
                    <Text style={[styles.tileOccupant, !t.occupants && styles.tileFree]} numberOfLines={1}>
                      {t.occupantLabel}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 8 },
  content: { padding: 20, paddingTop: 4, gap: 16, paddingBottom: 40 },
  subtitle: { fontFamily: fonts.medium, fontSize: 13, color: colors.muted },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: 14 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 9, height: 9, borderRadius: 3 },
  legendText: { fontFamily: fonts.medium, fontSize: 12, color: colors.muted },
  floorTitle: { fontFamily: fonts.bold, fontSize: 18, color: colors.text },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tile: {
    width: '31%',
    aspectRatio: 0.82,
    borderRadius: 16,
    borderWidth: 1.5,
    paddingHorizontal: 10,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tileTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, alignSelf: 'stretch' },
  tileName: { fontFamily: fonts.extrabold, fontSize: 15, color: colors.text, flexShrink: 1 },
  tileCount: { minWidth: 18, height: 18, borderRadius: 9, paddingHorizontal: 5, alignItems: 'center', justifyContent: 'center' },
  tileCountText: { fontFamily: fonts.bold, fontSize: 10, color: '#fff' },
  tileHouse: { width: 46, height: 46, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  tileBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, alignSelf: 'stretch' },
  tileOccupant: { fontFamily: fonts.semibold, fontSize: 11, color: colors.text, flexShrink: 1 },
  tileFree: { color: colors.muted, fontFamily: fonts.medium },
});
