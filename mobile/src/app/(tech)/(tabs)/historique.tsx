import { RefreshControl, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState } from '../../../components/EmptyState';
import { InterventionList } from '../../../components/tech/InterventionList';
import { TechHeader } from '../../../components/tech/TechHeader';
import { colors } from '../../../theme';
import { useTechViewModel } from '../../../viewmodels/useTechViewModel';

export default function TechHistory() {
  const vm = useTechViewModel();
  const count = vm.done.length;
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={vm.loading} onRefresh={vm.reload} />}
      >
        <TechHeader
          eyebrow={`${count} intervention${count > 1 ? 's' : ''} terminée${count > 1 ? 's' : ''}`}
          title="Historique"
          initial={vm.initial}
        />
        {count > 0 ? (
          <InterventionList items={vm.done} location={vm.location} showStage />
        ) : (
          <EmptyState icon="clock" title="Historique vide" text="Vos interventions terminées apparaîtront ici." />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, paddingTop: 12, gap: 14 },
});
