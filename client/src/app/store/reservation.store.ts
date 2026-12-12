import { createStore } from 'zustand/vanilla';
import { api } from '../core/api';
import { Reservation } from '../core/models';
import { catalogStore } from './catalog.store';

export interface ReservationState {
  reservations: Reservation[];
  loading: boolean;
  submitting: boolean;
  error: string | null;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  fetchUserReservations: () => Promise<void>;
  createReservation: (tableId: string, date: string, time: string) => Promise<Reservation>;
  cancelReservation: (reservationId: string) => Promise<void>;
  clearReservations: () => void;
}

export const reservationStore = createStore<ReservationState>((set) => ({
  reservations: [],
  loading: false,
  submitting: false,
  error: null,
  drawerOpen: false,

  setDrawerOpen: (drawerOpen) => set({ drawerOpen }),

  clearReservations: () => set({ reservations: [], error: null }),

  fetchUserReservations: async () => {
    set({ loading: true, error: null });
    try {
      const res = await api.get<{ reservations: Reservation[] }>('/reservation/user');
      set({ reservations: res.data.reservations, loading: false });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to load reservations.';
      set({ loading: false, error: message });
    }
  },

  createReservation: async (tableId, date, time) => {
    set({ submitting: true, error: null });
    try {
      const res = await api.post<{ reservation: Reservation }>('/reservation/create', {
        tableId,
        date,
        time,
      });
      const created = res.data.reservation;
      catalogStore.getState().setTableStatus(tableId, 'reserved');
      set((state) => ({
        reservations: [created, ...state.reservations],
        submitting: false,
      }));
      return created;
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unable to complete booking.';
      set({ submitting: false, error: message });
      throw err;
    }
  },

  cancelReservation: async (reservationId) => {
    set({ submitting: true, error: null });
    try {
      const res = await api.delete<{ deletedId: string; tableId: string }>(
        `/reservation/delete/${reservationId}`
      );
      if (res.data?.tableId) {
        catalogStore.getState().setTableStatus(res.data.tableId, 'available');
      }
      set((state) => ({
        reservations: state.reservations.filter((r) => r._id !== reservationId),
        submitting: false,
      }));
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unable to cancel reservation.';
      set({ submitting: false, error: message });
      throw err;
    }
  },
}));
