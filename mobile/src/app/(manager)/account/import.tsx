import { Feather } from '@expo/vector-icons';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../../../components/Button';
import { FormSection } from '../../../components/FormSection';
import { ScreenHeader } from '../../../components/ScreenHeader';
import { notify } from '../../../services/confirm';
import { colors, fonts, type } from '../../../theme';

/** Colonnes attendues dans le fichier CSV fourni par l'administration. */
const COLUMNS = [
  { name: 'matricule', required: true, example: 'SJI2026043' },
  { name: 'nom_complet', required: true, example: 'Awa Ndiaye' },
  { name: 'batiment', required: true, example: 'B' },
  { name: 'chambre', required: true, example: 'B-204' },
  { name: 'email', required: false, example: 'awa.ndiaye@iusjc.cm' },
  { name: 'telephone', required: false, example: '+237 699 00 00 00' },
];

type RowStatus = 'ok' | 'warning' | 'error';

/** Aperçu d'exemple : montre la disposition de l'étape de vérification. */
const PREVIEW: { matricule: string; name: string; room: string; status: RowStatus; message?: string }[] = [
  { matricule: 'SJI2026043', name: 'Brice Kamga', room: 'B-205', status: 'ok' },
  { matricule: 'SJI2026044', name: 'Linda Fotso', room: 'B-305', status: 'ok' },
  { matricule: 'SJI2026045', name: 'Hervé Mballa', room: 'B-104', status: 'ok' },
  { matricule: 'SJI2026046', name: 'Grâce Ebode', room: 'C-110', status: 'warning', message: 'Chambre inconnue' },
  { matricule: 'SJI2026001', name: 'Jordan Tchinda', room: 'B-204', status: 'error', message: 'Matricule déjà utilisé' },
];

const STATUS = {
  ok: { icon: 'check-circle', color: colors.success, background: colors.successLight, label: 'Valides' },
  warning: { icon: 'alert-triangle', color: '#B66D00', background: '#FFF6DF', label: 'À corriger' },
  error: { icon: 'x-circle', color: colors.danger, background: colors.dangerLight, label: 'Doublons' },
} as const;

const soon = () =>
  notify('Bientôt disponible', 'L’import CSV sera activé quand le backend sera branché. La disposition est prête.');

