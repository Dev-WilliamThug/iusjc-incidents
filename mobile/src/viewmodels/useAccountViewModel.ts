import { useState } from 'react';
import { backend } from '../data/backend';
import { useAuthStore } from '../stores/auth.store';

type Message = { ok: boolean; text: string } | null;

const errorText = (e: unknown) => (e instanceof Error ? e.message : 'Enregistrement impossible.');

/** Modification du prénom, du nom et du mot de passe. Le rôle et l'identifiant sont en lecture seule. */
export function useAccountViewModel() {
  const { user, token, signIn } = useAuthStore();
  const [first, ...rest] = (user?.name ?? '').split(' ');
  const [firstName, setFirstName] = useState(first);
  const [lastName, setLastName] = useState(rest.join(' '));
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [busy, setBusy] = useState<'name' | 'password' | null>(null);
  const [nameMessage, setNameMessage] = useState<Message>(null);
  const [passwordMessage, setPasswordMessage] = useState<Message>(null);

  const saveName = async () => {
    if (!user || !token || !backend.updateName) return;
    if (!firstName.trim() || !lastName.trim()) {
      setNameMessage({ ok: false, text: 'Le prénom et le nom sont obligatoires.' });
      return;
    }
    setBusy('name');
    setNameMessage(null);
    try {
      const updated = await backend.updateName(user, `${firstName.trim()} ${lastName.trim()}`);
      await signIn(token, updated);
      setNameMessage({ ok: true, text: 'Informations enregistrées.' });
    } catch (e) {
      setNameMessage({ ok: false, text: errorText(e) });
    } finally {
      setBusy(null);
    }
  };

  const savePassword = async () => {
    if (!user || !backend.changePassword) return;
    const problem = !current
      ? 'Saisissez votre mot de passe actuel.'
      : next.length < 8
        ? 'Le nouveau mot de passe doit contenir au moins 8 caractères.'
        : next !== confirmation
          ? 'La confirmation ne correspond pas.'
          : null;
    if (problem) {
      setPasswordMessage({ ok: false, text: problem });
      return;
    }
    setBusy('password');
    setPasswordMessage(null);
    try {
      await backend.changePassword(user, current, next);
      setCurrent('');
      setNext('');
      setConfirmation('');
      setPasswordMessage({ ok: true, text: 'Mot de passe modifié.' });
    } catch (e) {
      setPasswordMessage({ ok: false, text: errorText(e) });
    } finally {
      setBusy(null);
    }
  };

  return {
    canEditName: !!backend.updateName,
    canChangePassword: !!backend.changePassword,
    firstName, setFirstName, lastName, setLastName,
    current, setCurrent, next, setNext, confirmation, setConfirmation,
    busy, nameMessage, passwordMessage, saveName, savePassword,
  };
}
