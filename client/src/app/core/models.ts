export type Role = 'user' | 'restaurant';

export type FoodCategory = 'starters' | 'main' | 'sides' | 'desserts' | 'beverages';
export type DietaryTag = 'V' | 'VG' | 'GF';
export type TableStatus = 'available' | 'reserved';
export type ReservationStatus = 'pending' | 'confirmed' | 'cancelled';
export type OrderStatus =
  | 'placed'
  | 'preparing'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled';

export interface User {
  _id: string;
  name: string;
  email: string;
  isOnline?: boolean;
  role: 'user';
  createdAt?: string;
}

export interface Restaurant {
  _id: string;
  name: string;
  email: string;
  address: string;
  phone: string;
  opening_Time: string;
  closing_Time: string;
  description: string;
  image: string;
  role?: 'restaurant';
  createdAt?: string;
}

export interface Food {
  _id: string;
  name: string;
  description: string;
  category: FoodCategory;
  dietaryTags: DietaryTag[];
  price: number;
  image: string;
  fileId?: string;
  restaurant: string;
  createdAt?: string;
}

export interface Table {
  _id: string;
  tableNumber: number;
  capacity: number;
  floor: number;
  status: TableStatus;
  image: string;
  fileId?: string;
  restaurant: string;
  createdAt?: string;
}

export interface Reservation {
  _id: string;
  user: string | { _id: string; name: string; email: string };
  table: Table | null;
  restaurant: string | Partial<Restaurant>;
  date: string;
  time: string;
  status: ReservationStatus;
  createdAt?: string;
}

export interface OrderItem {
  food?: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
}

export interface Order {
  _id: string;
  orderId: string;
  restaurant: string;
  customerName: string;
  phone: string;
  address: string;
  specialInstructions?: string;
  items: OrderItem[];
  totalAmount: number;
  status: OrderStatus;
  createdAt: string;
  updatedAt?: string;
}

export interface CartItem {
  food: Food;
  quantity: number;
}

export interface ApiResponse<T> {
  statusCode: number;
  data: T;
  message: string;
  success: boolean;
}
