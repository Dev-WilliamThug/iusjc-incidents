import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../../../components/Button';
import { IncidentCard } from '../../../components/IncidentCard';
import { StatCard } from '../../../components/StatCard';
import { useTabBarSpace } from '../../../theme/tabBar';
import { colors, fonts, type } from '../../../theme';
import { useStudentHomeViewModel } from '../../../viewmodels/useStudentHomeViewModel';

export default function StudentHome() {
  const vm = useStudentHomeViewModel();
  const tabBarSpace = useTabBarSpace();

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: tabBarSpace }]}
        refreshControl={<RefreshControl refreshing={vm.loading} onRefresh={vm.refresh} />}
      >
        {/* En-tête : date + salutation + avatar */}
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={type.eyebrow}>{vm.today}</Text>
            <Text style={type.h1}>Bonjour {vm.firstName}</Text>
          </View>
          <Pressable
            style={styles.avatar}
            onPress={() => router.navigate('/(student)/(tabs)/profile')}
            accessibilityRole="button"
            accessibilityLabel="Mon profil"
          >
            <Text style={styles.avatarText}>{vm.initials}</Text>
            <View style={styles.online} />
          </Pressable>
        </View>

        {/* Compteurs */}
        <View style={styles.stats}>
          <StatCard value={vm.stats.total} label="Signalements" icon="file-text" color={colors.primary} background={colors.primaryLight} />
          <StatCard value={vm.stats.pending} label="En attente" icon="clock" color="#B66D00" background="#FFF6DF" />
          <StatCard value={vm.stats.resolved} label="Résolus" icon="check" color={colors.success} background={colors.successLight} />
        </View>

        <View style={styles.actions}>
          <View style={{ flex: 1 }}>
            <Button label="Signaler un incident" icon="plus" onPress={() => router.push('/(student)/new-incident')} />
          </View>
          <Pressable
            onPress={() => router.navigate('/(student)/(tabs)/scanner')}
            accessibilityRole="button"
            accessibilityLabel="Scanner un QR Code"
            style={({ pressed }) => [styles.scanButton, pressed && { backgroundColor: colors.primaryLight }]}
          >
            <Feather name="maximize" size={22} color={colors.primary} />
          </Pressable>
        </View>

        {/* Activité récente */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={type.eyebrow}>Activité récente</Text>
            <Text style={styles.sectionTitle}>Mes signalements</Text>
          </View>
          <Pressable onPress={() => router.navigate('/(student)/(tabs)/incidents')} hitSlop={8}>
            <Text style={styles.link}>Tout voir</Text>
          </Pressable>
        </View>

        {vm.error ? <Text style={styles.error}>{vm.error}</Text> : null}

        {vm.recent.length > 0 ? (
          <View style={styles.list}>
            {vm.recent.map((incident, i) => (
              <IncidentCard
                key={incident.clientUuid}
                incident={incident}
                last={i === vm.recent.length - 1}
                onPress={() => router.push(`/(student)/incident/${incident.clientUuid}`)}
              />
            ))}
          </View>
        ) : !vm.loading ? (
          <View style={styles.empty}>
            <Feather name="inbox" size={26} color={colors.eyebrow} />
            <Text style={type.body}>Aucun signalement pour le moment.</Text>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, paddingTop: 12, gap: 18 },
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
  actions: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  scanButton: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stats: { flexDirection: 'row', gap: 10 },
  sectionHeader: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: 4 },
  sectionTitle: { fontFamily: fonts.bold, fontSize: 20, color: colors.text, marginTop: 2 },
  link: { fontFamily: fonts.bold, fontSize: 13, color: colors.primary },
  list: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    overflow: 'hidden',
  },
  empty: { alignItems: 'center', gap: 8, paddingVertical: 30 },
  error: { fontFamily: fonts.medium, fontSize: 13, color: colors.danger },
});