/** Import en masse des étudiants depuis un fichier CSV (disposition de l'interface). */
export default function ImportStudentsScreen() {
  const counts = (s: RowStatus) => PREVIEW.filter((r) => r.status === s).length;
  const valid = counts('ok');

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <ScreenHeader eyebrow="Gestion des comptes" title="Importer des étudiants" />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={type.body}>
          Créez en une fois les comptes de tous les résidents à partir de la liste fournie par l’administration.
        </Text>

        {/* 1. Préparer le fichier */}
        <FormSection title="1 · Préparer le fichier">
          <Text style={styles.text}>Une ligne par étudiant, avec les colonnes suivantes :</Text>
          <View style={styles.table}>
            <View style={[styles.tr, styles.thead]}>
              <Text style={[styles.th, { flex: 1.2 }]}>Colonne</Text>
              <Text style={[styles.th, { flex: 1.4 }]}>Exemple</Text>
            </View>
            {COLUMNS.map((c, i) => (
              <View key={c.name} style={[styles.tr, i < COLUMNS.length - 1 && styles.trDivider]}>
                <View style={[styles.colName, { flex: 1.2 }]}>
                  <Text style={styles.code}>{c.name}</Text>
                  {c.required ? <Text style={styles.required}>*</Text> : null}
                </View>
                <Text style={[styles.td, { flex: 1.4 }]} numberOfLines={1}>
                  {c.example}
                </Text>
              </View>
            ))}
          </View>
          <Text style={styles.hint}>* obligatoire · séparateur « ; » ou « , » · encodage UTF-8</Text>
          <Button label="Télécharger le modèle CSV" icon="download" variant="secondary" onPress={soon} />
        </FormSection>

        {/* 2. Choisir le fichier */}
        <FormSection title="2 · Choisir le fichier">
          <Pressable onPress={soon} accessibilityRole="button" style={({ pressed }) => [styles.drop, pressed && { opacity: 0.8 }]}>
            <View style={styles.dropIcon}>
              <Feather name="file-text" size={22} color={colors.primary} />
            </View>
            <Text style={styles.dropTitle}>Sélectionner un fichier .csv</Text>
            <Text style={styles.hint}>Depuis le téléphone, Google Drive ou un e-mail · 500 lignes maximum</Text>
          </Pressable>
        </FormSection>

        {/* 3. Vérifier avant l'import */}
        <FormSection title="3 · Vérifier avant l’import">
          <View style={styles.exampleTag}>
            <Feather name="eye" size={12} color={colors.muted} />
            <Text style={styles.exampleText}>Exemple d’aperçu</Text>
          </View>

          <View style={styles.counters}>
            {(['ok', 'warning', 'error'] as const).map((s) => (
              <View key={s} style={[styles.counter, { backgroundColor: STATUS[s].background }]}>
                <Text style={[styles.counterValue, { color: STATUS[s].color }]}>{counts(s)}</Text>
                <Text style={[styles.counterLabel, { color: STATUS[s].color }]}>{STATUS[s].label}</Text>
              </View>
            ))}
          </View>

          <View style={styles.table}>
            {PREVIEW.map((r, i) => (
              <View key={r.matricule + r.name} style={[styles.previewRow, i < PREVIEW.length - 1 && styles.trDivider]}>
                <Feather name={STATUS[r.status].icon} size={18} color={STATUS[r.status].color} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.previewName}>{r.name}</Text>
                  <Text style={styles.previewMeta}>
                    {r.matricule} · Ch. {r.room}
                  </Text>
                </View>
                {r.message ? (
                  <Text style={[styles.previewMsg, { color: STATUS[r.status].color }]}>{r.message}</Text>
                ) : null}
              </View>
            ))}
          </View>
          <Text style={styles.hint}>Les lignes à corriger ou en double seront ignorées.</Text>
        </FormSection>

        <Button label={`Importer ${valid} comptes`} icon="upload" onPress={soon} disabled />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 8 },
  content: { padding: 20, paddingTop: 8, gap: 14, paddingBottom: 40 },
  text: { fontFamily: fonts.regular, fontSize: 13, color: colors.text },
  hint: { fontFamily: fonts.regular, fontSize: 12, color: colors.muted, textAlign: 'center' },
  table: { borderWidth: 1, borderColor: colors.border, borderRadius: 12, overflow: 'hidden' },
  tr: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 10, gap: 8 },
  thead: { backgroundColor: colors.input },
  trDivider: { borderBottomWidth: 1, borderBottomColor: colors.border },
  th: { fontFamily: fonts.bold, fontSize: 11, letterSpacing: 0.6, textTransform: 'uppercase', color: colors.label },
  colName: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  code: { fontFamily: fonts.semibold, fontSize: 13, color: colors.navy },
  required: { fontFamily: fonts.bold, fontSize: 13, color: colors.danger },
  td: { fontFamily: fonts.regular, fontSize: 13, color: colors.muted },
  drop: {
    alignItems: 'center',
    gap: 8,
    paddingVertical: 24,
    paddingHorizontal: 16,
    borderRadius: 14,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  dropIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dropTitle: { fontFamily: fonts.bold, fontSize: 15, color: colors.primary },
  exampleTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    backgroundColor: colors.input,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  exampleText: { fontFamily: fonts.semibold, fontSize: 11, color: colors.muted },
  counters: { flexDirection: 'row', gap: 8 },
  counter: { flex: 1, borderRadius: 12, paddingVertical: 10, alignItems: 'center', gap: 2 },
  counterValue: { fontFamily: fonts.extrabold, fontSize: 20 },
  counterLabel: { fontFamily: fonts.semibold, fontSize: 11 },
  previewRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, paddingVertical: 10 },
  previewName: { fontFamily: fonts.semibold, fontSize: 14, color: colors.text },
  previewMeta: { fontFamily: fonts.regular, fontSize: 12, color: colors.muted },
  previewMsg: { fontFamily: fonts.semibold, fontSize: 11, textAlign: 'right', maxWidth: 110 },
});
