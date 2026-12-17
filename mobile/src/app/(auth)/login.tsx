import { Redirect } from 'expo-router';
import { StyleSheet, Text, TextInput } from 'react-native';
import { Button } from '../../components/Button';
import { Screen } from '../../components/Screen';
import { useAuthStore } from '../../stores/auth.store';
import { colors } from '../../theme/colors';
import { useLoginViewModel } from '../../viewmodels/useLoginViewModel';

export default function LoginScreen() {
  const user = useAuthStore((s) => s.user);
  const vm = useLoginViewModel();
  if (user) return <Redirect href="/" />;

  return (
    <Screen title="IUSJC Incidents">
      <Text style={styles.subtitle}>Signalez et suivez les incidents de la cité universitaire.</Text>
      <TextInput
        style={styles.input}
        placeholder="Matricule ou identifiant"
        autoCapitalize="none"
        value={vm.login}
        onChangeText={vm.setLogin}
      />
      <TextInput
        style={styles.input}
        placeholder="Mot de passe"
        secureTextEntry
        value={vm.password}
        onChangeText={vm.setPassword}
      />
      {vm.error ? <Text style={styles.error}>{vm.error}</Text> : null}
      <Button label="Se connecter" onPress={vm.submit} loading={vm.loading} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  subtitle: { color: colors.muted, marginBottom: 12 },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
  },
  error: { color: colors.danger },
});
