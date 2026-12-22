import { Redirect } from 'expo-router';
import { useAuthStore } from '../stores/auth.store';

/** Aiguillage selon le rôle renvoyé par Odoo. */
export default function Index() {
  const user = useAuthStore((s) => s.user);
  if (!user) return <Redirect href="/login" />;
  if (user.role === 'technician') return <Redirect href="/(tech)" />;
  if (user.role === 'manager') return <Redirect href="/(manager)/(tabs)" />;
  return <Redirect href="/(student)/(tabs)" />;
}
