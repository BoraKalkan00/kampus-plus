// Uygulama durumu + servis katmanı.
// Kalıcılık şu an LocalStorage (demo). `persistence` nesnesi Supabase gibi bir
// uzak veritabanı adaptörüyle değiştirilebilecek şekilde tek noktada toplandı.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { CartItem, Courier, DB, Notice, Order, Task, TaskStatus, User } from '../data/types'
import { ORDER_STEPS } from '../data/types'
import { DB_VERSION, createSeed } from '../data/seed'
import { cartTotals, genCode, genId, refundPercentForOrder, round, taskTotals, tl } from './pricing'

const KEY = 'kampusplus:db'
const SESSION = 'kampusplus:session'
const CART = 'kampusplus:cart'

export const persistence = {
  load(): DB | null {
    try {
      const raw = localStorage.getItem(KEY)
      if (!raw) return null
      const db = JSON.parse(raw) as DB
      return db.version === DB_VERSION ? db : null
    } catch { return null }
  },
  save(db: DB) { try { localStorage.setItem(KEY, JSON.stringify(db)) } catch { /* depolama kapalı olabilir */ } },
  get(k: string) { try { return localStorage.getItem(k) } catch { return null } },
  set(k: string, v: string | null) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v) } catch { /* yoksay */ } },
}

export interface Toast { id: number; text: string; tone: 'ok' | 'err' | 'info' }
type Result = { ok: true } | { ok: false; error: string }
const ok: Result = { ok: true }
const fail = (error: string): Result => ({ ok: false, error })

function loadCart(): CartItem[] {
  try { return JSON.parse(persistence.get(CART) || '[]') as CartItem[] } catch { return [] }
}

