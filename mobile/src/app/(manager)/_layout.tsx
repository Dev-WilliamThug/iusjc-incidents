import { Redirect, Stack } from 'expo-router';
import { useAuthStore } from '../../stores/auth.store';
import { colors } from '../../theme';

/** Espace responsable : onglets + écrans empilés par-dessus (détail d'un incident). */
export default function ManagerLayout() {
  const user = useAuthStore((s) => s.user);
  // Sans session : directement vers la connexion (une double redirection boucle au premier rendu).
  if (!user) return <Redirect href="/login" />;
  if (user.role !== 'manager') return <Redirect href="/" />;
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }} />;
}
