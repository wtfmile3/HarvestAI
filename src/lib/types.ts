export type Role = 'farmer' | 'trader';

export type Lang = 'en' | 'ta' | 'hi' | 'te' | 'kn' | 'ml' | 'bn';

export type Grade = 'A' | 'B' | 'C';

export type ProductStatus = 'available' | 'sold' | 'reserved';

export interface Product {
  id: string;
  name: string;
  emoji: string;
  category: string;
  grade: Grade;
  qtyKg: number;
  pricePerKg: number;
  farmerId: string;
  farmerName: string;
  location: string;
  state: string;
  description: string;
  organic: boolean;
  harvestedAt: string;
  createdAt: string;
  status: ProductStatus;
  image?: string;
  negotiable: boolean;
  views: number;
}

export interface OrderItem {
  productId: string;
  name: string;
  emoji: string;
  grade: Grade;
  qtyKg: number;
  pricePerKg: number;
  farmerId: string;
  farmerName: string;
  location: string;
  image?: string;
}

export type OrderStatus = 'confirmed' | 'packed' | 'in-transit' | 'delivered' | 'cancelled';

export interface TimelineStep {
  label: string;
  at?: string;
  done: boolean;
}

export interface Order {
  id: string;
  code: string;
  traderId: string;
  traderName: string;
  items: OrderItem[];
  subtotal: number;
  platformFee: number;
  deliveryFee: number;
  total: number;
  paymentMethod: 'upi' | 'card' | 'netbanking' | 'credit';
  status: OrderStatus;
  createdAt: string;
  deliveryAddress: string;
  slot: string;
  otp: string;
  timeline: TimelineStep[];
}

export type OfferStatus = 'pending' | 'accepted' | 'declined' | 'countered';

export interface Offer {
  id: string;
  productId: string;
  productName: string;
  emoji: string;
  qtyKg: number;
  listPrice: number;
  offerPrice: number;
  traderId: string;
  traderName: string;
  message: string;
  status: OfferStatus;
  createdAt: string;
}

export interface Notification {
  id: string;
  audience: Role;
  title: string;
  body: string;
  type: 'order' | 'price' | 'weather' | 'system' | 'payment' | 'offer';
  read: boolean;
  createdAt: string;
}

export interface Transaction {
  id: string;
  orderId?: string;
  type: 'credit' | 'debit';
  amount: number;
  label: string;
  method?: string;
  createdAt: string;
}

export interface Reminder {
  id: string;
  title: string;
  date: string;
  type: 'harvest' | 'mandi' | 'payment' | 'spray' | 'other';
}

export interface TransportBooking {
  id: string;
  vehicle: string;
  from: string;
  to: string;
  distanceKm: number;
  cost: number;
  status: 'scheduled' | 'in-transit' | 'completed';
  date: string;
  driver: string;
}

export interface StorageBooking {
  id: string;
  facility: string;
  location: string;
  qtyTonnes: number;
  weeks: number;
  cost: number;
  status: 'booked' | 'active' | 'completed';
  date: string;
}

export interface ContractRequest {
  id: string;
  crop: string;
  emoji: string;
  qtyTonnes: number;
  pricePerKg: number;
  durationMonths: number;
  traderName: string;
  status: 'matching' | 'negotiating' | 'active' | 'completed';
  createdAt: string;
}

export interface ChatMessage {
  from: 'me' | 'them';
  text: string;
  at: string;
}

export interface Conversation {
  id: string;
  name: string;
  role: Role;
  unread: number;
  messages: ChatMessage[];
}

export interface Toast {
  id: string;
  msg: string;
  type: 'success' | 'info' | 'error';
}

export interface Settings {
  voiceGuidance: boolean;
  largeText: boolean;
  orderAlerts: boolean;
  priceAlerts: boolean;
}

export interface Farmer {
  id: string;
  name: string;
  phone: string;
  village: string;
  district: string;
  state: string;
  landAcres: number;
  crops: string[];
  bankLinked: boolean;
  bankAccount?: string;
  rating: number;
  memberSince: string;
}

export interface Trader {
  id: string;
  businessName: string;
  ownerName: string;
  phone: string;
  gstin: string;
  pan: string;
  city: string;
  state: string;
  address: string;
  verified: boolean;
  creditLimit: number;
  rating: number;
  memberSince: string;
}

export interface AppState {
  version: number;
  auth: { role: Role | null; farmerId: string | null; traderId: string | null };
  language: Lang;
  settings: Settings;
  farmers: Farmer[];
  traders: Trader[];
  products: Product[];
  cart: string[];
  orders: Order[];
  offers: Offer[];
  notifications: Notification[];
  transactions: Transaction[];
  reminders: Reminder[];
  transportBookings: TransportBooking[];
  storageBookings: StorageBooking[];
  contracts: ContractRequest[];
  watchlist: string[];
  conversations: Conversation[];
  balance: number;
  creditUsed: number;
  seq: number;
  toasts: Toast[];
}
