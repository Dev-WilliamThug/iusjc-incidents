import { useState } from 'react';
import { backend } from '../data/backend';
import { useAuthStore } from '../stores/auth.store';

export function useLoginViewModel() {
  const signIn = useAuthStore((s) => s.signIn);
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    if (!login || !password) {
      setError('Adresse e-mail et mot de passe requis.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const { token, user } = await backend.login(login.trim(), password);
      await signIn(token, user);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Connexion impossible.');
    } finally {
      setLoading(false);
    }
  };

  return { login, setLogin, password, setPassword, loading, error, submit };
}
