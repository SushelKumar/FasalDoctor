import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { apiRequest, setStoredToken, USER_KEY } from '../services/api';
import type { Language, User } from '../types';

interface AuthResponse {
  accessToken: string;
  tokenType: string;
  user: User;
}

interface RegisterInput {
  name: string;
  email: string;
  phone: string;
  password: string;
  location: string;
  preferredLanguage: Language;
  farmName?: string;
  farmSizeAcres?: number;
  melonVariety?: string;
}

interface AuthContextValue {
  user: User | null;
  bootstrapping: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<User>;
  loginAsDemoFarmer: () => Promise<User>;
  register: (payload: RegisterInput) => Promise<User>;
  updateProfile: (updates: Partial<User>) => Promise<User>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [bootstrapping, setBootstrapping] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    let active = true;
    async function restore() {
      try {
        const raw = await AsyncStorage.getItem(USER_KEY);
        if (raw && active) {
          setUser(JSON.parse(raw) as User);
        }
        // Validate live session if token exists
        const me = await apiRequest<{ user: User }>('/api/auth/me', { method: 'GET' }, 3000);
        if (active && me?.user) {
          setUser(me.user);
          await AsyncStorage.setItem(USER_KEY, JSON.stringify(me.user));
        }
      } catch {
        // Keep cached user or stay logged out if no token
      } finally {
        if (active) setBootstrapping(false);
      }
    }
    void restore();
    return () => {
      active = false;
    };
  }, []);

  const persistSession = async (res: AuthResponse): Promise<User> => {
    await setStoredToken(res.accessToken);
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(res.user));
    setUser(res.user);
    return res.user;
  };

  const login = async (email: string, password: string): Promise<User> => {
    setIsLoading(true);
    try {
      const res = await apiRequest<AuthResponse>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      return await persistSession(res);
    } finally {
      setIsLoading(false);
    }
  };

  const loginAsDemoFarmer = async (): Promise<User> => {
    setIsLoading(true);
    try {
      const res = await apiRequest<AuthResponse>('/api/auth/demo-login', {
        method: 'POST',
        body: JSON.stringify({ role: 'farmer' }),
      });
      return await persistSession(res);
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (payload: RegisterInput): Promise<User> => {
    setIsLoading(true);
    try {
      const res = await apiRequest<AuthResponse>('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({ ...payload, role: 'farmer' }),
      });
      return await persistSession(res);
    } finally {
      setIsLoading(false);
    }
  };

  const updateProfile = async (updates: Partial<User>): Promise<User> => {
    const res = await apiRequest<{ user: User }>('/api/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(res.user));
    setUser(res.user);
    return res.user;
  };

  const changePassword = async (currentPassword: string, newPassword: string): Promise<void> => {
    await apiRequest('/api/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    });
  };

  const logout = async () => {
    try {
      await apiRequest('/api/auth/logout', { method: 'POST' }, 1000);
    } catch {
      // ignore
    }
    await setStoredToken(null);
    await AsyncStorage.removeItem(USER_KEY);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        bootstrapping,
        isLoading,
        login,
        loginAsDemoFarmer,
        register,
        updateProfile,
        changePassword,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
