import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Clock, Heart, MapPin, Minus, Plus, Bike, Bus, CalendarDays, Users, CloudSun, Sun, Cloud, CloudRain, CloudDrizzle, ArrowRight, Wind, Droplets } from 'lucide-react'
import type { Business, BusRoute, CampusEvent, Product, Task } from '../data/types'
import { useStore } from '../services/store'
import { tl } from '../services/pricing'
import { nextDeparture } from '../services/transit'
import { Badge, Img, Rating, Sheet, fmtDate, useRequireAuth } from './ui'

export function BusinessCard({ b, wide }: { b: Business; wide?: boolean }) {
  const { db, user, misc, toast } = useStore()
  const need = useRequireAuth()
  const fav = user ? (db.favorites[user.id] ?? []).includes(b.id) : false
  const camp = db.campaigns.find(c => c.businessId === b.id && c.active)
  return (
    <Link to={`/isletme/${b.id}`} className={`card lift overflow-hidden block group ${wide ? 'w-[280px] md:w-[300px]' : ''}`}>
      <div className="relative">
        <Img k={b.cover} alt={b.name} className="h-36 w-full" />
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/40 to-transparent" />
        {b.sponsored && <span className="absolute top-2.5 left-2.5 bg-white/95 text-navy-900 text-[11px] font-extrabold rounded-md px-2 py-0.5">Sponsorlu</span>}
        {camp && <span className="absolute bottom-2.5 left-2.5 bg-accent text-white text-xs font-extrabold rounded-lg px-2 py-1">{camp.badge} · {camp.title.slice(0, 22)}</span>}
        <button onClick={e => { e.preventDefault(); if (need(`/isletme/${b.id}`, 'Favorilere eklemek için giriş yap.')) { misc.toggleFav(b.id); toast(fav ? 'Favorilerden çıkarıldı' : 'Favorilere eklendi') } }}
          aria-label="Favori" className="absolute top-2 right-2 w-9 h-9 rounded-full bg-white/95 grid place-items-center hover:scale-105 transition">
          <Heart className={`w-[18px] h-[18px] ${fav ? 'fill-red-500 text-red-500' : 'text-navy-900'}`} />
        </button>
        {!b.open && <div className="absolute inset-0 bg-navy-950/60 grid place-items-center text-white font-bold">Şu an kapalı</div>}
      </div>
      <div className="p-3.5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-extrabold truncate">{b.name}</h3><Rating value={b.rating} />
        </div>
        <p className="text-sm text-slate-500 truncate">{b.tagline}</p>
        <div className="flex items-center gap-3 mt-2 text-xs font-semibold text-slate-600">
          <span className="inline-flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{b.prepMin}-{b.prepMax} dk</span>
          <span className="inline-flex items-center gap-1"><Bike className="w-3.5 h-3.5" />{tl(b.deliveryFee)}</span>
          <span className="truncate">Min. {tl(b.minOrder)}</span>
        </div>
      </div>
    </Link>
  )
}

export function FoodItem({ p, onOpen }: { p: Product; onOpen: () => void }) {
  return (
    <button onClick={onOpen} className="card lift p-3 flex gap-3 text-left w-full">
      <div className="flex-1 min-w-0 py-1">
        <div className="flex items-center gap-2"><h4 className="font-bold truncate">{p.name}</h4>{p.popular && <Badge tone="orange">Popüler</Badge>}</div>
        <p className="text-sm text-slate-500 line-clamp-2 mt-0.5">{p.description}</p>
        <p className="font-extrabold mt-2">{tl(p.price)}</p>
      </div>
      <div className="relative shrink-0">
        <Img k={p.image} alt={p.name} className="w-28 h-28 rounded-xl" w={300} />
        <span className="absolute -bottom-2 -right-2 w-9 h-9 rounded-full bg-white shadow-md grid place-items-center"><Plus className="w-5 h-5 text-brand-dark" /></span>
      </div>
    </button>
  )
}

