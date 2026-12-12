export const DB_NAME = process.env.DB_NAME || 'saffron_and_olive';

export const FOOD_CATEGORIES = ['starters', 'main', 'sides', 'desserts', 'beverages'];
export const DIETARY_TAGS = ['V', 'VG', 'GF'];
export const TABLE_STATUSES = ['available', 'reserved'];
export const RESERVATION_STATUSES = ['pending', 'confirmed', 'cancelled'];
export const ORDER_STATUSES = [
  'placed',
  'preparing',
  'out_for_delivery',
  'delivered',
  'cancelled',
];

export const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: '/',
};
