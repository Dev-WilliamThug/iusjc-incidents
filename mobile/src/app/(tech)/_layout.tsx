import { Redirect, Stack } from 'expo-router';
import { useAuthStore } from '../../stores/auth.store';

export default function Layout() {
  const user = useAuthStore((s) => s.user);
  // Sans session : directement vers la connexion (une double redirection boucle au premier rendu).
  if (!user) return <Redirect href="/login" />;
  if (user.role !== 'technician') return <Redirect href="/" />;
  return <Stack screenOptions={{ headerShown: false }} />;
}
