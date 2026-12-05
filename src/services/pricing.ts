// Saf fiyat hesaplama fonksiyonları — test edilebilir, arayüzden bağımsız.
import type { CartItem, Settings } from '../data/types'

export const round = (n: number) => Math.round(n * 100) / 100

export function taskPlatformFee(itemPrice: number, courierFee: number, s: Pick<Settings, 'taskFeeMode' | 'taskPercent' | 'taskFixed'>): number {
  if (s.taskFeeMode === 'fixed') return round(s.taskFixed)
  return round(((itemPrice + courierFee) * s.taskPercent) / 100)
}

export function taskTotals(itemPrice: number, courierFee: number, s: Pick<Settings, 'taskFeeMode' | 'taskPercent' | 'taskFixed'>) {
  const platformFee = taskPlatformFee(itemPrice, courierFee, s)
  return { itemPrice, courierFee, platformFee, total: round(itemPrice + courierFee + platformFee) }
}

export function cartTotals(items: CartItem[], deliveryFee: number, platformFee: number) {
  const subtotal = round(items.reduce((a, i) => a + i.unitPrice * i.qty, 0))
  const fees = items.length ? deliveryFee + platformFee : 0
  return { subtotal, deliveryFee: items.length ? deliveryFee : 0, platformFee: items.length ? platformFee : 0, total: round(subtotal + fees) }
}

/** İptal anında iade oranı (%). Kurallar yönetici panelinden değiştirilebilir. */
export function refundPercentForOrder(step: number, s: Settings): number {
  if (step <= 0) return s.refund.cancelBeforeAccept
  if (step <= 4) return s.refund.cancelAfterAccept
  return s.refund.cancelAfterPickup
}

export function genCode(): string {
  return String(Math.floor(100000 + Math.random() * 900000))
}

export function genId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
}

export const tl = (n: number) => `${n.toLocaleString('tr-TR', { minimumFractionDigits: 0, maximumFractionDigits: 2 })} TL`
