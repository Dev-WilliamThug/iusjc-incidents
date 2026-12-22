import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FilterTabs } from '../../../components/FilterTabs';
import { IncidentCard } from '../../../components/IncidentCard';
import { useTabBarSpace } from '../../../theme/tabBar';
import { colors, fonts, radius, type } from '../../../theme';
import { FILTERS, useStudentIncidentsViewModel } from '../../../viewmodels/useStudentIncidentsViewModel';

export default function StudentIncidents() {
  const vm = useStudentIncidentsViewModel();
  const tabBarSpace = useTabBarSpace();

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={type.eyebrow}>
            {vm.total} signalement{vm.total > 1 ? 's' : ''} au total
          </Text>
          <Text style={type.h1}>Mes incidents</Text>
        </View>
        <Pressable
          onPress={() => router.push('/(student)/new-incident')}
          accessibilityRole="button"
          accessibilityLabel="Signaler un incident"
          style={({ pressed }) => [styles.add, pressed && { backgroundColor: colors.primaryPressed }]}
        >
          <Feather name="plus" size={22} color="#fff" />
        </Pressable>
      </View>

      <View style={styles.search}>
        <Feather name="search" size={18} color={colors.muted} />
        <TextInput
          value={vm.query}
          onChangeText={vm.setQuery}
          placeholder="Rechercher un signalement"
          placeholderTextColor={colors.eyebrow}
          style={styles.searchInput}
          returnKeyType="search"
          autoCorrect={false}
        />
        {vm.query ? (
          <Pressable onPress={() => vm.setQuery('')} hitSlop={10} accessibilityLabel="Effacer la recherche">
            <Feather name="x-circle" size={18} color={colors.muted} />
          </Pressable>
        ) : null}
      </View>

      <View style={styles.filters}>
        <FilterTabs options={FILTERS} value={vm.filter} onChange={vm.setFilter} counts={vm.counts} />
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
                onPress={() => router.push(`/(student)/incident/${incident.clientUuid}`)}
              />
            ))}
          </View>
        ) : !vm.loading ? (
          <View style={styles.empty}>
            <View style={styles.emptyIcon}>
              <Feather name={vm.query ? 'search' : 'inbox'} size={24} color={colors.muted} />
            </View>
            <Text style={styles.emptyTitle}>
              {vm.query ? 'Aucun résultat' : vm.total === 0 ? 'Aucun signalement' : 'Rien dans cette catégorie'}
            </Text>
            <Text style={[type.body, { textAlign: 'center' }]}>
              {vm.query
                ? `Aucun signalement ne correspond à « ${vm.query} ».`
                : vm.total === 0
                  ? 'Vos signalements apparaîtront ici.'
                  : 'Essayez un autre filtre.'}
            </Text>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 20, paddingTop: 12 },
  add: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginHorizontal: 20,
    marginTop: 16,
    paddingHorizontal: 14,
    height: 48,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  searchInput: { flex: 1, fontFamily: fonts.medium, fontSize: 15, color: colors.text },
  filters: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 6 },
  content: { padding: 20, paddingTop: 10, gap: 12, paddingBottom: 32 },
  list: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    overflow: 'hidden',
  },
  empty: { alignItems: 'center', gap: 8, paddingVertical: 48, paddingHorizontal: 24 },
  emptyIcon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: colors.input,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  emptyTitle: { fontFamily: fonts.bold, fontSize: 16, color: colors.text },
  error: { fontFamily: fonts.medium, fontSize: 13, color: colors.danger },
});
