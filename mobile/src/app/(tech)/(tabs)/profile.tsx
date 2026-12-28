
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Screen } from '../../../components/Screen';
import { useAuthStore } from '../../../stores/auth.store';
import { colors } from '../../../theme/colors';

export default function TechnicianProfile() {
//recuperation des informations de l'utilisateur connecté et de la fonction de déconnexion depuis le store d'authentification  
  const user = useAuthStore((state) => state.user);
//SUPPRIME LA SESSION ENREGISTREE
  const signOut = useAuthStore((state) => state.signOut);
  const [loading, setLoading] = useState(false);

  const handleSignOut = () => {
    //DEMANDE DE CONFIRMATION AVANT LA DECONNEXION
    Alert.alert(
      'Déconnexion',
      'Voulez-vous vraiment vous déconnecter ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Se déconnecter',
          style: 'destructive',
          onPress: async () => {
            setLoading(true);
            try {
              await signOut();
              router.replace('/login');
            } catch {
              Alert.alert(
                'Erreur',
                'La déconnexion a échoué. Veuillez réessayer.',
              );
            } finally {
              setLoading(false);
            }
          },
        },
      ],
    );
  };

  return (
    <Screen eyebrow="ESPACE TECHNICIEN" title="Mon profil">
      <View style={styles.container}>
        <View style={styles.avatar}>
          <Feather name="user" size={38} color={colors.primary} />
        </View>

        <Text style={styles.name}>{user?.name ?? 'Technicien'}</Text>
        <Text style={styles.role}>Technicien de maintenance</Text>

        <View style={styles.card}>
          <View style={styles.infoRow}>
            <Feather name="user" size={19} color={colors.primary} />
            <View style={styles.infoText}>
              <Text style={styles.label}>Nom complet</Text>
              <Text style={styles.value}>{user?.name ?? 'Non renseigné'}</Text>
            </View>
          </View>

          <View style={styles.separator} />

          <View style={styles.infoRow}>
            <Feather name="hash" size={19} color={colors.primary} />
            <View style={styles.infoText}>
              <Text style={styles.label}>Identifiant</Text>
              <Text style={styles.value}>{user?.id ?? 'Non renseigné'}</Text>
            </View>
          </View>

          <View style={styles.separator} />

          <View style={styles.infoRow}>
            <Feather name="shield" size={19} color={colors.primary} />
            <View style={styles.infoText}>
              <Text style={styles.label}>Rôle</Text>
              <Text style={styles.value}>Technicien</Text>
            </View>
          </View>
        </View>

        <Pressable
          onPress={handleSignOut}
          disabled={loading}
          style={({ pressed }) => [
            styles.logoutButton,
            pressed && { opacity: 0.8 },
          ]}
        >
          {loading ? (
            <ActivityIndicator color={colors.danger} />
          ) : (
            <>
              <Feather name="log-out" size={19} color={colors.danger} />
              <Text style={styles.logoutText}>Se déconnecter</Text>
            </>
          )}
        </Pressable>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 14,
    paddingBottom: 24,
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
  },
  name: {
    fontSize: 21,
    fontWeight: '700',
    color: colors.text,
  },
  role: {
    fontSize: 13,
    color: colors.label,
  },
  card: {
    width: '100%',
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 17,
    marginTop: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 10,
  },
  infoText: {
    flex: 1,
    gap: 4,
  },
  label: {
    color: colors.muted,
    fontSize: 12,
  },
  value: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '600',
  },
  separator: {
    height: 1,
    backgroundColor: colors.border,
  },
  logoutButton: {
    width: '100%',
    minHeight: 52,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.danger,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginTop: 12,
  },
  logoutText: {
    color: colors.danger,
    fontSize: 14,
    fontWeight: '600',
  },
});