export function GroceryTile({ p, onOpen }: { p: Product; onOpen: () => void }) {
  const { db, cart, cartApi } = useStore()
  const store = db.businesses.find(b => b.id === p.businessId)
  const inCart = cart.filter(i => i.productId === p.id).reduce((a, i) => a + i.qty, 0)
  const [conflict, setConflict] = useState(false)
  const item = { productId: p.id, businessId: p.businessId, name: p.name, image: p.image, unitPrice: p.price, qty: 1, choices: [], note: '' }
  const key = `${p.id}||`
  return (
    <div className="card lift overflow-hidden flex flex-col">
      <button onClick={onOpen} className="text-left">
        <Img k={p.image} alt={p.name} className="aspect-square w-full" w={360} />
      </button>
      <div className="p-3 flex flex-col flex-1">
        <p className="font-extrabold">{tl(p.price)}</p>
        <button onClick={onOpen} className="text-left text-sm font-semibold leading-snug line-clamp-2">{p.name}</button>
        <p className="text-xs text-slate-500">{p.unit} · {store?.name}</p>
        <div className="mt-auto pt-2.5">
          {inCart > 0 ? (
            <div className="flex items-center justify-between bg-brand-light rounded-xl h-10 px-1">
              <button aria-label="Azalt" className="w-8 h-8 grid place-items-center" onClick={() => cartApi.setQty(key, inCart - 1)}><Minus className="w-4 h-4" /></button>
              <span className="font-extrabold">{inCart}</span>
              <button aria-label="Arttır" className="w-8 h-8 grid place-items-center" onClick={() => cartApi.add(item)}><Plus className="w-4 h-4" /></button>
            </div>
          ) : (
            <button className="btn-green h-10 w-full text-sm" onClick={() => { if (cartApi.add(item) === 'conflict') setConflict(true) }}><Plus className="w-4 h-4" />Sepete ekle</button>
          )}
        </div>
      </div>
      <ConflictSheet open={conflict} onClose={() => setConflict(false)} onReplace={() => { cartApi.add(item, true); setConflict(false) }} />
    </div>
  )
}

export function ConflictSheet({ open, onClose, onReplace }: { open: boolean; onClose: () => void; onReplace: () => void }) {
  return (
    <Sheet open={open} onClose={onClose} title="Sepetini değiştir?">
      <p className="text-slate-600 mb-4">Sepetinde başka bir işletmeden ürünler var. Her sipariş tek işletmeden verilir. Sepeti temizleyip bu ürünü ekleyelim mi?</p>
      <div className="grid grid-cols-2 gap-2"><button className="btn-ghost" onClick={onClose}>Vazgeç</button><button className="btn-primary" onClick={onReplace}>Sepeti yenile</button></div>
    </Sheet>
  )
}

