import { createStore } from 'zustand/vanilla';
import { api } from '../core/api';
import { Restaurant, Role, User } from '../core/models';

const ROLE_HINT_KEY = 'hart_olive_role_hint';

export interface AuthState {
  user: User | null;
  restaurant: Restaurant | null;
  role: Role | null;
  hydrated: boolean;
  loading: boolean;
  error: string | null;
  hydrate: () => Promise<void>;
  loginUser: (email: string, password: string) => Promise<void>;
  registerUser: (name: string, email: string, password: string) => Promise<void>;
  logoutUser: () => Promise<void>;
  loginRestaurant: (email: string, password: string) => Promise<void>;
  logoutRestaurant: () => Promise<void>;
  setRestaurant: (restaurant: Restaurant) => void;
  clearError: () => void;
}

let hydratePromise: Promise<void> | null = null;

function setRoleHint(role: Role | null) {
  try {
    if (role) {
      localStorage.setItem(ROLE_HINT_KEY, role);
    } else {
      localStorage.removeItem(ROLE_HINT_KEY);
    }
  } catch {
    // Ignore storage errors in non-browser environments
  }
}

function getRoleHint(): Role | null {
  try {
    const val = localStorage.getItem(ROLE_HINT_KEY);
    return val === 'user' || val === 'restaurant' ? val : null;
  } catch {
    return null;
  }
}

export const authStore = createStore<AuthState>((set, get) => ({
  user: null,
  restaurant: null,
  role: null,
  hydrated: false,
  loading: false,
  error: null,

  clearError: () => set({ error: null }),

  setRestaurant: (restaurant) => set({ restaurant }),

  hydrate: async () => {
    if (get().hydrated) return;
    if (hydratePromise) return hydratePromise;

    hydratePromise = (async () => {
      const hint = getRoleHint();
      if (!hint) {
        set({ hydrated: true, role: null, user: null, restaurant: null });
        return;
      }

      try {
        if (hint === 'user') {
          const res = await api.get<{ user: User }>('/user/current');
          set({
            user: res.data.user,
            restaurant: null,
            role: 'user',
            hydrated: true,
          });
          return;
        }
        if (hint === 'restaurant') {
          const res = await api.get<{ restaurant: Restaurant }>('/restaurant/current');
          set({
            restaurant: res.data.restaurant,
            user: null,
            role: 'restaurant',
            hydrated: true,
          });
          return;
        }
      } catch {
        setRoleHint(null);
        set({ user: null, restaurant: null, role: null, hydrated: true });
      }
    })();

    try {
      await hydratePromise;
    } finally {
      hydratePromise = null;
    }
  },

  loginUser: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const res = await api.post<{ user: User }>('/user/login', { email, password });
      setRoleHint('user');
      set({
        user: res.data.user,
        restaurant: null,
        role: 'user',
        hydrated: true,
        loading: false,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unable to sign in.';
      set({ loading: false, error: message });
      throw err;
    }
  },

  registerUser: async (name, email, password) => {
    set({ loading: true, error: null });
    try {
      const res = await api.post<{ user: User }>('/user/register', {
        name,
        email,
        password,
      });
      setRoleHint('user');
      set({
        user: res.data.user,
        restaurant: null,
        role: 'user',
        hydrated: true,
        loading: false,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Registration failed.';
      set({ loading: false, error: message });
      throw err;
    }
  },

  logoutUser: async () => {
    try {
      await api.post('/user/logout');
    } catch {
      // Ignore network errors on logout
    }
    setRoleHint(null);
    set({ user: null, role: null, error: null });
  },

  loginRestaurant: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const res = await api.post<{ restaurant: Restaurant }>('/restaurant/login', {
        email,
        password,
      });
      setRoleHint('restaurant');
      set({
        restaurant: res.data.restaurant,
        user: null,
        role: 'restaurant',
        hydrated: true,
        loading: false,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unable to sign in.';
      set({ loading: false, error: message });
      throw err;
    }
  },

  logoutRestaurant: async () => {
    try {
      await api.post('/restaurant/logout');
    } catch {
      // Ignore network errors on logout
    }
    setRoleHint(null);
    set({ restaurant: null, role: null, error: null });
  },
}));
