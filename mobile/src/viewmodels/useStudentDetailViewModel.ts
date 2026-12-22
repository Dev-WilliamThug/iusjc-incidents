import { useEffect, useMemo, useState } from 'react';
import { backend } from '../data/backend';
import type { Room, Student } from '../models';
import { confirm, notify } from '../services/confirm';
import { useAuthStore } from '../stores/auth.store';
import { useIncidentsStore } from '../stores/incidents.store';
import { initialsOf } from './useTechniciansViewModel';

const DONE = new Set(['resolved', 'closed']);

/** Fiche étudiant (responsable) : informations, signalements, désactivation du compte. */
export function useStudentDetailViewModel(id: number) {
  const user = useAuthStore((s) => s.user);
  const { items, loadedAt, load } = useIncidentsStore();
  const [student, setStudent] = useState<Student | null>(null);
  const [room, setRoom] = useState<Room | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!user) return;
    if (!loadedAt) load(user);
    let alive = true;
    Promise.all([backend.listStudents(user), backend.listRooms()])
      .then(([students, rooms]) => {
        if (!alive) return;
        const s = students.find((x) => x.id === id) ?? null;
        setStudent(s);
        setRoom(rooms.find((r) => r.id === s?.roomId) ?? null);
      })
      .catch(() => alive && setStudent(null))
      .finally(() => alive && setLoaded(true));
    return () => {
      alive = false;
    };
  }, [user, id, loadedAt, load]);

  const incidents = useMemo(
    () => items.filter((i) => i.reporterPartnerId === id).sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [items, id],
  );

  return {
    student,
    loading: !loaded,
    initials: student ? initialsOf(student.name) : '',
    roomLabel: room ? `Chambre ${room.name}` : 'Sans chambre',
    roomDetail: room
      ? `Bâtiment ${room.building} · ${room.floor === 0 ? 'RDC' : `${room.floor}${room.floor === 1 ? 'er' : 'e'} étage`}`
      : 'Aucune chambre attribuée',
    stats: {
      total: incidents.length,
      open: incidents.filter((i) => !DONE.has(i.stage)).length,
      resolved: incidents.filter((i) => DONE.has(i.stage)).length,
    },
    incidents,
    deactivate: async () => {
      if (!student) return;
      const ok = await confirm(
        'Désactiver le compte',
        `${student.name} ne pourra plus se connecter à SJI FIX. Ses signalements restent consultables. Vous pourrez réactiver le compte plus tard.`,
        'Désactiver',
        true,
      );
      if (ok) {
        notify('Bientôt disponible', 'La désactivation des comptes sera activée quand le backend sera branché.');
      }
    },
  };
}
