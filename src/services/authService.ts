import { mockExpertAccounts, mockFarmers } from '../data/mockFarmers';
import type { Language, User, UserRole } from '../types';
import { apiRequest, setAuthToken } from './api';

const CURRENT_USER_KEY = 'fd_current_user_v1';
const USERS_STORAGE_KEY = 'fd_demo_users_v1';

export interface LoginPayload {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterPayload {
  name: string;
  email: string;
  phone: string;
  password: string;
  preferredLanguage: Language;
  location: string;
  role: UserRole;
  specialization?: string;
  qualifications?: string;
  experienceYears?: number;
}

interface AuthApiResponse {
  accessToken: string;
  tokenType: string;
  user: User;
}

const DEMO_ADMIN_FALLBACK: User = {
  id: 'admin-1',
  name: 'FasalDoctor Admin',
  email: 'admin@fasaldoctor.demo',
  phone: '+92 300 0000100',
  role: 'admin',
  preferredLanguage: 'en',
  location: 'Islamabad, Pakistan',
  isActive: true,
  createdAt: '2026-07-01T09:00:00Z',
};

function getStoredUsers(): User[] {
  const defaults = [...mockFarmers, ...mockExpertAccounts, DEMO_ADMIN_FALLBACK];
  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(defaults));
      return defaults;
    }
    const parsed = JSON.parse(raw) as User[];
    return parsed.length ? parsed : defaults;
  } catch {
    return defaults;
  }
}

function saveStoredUsers(users: User[]): void {
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
}

function isNetworkError(err: unknown): boolean {
  if (!(err instanceof Error)) return false;
  return (
    err.name === 'AbortError' ||
    err.message.includes('Failed to fetch') ||
    err.message.includes('NetworkError') ||
    err.message.includes('fetch')
  );
}

export const authService = {
  async login(payload: LoginPayload): Promise<User> {
    try {
      const response = await apiRequest<AuthApiResponse>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      setAuthToken(response.accessToken);
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(response.user));
      return response.user;
    } catch (err) {
      if (!isNetworkError(err)) {
        throw err;
      }
      // Offline Demo Mode fallback only when FastAPI backend is unreachable
      await new Promise((r) => setTimeout(r, 350));
      const users = getStoredUsers();
      const normalized = payload.email.trim().toLowerCase();
      const matched = users.find((u) => u.email.toLowerCase() === normalized);
      if (!matched || payload.password.length < 6) {
        throw new Error('Backend offline & invalid demo credentials.');
      }
      setAuthToken(null);
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(matched));
      return matched;
    }
  },

  async loginAsDemo(role: UserRole): Promise<User> {
    try {
      const response = await apiRequest<AuthApiResponse>('/api/auth/demo-login', {
        method: 'POST',
        body: JSON.stringify({ role }),
      });
      setAuthToken(response.accessToken);
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(response.user));
      return response.user;
    } catch (err) {
      if (!isNetworkError(err)) throw err;
      await new Promise((r) => setTimeout(r, 250));
      const users = getStoredUsers();
      const demoUser =
        users.find((u) => u.role === role) ??
        (role === 'admin'
          ? DEMO_ADMIN_FALLBACK
          : role === 'expert'
          ? mockExpertAccounts[0]
          : mockFarmers[0]);
      setAuthToken(null);
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(demoUser));
      return demoUser;
    }
  },

  async register(payload: RegisterPayload): Promise<User> {
    try {
      const response = await apiRequest<AuthApiResponse>('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      setAuthToken(response.accessToken);
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(response.user));
      return response.user;
    } catch (err) {
      if (!isNetworkError(err)) throw err;
      await new Promise((r) => setTimeout(r, 400));
      const users = getStoredUsers();
      const exists = users.some(
        (u) => u.email.toLowerCase() === payload.email.trim().toLowerCase()
      );
      if (exists) {
        throw new Error('An account with this email already exists.');
      }
      const newUser: User = {
        id: `${payload.role}-${Date.now()}`,
        name: payload.name.trim(),
        email: payload.email.trim(),
        phone: payload.phone.trim(),
        role: payload.role,
        preferredLanguage: payload.preferredLanguage,
        location: payload.location.trim(),
        createdAt: new Date().toISOString(),
        specialization: payload.specialization ?? 'Melon & Cucurbit Crop Advisory',
        qualifications: payload.qualifications ?? 'Agricultural Specialist',
        experienceYears: payload.experienceYears ?? 4,
        languages: ['English', 'Urdu'],
        availability: 'Available',
        bio: 'Registered agricultural specialist profile (offline demo).',
      };
      saveStoredUsers([newUser, ...users]);
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(newUser));
      return newUser;
    }
  },

  async logout(): Promise<void> {
    try {
      await apiRequest('/api/auth/logout', { method: 'POST' }, 800);
    } catch {
      // ignore when backend offline
    }
    setAuthToken(null);
    localStorage.removeItem(CURRENT_USER_KEY);
  },

  getCurrentUser(): User | null {
    try {
      const raw = localStorage.getItem(CURRENT_USER_KEY);
      return raw ? (JSON.parse(raw) as User) : null;
    } catch {
      return null;
    }
  },

  async updateProfile(userId: string, updates: Partial<User>): Promise<User> {
    try {
      const response = await apiRequest<{ user: User }>('/api/auth/profile', {
        method: 'PUT',
        body: JSON.stringify(updates),
      });
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(response.user));
      return response.user;
    } catch (err) {
      if (!isNetworkError(err)) throw err;
      const users = getStoredUsers();
      const current = this.getCurrentUser();
      const updatedUser: User = {
        ...(current ?? mockExpertAccounts[0]),
        ...updates,
        id: userId,
      };
      saveStoredUsers(users.map((u) => (u.id === userId ? updatedUser : u)));
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(updatedUser));
      return updatedUser;
    }
  },

  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    try {
      await apiRequest('/api/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword }),
      });
    } catch (err) {
      if (!isNetworkError(err)) throw err;
      await new Promise((r) => setTimeout(r, 300));
    }
  },
};
