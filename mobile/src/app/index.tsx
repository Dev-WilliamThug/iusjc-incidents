
import { Redirect } from 'expo-router';
import { useAuthStore } from '../stores/auth.store';

/** Aiguillage selon le rôle de l'utilisateur connecté. */
export default function Index() {
  const user = useAuthStore((state) => state.user);

  if (!user) return <Redirect href="/login" />;
  if (user.role === 'technician') return <Redirect href="/(tech)/(tabs)" />;
  if (user.role === 'manager') return <Redirect href="/(manager)/(tabs)" />;

  return <Redirect href="/(student)/(tabs)" />;
}
