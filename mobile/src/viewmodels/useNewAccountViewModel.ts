import { useEffect, useMemo, useState } from 'react';
import { backend } from '../data/backend';
import type { Room, Student } from '../models';
import { notify } from '../services/confirm';
import { useAuthStore } from '../stores/auth.store';

export type AccountType = 'student' | 'technician';

type Field = 'name' | 'login' | 'email' | 'phone' | 'room';

const MATRICULE = /^SJI\d{7}$/i; // ex. SJI2026001
const LOGIN = /^[a-z0-9._-]{3,30}$/i;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^\+?[\d\s]{8,16}$/;

/**
 * Formulaire « Nouveau compte » (étudiant ou technicien).
 * Interface seulement : l'enregistrement sera branché avec le backend.
 */
export function useNewAccountViewModel(initialType: AccountType) {
  const user = useAuthStore((s) => s.user);
  const [type, setType] = useState<AccountType>(initialType);
  const [name, setName] = useState('');
  const [login, setLogin] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [building, setBuilding] = useState<string | null>(null);
  const [floor, setFloor] = useState<number | null>(null);
  const [roomId, setRoomId] = useState<number | null>(null);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});

  const [rooms, setRooms] = useState<Room[]>([]);
  const [students, setStudents] = useState<Student[]>([]);

  useEffect(() => {
    if (!user) return;
    let alive = true;
    Promise.all([backend.listRooms(), backend.listStudents(user)])
      .then(([r, s]) => {
        if (!alive) return;
        setRooms(r);
        setStudents(s);
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [user]);

  const buildings = useMemo(() => [...new Set(rooms.map((r) => r.building))].sort(), [rooms]);
  const floors = useMemo(
    () => [...new Set(rooms.filter((r) => r.building === building).map((r) => r.floor))].sort((a, b) => a - b),
    [rooms, building],
  );
  // Chambres de l'étage avec leur occupation actuelle.
  const roomOptions = useMemo(
    () =>
      rooms
        .filter((r) => r.building === building && r.floor === floor)
        .map((r) => {
          const n = students.filter((s) => s.roomId === r.id).length;
          return { value: r.id, label: r.name, hint: n === 0 ? 'Libre' : `${n} occupant${n > 1 ? 's' : ''}` };
        }),
    [rooms, students, building, floor],
  );

  const clear = (f: Field) => setErrors((e) => ({ ...e, [f]: undefined }));

  const validate = () => {
    const next: Partial<Record<Field, string>> = {};
    if (name.trim().length < 3) next.name = 'Saisissez le nom complet.';
    if (type === 'student') {
      if (!MATRICULE.test(login.trim())) next.login = 'Format attendu : SJI suivi de 7 chiffres (ex. SJI2026043).';
      else if (students.some((s) => s.matricule.toUpperCase() === login.trim().toUpperCase())) {
        next.login = 'Ce matricule existe déjà.';
      }
      if (!roomId) next.room = 'Choisissez la chambre de l’étudiant.';
    } else if (!LOGIN.test(login.trim())) {
      next.login = 'De 3 à 30 caractères : lettres, chiffres, point, tiret.';
    }
    if (email.trim() && !EMAIL.test(email.trim())) next.email = 'Adresse e-mail invalide.';
    if (phone.trim() && !PHONE.test(phone.trim())) next.phone = 'Numéro invalide (ex. +237 6 99 00 00 00).';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  return {
    type,
    setType: (t: AccountType) => {
      setType(t);
      setLogin('');
      setErrors({});
    },
    name,
    setName: (v: string) => (setName(v), clear('name')),
    login,
    setLogin: (v: string) => (setLogin(v), clear('login')),
    email,
    setEmail: (v: string) => (setEmail(v), clear('email')),
    phone,
    setPhone: (v: string) => (setPhone(v), clear('phone')),
    building,
    selectBuilding: (b: string) => (setBuilding(b), setFloor(null), setRoomId(null)),
    floor,
    selectFloor: (f: number) => (setFloor(f), setRoomId(null)),
    roomId,
    selectRoom: (id: number) => (setRoomId(id), clear('room')),
    buildings,
    floors,
    roomOptions,
    errors,
    submit: () => {
      if (!validate()) return;
      notify(
        'Bientôt disponible',
        'Le formulaire est prêt : la création des comptes sera activée quand le backend sera branché.',
      );
    },
  };
}
