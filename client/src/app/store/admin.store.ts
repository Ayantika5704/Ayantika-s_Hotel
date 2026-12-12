import { createStore } from 'zustand/vanilla';
import { api } from '../core/api';
import { Food, Order, OrderStatus, Reservation, Restaurant, Table } from '../core/models';
import { authStore } from './auth.store';
import { catalogStore } from './catalog.store';

export interface AdminState {
  orders: Order[];
  reservations: Reservation[];
  loading: boolean;
  mutating: boolean;
  error: string | null;
  fetchAdminData: () => Promise<void>;
  createFood: (formData: FormData) => Promise<Food>;
  updateFood: (id: string, formData: FormData) => Promise<Food>;
  deleteFood: (id: string) => Promise<void>;
  createTable: (formData: FormData) => Promise<Table>;
  deleteTable: (id: string) => Promise<void>;
  updateOrderStatus: (id: string, status: OrderStatus) => Promise<void>;
  deleteOrder: (id: string) => Promise<void>;
  updateProfile: (formData: FormData) => Promise<Restaurant>;
}

export const adminStore = createStore<AdminState>((set) => ({
  orders: [],
  reservations: [],
  loading: false,
  mutating: false,
  error: null,

  fetchAdminData: async () => {
    set({ loading: true, error: null });
    try {
      const [ordersRes, reservationsRes] = await Promise.all([
        api.get<{ orders: Order[] }>('/order/restaurant'),
        api.get<{ reservations: Reservation[] }>('/reservation/restaurant'),
        catalogStore.getState().fetchAll(),
      ]);
      set({
        orders: ordersRes.data.orders,
        reservations: reservationsRes.data.reservations,
        loading: false,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to load dashboard data.';
      set({ loading: false, error: message });
    }
  },

  createFood: async (formData) => {
    set({ mutating: true, error: null });
    try {
      const res = await api.post<{ food: Food }>('/food/create', formData);
      catalogStore.getState().upsertFood(res.data.food);
      set({ mutating: false });
      return res.data.food;
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to add dish.';
      set({ mutating: false, error: message });
      throw err;
    }
  },

  updateFood: async (id, formData) => {
    set({ mutating: true, error: null });
    try {
      const res = await api.patch<{ food: Food }>(`/food/update/${id}`, formData);
      catalogStore.getState().upsertFood(res.data.food);
      set({ mutating: false });
      return res.data.food;
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to update dish.';
      set({ mutating: false, error: message });
      throw err;
    }
  },

  deleteFood: async (id) => {
    set({ mutating: true, error: null });
    try {
      await api.delete(`/food/delete/${id}`);
      catalogStore.getState().removeFood(id);
      set({ mutating: false });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to delete dish.';
      set({ mutating: false, error: message });
      throw err;
    }
  },

  createTable: async (formData) => {
    set({ mutating: true, error: null });
    try {
      const res = await api.post<{ table: Table }>('/table/create', formData);
      catalogStore.getState().upsertTable(res.data.table);
      set({ mutating: false });
      return res.data.table;
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to create table.';
      set({ mutating: false, error: message });
      throw err;
    }
  },

  deleteTable: async (id) => {
    set({ mutating: true, error: null });
    try {
      await api.delete(`/table/delete/${id}`);
      catalogStore.getState().removeTable(id);
      set((state) => ({
        reservations: state.reservations.map((r) =>
          r.table?._id === id ? { ...r, status: 'cancelled' } : r
        ),
        mutating: false,
      }));
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to delete table.';
      set({ mutating: false, error: message });
      throw err;
    }
  },

  updateOrderStatus: async (id, status) => {
    set({ mutating: true, error: null });
    try {
      const res = await api.patch<{ order: Order }>(`/order/${id}/status`, { status });
      set((state) => ({
        orders: state.orders.map((o) => (o._id === id ? res.data.order : o)),
        mutating: false,
      }));
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to update order status.';
      set({ mutating: false, error: message });
      throw err;
    }
  },

  deleteOrder: async (id) => {
    set({ mutating: true, error: null });
    try {
      await api.delete(`/order/${id}`);
      set((state) => ({
        orders: state.orders.filter((o) => o._id !== id),
        mutating: false,
      }));
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to delete order.';
      set({ mutating: false, error: message });
      throw err;
    }
  },

  updateProfile: async (formData) => {
    set({ mutating: true, error: null });
    try {
      const res = await api.post<{ restaurant: Restaurant }>('/restaurant/addDetails', formData);
      authStore.getState().setRestaurant(res.data.restaurant);
      catalogStore.getState().setRestaurantInfo(res.data.restaurant);
      set({ mutating: false });
      return res.data.restaurant;
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to update restaurant details.';
      set({ mutating: false, error: message });
      throw err;
    }
  },
}));
