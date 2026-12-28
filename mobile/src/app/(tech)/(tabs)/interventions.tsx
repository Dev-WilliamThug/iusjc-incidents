import { Feather } from '@expo/vector-icons';
import { useLocalSearchParams, router } from 'expo-router';
import { useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState } from '../../../components/EmptyState';
import { FilterTabs } from '../../../components/FilterTabs';
import { InterventionList } from '../../../components/tech/InterventionList';
import { TechHeader } from '../../../components/tech/TechHeader';
import { matchesQuery, normalize } from '../../../models/search';
import { techStatusOf, type TechStatus } from '../../../models/techStatus';
import { colors, fonts } from '../../../theme';
import { useTechViewModel } from '../../../viewmodels/useTechViewModel';

type Filter = 'all' | TechStatus;

const FILTERS: { key: Filter; label: string }[] = [
  { key: 'all', label: 'Toutes' },
  { key: 'urgent', label: 'Urgentes' },
  { key: 'in_progress', label: 'En cours' },
  { key: 'done', label: 'Terminées' },
];

export default function TechInterventions() {
  const vm = useTechViewModel();
  // La recherche vit dans l'URL.
  const { q = '' } = useLocalSearchParams<{ q?: string }>();
  const [filter, setFilter] = useState<Filter>('all');
  const [byPriority, setByPriority] = useState(false);
  const count = vm.active.length;

  let items = [...vm.active, ...vm.done].filter(
    (i) =>
      (filter === 'all' || techStatusOf(i) === filter) &&
      (matchesQuery(i, normalize(q.trim())) || normalize(vm.location(i)).includes(normalize(q.trim()))),
  );
  if (byPriority) items = [...items].sort((a, b) => b.priority.localeCompare(a.priority));

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        refreshControl={<RefreshControl refreshing={vm.loading} onRefresh={vm.reload} />}
      >
        <TechHeader
          eyebrow={`${count} mission${count > 1 ? 's' : ''} affectée${count > 1 ? 's' : ''}`}
          title="Mes interventions"
          initial={vm.initial}
        />
        <View style={styles.search}>
          <Feather name="search" size={18} color={colors.muted} />
          <TextInput
            value={q}
            onChangeText={(value) => router.setParams({ q: value })}
            placeholder="Rechercher une intervention"
            placeholderTextColor={colors.eyebrow}
            style={styles.input}
            autoCorrect={false}
          />
          <View style={styles.separator} />
          <Pressable
            onPress={() => setByPriority((v) => !v)}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Trier par priorité"
            accessibilityState={{ selected: byPriority }}
          >
            <Feather name="filter" size={18} color={byPriority ? colors.primary : colors.muted} />
          </Pressable>
        </View>
        <FilterTabs options={FILTERS} value={filter} onChange={setFilter} />
        {items.length > 0 ? (
          <InterventionList items={items} location={vm.location} />
        ) : (
          <EmptyState icon="inbox" title="Aucune intervention" text="Aucune mission ne correspond." />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, paddingTop: 12, gap: 14 },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    height: 50,
    paddingHorizontal: 14,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  input: { flex: 1, minWidth: 0, fontFamily: fonts.medium, fontSize: 13, color: colors.text },
  separator: { width: 1, height: 24, backgroundColor: colors.border },
});
