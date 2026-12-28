import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, fonts, type } from '../../../theme';
import { useProfileViewModel } from '../../../viewmodels/useProfileViewModel';

type Icon = keyof typeof Feather.glyphMap;

export default function TechProfile() {
  const vm = useProfileViewModel();
  // Rubriques de la maquette qui n'ont pas encore d'écran.
  const [soon, setSoon] = useState<string | null>(null);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Pressable
            onPress={() => router.navigate('/(tech)/(tabs)')}
            accessibilityRole="button"
            accessibilityLabel="Retour"
            style={styles.back}
          >
            <Feather name="chevron-left" size={20} color={colors.navy} />
          </Pressable>
          <View>
            <Text style={type.eyebrow}>Compte & préférences</Text>
            <Text style={type.h1}>Mon profil</Text>
          </View>
        </View>

        <View style={styles.identity}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{vm.initials}</Text>
            <View style={styles.online} />
          </View>
          <Text style={styles.name}>{vm.name}</Text>
          <Text style={styles.role}>Équipe maintenance</Text>
          <View style={styles.verified}>
            <View style={styles.verifiedDot} />
            <Text style={styles.verifiedText}>Compte vérifié</Text>
          </View>
        </View>

        <View style={styles.group}>
          <Row icon="bell" label="Notifications" onPress={() => setSoon('Notifications')} soon={soon === 'Notifications'} />
          <Row
            icon="refresh-cw"
            label="Synchronisation"
            onPress={vm.sync}
            right={
              vm.syncing ? (
                <ActivityIndicator size="small" color={colors.primary} />
              ) : (
                <Text style={styles.badge}>{vm.synced ? '● À jour' : 'À faire'}</Text>
              )
            }
          />
          <Row icon="clock" label="Historique des actions" onPress={() => router.navigate('/(tech)/(tabs)/historique')} />
          <Row icon="user" label="Paramètres du compte" onPress={() => setSoon('Paramètres')} soon={soon === 'Paramètres'} last />
        </View>

        <Pressable onPress={vm.signOut} accessibilityRole="button" style={styles.logout}>
          <Feather name="log-out" size={17} color={colors.danger} />
          <Text style={styles.logoutText}>Se déconnecter</Text>
        </Pressable>
        <Text style={styles.version}>SJI FIX · Version {vm.version}</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function Row({
  icon,
  label,
  right,
  onPress,
  soon,
  last,
}: {
  icon: Icon;
  label: string;
  right?: ReactNode;
  onPress: () => void;
  soon?: boolean;
  last?: boolean;
}) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={[styles.row, !last && styles.divider]}>
      <View style={styles.rowIcon}>
        <Feather name={icon} size={16} color={colors.navy} />
      </View>
      <Text style={styles.rowLabel}>{label}</Text>
      {soon ? <Text style={styles.soon}>Bientôt disponible</Text> : right}
      <Feather name="chevron-right" size={17} color={colors.eyebrow} />
    </Pressable>
  );
}

const card = { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border } as const;

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, paddingTop: 12, gap: 14 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  back: { ...card, width: 40, height: 40, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  identity: { ...card, alignItems: 'center', gap: 4, padding: 22, borderRadius: 20 },
  avatar: { width: 70, height: 70, borderRadius: 22, backgroundColor: colors.navy, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  avatarText: { fontFamily: fonts.bold, fontSize: 21, color: '#fff' },
  online: { position: 'absolute', right: -3, bottom: -3, width: 16, height: 16, borderRadius: 8, backgroundColor: colors.success, borderWidth: 3, borderColor: colors.surface },
  name: { fontFamily: fonts.medium, fontSize: 18, color: colors.text },
  role: { fontFamily: fonts.regular, fontSize: 12, color: colors.muted },
  verified: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8, backgroundColor: colors.successLight, borderRadius: 999, paddingHorizontal: 11, paddingVertical: 5 },
  verifiedDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.success },
  verifiedText: { fontFamily: fonts.bold, fontSize: 11, color: colors.success },
  group: { ...card, borderRadius: 18, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 13 },
  divider: { borderBottomWidth: 1, borderBottomColor: colors.border },
  rowIcon: { width: 34, height: 34, borderRadius: 11, backgroundColor: '#F1F4F8', alignItems: 'center', justifyContent: 'center' },
  rowLabel: { flex: 1, fontFamily: fonts.semibold, fontSize: 13, color: colors.text },
  badge: { fontFamily: fonts.bold, fontSize: 11, color: colors.success, backgroundColor: colors.successLight, borderRadius: 999, paddingHorizontal: 9, paddingVertical: 4, overflow: 'hidden' },
  soon: { fontFamily: fonts.medium, fontSize: 11, color: colors.muted },
  logout: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, height: 52, borderRadius: 15, borderWidth: 1, borderColor: '#FBD5D5', backgroundColor: colors.dangerLight },
  logoutText: { fontFamily: fonts.bold, fontSize: 14, color: colors.danger },
  version: { fontFamily: fonts.regular, fontSize: 11, color: colors.eyebrow, textAlign: 'center' },
});
