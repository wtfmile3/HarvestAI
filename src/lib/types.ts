export type Role = 'farmer' | 'trader'
export type Lang = 'en' | 'ta' | 'hi' | 'te' | 'kn' | 'ml' | 'bn'

export interface User {
  id: string
  name: string
  phone: string
  role: Role
  village?: string
  district?: string
  businessName?: string
  verified?: boolean
  language?: Lang
}

export type ListingStatus = 'available' | 'sold' | 'cancelled'

export interface Listing {
  id: string
  farmerId: string
  farmerName: string
  category: string
  name: string
  image?: string
  weightKg: number
  ratePerKg: number
  grade: string
  harvestDate: string
  location: string
  description?: string
  status: ListingStatus
  createdAt: number
}

export type OfferStatus = 'pending' | 'accepted' | 'rejected'

export interface Offer {
  id: string
  listingId: string
  traderId: string
  traderName: string
  pricePerKg: number
  totalValue: number
  status: OfferStatus
  message?: string
  createdAt: number
}

export interface OrderItem {
  listingId: string
  name: string
  weightKg: number
  ratePerKg: number
  lotValue: number
}

export type OrderStatus = 'placed' | 'confirmed' | 'out_for_delivery' | 'delivered' | 'cancelled'

export interface Order {
  id: string
  farmerId: string
  traderId: string
  traderName: string
  items: OrderItem[]
  subtotal: number
  transport: number
  charges: number
  total: number
  status: OrderStatus
  address: string
  paymentMethod: string
  createdAt: number
}

export interface Notification {
  id: string
  userId: string
  text: string
  read: boolean
  createdAt: number
}

export interface AppState {
  users: User[]
  currentUserId: string | null
  listings: Listing[]
  offers: Offer[]
  orders: Order[]
  notifications: Notification[]
  cart: string[] // listing ids — complete lots only
}
