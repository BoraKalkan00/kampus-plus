import { useEffect, useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import QRCode from 'qrcode'
import {
  ArrowLeft, Bath, BookOpen, Cake, Carrot, ChevronRight, Coffee, Cookie, CupSoda, Droplet, Egg, Film, Flame, IceCreamCone,
  Mic, Milk, Music, Pizza, Salad, Sandwich, School, ShoppingBasket, Snowflake, Soup, Sparkles, Star, Trophy, Users, UtensilsCrossed, Wheat, X, Apple, Beef, CookingPot, CircleCheck, CircleAlert, Info,
} from 'lucide-react'
import { IMAGES, imageUrl } from '../data/images'
import { useStore } from '../services/store'

const ICONS: Record<string, typeof Coffee> = {
  coffee: Coffee, utensils: UtensilsCrossed, flame: Flame, pizza: Pizza, basket: ShoppingBasket, burger: Beef, fries: CookingPot,
  wrap: Sandwich, pasta: CookingPot, soup: Soup, salad: Salad, cup: Coffee, drink: CupSoda, cake: Cake, sandwich: Sandwich, egg: Egg,
  wheat: Wheat, milk: Milk, droplet: Droplet, cookie: Cookie, apple: Apple, carrot: Carrot, icecream: IceCreamCone, sparkles: Sparkles,
  bath: Bath, snow: Snowflake, music: Music, trophy: Trophy, mic: Mic, users: Users, school: School, book: BookOpen, film: Film,
}

/** Fotoğraf + tasarımlı yedek. Görsel yüklenemezse gradyan ve ikon gösterilir. */
export function Img({ k, alt, className = '', w = 640 }: { k: string; alt: string; className?: string; w?: number }) {
  const def = IMAGES[k] ?? { icon: 'utensils', from: '#0b1736', to: '#16c172' }
  const url = imageUrl(k, w)
  const [state, setState] = useState<'loading' | 'ok' | 'err'>(url ? 'loading' : 'err')
  const Icon = ICONS[def.icon] ?? UtensilsCrossed
  return (
    <div className={`${/\b(absolute|fixed)\b/.test(className) ? '' : 'relative'} overflow-hidden ${className}`} style={{ background: `linear-gradient(135deg, ${def.from}, ${def.to})` }}>
      {state !== 'ok' && (
        <div className="absolute inset-0 grid place-items-center">
          <Icon className={`text-white/85 w-1/3 h-1/3 max-w-16 max-h-16 ${state === 'loading' ? 'animate-pulse' : ''}`} strokeWidth={1.6} />
        </div>
      )}
      {url && state !== 'err' && (
        <img src={url} alt={alt} loading="lazy" onLoad={() => setState('ok')} onError={() => setState('err')}
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${state === 'ok' ? 'opacity-100' : 'opacity-0'}`} />
      )}
    </div>
  )
}

export function Avatar({ name, hue, size = 40 }: { name: string; hue: number; size?: number }) {
  const initials = name.split(' ').map(s => s[0]).slice(0, 2).join('').toLocaleUpperCase('tr')
  return (
    <div className="rounded-full grid place-items-center font-bold text-white shrink-0" style={{ width: size, height: size, fontSize: size * 0.38, background: `linear-gradient(135deg, hsl(${hue} 70% 45%), hsl(${(hue + 40) % 360} 75% 60%))` }}>
      {initials}
    </div>
  )
}

export function Rating({ value, count }: { value: number; count?: number }) {
  return (
    <span className="inline-flex items-center gap-1 text-sm font-semibold">
      <Star className="w-4 h-4 fill-amber-400 text-amber-400" />{value ? value.toFixed(1) : 'Yeni'}
      {count !== undefined && <span className="text-slate-400 font-medium">({count})</span>}
    </span>
  )
}

export function StarInput({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map(n => (
        <button key={n} aria-label={`${n} yıldız`} onClick={() => onChange(n)} className="p-1">
          <Star className={`w-8 h-8 ${n <= value ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`} />
        </button>
      ))}
    </div>
  )
}

export function SectionHead({ title, to, sub }: { title: string; to?: string; sub?: string }) {
  return (
    <div className="flex items-end justify-between gap-3 mb-3">
      <div>
        <h2 className="text-lg md:text-xl font-extrabold tracking-tight">{title}</h2>
        {sub && <p className="text-sm text-slate-500">{sub}</p>}
      </div>
      {to && <Link to={to} className="text-sm font-bold text-brand-dark inline-flex items-center hover:underline shrink-0">Tümü<ChevronRight className="w-4 h-4" /></Link>}
    </div>
  )
}

export function PageHeader({ title, right, sub }: { title: string; right?: ReactNode; sub?: string }) {
  const nav = useNavigate()
  return (
    <div className="flex items-center gap-3 mb-5">
      <button onClick={() => (history.length > 1 ? nav(-1) : nav('/'))} aria-label="Geri" className="w-10 h-10 rounded-full bg-white shadow-sm grid place-items-center hover:bg-navy-100 shrink-0"><ArrowLeft className="w-5 h-5" /></button>
      <div className="flex-1">
        <h1 className="text-xl md:text-2xl font-extrabold tracking-tight leading-tight">{title}</h1>
        {sub && <p className="text-sm text-slate-500">{sub}</p>}
      </div>
      {right}
    </div>
  )
}

export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title?: string; children: ReactNode }) {
  useEffect(() => {
    if (!open) return
    const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', h)
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', h); document.body.style.overflow = '' }
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-navy-950/50 backdrop-blur-[2px]" onClick={onClose} />
      <div className="sheet relative bg-white w-full md:max-w-lg max-h-[92vh] overflow-y-auto rounded-t-3xl md:rounded-3xl shadow-2xl">
        <div className="sticky top-0 bg-white/95 backdrop-blur z-10 flex items-center justify-between px-5 pt-4 pb-2">
          <h3 className="text-lg font-extrabold">{title}</h3>
          <button onClick={onClose} aria-label="Kapat" className="w-9 h-9 rounded-full bg-slate-100 grid place-items-center hover:bg-slate-200"><X className="w-5 h-5" /></button>
        </div>
        <div className="px-5 pb-6">{children}</div>
      </div>
    </div>
  )
}

export function Toasts() {
  const { toasts } = useStore()
  return (
    <div className="fixed z-[60] top-3 left-1/2 -translate-x-1/2 flex flex-col gap-2 w-[min(92vw,420px)] pointer-events-none">
      {toasts.slice(-2).map(t => {
        const I = t.tone === 'err' ? CircleAlert : t.tone === 'info' ? Info : CircleCheck
        return (
          <div key={t.id} className={`page pointer-events-auto flex items-center gap-2.5 rounded-2xl px-4 py-3 shadow-xl text-sm font-semibold ${t.tone === 'err' ? 'bg-red-600 text-white' : 'bg-navy-900 text-white'}`}>
            <I className={`w-5 h-5 shrink-0 ${t.tone === 'ok' ? 'text-brand' : ''}`} />{t.text}
          </div>
        )
      })}
    </div>
  )
}

export function QR({ text, size = 200 }: { text: string; size?: number }) {
  const [src, setSrc] = useState('')
  useEffect(() => {
    QRCode.toDataURL(text, { width: size * 2, margin: 1, color: { dark: '#0b1736', light: '#ffffff' } }).then(setSrc).catch(() => setSrc(''))
  }, [text, size])
  return src ? <img src={src} width={size} height={size} alt="Teslimat QR kodu" className="rounded-xl" /> : <div style={{ width: size, height: size }} className="bg-slate-100 rounded-xl animate-pulse" />
}

export function Empty({ icon, title, text, action }: { icon: ReactNode; title: string; text: string; action?: ReactNode }) {
  return (
    <div className="card p-8 text-center flex flex-col items-center gap-3">
      <div className="w-16 h-16 rounded-2xl bg-brand-light text-brand-dark grid place-items-center">{icon}</div>
      <h3 className="font-extrabold text-lg">{title}</h3>
      <p className="text-slate-500 max-w-sm">{text}</p>
      {action}
    </div>
  )
}

export function DemoNote({ children }: { children: ReactNode }) {
  return <p className="text-xs text-slate-500 flex items-start gap-1.5"><span className="demo-tag shrink-0">DEMO</span><span>{children}</span></p>
}

export function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={`flex justify-between gap-3 py-1 ${strong ? 'font-extrabold text-base' : 'text-sm text-slate-600'}`}>
      <span>{label}</span><span className="whitespace-nowrap tabular-nums">{value}</span>
    </div>
  )
}

export function Badge({ children, tone = 'slate' }: { children: ReactNode; tone?: 'slate' | 'green' | 'orange' | 'red' | 'navy' | 'blue' }) {
  const c = { slate: 'bg-slate-100 text-slate-700', green: 'bg-brand-light text-brand-dark', orange: 'bg-accent-light text-accent', red: 'bg-red-50 text-red-600', navy: 'bg-navy-900 text-white', blue: 'bg-sky-50 text-sky-700' }[tone]
  return <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold whitespace-nowrap ${c}`}>{children}</span>
}

export function useRequireAuth() {
  const { user, toast } = useStore()
  const nav = useNavigate()
  return (redirect: string, msg = 'Bu işlem için giriş yapmalısın.') => {
    if (user) return true
    toast(msg, 'info')
    nav(`/giris?r=${encodeURIComponent(redirect)}`)
    return false
  }
}

export function timeAgo(at: number) {
  const m = Math.round((Date.now() - at) / 60000)
  if (m < 1) return 'şimdi'
  if (m < 60) return `${m} dk önce`
  const h = Math.round(m / 60)
  if (h < 24) return `${h} sa önce`
  return `${Math.round(h / 24)} gün önce`
}

export function fmtDate(d: string) {
  const [y, mo, da] = d.split('-').map(Number)
  return new Date(y, mo - 1, da).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'short' })
}
