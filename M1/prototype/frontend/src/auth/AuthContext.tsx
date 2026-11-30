import axios from 'axios';
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { api, errorMessage } from '../api/client';
import type { User } from '../api/types';

interface AuthState {
  user: User | null; loading: boolean;
  authError: string;
  retryAuth: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}
const Ctx = createContext<AuthState>(null!);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState('');

  const loadUser = useCallback(async () => {
    setLoading(true);
    setAuthError('');
    try {
      setUser((await api.get<User>('/auth/me')).data);
    } catch (error) {
      setUser(null);
      if (!axios.isAxiosError(error) || error.response?.status !== 401) setAuthError(errorMessage(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadUser();
  }, [loadUser]);

  const login = async (email: string, password: string) => {
    setUser((await api.post<User>('/auth/login', { email, password })).data);
    setAuthError('');
  };
  const logout = async () => { await api.post('/auth/logout'); setUser(null); };

  return <Ctx.Provider value={{ user, loading, authError, retryAuth: loadUser, login, logout }}>{children}</Ctx.Provider>;
}
