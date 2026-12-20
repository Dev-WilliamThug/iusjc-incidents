import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../../components/Button';
import { ChipGroup } from '../../components/ChipGroup';
import { FormSection } from '../../components/FormSection';
import { PhotoPicker } from '../../components/PhotoPicker';
import { ScreenHeader } from '../../components/ScreenHeader';
import { SelectField } from '../../components/SelectField';
import { TextField } from '../../components/TextField';
import type { Incident } from '../../models';
import { CATEGORIES, PRIORITIES } from '../../models/labels';
import { colors, fonts, type } from '../../theme';
import { useNewIncidentViewModel } from '../../viewmodels/useNewIncidentViewModel';

const toNumber = (v?: string) => (v ? Number(v) || undefined : undefined);

export default function NewIncidentScreen() {
  const params = useLocalSearchParams<{ roomId?: string; equipmentId?: string }>();
  const vm = useNewIncidentViewModel({ roomId: toNumber(params.roomId), equipmentId: toNumber(params.equipmentId) });

  if (vm.created) return <Success incident={vm.created} firstName={vm.firstName} />;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <ScreenHeader eyebrow="Signaler un problème" title="Nouvel incident" />
      </View>

      <KeyboardAwareScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        bottomOffset={24}
      >
        <FormSection title="1 · Localisation">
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
            options={vm.roomOptions.map((r) => ({ value: r.id, label: r.name }))}
            onChange={vm.selectRoom}
            disabled={vm.floor === null}
            placeholder={vm.floor === null ? "Choisissez d'abord l'étage" : 'Choisir la chambre'}
            error={vm.errors.room}
          />
        </FormSection>

        <FormSection title="2 · Incident">
          <View style={{ gap: 8 }}>
            <Text style={type.label}>Catégorie</Text>
            <ChipGroup
              options={CATEGORIES.map((c) => ({ value: c.key, label: c.label, icon: c.icon }))}
              value={vm.category}
              onChange={vm.selectCategory}
              columns={3}
            />
            {vm.errors.category ? <Text style={styles.error}>{vm.errors.category}</Text> : null}
          </View>
          <View>
            <TextField
              label="Titre"
              icon="edit-3"
              placeholder="ex. Fuite sous le lavabo"
              value={vm.title}
              onChangeText={vm.changeTitle}
              maxLength={60}
              returnKeyType="next"
            />
            {vm.errors.title ? <Text style={styles.error}>{vm.errors.title}</Text> : null}
          </View>

          <SelectField
            label="Équipement (facultatif)"
            value={vm.equipmentId}
            options={vm.equipmentOptions.map((e) => ({ value: e.id, label: e.name }))}
            onChange={vm.selectEquipment}
            disabled={!vm.roomId || vm.equipmentOptions.length === 0}
            placeholder={!vm.roomId ? "Choisissez d'abord la chambre" : 'Choisir un équipement'}
          />

          <TextField
            label="Description"
            placeholder="Décrivez le problème : depuis quand, ce que vous constatez…"
            value={vm.description}
            onChangeText={vm.setDescription}
            multiline
            maxLength={500}
            style={styles.multiline}
          />
        </FormSection>

        <FormSection title="3 · Priorité">
          <ChipGroup
            options={PRIORITIES.map((p) => ({ value: p.key, label: p.label, dot: p.color }))}
            value={vm.priority}
            onChange={vm.setPriority}
            columns={2}
          />
        </FormSection>

        <FormSection title="4 · Photos">
          <PhotoPicker photos={vm.photos} onChange={vm.setPhotos} />
        </FormSection>

        {vm.submitError ? (
          <View style={styles.submitError} accessibilityLiveRegion="polite">
            <Feather name="alert-circle" size={16} color={colors.danger} />
            <Text style={styles.submitErrorText}>{vm.submitError}</Text>
          </View>
        ) : null}

        <Button label="Envoyer le signalement" icon="send" onPress={vm.submit} loading={vm.submitting} />
      </KeyboardAwareScrollView>
    </SafeAreaView>
  );
}

/** Confirmation après envoi (écran « Merci, Jordan » de la maquette). */
function Success({ incident, firstName }: { incident: Incident; firstName: string }) {
  return (
    <SafeAreaView style={[styles.safe, styles.success]}>
      <View style={styles.successMark}>
        <Feather name="check" size={34} color={colors.success} />
      </View>
      <Text style={type.eyebrow}>Signalement transmis</Text>
      <Text style={styles.successTitle}>Merci, {firstName}.</Text>
      <Text style={styles.successText}>
        Votre incident <Text style={styles.bold}>{incident.reference}</Text> a bien été enregistré. L’équipe de
        maintenance vous tiendra informé.
      </Text>
      <View style={styles.successActions}>
        <Button
          label="Suivre mon signalement"
          icon="eye"
          onPress={() => router.replace(`/(student)/incident/${incident.clientUuid}`)}
        />
        <Button label="Retour à l’accueil" variant="secondary" onPress={() => router.dismissTo('/(student)/(tabs)')} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 8 },
  content: { padding: 20, paddingTop: 8, gap: 14, paddingBottom: 40 },
  row: { flexDirection: 'row', gap: 10 },
  multiline: { minHeight: 96, textAlignVertical: 'top', paddingTop: 14 },
  error: { fontFamily: fonts.medium, fontSize: 12, color: colors.danger, marginTop: 6 },
  submitError: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.dangerLight,
    borderRadius: 11,
    padding: 12,
  },
  submitErrorText: { flex: 1, fontFamily: fonts.medium, fontSize: 13, color: colors.danger },
  success: { alignItems: 'center', justifyContent: 'center', padding: 28, gap: 12 },
  successMark: {
    width: 80,
    height: 80,
    borderRadius: 26,
    backgroundColor: colors.successLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  successTitle: { fontFamily: fonts.semibold, fontSize: 30, color: colors.text },
  successText: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 22, color: colors.muted, textAlign: 'center' },
  bold: { fontFamily: fonts.bold, color: colors.text },
  successActions: { alignSelf: 'stretch', gap: 12, marginTop: 20 },
});
