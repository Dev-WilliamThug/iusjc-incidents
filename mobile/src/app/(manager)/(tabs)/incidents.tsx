import { router, useLocalSearchParams } from 'expo-router';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState } from '../../../components/EmptyState';
import { FilterTabs } from '../../../components/FilterTabs';
import { IncidentCard } from '../../../components/IncidentCard';
import { SearchBar } from '../../../components/SearchBar';
import { colors, fonts, type } from '../../../theme';
import { useTabBarSpace } from '../../../theme/tabBar';
import { MANAGER_FILTERS, useManagerIncidentsViewModel } from '../../../viewmodels/useManagerIncidentsViewModel';

/** « Tous les incidents » du responsable (maquette) : recherche, filtres, accès au détail pour affecter. */
export default function ManagerIncidents() {
  const { filter, t } = useLocalSearchParams<{ filter?: string; t?: string }>();
  const vm = useManagerIncidentsViewModel(filter, t);
  const tabBarSpace = useTabBarSpace();

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={type.eyebrow}>
          {vm.thisMonth} incident{vm.thisMonth > 1 ? 's' : ''} ce mois
        </Text>
        <Text style={type.h1}>Tous les incidents</Text>
      </View>

      <View style={styles.search}>
        <SearchBar value={vm.query} onChange={vm.setQuery} placeholder="Rechercher : titre, chambre, technicien…" />
      </View>

      <View style={styles.filters}>
        <FilterTabs options={MANAGER_FILTERS} value={vm.filter} onChange={vm.setFilter} counts={vm.counts} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: tabBarSpace }]}
        keyboardShouldPersistTaps="handled"
        refreshControl={<RefreshControl refreshing={vm.loading} onRefresh={vm.refresh} />}
      >
        {vm.error ? <Text style={styles.error}>{vm.error}</Text> : null}

        {vm.visible.length > 0 ? (
          <View style={styles.list}>
            {vm.visible.map((incident, i) => (
              <IncidentCard
                key={incident.clientUuid}
                incident={incident}
                last={i === vm.visible.length - 1}
                onPress={() => router.push(`/(manager)/incident/${incident.clientUuid}`)}
              />
            ))}
          </View>
        ) : !vm.loading ? (
          vm.query ? (
            <EmptyState icon="search" title="Aucun résultat" text={`Aucun incident ne correspond à « ${vm.query} ».`} />
          ) : (
            <EmptyState icon="inbox" title="Rien dans cette catégorie" text="Essayez un autre filtre." />
          )
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: { paddingHorizontal: 20, paddingTop: 12 },
  search: { paddingHorizontal: 20, marginTop: 16 },
  filters: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 6 },
  content: { padding: 20, paddingTop: 10, gap: 12 },
  list: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    overflow: 'hidden',
  },
  error: { fontFamily: fonts.medium, fontSize: 13, color: colors.danger },
});
