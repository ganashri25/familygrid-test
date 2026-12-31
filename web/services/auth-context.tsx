import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { Platform } from 'react-native';

import {
  fetchMeApi,
  loginApi,
  logoutApi,
  signupApi,
  type AuthUser,
} from '@/services/auth-api';

const TOKEN_STORAGE_KEY = 'familygrid_jwt_token';

function readStoredToken(): string | null {
  if (Platform.OS === 'web' && typeof window !== 'undefined' && window.localStorage) {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY);
  }
  return null;
}

function writeStoredToken(token: string | null): void {
  if (Platform.OS === 'web' && typeof window !== 'undefined' && window.localStorage) {
    if (token) {
      window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  }
}

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  isRestoring: boolean;
  login: (email: string, password: string) => Promise<AuthUser>;
  signup: (fullName: string, email: string, password: string) => Promise<AuthUser>;
  logout: () => Promise<string>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isRestoring, setIsRestoring] = useState(true);

  useEffect(() => {
    let active = true;
    const savedToken = readStoredToken();
    if (!savedToken) {
      setIsRestoring(false);
      return;
    }

    fetchMeApi(savedToken)
      .then((me) => {
        if (active) {
          setToken(savedToken);
          setUser(me);
        }
      })
      .catch(() => {
        writeStoredToken(null);
        if (active) {
          setToken(null);
          setUser(null);
        }
      })
      .finally(() => {
        if (active) setIsRestoring(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function login(email: string, password: string): Promise<AuthUser> {
    const res = await loginApi(email, password);
    writeStoredToken(res.token);
    setToken(res.token);
    setUser(res.user);
    return res.user;
  }

  async function signup(fullName: string, email: string, password: string): Promise<AuthUser> {
    const res = await signupApi(fullName, email, password);
    writeStoredToken(res.token);
    setToken(res.token);
    setUser(res.user);
    return res.user;
  }

  async function logout(): Promise<string> {
    let msg = 'Logged out successfully.';
    try {
      const res = await logoutApi(token);
      msg = res.message;
    } catch {
      // Clear local session even if backend is unreachable
    }
    writeStoredToken(null);
    setToken(null);
    setUser(null);
    return msg;
  }

  return (
    <AuthContext.Provider value={{ user, token, isRestoring, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider.');
  return ctx;
}
