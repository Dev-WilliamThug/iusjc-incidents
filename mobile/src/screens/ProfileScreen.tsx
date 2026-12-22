import { Feather } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTabBarSpace } from '../theme/tabBar';
import { colors, fonts, type } from '../theme';
import { useProfileViewModel } from '../viewmodels/useProfileViewModel';

type Icon = keyof typeof Feather.glyphMap;

/** Écran de profil commun à tous les rôles (le ViewModel adapte le libellé du rôle et la chambre). */
export default function ProfileScreen() {
  const vm = useProfileViewModel();
  const tabBarSpace = useTabBarSpace();

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: tabBarSpace }]}>
        <View>
          <Text style={type.eyebrow}>Compte & préférences</Text>
          <Text style={type.h1}>Mon profil</Text>
        </View>

        {/* Carte d'identité */}
        <View style={styles.identity}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{vm.initials}</Text>
            <View style={styles.online} />
          </View>
          <Text style={styles.name}>{vm.name}</Text>
          <Text style={styles.role}>{vm.roleLabel}</Text>
          {vm.roomLabel ? <Text style={styles.room}>{vm.roomLabel}</Text> : null}
          <View style={styles.verified}>
            <Feather name="check-circle" size={13} color={colors.success} />
            <Text style={styles.verifiedText}>Compte vérifié</Text>
          </View>
        </View>

        {/* Application */}
        <Text style={styles.sectionLabel}>Application</Text>
        <View style={styles.group}>
          <Row
            icon="refresh-cw"
            label="Synchronisation"
            onPress={vm.sync}
            right={
              vm.syncing ? (
                <ActivityIndicator size="small" color={colors.primary} />
              ) : (
                <Text style={[styles.badge, !vm.synced && styles.badgeNeutral]}>{vm.syncLabel}</Text>
              )
            }
          />
          <Row icon="server" label="Serveur" right={<Text style={styles.value}>{vm.backendName}</Text>} />
          {vm.canResetDemo ? (
            <Row icon="rotate-ccw" label="Réinitialiser les données de démo" onPress={vm.resetDemo} chevron />
          ) : null}
          <Row icon="info" label="Version" right={<Text style={styles.value}>SJI FIX {vm.version}</Text>} last />
        </View>

        <Pressable
          onPress={vm.signOut}
          accessibilityRole="button"
          style={({ pressed }) => [styles.logout, pressed && { opacity: 0.8 }]}
        >
          <Feather name="log-out" size={18} color={colors.danger} />
          <Text style={styles.logoutText}>Se déconnecter</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

/** Ligne de réglage : icône, libellé, valeur ou chevron à droite. */
function Row({
  icon,
  label,
  right,
  onPress,
  chevron,
  last,
}: {
  icon: Icon;
  label: string;
  right?: ReactNode;
  onPress?: () => void;
  chevron?: boolean;
  last?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      style={({ pressed }) => [styles.row, !last && styles.divider, pressed && { backgroundColor: colors.input }]}
    >
      <View style={styles.rowIcon}>
        <Feather name={icon} size={17} color={colors.navy} />
      </View>
      <Text style={styles.rowLabel}>{label}</Text>
      {right}
      {chevron ? <Feather name="chevron-right" size={18} color={colors.eyebrow} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, paddingTop: 12, gap: 16, paddingBottom: 40 },
  identity: {
    alignItems: 'center',
    gap: 4,
    paddingVertical: 24,
    paddingHorizontal: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
  },
  avatar: {
    width: 76,
    height: 76,
    borderRadius: 24,
    backgroundColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  avatarText: { fontFamily: fonts.bold, fontSize: 24, color: '#fff' },
  online: {
    position: 'absolute',
    right: -3,
    bottom: -3,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.success,
    borderWidth: 3,
    borderColor: colors.surface,
  },
  name: { fontFamily: fonts.bold, fontSize: 20, color: colors.text },
  role: { fontFamily: fonts.medium, fontSize: 13, color: colors.muted },
  room: { fontFamily: fonts.regular, fontSize: 13, color: colors.muted },
  verified: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 10,
    backgroundColor: colors.successLight,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  verifiedText: { fontFamily: fonts.bold, fontSize: 12, color: colors.success },
  sectionLabel: { ...StyleSheet.flatten(type.eyebrow), marginTop: 6 },
  group: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    overflow: 'hidden',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 14 },
  divider: { borderBottomWidth: 1, borderBottomColor: colors.border },
  rowIcon: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: '#F1F4F8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowLabel: { flex: 1, fontFamily: fonts.semibold, fontSize: 14, color: colors.text },
  value: { fontFamily: fonts.medium, fontSize: 13, color: colors.muted },
  badge: {
    fontFamily: fonts.bold,
    fontSize: 12,
    color: colors.success,
    backgroundColor: colors.successLight,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
    overflow: 'hidden',
  },
  badgeNeutral: { color: colors.muted, backgroundColor: colors.input },
  logout: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    height: 54,
    marginTop: 8,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#FBD5D5',
    backgroundColor: colors.dangerLight,
  },
  logoutText: { fontFamily: fonts.bold, fontSize: 15, color: colors.danger },
});