export function ProductSheet({ p, onClose }: { p: Product | null; onClose: () => void }) {
  const { db, cartApi, toast } = useStore()
  const nav = useNavigate()
  const [sel, setSel] = useState<Record<string, string[]>>({})
  const [qty, setQty] = useState(1)
  const [note, setNote] = useState('')
  const [conflict, setConflict] = useState(false)
  const key = p?.id
  useEffect(() => { setSel({}); setQty(1); setNote('') }, [key])
  if (!p) return null
  const groups = p.options ?? []
  const chosen = (g: string) => sel[g] ?? (groups.find(x => x.name === g)?.type === 'single' ? [groups.find(x => x.name === g)!.options[0].label] : [])
  const extra = groups.reduce((a, g) => a + g.options.filter(o => chosen(g.name).includes(o.label)).reduce((s, o) => s + o.price, 0), 0)
  const unit = p.price + extra
  const choices = groups.flatMap(g => chosen(g.name).map(c => `${g.name}: ${c}`))
  const biz = db.businesses.find(b => b.id === p.businessId)
  const item = { productId: p.id, businessId: p.businessId, name: p.name, image: p.image, unitPrice: unit, qty, choices, note: note.trim() }
  const add = (replace = false) => {
    if (cartApi.add(item, replace) === 'conflict') { setConflict(true); return }
    toast(`${p.name} sepete eklendi`); setConflict(false); onClose()
  }
  return (
    <Sheet open={!!p} onClose={onClose} title={p.name}>
      <Img k={p.image} alt={p.name} className="w-full aspect-[16/10] rounded-2xl mb-4" w={800} />
      <p className="text-slate-600">{p.description}</p>
      <p className="text-xs text-slate-500 mt-1">{biz?.name}{p.unit ? ` · ${p.unit}` : ''}</p>
      {groups.map(g => (
        <fieldset key={g.name} className="mt-5">
          <legend className="font-extrabold mb-2 flex items-center gap-2">{g.name}<Badge>{g.type === 'single' ? 'Bir seçim' : 'İsteğe bağlı'}</Badge></legend>
          <div className="grid gap-2">
            {g.options.map(o => {
              const on = chosen(g.name).includes(o.label)
              return (
                <label key={o.label} className={`flex items-center gap-3 rounded-xl border px-3.5 h-12 cursor-pointer transition ${on ? 'border-brand bg-brand-light/50' : 'border-slate-200 hover:border-slate-300'}`}>
                  <input type={g.type === 'single' ? 'radio' : 'checkbox'} name={g.name} checked={on} className="accent-[#16c172] w-4 h-4"
                    onChange={() => setSel(s => ({ ...s, [g.name]: g.type === 'single' ? [o.label] : on ? chosen(g.name).filter(x => x !== o.label) : [...chosen(g.name), o.label] }))} />
                  <span className="flex-1 font-semibold text-sm">{o.label}</span>
                  {o.price !== 0 && <span className="text-sm text-slate-500 whitespace-nowrap">{o.price > 0 ? '+' : ''}{tl(o.price)}</span>}
                </label>
              )
            })}
          </div>
        </fieldset>
      ))}
      {biz?.kind === 'restaurant' && (
        <div className="mt-5"><label className="label" htmlFor="pnote">Ürün notu</label>
          <textarea id="pnote" value={note} onChange={e => setNote(e.target.value)} placeholder="Örn. soğansız olsun" className="input h-20 py-2.5 resize-none" maxLength={140} /></div>
      )}
      <div className="flex items-center gap-3 mt-6">
        <div className="flex items-center bg-slate-100 rounded-xl h-12">
          <button aria-label="Azalt" className="w-11 h-12 grid place-items-center" onClick={() => setQty(q => Math.max(1, q - 1))}><Minus className="w-4 h-4" /></button>
          <span className="w-8 text-center font-extrabold">{qty}</span>
          <button aria-label="Arttır" className="w-11 h-12 grid place-items-center" onClick={() => setQty(q => Math.min(20, q + 1))}><Plus className="w-4 h-4" /></button>
        </div>
        <button className="btn-green flex-1 h-12" disabled={!biz?.open} onClick={() => add()}>{biz?.open ? `Sepete ekle · ${tl(unit * qty)}` : 'İşletme kapalı'}</button>
      </div>
      <button className="w-full text-sm font-semibold text-slate-500 mt-3 hover:text-navy-900" onClick={() => { onClose(); nav(`/isletme/${p.businessId}`) }}>{biz?.name} sayfasına git</button>
      <ConflictSheet open={conflict} onClose={() => setConflict(false)} onReplace={() => add(true)} />
    </Sheet>
  )
}

const taskTone: Record<Task['status'], 'green' | 'orange' | 'blue' | 'slate' | 'red' | 'navy'> = {
  'ödeme bekliyor': 'orange', açık: 'green', 'kabul edildi': 'blue', 'ürün alındı': 'blue', yolda: 'navy', 'teslim edildi': 'navy', tamamlandı: 'slate', iptal: 'red',
}
export const TaskStatusBadge = ({ s }: { s: Task['status'] }) => <Badge tone={taskTone[s]}>{s[0].toLocaleUpperCase('tr') + s.slice(1)}</Badge>

export function TaskCard({ t, compact }: { t: Task; compact?: boolean }) {
  return (
    <Link to={`/gorev/${t.id}`} className={`card lift p-4 flex flex-col gap-2.5 ${compact ? 'w-[270px]' : ''}`}>
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-extrabold leading-snug line-clamp-2">{t.title}</h3>
        <TaskStatusBadge s={t.status} />
      </div>
      {!compact && <p className="text-sm text-slate-500 line-clamp-2">{t.description}</p>}
      <div className="text-sm space-y-1">
        <p className="flex items-center gap-1.5 text-slate-600"><span className="w-2 h-2 rounded-full bg-accent shrink-0" /><span className="truncate">{t.from}</span></p>
        <p className="flex items-center gap-1.5 text-slate-600"><span className="w-2 h-2 rounded-full bg-brand shrink-0" /><span className="truncate">{t.to}</span></p>
      </div>
      <div className="flex items-end justify-between mt-auto pt-2 border-t border-slate-100">
        <div><p className="text-[11px] font-semibold text-slate-500">Kurye kazancı</p><p className="text-lg font-extrabold text-brand-dark">{tl(t.courierFee)}</p></div>
        <div className="text-right"><p className="text-[11px] font-semibold text-slate-500">Toplam ödeme</p><p className="font-bold">{tl(t.total)}</p></div>
      </div>
    </Link>
  )
}

