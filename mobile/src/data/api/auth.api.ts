import { api } from './client';
import type { User } from '../../models';

export interface LoginResponse {
  token: string;
  user: User;
}

export const authApi = {
  login: (login: string, password: string) =>
    api<LoginResponse>('/auth/login', { method: 'POST', body: JSON.stringify({ login, password }) }),
  registerPushToken: (pushToken: string) =>
    api<void>('/auth/push-token', { method: 'POST', body: JSON.stringify({ push_token: pushToken }) }),
};
