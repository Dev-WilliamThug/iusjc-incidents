import { Redirect, Stack } from 'expo-router';
import { useAuthStore } from '../../stores/auth.store';

export default function Layout() {
  const user = useAuthStore((s) => s.user);
  if (!user || user.role !== 'technician') return <Redirect href="/" />;
  return <Stack screenOptions={{ headerShown: false }} />;
}
