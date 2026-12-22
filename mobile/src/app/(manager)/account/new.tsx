import { useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../../../components/Button';
import { ChipGroup } from '../../../components/ChipGroup';
import { FormSection } from '../../../components/FormSection';
import { ScreenHeader } from '../../../components/ScreenHeader';
import { SelectField } from '../../../components/SelectField';
import { TextField } from '../../../components/TextField';
import { colors, fonts } from '../../../theme';
import { type AccountType, useNewAccountViewModel } from '../../../viewmodels/useNewAccountViewModel';

/** Création d'un compte étudiant ou technicien par le responsable. */
export default function NewAccountScreen() {
  const params = useLocalSearchParams<{ type?: string }>();
  const vm = useNewAccountViewModel(params.type === 'technician' ? 'technician' : 'student');
  const isStudent = vm.type === 'student';

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <ScreenHeader eyebrow="Gestion des comptes" title="Nouveau compte" />
      </View>

      <KeyboardAwareScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" bottomOffset={24}>
        <FormSection title="1 · Type de compte">
          <ChipGroup<AccountType>
            options={[
              { value: 'student', label: 'Étudiant', icon: 'user' },
              { value: 'technician', label: 'Technicien', icon: 'tool' },
            ]}
            value={vm.type}
            onChange={vm.setType}
            columns={2}
          />
        </FormSection>

        <FormSection title="2 · Identité">
          <Field error={vm.errors.name}>
            <TextField
              label="Nom complet"
              icon="user"
              placeholder="ex. Jordan Tchinda"
              value={vm.name}
              onChangeText={vm.setName}
              autoCapitalize="words"
            />
          </Field>
          <Field error={vm.errors.login}>
            <TextField
              label={isStudent ? 'Matricule' : 'Identifiant de connexion'}
              icon={isStudent ? 'hash' : 'at-sign'}
              placeholder={isStudent ? 'ex. SJI2026043' : 'ex. p.ngono'}
              value={vm.login}
              onChangeText={vm.setLogin}
              autoCapitalize={isStudent ? 'characters' : 'none'}
              autoCorrect={false}
            />
          </Field>
          <Field error={vm.errors.email}>
            <TextField
              label="E-mail (facultatif)"
              icon="mail"
              placeholder="prenom.nom@iusjc.cm"
              value={vm.email}
              onChangeText={vm.setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </Field>
          <Field error={vm.errors.phone}>
            <TextField
              label="Téléphone (facultatif)"
              icon="phone"
              placeholder="+237 6 99 00 00 00"
              value={vm.phone}
              onChangeText={vm.setPhone}
              keyboardType="phone-pad"
            />
          </Field>
        </FormSection>

        {isStudent ? (
          <FormSection title="3 · Chambre">
            <View style={styles.row}>
              <SelectField
                label="Bâtiment"
                value={vm.building}
                options={vm.buildings.map((b) => ({ value: b, label: `Bâtiment ${b}` }))}
                onChange={vm.selectBuilding}
              />
              <SelectField
                label="Étage"
                value={vm.floor}
                options={vm.floors.map((f) => ({ value: f, label: f === 0 ? 'RDC' : `${f}${f === 1 ? 'er' : 'e'} étage` }))}
                onChange={vm.selectFloor}
                disabled={!vm.building}
              />
            </View>
            <SelectField
              label="Chambre"
              value={vm.roomId}
              options={vm.roomOptions}
              onChange={vm.selectRoom}
              disabled={vm.floor === null}
              placeholder={vm.floor === null ? "Choisissez d'abord l'étage" : 'Choisir la chambre'}
              error={vm.errors.room}
            />
          </FormSection>
        ) : null}

        <Button label="Créer le compte" icon="user-plus" onPress={vm.submit} />
      </KeyboardAwareScrollView>
    </SafeAreaView>
  );
}

function Field({ error, children }: { error?: string; children: React.ReactNode }) {
  return (
    <View>
      {children}
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 8 },
  content: { padding: 20, paddingTop: 8, gap: 14, paddingBottom: 40 },
  row: { flexDirection: 'row', gap: 10 },
  error: { fontFamily: fonts.medium, fontSize: 12, color: colors.danger, marginTop: 6 },
});
