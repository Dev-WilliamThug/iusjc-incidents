import { Redirect, Stack } from 'expo-router';
import { useAuthStore } from '../../stores/auth.store';
import { colors } from '../../theme';


export default function StudentLayout() {
  const user = useAuthStore((s) => s.user);
  // Sans session : directement vers la connexion (une double redirection boucle au premier rendu).
  if (!user) return <Redirect href="/login" />;
  if (user.role !== 'student') return <Redirect href="/" />;
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }} />;
}
