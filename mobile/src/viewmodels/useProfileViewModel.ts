import Constants from 'expo-constants';
import { useEffect, useState } from 'react';
import { backend } from '../data/backend';
import type { Room } from '../models';
import { confirm } from '../services/confirm';
import { useAuthStore } from '../stores/auth.store';
import { useIncidentsStore } from '../stores/incidents.store';

const ROLE_LABEL = { student: 'Étudiant résident', technician: 'Technicien de maintenance', manager: 'Responsable' };

/** Profil : identité, état de la synchronisation, déconnexion. */
export function useProfileViewModel() {
  const { user, signOut } = useAuthStore();
  const { loading, loadedAt, load, reset } = useIncidentsStore();
  const [room, setRoom] = useState<Room | null>(null);

  useEffect(() => {
    if (!user?.roomId) return;
    backend.listRooms().then((rooms) => setRoom(rooms.find((r) => r.id === user.roomId) ?? null));
  }, [user?.roomId]);

  const syncLabel = loading
    ? 'Synchronisation…'
    : loadedAt
      ? `À jour · ${new Date(loadedAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`
      : 'Jamais synchronisé';

  return {
    name: user?.name ?? '',
    initials: (user?.name ?? '?')
      .split(' ')
      .map((p) => p[0])
      .slice(0, 2)
      .join('')
      .toUpperCase(),
    roleLabel: user ? ROLE_LABEL[user.role] : '',
    roomLabel: room ? `Chambre ${room.name} · Bâtiment ${room.building}` : null,
    syncLabel,
    synced: !!loadedAt,
    syncing: loading,
    sync: () => user && load(user),
    backendName: backend.name,
    canResetDemo: !!backend.resetDemoData,
    resetDemo: async () => {
      const ok = await confirm(
        'Réinitialiser la démo',
        'Les incidents créés pendant la démonstration seront supprimés et les exemples restaurés.',
        'Réinitialiser',
        true,
      );
      if (!ok || !user || !backend.resetDemoData) return;
      await backend.resetDemoData();
      reset();
      await load(user);
    },
    version: Constants.expoConfig?.version ?? '—',
    signOut: async () => {
      const ok = await confirm('Se déconnecter', 'Voulez-vous vraiment vous déconnecter ?', 'Se déconnecter', true);
      if (ok) await signOut();
    },
  };
}
