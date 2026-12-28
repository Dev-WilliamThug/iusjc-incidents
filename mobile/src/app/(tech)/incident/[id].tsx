import { Feather } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../../../components/Button';
import { ScreenHeader } from '../../../components/ScreenHeader';
import { formatDateTime } from '../../../models/labels';
import { TECH_STATUS, techStatusOf } from '../../../models/techStatus';
import { colors, fonts, type } from '../../../theme';
import { useIncidentActionsViewModel } from '../../../viewmodels/useIncidentActionsViewModel';
import { useIncidentDetailViewModel } from '../../../viewmodels/useIncidentDetailViewModel';

/** Détail d'une intervention : photos, description, lieu, dates et actions du technicien. */
export default function TechIntervention() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { incident, details, loading } = useIncidentDetailViewModel(id);
  const actions = useIncidentActionsViewModel(incident);

  if (!incident || !details) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.content}>
          <ScreenHeader eyebrow="Intervention" title="Détail" />
          {loading ? (
            <ActivityIndicator color={colors.primary} />
          ) : (
            <Text style={type.body}>Cette intervention est introuvable.</Text>
          )}
        </View>
      </SafeAreaView>
    );
  }

  const status = TECH_STATUS[techStatusOf(incident)];
  const progress =
    incident.stage === 'assigned' ? 'Pas encore démarrée' : incident.stage === 'in_progress' ? 'Démarrée' : 'Résolue';
  const [cover, ...others] = incident.photos;

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <ScreenHeader eyebrow="Intervention" title={incident.reference} />
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.cover}>
          {cover ? (
            <Image source={{ uri: cover }} style={StyleSheet.absoluteFill} accessibilityLabel="Photo de l'incident" />
          ) : (
            <>
              <Feather name={details.category.icon} size={40} color="#fff" />
              <Text style={styles.coverText}>Aucune photo jointe</Text>
            </>
          )}
        </View>
        {others.length > 0 ? (
          <View style={styles.gallery}>
            {others.map((uri) => (
              <Image key={uri} source={{ uri }} style={styles.thumb} accessibilityLabel="Photo de l'incident" />
            ))}
          </View>
        ) : null}

        <View style={{ gap: 8 }}>
          <View style={[styles.badge, { backgroundColor: status.background }]}>
            <Text style={[styles.badgeText, { color: status.color }]}>{status.label}</Text>
          </View>
          <Text style={styles.title}>{incident.name}</Text>
        </View>

        <Text style={type.eyebrow}>Description</Text>
        <View style={styles.card}>
          <Text style={styles.description}>{incident.description || 'Aucune description fournie.'}</Text>
        </View>

        <Text style={type.eyebrow}>Informations</Text>
        <View style={styles.card}>
          <Info icon="map-pin" label="Lieu" value={`${details.location} · Chambre ${incident.roomName}`} />
          <Info icon={details.category.icon} label="Catégorie" value={details.category.label} />
          <Info icon="box" label="Équipement" value={incident.equipmentName ?? 'Non précisé'} />
          <Info icon="flag" label="Priorité" value={details.priority.label} />
          <Info icon="activity" label="Avancement" value={progress} />
          <Info icon="user" label="Technicien" value={incident.technicianName ?? 'Non affecté'} />
          <Info icon="calendar" label="Déclarée le" value={`${details.date} à ${details.time}`} />
          <Info icon="refresh-cw" label="Dernière mise à jour" value={formatDateTime(incident.updatedAt)} />
        </View>

        {actions.canStart ? (
          <Button label="Démarrer l’intervention" icon="play" onPress={actions.start} loading={actions.busy} />
        ) : null}
        {actions.canResolve ? (
          <Button label="Marquer comme terminée" icon="check" onPress={actions.resolve} loading={actions.busy} />
        ) : null}
        {actions.error ? <Text style={styles.error}>{actions.error}</Text> : null}
      </ScrollView>
    </SafeAreaView>
  );
}

function Info({ icon, label, value }: { icon: keyof typeof Feather.glyphMap; label: string; value: string }) {
  return (
    <View style={styles.info}>
      <Feather name={icon} size={16} color={colors.primary} />
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.value}>{value}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: { paddingHorizontal: 20, paddingVertical: 10 },
  content: { padding: 20, paddingTop: 8, gap: 14 },
  cover: { height: 200, borderRadius: 20, overflow: 'hidden', backgroundColor: colors.navy, alignItems: 'center', justifyContent: 'center', gap: 10 },
  coverText: { fontFamily: fonts.medium, fontSize: 13, color: '#C3CEDF' },
  gallery: { flexDirection: 'row', gap: 10 },
  thumb: { width: 90, height: 90, borderRadius: 12 },
  badge: { alignSelf: 'flex-start', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5 },
  badgeText: { fontFamily: fonts.bold, fontSize: 11 },
  title: { fontFamily: fonts.bold, fontSize: 21, color: colors.text },
  card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 16, padding: 14 },
  description: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 21, color: colors.text },
  info: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 9 },
  label: { fontFamily: fonts.medium, fontSize: 11, color: colors.muted },
  value: { fontFamily: fonts.bold, fontSize: 13.5, color: colors.text },
  error: { fontFamily: fonts.medium, fontSize: 13, color: colors.danger },
});
