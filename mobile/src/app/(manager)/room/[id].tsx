import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState } from '../../../components/EmptyState';
import { IncidentCard } from '../../../components/IncidentCard';
import { PlaceStatusBadge } from '../../../components/PlaceStatus';
import { ScreenHeader } from '../../../components/ScreenHeader';
import { colors, fonts, type } from '../../../theme';
import { useRoomViewModel } from '../../../viewmodels/useRoomViewModel';

/** Fiche chambre : occupants, équipements, incidents en cours et historique. */
export default function RoomScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const vm = useRoomViewModel(Number(id));

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <ScreenHeader eyebrow="Fiche chambre" title={vm.room ? `Chambre ${vm.room.name}` : 'Chambre'} />
      </View>

      {vm.loading ? (
        <ActivityIndicator color={colors.primary} style={{ marginTop: 40 }} />
      ) : !vm.room ? (
        <EmptyState icon="home" title="Chambre introuvable" text="Cette chambre n’existe pas dans la cité." />
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.hero}>
            <View style={{ flex: 1, gap: 8 }}>
              <Text style={styles.heroTitle}>{vm.room.name}</Text>
              <Text style={styles.heroSub}>{vm.location}</Text>
            </View>
            <PlaceStatusBadge status={vm.status} count={vm.open.length} />
          </View>

          {/* Occupants */}
          <Text style={styles.sectionLabel}>Occupants</Text>
          {vm.occupants.length > 0 ? (
            <View style={styles.list}>
              {vm.occupants.map((o, i) => (
                <Pressable
                  key={o.id}
                  onPress={() => router.push(`/(manager)/student/${o.id}`)}
                  accessibilityRole="button"
                  style={({ pressed }) => [styles.row, i < vm.occupants.length - 1 && styles.divider, pressed && { backgroundColor: colors.input }]}
                >
                  <View style={styles.avatar}>
                    <Text style={styles.avatarText}>{o.initials}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.rowTitle}>{o.name}</Text>
                    <Text style={styles.meta}>{o.matricule}</Text>
                  </View>
                  <Feather name="chevron-right" size={18} color={colors.eyebrow} />
                </Pressable>
              ))}
            </View>
          ) : (
            <View style={styles.none}>
              <Text style={type.body}>Chambre libre : aucun occupant enregistré.</Text>
            </View>
          )}

          {/* Équipements */}
          <Text style={styles.sectionLabel}>Équipements</Text>
          {vm.equipments.length > 0 ? (
            <View style={styles.list}>
              {vm.equipments.map((e, i) => (
                <Pressable
                  key={e.id}
                  onPress={() => router.push(`/(manager)/equipment/${e.id}`)}
                  accessibilityRole="button"
                  style={({ pressed }) => [styles.row, i < vm.equipments.length - 1 && styles.divider, pressed && { backgroundColor: colors.input }]}
                >
                  <View style={styles.rowIcon}>
                    <Feather name="box" size={17} color={colors.navy} />
                  </View>
                  <Text style={[styles.rowTitle, { flex: 1 }]}>{e.name}</Text>
                  {e.openCount > 0 ? (
                    <Text style={[styles.state, { color: '#B66D00' }]}>Incident en cours</Text>
                  ) : (
                    <Text style={[styles.state, { color: colors.success }]}>En bon état</Text>
                  )}
                  <Feather name="chevron-right" size={18} color={colors.eyebrow} />
                </Pressable>
              ))}
            </View>
          ) : (
            <View style={styles.none}>
              <Text style={type.body}>Aucun équipement enregistré pour cette chambre.</Text>
            </View>
          )}

          {/* Incidents */}
          <Text style={styles.sectionLabel}>Incidents en cours</Text>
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
            <View style={[styles.none, { backgroundColor: colors.successLight }]}>
              <Text style={type.body}>Aucun incident en cours dans cette chambre.</Text>
            </View>
          )}

          {vm.history.length > 0 ? (
            <>
              <Text style={styles.sectionLabel}>Historique</Text>
              <View style={styles.list}>
                {vm.history.map((incident, i) => (
                  <IncidentCard
                    key={incident.clientUuid}
                    incident={incident}
                    last={i === vm.history.length - 1}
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

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 8 },
  content: { padding: 20, paddingTop: 8, gap: 12, paddingBottom: 40 },
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    padding: 18,
  },
  heroTitle: { fontFamily: fonts.extrabold, fontSize: 28, color: colors.text },
  heroSub: { fontFamily: fonts.medium, fontSize: 13, color: colors.muted },
  sectionLabel: { ...StyleSheet.flatten(type.eyebrow), marginTop: 10 },
  list: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 18, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 12 },
  divider: { borderBottomWidth: 1, borderBottomColor: colors.border },
  avatar: { width: 38, height: 38, borderRadius: 12, backgroundColor: colors.navy, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontFamily: fonts.bold, fontSize: 13, color: '#fff' },
  rowIcon: { width: 36, height: 36, borderRadius: 11, backgroundColor: '#F1F4F8', alignItems: 'center', justifyContent: 'center' },
  rowTitle: { fontFamily: fonts.semibold, fontSize: 14, color: colors.text },
  meta: { fontFamily: fonts.regular, fontSize: 12, color: colors.muted },
  state: { fontFamily: fonts.semibold, fontSize: 12 },
  none: { backgroundColor: colors.input, borderRadius: 14, padding: 14 },
});
