import { createStore } from 'zustand/vanilla';
import { api } from '../core/api';
import { CartItem, Food, Order } from '../core/models';

const CART_STORAGE_KEY = 'hart_olive_cart';

function loadSavedCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveCart(items: CartItem[]) {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage errors
  }
}

export interface PlaceOrderPayload {
  customerName: string;
  phone: string;
  address: string;
  specialInstructions?: string;
}

export interface OrderState {
  items: CartItem[];
  lastOrder: Order | null;
  submitting: boolean;
  error: string | null;
  addItem: (food: Food) => void;
  decrementItem: (foodId: string) => void;
  removeItem: (foodId: string) => void;
  updateQuantity: (foodId: string, quantity: number) => void;
  clearCart: () => void;
  clearLastOrder: () => void;
  placeOrder: (payload: PlaceOrderPayload) => Promise<Order>;
}

export const orderStore = createStore<OrderState>((set, get) => ({
  items: loadSavedCart(),
  lastOrder: null,
  submitting: false,
  error: null,

  addItem: (food) =>
    set((state) => {
      const existing = state.items.find((i) => i.food._id === food._id);
      const next = existing
        ? state.items.map((i) =>
            i.food._id === food._id ? { ...i, quantity: i.quantity + 1 } : i
          )
        : [...state.items, { food, quantity: 1 }];
      saveCart(next);
      return { items: next, error: null };
    }),

  decrementItem: (foodId) =>
    set((state) => {
      const existing = state.items.find((i) => i.food._id === foodId);
      if (!existing) return state;
      const next =
        existing.quantity <= 1
          ? state.items.filter((i) => i.food._id !== foodId)
          : state.items.map((i) =>
              i.food._id === foodId ? { ...i, quantity: i.quantity - 1 } : i
            );
      saveCart(next);
      return { items: next };
    }),

  removeItem: (foodId) =>
    set((state) => {
      const next = state.items.filter((i) => i.food._id !== foodId);
      saveCart(next);
      return { items: next };
    }),

  updateQuantity: (foodId, quantity) =>
    set((state) => {
      const next =
        quantity <= 0
          ? state.items.filter((i) => i.food._id !== foodId)
          : state.items.map((i) =>
              i.food._id === foodId ? { ...i, quantity } : i
            );
      saveCart(next);
      return { items: next };
    }),

  clearCart: () => {
    saveCart([]);
    set({ items: [] });
  },

  clearLastOrder: () => set({ lastOrder: null, error: null }),

  placeOrder: async (payload) => {
    const currentItems = get().items;
    if (currentItems.length === 0) {
      throw new Error('Your order basket is empty.');
    }

    set({ submitting: true, error: null });
    try {
      const res = await api.post<{ order: Order }>('/order/create', {
        ...payload,
        items: currentItems.map((i) => ({
          food: i.food._id,
          name: i.food.name,
          price: i.food.price,
          quantity: i.quantity,
          image: i.food.image,
        })),
      });
      saveCart([]);
      set({
        items: [],
        lastOrder: res.data.order,
        submitting: false,
      });
      return res.data.order;
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unable to place order.';
      set({ submitting: false, error: message });
      throw err;
    }
  },
}));
