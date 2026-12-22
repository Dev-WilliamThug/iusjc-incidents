import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState } from '../../../components/EmptyState';
import { IncidentCard } from '../../../components/IncidentCard';
import { PlaceStatusBadge } from '../../../components/PlaceStatus';
import { ScreenHeader } from '../../../components/ScreenHeader';
import { colors, fonts, type } from '../../../theme';
import { useEquipmentViewModel } from '../../../viewmodels/useEquipmentViewModel';

/** Fiche équipement : chambre, état et historique des pannes. */
export default function EquipmentScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const vm = useEquipmentViewModel(Number(id));

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <ScreenHeader eyebrow="Fiche équipement" title={vm.equipment?.name ?? 'Équipement'} />
      </View>

      {vm.loading ? (
        <ActivityIndicator color={colors.primary} style={{ marginTop: 40 }} />
      ) : !vm.equipment ? (
        <EmptyState icon="box" title="Équipement introuvable" text="Cet équipement n’existe pas dans la cité." />
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.hero}>
            <View style={styles.icon}>
              <Feather name={vm.category?.icon ?? 'box'} size={26} color="#fff" />
            </View>
            <View style={{ flex: 1, gap: 6 }}>
              <Text style={styles.category}>{vm.category?.label}</Text>
              <Text style={styles.name}>{vm.equipment.name}</Text>
              <PlaceStatusBadge status={vm.status} count={vm.incidents.filter((i) => !['resolved', 'closed'].includes(i.stage)).length} />
            </View>
          </View>

          {vm.room ? (
            <Pressable
              onPress={() => router.push(`/(manager)/room/${vm.room!.id}`)}
              accessibilityRole="button"
              style={({ pressed }) => [styles.roomRow, pressed && { backgroundColor: colors.input }]}
            >
              <View style={styles.rowIcon}>
                <Feather name="home" size={17} color={colors.navy} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.rowTitle}>Emplacement</Text>
                <Text style={styles.meta}>{vm.location}</Text>
              </View>
              <Feather name="chevron-right" size={18} color={colors.eyebrow} />
            </Pressable>
          ) : null}

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionLabel}>Historique des pannes</Text>
            <Text style={styles.count}>
              {vm.failures} signalement{vm.failures > 1 ? 's' : ''}
            </Text>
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
              <Text style={type.body}>Aucune panne signalée pour cet équipement.</Text>
            </View>
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 8 },
  content: { padding: 20, paddingTop: 8, gap: 12, paddingBottom: 40 },
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    padding: 18,
  },
  icon: { width: 60, height: 60, borderRadius: 18, backgroundColor: colors.navy, alignItems: 'center', justifyContent: 'center' },
  category: { fontFamily: fonts.bold, fontSize: 11, letterSpacing: 1.1, textTransform: 'uppercase', color: colors.primary },
  name: { fontFamily: fonts.bold, fontSize: 20, color: colors.text },
  roomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    padding: 14,
  },
  rowIcon: { width: 36, height: 36, borderRadius: 11, backgroundColor: '#F1F4F8', alignItems: 'center', justifyContent: 'center' },
  rowTitle: { fontFamily: fonts.semibold, fontSize: 14, color: colors.text },
  meta: { fontFamily: fonts.regular, fontSize: 12, color: colors.muted, marginTop: 2 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 },
  sectionLabel: { ...StyleSheet.flatten(type.eyebrow) },
  count: { fontFamily: fonts.bold, fontSize: 12, color: colors.primary },
  list: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 18, overflow: 'hidden' },
  none: { backgroundColor: colors.input, borderRadius: 14, padding: 14 },
});
