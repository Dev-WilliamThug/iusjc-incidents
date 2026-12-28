import { Feather } from '@expo/vector-icons';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../../components/Button';
import { ScreenHeader } from '../../components/ScreenHeader';
import { TechAvatar } from '../../components/tech/TechAvatar';
import { TextField } from '../../components/TextField';
import { colors, fonts, type } from '../../theme';
import { useAccountViewModel } from '../../viewmodels/useAccountViewModel';
import { useAvatarViewModel } from '../../viewmodels/useAvatarViewModel';
import { useProfileViewModel } from '../../viewmodels/useProfileViewModel';
import { useAuthStore } from '../../stores/auth.store';

export default function TechSettings() {
  const vm = useProfileViewModel();
  const avatar = useAvatarViewModel();
  const account = useAccountViewModel();
  const userId = useAuthStore((s) => s.user?.id);

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAwareScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" bottomOffset={20}>
        <ScreenHeader eyebrow="Mon profil" title="Paramètres du compte" />

        <View style={[styles.card, styles.photo]}>
          <TechAvatar initials={vm.initials} size={104} ring={colors.surface} />
          <View style={styles.actions}>
            <Button label="Choisir une photo" icon="image" onPress={() => avatar.pick('library')} />
            {Platform.OS !== 'web' ? (
              <Button label="Prendre une photo" icon="camera" variant="secondary" onPress={() => avatar.pick('camera')} />
            ) : null}
            {avatar.photo ? (
              <Pressable onPress={avatar.remove} accessibilityRole="button" style={styles.remove}>
                <Feather name="trash-2" size={15} color={colors.danger} />
                <Text style={styles.removeText}>Retirer la photo</Text>
              </Pressable>
            ) : null}
            {avatar.error ? <Text style={styles.error}>{avatar.error}</Text> : null}
          </View>
        </View>

        {account.canEditName ? (
          <>
            <Text style={type.eyebrow}>Informations personnelles</Text>
            <View style={[styles.card, styles.form]}>
              <TextField label="Prénom" icon="user" value={account.firstName} onChangeText={account.setFirstName} />
              <TextField label="Nom" icon="user" value={account.lastName} onChangeText={account.setLastName} />
              <Feedback message={account.nameMessage} />
              <Button label="Enregistrer" onPress={account.saveName} loading={account.busy === 'name'} />
            </View>
          </>
        ) : null}

        {account.canChangePassword ? (
          <>
            <Text style={type.eyebrow}>Mot de passe</Text>
            <View style={[styles.card, styles.form]}>
              <TextField label="Mot de passe actuel" icon="lock" secure autoCapitalize="none" value={account.current} onChangeText={account.setCurrent} />
              <TextField label="Nouveau mot de passe" icon="lock" secure autoCapitalize="none" value={account.next} onChangeText={account.setNext} />
              <TextField label="Confirmer le mot de passe" icon="lock" secure autoCapitalize="none" value={account.confirmation} onChangeText={account.setConfirmation} />
              <Feedback message={account.passwordMessage} />
              <Button label="Modifier le mot de passe" onPress={account.savePassword} loading={account.busy === 'password'} />
            </View>
          </>
        ) : null}

        <Text style={type.eyebrow}>Non modifiable</Text>
        <View style={styles.card}>
          <Info label="Identifiant" value={String(userId ?? '—')} />
          <Info label="Rôle" value={vm.roleLabel} />
        </View>
      </KeyboardAwareScrollView>
    </SafeAreaView>
  );
}

function Feedback({ message }: { message: { ok: boolean; text: string } | null }) {
  return message ? (
    <Text style={[styles.error, message.ok && { color: colors.success }]} accessibilityLiveRegion="polite">
      {message.text}
    </Text>
  ) : null;
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.info}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, gap: 16 },
  card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 18, padding: 16 },
  photo: { alignItems: 'center', gap: 18 },
  actions: { alignSelf: 'stretch', gap: 10 },
  form: { gap: 12 },
  remove: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 8 },
  removeText: { fontFamily: fonts.bold, fontSize: 13, color: colors.danger },
  error: { fontFamily: fonts.medium, fontSize: 12, color: colors.danger, textAlign: 'center' },
  info: { paddingVertical: 10, gap: 3 },
  label: { fontFamily: fonts.medium, fontSize: 12, color: colors.muted },
  value: { fontFamily: fonts.bold, fontSize: 14, color: colors.text },
});
