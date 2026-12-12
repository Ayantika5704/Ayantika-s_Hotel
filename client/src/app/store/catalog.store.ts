import { createStore } from 'zustand/vanilla';
import { api } from '../core/api';
import { Food, Restaurant, Table } from '../core/models';

export interface CatalogState {
  restaurantInfo: Restaurant | null;
  foods: Food[];
  tables: Table[];
  loading: boolean;
  error: string | null;
  fetchRestaurantInfo: () => Promise<void>;
  fetchFoods: () => Promise<void>;
  fetchTables: () => Promise<void>;
  fetchAll: () => Promise<void>;
  upsertFood: (food: Food) => void;
  removeFood: (foodId: string) => void;
  upsertTable: (table: Table) => void;
  removeTable: (tableId: string) => void;
  setTableStatus: (tableId: string, status: Table['status']) => void;
  setRestaurantInfo: (restaurant: Restaurant) => void;
}

export const catalogStore = createStore<CatalogState>((set) => ({
  restaurantInfo: null,
  foods: [],
  tables: [],
  loading: false,
  error: null,

  setRestaurantInfo: (restaurantInfo) => set({ restaurantInfo }),

  fetchRestaurantInfo: async () => {
    try {
      const res = await api.get<{ restaurant: Restaurant }>('/restaurant/info');
      set({ restaurantInfo: res.data.restaurant });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to load restaurant info.';
      set({ error: message });
    }
  },

  fetchFoods: async () => {
    set({ loading: true, error: null });
    try {
      const res = await api.get<{ foods: Food[] }>('/food/all');
      set({ foods: res.data.foods, loading: false });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to load menu.';
      set({ loading: false, error: message });
    }
  },

  fetchTables: async () => {
    set({ loading: true, error: null });
    try {
      const res = await api.get<{ tables: Table[] }>('/table/all');
      set({ tables: res.data.tables, loading: false });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to load tables.';
      set({ loading: false, error: message });
    }
  },

  fetchAll: async () => {
    set({ loading: true, error: null });
    try {
      const [infoRes, foodRes, tableRes] = await Promise.all([
        api.get<{ restaurant: Restaurant }>('/restaurant/info'),
        api.get<{ foods: Food[] }>('/food/all'),
        api.get<{ tables: Table[] }>('/table/all'),
      ]);
      set({
        restaurantInfo: infoRes.data.restaurant,
        foods: foodRes.data.foods,
        tables: tableRes.data.tables,
        loading: false,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to load catalog.';
      set({ loading: false, error: message });
    }
  },

  upsertFood: (food) =>
    set((state) => {
      const exists = state.foods.some((f) => f._id === food._id);
      return {
        foods: exists
          ? state.foods.map((f) => (f._id === food._id ? food : f))
          : [food, ...state.foods],
      };
    }),

  removeFood: (foodId) =>
    set((state) => ({
      foods: state.foods.filter((f) => f._id !== foodId),
    })),

  upsertTable: (table) =>
    set((state) => {
      const exists = state.tables.some((t) => t._id === table._id);
      const next = exists
        ? state.tables.map((t) => (t._id === table._id ? table : t))
        : [...state.tables, table];
      next.sort((a, b) => a.floor - b.floor || a.tableNumber - b.tableNumber);
      return { tables: next };
    }),

  removeTable: (tableId) =>
    set((state) => ({
      tables: state.tables.filter((t) => t._id !== tableId),
    })),

  setTableStatus: (tableId, status) =>
    set((state) => ({
      tables: state.tables.map((t) => (t._id === tableId ? { ...t, status } : t)),
    })),
}));
