import { Feather } from '@expo/vector-icons';
import Constants from 'expo-constants';
import { Redirect } from 'expo-router';
import { useRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BrandMark } from '../../components/BrandMark';
import { Button } from '../../components/Button';
import { TextField, type TextFieldRef } from '../../components/TextField';
import { useAuthStore } from '../../stores/auth.store';
import { colors, fonts, radius, type } from '../../theme';
import { useLoginViewModel } from '../../viewmodels/useLoginViewModel';

/** Espace gardé entre le champ actif et le haut du clavier (laisse voir le bouton). */
const KEYBOARD_GAP = 96;

export default function LoginScreen() {
  const user = useAuthStore((s) => s.user);
  const vm = useLoginViewModel();
  const passwordRef = useRef<TextFieldRef>(null);

  if (user) return <Redirect href="/" />;

  return (
    <SafeAreaView style={styles.safe}>
      {/* Fait défiler le formulaire pour garder le champ actif (et le bouton) au-dessus du clavier,
          sur iOS comme sur Android (edge-to-edge, où adjustResize n'agit plus). */}
      <KeyboardAwareScrollView
        style={styles.flex}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        bottomOffset={KEYBOARD_GAP}
        showsVerticalScrollIndicator={false}
      >
          <BrandMark />

          <View style={styles.hero}>
            <View style={styles.heroBadge}>
              <View style={styles.heroDot} />
              <Text style={styles.heroBadgeText}>Campus IUSJC</Text>
            </View>
            <Text style={styles.heroTitle}>La maintenance du campus, simplement.</Text>
            <Text style={styles.heroText}>Signalez un problème en quelques secondes et suivez son traitement.</Text>
            <Feather name="tool" size={120} color="rgba(255,255,255,0.06)" style={styles.heroWatermark} />
          </View>

          <View style={styles.header}>
            <Text style={type.eyebrow}>Connexion</Text>
            <Text style={type.h1}>Bienvenue</Text>
            <Text style={type.body}>
              Connectez-vous avec l’adresse e-mail de votre compte.
            </Text>
          </View>

          <View style={styles.card}>
            <TextField
              label="Adresse e-mail"
              icon="mail"
              placeholder="prenom.nom@exemple.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              textContentType="emailAddress"
              returnKeyType="next"
              value={vm.login}
              onChangeText={vm.setLogin}
              onSubmitEditing={() => passwordRef.current?.focus()}
            />
            <TextField
              ref={passwordRef}
              label="Mot de passe"
              icon="lock"
              placeholder="Votre mot de passe"
              secure
              autoComplete="password"
              textContentType="password"
              returnKeyType="go"
              value={vm.password}
              onChangeText={vm.setPassword}
              onSubmitEditing={vm.submit}
            />

            {vm.error ? (
              <View style={styles.error} accessibilityLiveRegion="polite">
                <Feather name="alert-circle" size={16} color={colors.danger} />
                <Text style={styles.errorText}>{vm.error}</Text>
              </View>
            ) : null}

            <Button label="Se connecter" icon="log-in" onPress={vm.submit} loading={vm.loading} />
          </View>

          <Text style={styles.help}>
            Mot de passe oublié ? Adressez-vous au responsable de la cité universitaire.
          </Text>
          <Text style={styles.version}>SJI FIX · Version {Constants.expoConfig?.version}</Text>
      </KeyboardAwareScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  content: { padding: 20, paddingTop: 16, gap: 20, flexGrow: 1 },
  hero: {
    backgroundColor: colors.navy,
    borderRadius: 22,
    padding: 20,
    gap: 10,
    overflow: 'hidden',
  },
  heroBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  heroDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: '#fff' },
  heroBadgeText: { fontFamily: fonts.bold, fontSize: 11, color: '#fff' },
  heroTitle: { fontFamily: fonts.bold, fontSize: 22, lineHeight: 28, color: '#fff', maxWidth: '85%' },
  heroText: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 19, color: 'rgba(255,255,255,0.75)', maxWidth: '85%' },
  heroWatermark: { position: 'absolute', right: -18, bottom: -22, transform: [{ rotate: '-15deg' }] },
  header: { gap: 6 },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    padding: 16,
    gap: 14,
  },
  error: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.dangerLight,
    borderRadius: radius.sm,
    padding: 12,
  },
  errorText: { flex: 1, fontFamily: fonts.medium, fontSize: 13, color: colors.danger },
  help: { fontFamily: fonts.regular, fontSize: 12, color: colors.muted, textAlign: 'center', lineHeight: 18 },
  version: { fontFamily: fonts.medium, fontSize: 11, color: colors.eyebrow, textAlign: 'center', marginTop: 'auto' },
});
