// KAMPÜS+ veri modelleri. Bu tipler ileride Supabase tablolarına birebir taşınabilecek şekilde tasarlandı.

export type Role = 'student' | 'business' | 'admin'

export interface User {
  id: string
  name: string
  email: string
  phone: string
  password: string // DEMO: düz metin. Gerçek sürümde kimlik doğrulama sağlayıcısına taşınacak.
  role: Role
  businessId?: string
  rating: number
  avatarHue: number
  addresses: string[]
  notifyPrefs: { orders: boolean; tasks: boolean; campaigns: boolean; events: boolean }
}

export interface Business {
  id: string
  kind: 'restaurant' | 'market'
  name: string
  tagline: string
  cover: string // görsel anahtarı (images.ts)
  color: string
  rating: number
  ratingCount: number
  prepMin: number
  prepMax: number
  minOrder: number
  deliveryFee: number
  location: string
  sponsored: boolean
  tags: string[]
  open: boolean
}

export interface OptionGroup {
  name: string
  type: 'single' | 'multi'
  options: { label: string; price: number }[]
}

export interface Product {
  id: string
  businessId: string
  category: string
  name: string
  description: string
  price: number
  image: string
  popular?: boolean
  unit?: string
  options?: OptionGroup[]
}

export interface CartItem {
  key: string
  productId: string
  businessId: string
  name: string
  image: string
  unitPrice: number
  qty: number
  choices: string[]
  note: string
}

export const ORDER_STEPS = [
  'Sipariş oluşturuldu',
  'İşletme siparişi kabul etti',
  'Sipariş hazırlanıyor',
  'Kurye aranıyor',
  'Kurye bulundu',
  'Kurye teslim alıyor',
  'Kurye yolda',
  'Sipariş teslim edildi',
] as const

export type PaymentState =
  | 'beklemede'
  | 'provizyon (simülasyon)'
  | 'dağıtıldı (simülasyon)'
  | 'iade (simülasyon)'
  | 'kısmi iade (simülasyon)'

export interface Courier {
  id: string
  name: string
  rating: number
  hue: number
  phone: string
}

export interface Delivery {
  code: string // 6 haneli yedek kod
  token: string // QR içeriği
  used: boolean
  scannedAt?: number
  confirmedAt?: number
}

export interface Dispute {
  reason: string
  detail: string
  refund: number
  at: number
}

export interface Order {
  id: string
  userId: string
  businessId: string
  items: CartItem[]
  subtotal: number
  deliveryFee: number
  platformFee: number
  total: number
  address: string
  payMethod: string
  step: number // ORDER_STEPS index
  status: 'aktif' | 'tamamlandı' | 'iptal'
  payment: PaymentState
  courier?: Courier
  delivery: Delivery
  createdAt: number
  history: { step: number; at: number }[]
  rating?: number
  dispute?: Dispute
  cancelReason?: string
}

export type TaskStatus = 'ödeme bekliyor' | 'açık' | 'kabul edildi' | 'ürün alındı' | 'yolda' | 'teslim edildi' | 'tamamlandı' | 'iptal'

export interface Task {
  id: string
  ownerId: string
  courierId?: string
  title: string
  description: string
  category: string
  from: string
  to: string
  itemPrice: number
  courierFee: number
  platformFee: number
  total: number
  status: TaskStatus
  createdAt: number
  deadline: string
  delivery: Delivery
  rating?: number
  dispute?: Dispute
  history: { status: TaskStatus; at: number }[]
}

export interface CampusEvent {
  id: string
  title: string
  type: string
  description: string
  date: string // YYYY-MM-DD
  time: string
  location: string
  image: string
  capacity: number
  attendees: string[]
}

export interface NewsItem {
  id: string
  title: string
  category: 'Üniversite' | 'Kampüs haberi' | 'Önemli' | 'Etkinlik'
  body: string
  date: string
  pinned?: boolean
}

export interface Campaign {
  id: string
  businessId: string
  title: string
  description: string
  badge: string
  color: string
  image: string
  active: boolean
}

export interface BusRoute {
  id: string
  from: string
  to: string
  durationMin: number
  stops: string[]
  weekday: string[]
  weekend: string[]
  note: string
}

export interface WeatherDemo {
  city: string
  temp: number
  feels: number
  condition: string
  wind: number
  rain: number
  humidity: number
  hourly: { h: string; t: number; c: string; r: number }[]
  daily: { d: string; min: number; max: number; c: string; r: number }[]
}

export interface Notice {
  id: string
  userId: string | '*'
  title: string
  body: string
  at: number
  read: boolean
  link?: string
}

export interface SupportTicket {
  id: string
  userId: string
  topic: string
  refId: string
  message: string
  at: number
  status: 'açık' | 'çözüldü'
}

export interface Settings {
  taskFeeMode: 'percent' | 'fixed'
  taskPercent: number
  taskFixed: number
  foodPlatformFee: number
  businessCommission: number
  refund: {
    cancelBeforeAccept: number // % iade
    cancelAfterAccept: number
    cancelAfterPickup: number
    missingItemPartial: boolean
  }
}

export interface MapPoint {
  id: string
  name: string
  type: string
  x: number
  y: number
  description: string
  hours: string
}

export interface DB {
  version: number
  users: User[]
  businesses: Business[]
  products: Product[]
  orders: Order[]
  tasks: Task[]
  events: CampusEvent[]
  news: NewsItem[]
  campaigns: Campaign[]
  routes: BusRoute[]
  weather: WeatherDemo
  notices: Notice[]
  tickets: SupportTicket[]
  favorites: Record<string, string[]>
  settings: Settings
  mapPoints: MapPoint[]
  couriers: Courier[]
}