export function EventCard({ e, wide }: { e: CampusEvent; wide?: boolean }) {
  return (
    <Link to={`/etkinlik/${e.id}`} className={`card lift overflow-hidden block ${wide ? 'w-[260px]' : ''}`}>
      <div className="relative">
        <Img k={e.image} alt={e.title} className="h-32 w-full" />
        <div className="absolute top-2.5 left-2.5 bg-white rounded-xl px-2.5 py-1 text-center leading-tight shadow">
          <p className="text-lg font-extrabold">{Number(e.date.slice(8))}</p>
          <p className="text-[10px] font-bold uppercase text-accent">{new Date(e.date + 'T12:00').toLocaleDateString('tr-TR', { month: 'short' })}</p>
        </div>
        <span className="absolute top-2.5 right-2.5"><Badge tone="navy">{e.type}</Badge></span>
      </div>
      <div className="p-3.5">
        <h3 className="font-extrabold leading-snug line-clamp-2">{e.title}</h3>
        <p className="text-xs text-slate-500 mt-1.5 flex items-center gap-1"><CalendarDays className="w-3.5 h-3.5" />{fmtDate(e.date)} · {e.time}</p>
        <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /><span className="truncate">{e.location}</span></p>
        <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1"><Users className="w-3.5 h-3.5" />{e.attendees.length} katılımcı</p>
      </div>
    </Link>
  )
}

export function WeatherIcon({ c, className = 'w-6 h-6' }: { c: string; className?: string }) {
  const I = /yağmur/i.test(c) ? (/hafif/i.test(c) ? CloudDrizzle : CloudRain) : /güneş/i.test(c) ? Sun : /parçalı/i.test(c) ? CloudSun : Cloud
  return <I className={className} />
}

export function WeatherMini() {
  const { db } = useStore()
  const w = db.weather
  return (
    <Link to="/hava" className="card lift p-4 flex flex-col justify-between bg-gradient-to-br from-sky-500 to-indigo-600 !text-white min-h-[168px]">
      <div className="flex items-center justify-between"><span className="text-sm font-bold opacity-90">{w.city}</span><span className="demo-tag">DEMO</span></div>
      <div className="flex items-center gap-3">
        <WeatherIcon c={w.condition} className="w-12 h-12" />
        <div><p className="text-4xl font-extrabold leading-none">{w.temp}°</p><p className="text-sm opacity-90">{w.condition}</p></div>
      </div>
      <div className="flex gap-3 text-xs font-semibold opacity-95"><span>Hissedilen {w.feels}°</span><span className="inline-flex items-center gap-1"><Wind className="w-3.5 h-3.5" />{w.wind} km/s</span><span className="inline-flex items-center gap-1"><Droplets className="w-3.5 h-3.5" />%{w.rain}</span></div>
    </Link>
  )
}

export function BusMini({ routes }: { routes: BusRoute[] }) {
  return (
    <Link to="/ulasim" className="card lift p-4 flex flex-col gap-2 min-h-[168px]">
      <div className="flex items-center justify-between"><span className="font-extrabold flex items-center gap-2"><span className="w-8 h-8 rounded-lg bg-navy-900 text-white grid place-items-center"><Bus className="w-4 h-4" /></span>Sıradaki otobüsler</span><span className="demo-tag">DEMO</span></div>
      {routes.slice(0, 3).map(r => {
        const n = nextDeparture(r)
        return (
          <div key={r.id} className="flex items-center justify-between text-sm gap-2">
            <span className="font-semibold truncate flex items-center gap-1">{r.from}<ArrowRight className="w-3.5 h-3.5 shrink-0" />{r.to}</span>
            {n ? <span className="whitespace-nowrap"><b className="tabular-nums">{n.time}</b> <span className={`text-xs font-bold ${n.inMin <= 15 ? 'text-accent' : 'text-slate-400'}`}>{n.inMin} dk</span></span> : <span className="text-xs text-slate-400">Sefer yok</span>}
          </div>
        )
      })}
    </Link>
  )
}