export function useStoreValue() {
  const [db, setDb] = useState<DB>(() => persistence.load() ?? createSeed())
  const [sessionId, setSessionId] = useState<string | null>(() => persistence.get(SESSION))
  const [cart, setCart] = useState<CartItem[]>(loadCart)
  const [toasts, setToasts] = useState<Toast[]>([])
  const tid = useRef(0)

  useEffect(() => { persistence.save(db) }, [db])
  useEffect(() => { persistence.set(CART, JSON.stringify(cart)) }, [cart])
  useEffect(() => { persistence.set(SESSION, sessionId) }, [sessionId])

  const user = useMemo(() => db.users.find(u => u.id === sessionId) ?? null, [db.users, sessionId])

  const toast = useCallback((text: string, tone: Toast['tone'] = 'ok') => {
    const id = ++tid.current
    setToasts(t => [...t, { id, text, tone }])
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 2800)
  }, [])

  const update = useCallback((fn: (d: DB) => void) => {
    setDb(prev => { const d = structuredClone(prev); fn(d); return d })
  }, [])

  const notify = (d: DB, userId: string, title: string, body: string, link?: string) => {
    const target = d.users.find(u => u.id === userId)
    d.notices.unshift({ id: genId('nt'), userId, title, body, at: Date.now(), read: false, link } as Notice)
    void target
  }

  // ---------- Kimlik doğrulama (DEMO adaptörü) ----------
  const auth = {
    login(email: string, password: string): Result {
      const u = db.users.find(x => x.email.toLowerCase() === email.trim().toLowerCase())
      if (!u || u.password !== password) return fail('E-posta veya şifre hatalı.')
      setSessionId(u.id); return ok
    },
    register(data: Pick<User, 'name' | 'email' | 'phone' | 'password' | 'role'>): Result {
      if (!data.name.trim() || !/^\S+@\S+\.\S+$/.test(data.email)) return fail('Ad soyad ve geçerli bir e-posta gerekli.')
      if (data.password.length < 6) return fail('Şifre en az 6 karakter olmalı.')
      if (db.users.some(u => u.email.toLowerCase() === data.email.toLowerCase())) return fail('Bu e-posta zaten kayıtlı.')
      const id = genId('u')
      update(d => {
        let businessId: string | undefined
        if (data.role === 'business') {
          businessId = genId('r')
          d.businesses.push({ id: businessId, kind: 'restaurant', name: `${data.name} İşletmesi`, tagline: 'Yeni işletme', cover: 'cover-restaurant', color: '#1d3266', rating: 0, ratingCount: 0, prepMin: 15, prepMax: 25, minOrder: 100, deliveryFee: 20, location: 'Kampüs', sponsored: false, tags: [], open: false })
        }
        d.users.push({ id, ...data, email: data.email.trim(), businessId, rating: 5, avatarHue: Math.floor(Math.random() * 360), addresses: [], notifyPrefs: { orders: true, tasks: true, campaigns: true, events: true } })
        notify(d, id, 'KAMPÜS+’a hoş geldin!', 'Hesabın oluşturuldu. Keşfetmeye başla.')
      })
      setSessionId(id); return ok
    },
    googleDemo(): Result { setSessionId('u1'); return ok },
    logout() { setSessionId(null) },
  }

  // ---------- Sepet ----------
  const cartApi = {
    add(item: Omit<CartItem, 'key'>, replace = false): 'added' | 'conflict' {
      if (!replace && cart.length && cart[0].businessId !== item.businessId) return 'conflict'
      setCart(c => {
        const base = replace ? [] : c
        const key = `${item.productId}|${item.choices.join(',')}|${item.note}`
        const ex = base.find(i => i.key === key)
        if (ex) return base.map(i => i.key === key ? { ...i, qty: i.qty + item.qty } : i)
        return [...base, { ...item, key }]
      })
      return 'added'
    },
    setQty(key: string, qty: number) { setCart(c => qty <= 0 ? c.filter(i => i.key !== key) : c.map(i => i.key === key ? { ...i, qty } : i)) },
    remove(key: string) { setCart(c => c.filter(i => i.key !== key)) },
    clear() { setCart([]) },
  }

  // ---------- Siparişler ----------
  const pickCourier = (d: DB): Courier => d.couriers[Math.floor(Math.random() * d.couriers.length)]

  const orders = {
    place(address: string, payMethod: string): string | null {
      if (!user || !cart.length) return null
      const biz = db.businesses.find(b => b.id === cart[0].businessId)
      if (!biz) return null
      const t = cartTotals(cart, biz.deliveryFee, db.settings.foodPlatformFee)
      const id = genId('o')
      const order: Order = {
        id, userId: user.id, businessId: biz.id, items: cart, ...t, address, payMethod, step: 0, status: 'aktif',
        payment: 'provizyon (simülasyon)', createdAt: Date.now(), history: [{ step: 0, at: Date.now() }],
        delivery: { code: genCode(), token: `KP-${id}-${genCode()}`, used: false },
      }
      update(d => {
        d.orders.unshift(order)
        notify(d, user.id, 'Siparişin oluşturuldu', `${biz.name} siparişin işletmeye iletildi.`, `/siparis/${id}`)
        const owner = d.users.find(u => u.businessId === biz.id)
        if (owner) notify(d, owner.id, 'Yeni sipariş', `${tl(t.total)} tutarında yeni sipariş.`, '/isletme-paneli')
      })
      setCart([])
      return id
    },
    setStep(id: string, step: number, courierUser?: User) {
      update(d => {
        const o = d.orders.find(x => x.id === id); if (!o || o.status !== 'aktif') return
        o.step = Math.max(0, Math.min(step, 6))
        o.history.push({ step: o.step, at: Date.now() })
        if (o.step >= 4 && !o.courier) {
          o.courier = courierUser ? { id: courierUser.id, name: courierUser.name, rating: courierUser.rating, hue: courierUser.avatarHue, phone: courierUser.phone } : pickCourier(d)
        }
        const msg: Record<number, string> = { 1: 'Siparişiniz kabul edildi.', 2: 'Siparişiniz hazırlanıyor.', 3: 'Kurye aranıyor.', 4: `Kuryeniz bulundu: ${o.courier?.name}.`, 5: 'Kurye siparişi teslim alıyor.', 6: 'Kurye yola çıktı. QR kodun hazır.' }
        if (msg[o.step]) notify(d, o.userId, ORDER_STEPS[o.step], msg[o.step], `/siparis/${id}`)
      })
    },
    reject(id: string) {
      update(d => {
        const o = d.orders.find(x => x.id === id); if (!o) return
        o.status = 'iptal'; o.cancelReason = 'İşletme siparişi kabul etmedi'; o.payment = 'iade (simülasyon)'
        notify(d, o.userId, 'Sipariş reddedildi', 'İşletme siparişi kabul etmedi. Tam iade simüle edildi.', `/siparis/${id}`)
      })
    },
    cancel(id: string, reason: string): number {
      const o = db.orders.find(x => x.id === id); if (!o) return 0
      const pct = refundPercentForOrder(o.step, db.settings)
      update(d => {
        const x = d.orders.find(y => y.id === id); if (!x) return
        x.status = 'iptal'; x.cancelReason = reason
        x.payment = pct === 100 ? 'iade (simülasyon)' : pct > 0 ? 'kısmi iade (simülasyon)' : x.payment
        notify(d, x.userId, 'Sipariş iptal edildi', `İade oranı: %${pct} (simülasyon).`, `/siparis/${id}`)
      })
      return round(o.total * pct / 100)
    },
    courierDrop(id: string) {
      update(d => {
        const o = d.orders.find(x => x.id === id); if (!o) return
        o.courier = undefined; o.step = 3; o.history.push({ step: 3, at: Date.now() })
        notify(d, o.userId, 'Yeni kurye aranıyor', 'Kurye görevi bıraktı, yeni kurye aranıyor.', `/siparis/${id}`)
      })
    },
    verify(id: string, code: string): Result {
      const o = db.orders.find(x => x.id === id)
      if (!o) return fail('Sipariş bulunamadı.')
      if (o.delivery.used) return fail('Bu kod daha önce kullanıldı.')
      if (o.step < 6) return fail('Sipariş henüz yolda değil.')
      if (code.trim() !== o.delivery.code && code.trim() !== o.delivery.token) return fail('Kod doğrulanamadı.')
      update(d => { const x = d.orders.find(y => y.id === id)!; x.delivery.scannedAt = Date.now(); notify(d, x.userId, 'Kurye kodunu doğruladı', 'Teslimatı onaylaman bekleniyor.', `/siparis/${id}`) })
      return ok
    },
    confirm(id: string) {
      update(d => {
        const o = d.orders.find(x => x.id === id); if (!o) return
        o.delivery.used = true; o.delivery.confirmedAt = Date.now(); o.step = 7; o.status = 'tamamlandı'; o.payment = 'dağıtıldı (simülasyon)'
        o.history.push({ step: 7, at: Date.now() })
        notify(d, o.userId, 'Sipariş teslim edildi', 'Afiyet olsun! Siparişini değerlendirmeyi unutma.', `/siparis/${id}`)
      })
    },
    dispute(id: string, reason: string, detail: string, missingAmount: number) {
      update(d => {
        const o = d.orders.find(x => x.id === id); if (!o) return
        const refund = reason === 'Eksik ürün' && d.settings.refund.missingItemPartial ? Math.min(missingAmount, o.subtotal) : reason === 'Yanlış ürün' ? 0 : 0
        o.dispute = { reason, detail, refund, at: Date.now() }
        if (refund > 0) o.payment = 'kısmi iade (simülasyon)'
        o.delivery.used = true; o.status = 'tamamlandı'; o.step = 7
        d.tickets.unshift({ id: genId('tk'), userId: o.userId, topic: reason, refId: o.id, message: detail, at: Date.now(), status: 'açık' })
        notify(d, o.userId, 'İtirazın alındı', refund ? `${tl(refund)} kısmi iade simüle edildi. Destek ekibi inceleyecek.` : 'Destek ekibi en kısa sürede dönüş yapacak (demo).', `/siparis/${id}`)
      })
    },
    rate(id: string, rating: number) { update(d => { const o = d.orders.find(x => x.id === id); if (o) o.rating = rating }) },
  }

  // ---------- Görev pazarı ----------
  const setTask = (d: DB, id: string, status: TaskStatus) => {
    const t = d.tasks.find(x => x.id === id); if (!t) return null
    t.status = status; t.history.push({ status, at: Date.now() }); return t
  }
  const tasks = {
    create(input: Pick<Task, 'title' | 'description' | 'category' | 'from' | 'to' | 'itemPrice' | 'courierFee' | 'deadline'>): string | null {
      if (!user) return null
      const id = genId('t')
      const t = taskTotals(input.itemPrice, input.courierFee, db.settings)
      update(d => {
        d.tasks.unshift({ id, ownerId: user.id, ...input, ...t, status: 'ödeme bekliyor', createdAt: Date.now(), delivery: { code: genCode(), token: `KP-${id}-${genCode()}`, used: false }, history: [{ status: 'ödeme bekliyor', at: Date.now() }] })
      })
      return id
    },
    pay(id: string) { update(d => { const t = setTask(d, id, 'açık'); if (t) notify(d, t.ownerId, 'Görevin yayında', 'Ödeme provizyonu simüle edildi, görev diğer öğrencilere açıldı.', `/gorev/${id}`) }) },
    accept(id: string): Result {
      const t = db.tasks.find(x => x.id === id)
      if (!user) return fail('Giriş yapmalısın.')
      if (!t || t.status !== 'açık') return fail('Bu görev artık açık değil.')
      if (t.ownerId === user.id) return fail('Kendi görevini kabul edemezsin.')
      update(d => { const x = setTask(d, id, 'kabul edildi')!; x.courierId = user.id; notify(d, x.ownerId, 'Görevin kabul edildi', `${user.name} görevini üstlendi.`, `/gorev/${id}`) })
      return ok
    },
    advance(id: string) {
      update(d => {
        const t = d.tasks.find(x => x.id === id); if (!t) return
        const next: Partial<Record<TaskStatus, TaskStatus>> = { 'kabul edildi': 'ürün alındı', 'ürün alındı': 'yolda' }
        const n = next[t.status]; if (!n) return
        setTask(d, id, n)
        notify(d, t.ownerId, n === 'yolda' ? 'Kurye yola çıktı' : 'Ürün alındı', n === 'yolda' ? 'Teslimat QR kodun hazır.' : 'Kurye ürünü teslim aldı.', `/gorev/${id}`)
      })
    },
    verify(id: string, code: string): Result {
      const t = db.tasks.find(x => x.id === id)
      if (!t) return fail('Görev bulunamadı.')
      if (t.delivery.used) return fail('Bu kod daha önce kullanıldı.')
      if (t.status !== 'yolda') return fail('Görev henüz teslimat aşamasında değil.')
      if (code.trim() !== t.delivery.code && code.trim() !== t.delivery.token) return fail('Kod doğrulanamadı.')
      update(d => { const x = setTask(d, id, 'teslim edildi')!; x.delivery.scannedAt = Date.now(); notify(d, x.ownerId, 'Kurye kodunu doğruladı', 'Teslim aldığını onayla.', `/gorev/${id}`) })
      return ok
    },
    confirm(id: string) {
      update(d => {
        const t = setTask(d, id, 'tamamlandı'); if (!t) return
        t.delivery.used = true; t.delivery.confirmedAt = Date.now()
        if (t.courierId) notify(d, t.courierId, 'Görev tamamlandı', `${tl(t.courierFee)} kazanç hesabına yansıtıldı (simülasyon).`, `/gorev/${id}`)
      })
    },
    cancel(id: string) {
      update(d => {
        const t = d.tasks.find(x => x.id === id); if (!t) return
        const full = t.status === 'açık' || t.status === 'ödeme bekliyor'
        setTask(d, id, 'iptal')
        notify(d, t.ownerId, 'Görev iptal edildi', full ? 'Kimse kabul etmeden iptal edildi: tam iade simüle edildi.' : 'İptal talebin destek ekibine iletildi (demo).', `/gorev/${id}`)
        if (t.courierId) notify(d, t.courierId, 'Görev iptal edildi', `“${t.title}” görevi iptal edildi.`)
      })
    },
    drop(id: string) {
      update(d => {
        const t = setTask(d, id, 'açık'); if (!t) return
        const c = t.courierId; t.courierId = undefined
        notify(d, t.ownerId, 'Yeni kurye aranıyor', 'Kurye görevi bıraktı, görev tekrar yayında.', `/gorev/${id}`)
        void c
      })
    },
    dispute(id: string, reason: string, detail: string) {
      update(d => {
        const t = setTask(d, id, 'tamamlandı'); if (!t) return
        const refund = reason === 'Eksik ürün' ? round(t.itemPrice / 2) : 0
        t.dispute = { reason, detail, refund, at: Date.now() }; t.delivery.used = true
        d.tickets.unshift({ id: genId('tk'), userId: t.ownerId, topic: reason, refId: t.id, message: detail, at: Date.now(), status: 'açık' })
        notify(d, t.ownerId, 'İtirazın alındı', 'Destek ekibi inceleyecek (demo).', `/gorev/${id}`)
      })
    },
    rate(id: string, rating: number) { update(d => { const t = d.tasks.find(x => x.id === id); if (t) t.rating = rating }) },
  }

  // ---------- Diğer ----------
  const misc = {
    toggleFav(bizId: string) {
      if (!user) return false
      update(d => { const f = d.favorites[user.id] ?? []; d.favorites[user.id] = f.includes(bizId) ? f.filter(x => x !== bizId) : [...f, bizId] })
      return true
    },
    toggleAttend(eventId: string) {
      if (!user) return
      update(d => { const e = d.events.find(x => x.id === eventId); if (!e) return; e.attendees = e.attendees.includes(user.id) ? e.attendees.filter(a => a !== user.id) : [...e.attendees, user.id] })
    },
    readAll() { if (user) update(d => { d.notices.forEach(n => { if (n.userId === user.id || n.userId === '*') n.read = true }) }) },
    ticket(topic: string, refId: string, message: string) {
      if (!user) return
      update(d => { d.tickets.unshift({ id: genId('tk'), userId: user.id, topic, refId, message, at: Date.now(), status: 'açık' }); notify(d, user.id, 'Destek talebin alındı', `${topic} — ekibimiz dönüş yapacak (demo).`, '/destek') })
    },
    updateUser(patch: Partial<User>) { if (user) update(d => { const u = d.users.find(x => x.id === user.id); if (u) Object.assign(u, patch) }) },
    resetDemo() { const s = createSeed(); setDb(s); setCart([]) },
  }

  return { db, user, cart, toasts, toast, update, auth, cartApi, orders, tasks, misc }
}

export type Store = ReturnType<typeof useStoreValue>
const Ctx = createContext<Store | null>(null)
export function StoreProvider({ children }: { children: ReactNode }) {
  const v = useStoreValue()
  return <Ctx.Provider value={v}>{children}</Ctx.Provider>
}
export function useStore(): Store {
  const v = useContext(Ctx)
  if (!v) throw new Error('StoreProvider eksik')
  return v
}
