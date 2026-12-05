import { describe, expect, it } from 'vitest'
import { cartTotals, refundPercentForOrder, taskTotals } from '../services/pricing'
import { nextDeparture } from '../services/transit'
import { createSeed } from '../data/seed'

const s = createSeed().settings

describe('görev ücretleri', () => {
  it('sabit 5 TL örneği: 60 + 30 + 5 = 95', () => {
    expect(taskTotals(60, 30, { ...s, taskFeeMode: 'fixed', taskFixed: 5 }).total).toBe(95)
  })
  it('%10 komisyon: 60 + 30 → 9 TL platform', () => {
    const t = taskTotals(60, 30, { ...s, taskFeeMode: 'percent', taskPercent: 10 })
    expect(t.platformFee).toBe(9); expect(t.total).toBe(99)
  })
})

describe('sepet', () => {
  it('boş sepette ücret yok', () => { expect(cartTotals([], 20, 5).total).toBe(0) })
  it('ara toplam + teslimat + platform', () => {
    const t = cartTotals([{ key: 'a', productId: 'p', businessId: 'r', name: 'x', image: '', unitPrice: 145, qty: 2, choices: [], note: '' }], 20, 5)
    expect(t).toEqual({ subtotal: 290, deliveryFee: 20, platformFee: 5, total: 315 })
  })
})

describe('iade kuralları', () => {
  it('aşamaya göre iade oranı', () => {
    expect(refundPercentForOrder(0, s)).toBe(100)
    expect(refundPercentForOrder(2, s)).toBe(50)
    expect(refundPercentForOrder(6, s)).toBe(0)
  })
})

describe('otobüs', () => {
  it('sonraki seferi bulur', () => {
    const r = createSeed().routes[0]
    const d = new Date(2026, 11, 7, 8, 0) // Pazartesi 08:00
    expect(nextDeparture(r, d)?.time).toBe('08:15')
    expect(nextDeparture(r, new Date(2026, 11, 7, 23, 30))).toBeNull()
  })
})

describe('demo verisi', () => {
  it('istenen minimum miktarları karşılar', () => {
    const db = createSeed()
    const rest = db.businesses.filter(b => b.kind === 'restaurant').map(b => b.id)
    expect(rest.length).toBeGreaterThanOrEqual(6)
    expect(db.businesses.filter(b => b.kind === 'market').length).toBeGreaterThanOrEqual(3)
    expect(db.products.filter(p => rest.includes(p.businessId)).length).toBeGreaterThanOrEqual(30)
    expect(db.products.filter(p => !rest.includes(p.businessId)).length).toBeGreaterThanOrEqual(30)
    expect(db.tasks.length).toBeGreaterThanOrEqual(10)
    expect(db.events.length).toBeGreaterThanOrEqual(8)
    expect(db.news.length).toBeGreaterThanOrEqual(10)
    expect(db.routes.length).toBeGreaterThanOrEqual(4)
  })
})
