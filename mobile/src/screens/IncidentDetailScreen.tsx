import { Feather } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../components/Button';
import { ScreenHeader } from '../components/ScreenHeader';
import { SelectField } from '../components/SelectField';
import { StageTimeline } from '../components/StageTimeline';
import { StatusBadge } from '../components/StatusBadge';
import { colors, fonts, type } from '../theme';
import { useIncidentActionsViewModel } from '../viewmodels/useIncidentActionsViewModel';
import { useIncidentDetailViewModel } from '../viewmodels/useIncidentDetailViewModel';

/** Détail d'un incident, commun aux rôles (le backend ne renvoie que les incidents autorisés). */
export default function IncidentDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { incident, details, loading } = useIncidentDetailViewModel(id);
  const actions = useIncidentActionsViewModel(incident);

  if (!incident || !details) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <ScreenHeader eyebrow="Détail du signalement" title="Incident" />
        </View>
        <View style={styles.center}>
          {loading ? (
            <ActivityIndicator color={colors.primary} />
          ) : (
            <>
              <Feather name="alert-circle" size={26} color={colors.muted} />
              <Text style={type.body}>Cet incident est introuvable.</Text>
            </>
          )}
        </View>
      </SafeAreaView>
    );
  }

  const [cover, ...others] = incident.photos;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <ScreenHeader eyebrow="Détail du signalement" title={`Incident ${incident.reference}`} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Visuel : photo de l'incident, sinon illustration de la catégorie */}
        <View style={styles.cover}>
          {cover ? (
            <Image source={{ uri: cover }} style={StyleSheet.absoluteFill} accessibilityLabel="Photo de l'incident" />
          ) : (
            <View style={styles.coverEmpty}>
              <Feather name={details.category.icon} size={44} color="rgba(255,255,255,0.9)" />
              <Text style={styles.coverEmptyText}>Aucune photo jointe</Text>
            </View>
          )}
          <View style={styles.coverBadge}>
            <StatusBadge stage={incident.stage} />
          </View>
        </View>

        {/* Titre et description */}
        <View style={{ gap: 6 }}>
          <Text style={styles.category}>
            {details.category.label}
            {incident.equipmentName ? ` · ${incident.equipmentName}` : ''}
          </Text>
          <Text style={styles.title}>{incident.name}</Text>
          {incident.description ? <Text style={styles.description}>{incident.description}</Text> : null}
        </View>

        {/* Localisation, date, priorité */}
        <View style={styles.infoCard}>
          <View style={styles.infoCol}>
            <Text style={type.eyebrow}>Localisation</Text>
            <Text style={styles.infoMain}>{details.location}</Text>
            <Text style={styles.infoSub}>Chambre {incident.roomName}</Text>
          </View>
          <View style={styles.infoDivider} />
          <View style={styles.infoCol}>
            <Text style={type.eyebrow}>Déclaré le</Text>
            <Text style={styles.infoMain}>{details.date}</Text>
            <Text style={styles.infoSub}>à {details.time}</Text>
          </View>
        </View>

        <View style={styles.priorityRow}>
          <Text style={type.label}>Priorité</Text>
          <View style={styles.priorityValue}>
            <View style={[styles.priorityDot, { backgroundColor: details.priority.color }]} />
            <Text style={styles.priorityText}>{details.priority.label}</Text>
          </View>
        </View>

        {/* Progression du workflow */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Progression</Text>
            <Text style={styles.progress}>{details.progress}%</Text>
          </View>
          <StageTimeline stage={incident.stage} />
        </View>

        {/* Technicien */}
        <View style={styles.techCard}>
          <View style={[styles.techAvatar, !incident.technicianName && { backgroundColor: colors.input }]}>
            {incident.technicianName ? (
              <Text style={styles.techInitials}>
                {incident.technicianName
                  .split(' ')
                  .map((p) => p[0])
                  .slice(0, 2)
                  .join('')}
              </Text>
            ) : (
              <Feather name="user" size={18} color={colors.muted} />
            )}
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.techLabel}>Technicien affecté</Text>
            <Text style={styles.techName}>{incident.technicianName ?? 'Pas encore affecté'}</Text>
          </View>
          {incident.technicianName ? (
            ['resolved', 'closed'].includes(incident.stage) ? (
              <View style={[styles.techBadge, styles.techBadgeDone]}>
                <Feather name="check" size={12} color={colors.muted} />
                <Text style={[styles.techBadgeText, { color: colors.muted }]}>Terminé</Text>
              </View>
            ) : (
              <View style={styles.techBadge}>
                <Feather name="tool" size={12} color={colors.success} />
                <Text style={styles.techBadgeText}>En charge</Text>
              </View>
            )
          ) : null}
        </View>

        {/* Actions du technicien */}
        {actions.canStart || actions.canResolve ? (
          <View style={{ gap: 10 }}>
            {actions.canStart ? (
              <Button label="Démarrer l’intervention" icon="play" onPress={actions.start} loading={actions.busy} />
            ) : (
              <Button label="Marquer comme résolu" icon="check" onPress={actions.resolve} loading={actions.busy} />
            )}
            {actions.error ? <Text style={styles.actionError}>{actions.error}</Text> : null}
          </View>
        ) : null}

        {/* Actions du responsable */}
        {actions.canAssign || actions.canClose ? (
          <View style={styles.actionsCard}>
            <Text style={type.eyebrow}>Actions du responsable</Text>
            {actions.canAssign ? (
              <SelectField
                label={incident.technicianId ? 'Réaffecter à un technicien' : 'Affecter à un technicien'}
                value={incident.technicianId}
                options={actions.technicianOptions}
                onChange={actions.assign}
                placeholder="Choisir un technicien"
                disabled={actions.busy}
              />
            ) : null}
            {actions.canClose ? (
              <Button label="Clôturer l’incident" icon="archive" onPress={actions.close} loading={actions.busy} />
            ) : null}
            {actions.error ? <Text style={styles.actionError}>{actions.error}</Text> : null}
          </View>
        ) : null}

        {/* Photos supplémentaires */}
        {others.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Autres photos</Text>
            <View style={styles.gallery}>
              {others.map((uri) => (
                <Image key={uri} source={{ uri }} style={styles.thumb} accessibilityLabel="Photo de l'incident" />
              ))}
            </View>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 8 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10 },
  content: { padding: 20, paddingTop: 8, gap: 18, paddingBottom: 40 },
  cover: { height: 190, borderRadius: 20, overflow: 'hidden', backgroundColor: colors.navy },
  coverEmpty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10 },
  coverEmptyText: { fontFamily: fonts.medium, fontSize: 13, color: 'rgba(255,255,255,0.7)' },
  coverBadge: { position: 'absolute', top: 12, right: 12 },
  category: {
    fontFamily: fonts.bold,
    fontSize: 11,
    letterSpacing: 1.1,
    textTransform: 'uppercase',
    color: colors.primary,
  },
  title: { fontFamily: fonts.bold, fontSize: 22, color: colors.text },
  description: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 21, color: colors.muted },
  infoCard: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    padding: 16,
  },
  infoCol: { flex: 1, gap: 4 },
  infoDivider: { width: 1, backgroundColor: colors.border, marginHorizontal: 14 },
  infoMain: { fontFamily: fonts.bold, fontSize: 14, color: colors.text },
  infoSub: { fontFamily: fonts.regular, fontSize: 12, color: colors.muted },
  priorityRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  priorityValue: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  priorityDot: { width: 9, height: 9, borderRadius: 5 },
  priorityText: { fontFamily: fonts.bold, fontSize: 14, color: colors.text },
  section: { gap: 14 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sectionTitle: { fontFamily: fonts.bold, fontSize: 18, color: colors.text },
  progress: { fontFamily: fonts.bold, fontSize: 14, color: colors.primary },
  techCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    padding: 12,
  },
  techAvatar: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  techInitials: { fontFamily: fonts.bold, fontSize: 13, color: '#fff' },
  techLabel: { fontFamily: fonts.regular, fontSize: 12, color: colors.muted },
  techName: { fontFamily: fonts.bold, fontSize: 15, color: colors.text },
  techBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.successLight,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  techBadgeDone: { backgroundColor: colors.input },
  techBadgeText: { fontFamily: fonts.bold, fontSize: 11, color: colors.success },
  actionsCard: {
    gap: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    padding: 16,
  },
  actionError: { fontFamily: fonts.medium, fontSize: 13, color: colors.danger },
  gallery: { flexDirection: 'row', gap: 10 },
  thumb: { width: 96, height: 96, borderRadius: 12, backgroundColor: colors.input },
});
