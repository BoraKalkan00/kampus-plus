import { NavLink, Link, Outlet, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { Bell, House, ListChecks, MapPin, ShoppingBag, ShoppingBasket, UserRound, UtensilsCrossed, Bus, CalendarDays, LayoutDashboard, Store } from 'lucide-react'
import { useStore } from '../services/store'
import { Toasts } from './ui'

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link to="/" className="flex items-center gap-2 shrink-0" aria-label="KAMPÜS+ ana sayfa">
      <svg viewBox="0 0 40 40" className="w-9 h-9">
        <rect width="40" height="40" rx="12" fill={light ? '#fff' : '#0b1736'} />
        <path d="M13 11v18M13 20l9-9M15.5 18.5l7.5 10.5" stroke={light ? '#0b1736' : '#fff'} strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d="M30 15v9M25.5 19.5h9" stroke="#16c172" strokeWidth="3.4" strokeLinecap="round" />
      </svg>
      <span className={`font-extrabold text-[19px] tracking-tight ${light ? 'text-white' : 'text-navy-900'}`}>KAMPÜS<span className="text-brand">+</span></span>
    </Link>
  )
}

const tabs = [
  { to: '/', label: 'Keşfet', icon: House, end: true },
  { to: '/yemek', label: 'Yemek', icon: UtensilsCrossed },
  { to: '/market', label: 'Market', icon: ShoppingBasket },
  { to: '/gorevler', label: 'Görevler', icon: ListChecks },
  { to: '/profil', label: 'Profil', icon: UserRound },
]

export default function Layout() {
  const { db, user, cart } = useStore()
  const loc = useLocation()
  useEffect(() => { window.scrollTo({ top: 0 }) }, [loc.pathname])
  const unread = db.notices.filter(n => !n.read && (n.userId === '*' || n.userId === user?.id)).length
  const cartCount = cart.reduce((a, i) => a + i.qty, 0)

  return (
    <div className="min-h-dvh">
      <Toasts />
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200/70">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center gap-3">
          <Logo />
          <div className="hidden sm:flex items-center gap-1 text-sm text-slate-500 ml-2 min-w-0">
            <MapPin className="w-4 h-4 text-accent shrink-0" /><span className="truncate"><b className="text-navy-900">ODTÜ KKK</b> · Güzelyurt</span>
          </div>
          <nav className="hidden lg:flex items-center gap-1 ml-4">
            {[...tabs.slice(1, 4), { to: '/ulasim', label: 'Ulaşım', icon: Bus }, { to: '/etkinlikler', label: 'Etkinlikler', icon: CalendarDays }].map(t => (
              <NavLink key={t.to} to={t.to} className={({ isActive }) => `px-3 h-9 rounded-full text-sm font-semibold inline-flex items-center ${isActive ? 'bg-navy-900 text-white' : 'text-slate-600 hover:bg-slate-100'}`}>{t.label}</NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-1.5">
            {user?.role === 'admin' && <Link to="/yonetim" className="hidden sm:inline-flex btn-ghost h-10 text-sm"><LayoutDashboard className="w-4 h-4" />Yönetim</Link>}
            {user?.role === 'business' && <Link to="/isletme-paneli" className="hidden sm:inline-flex btn-ghost h-10 text-sm"><Store className="w-4 h-4" />Panel</Link>}
            <Link to="/bildirimler" aria-label="Bildirimler" className="relative w-10 h-10 rounded-full grid place-items-center hover:bg-slate-100">
              <Bell className="w-[22px] h-[22px]" />
              {unread > 0 && <span className="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-accent text-white text-[11px] font-bold grid place-items-center">{unread}</span>}
            </Link>
            <Link to="/sepet" aria-label="Sepet" className="relative w-10 h-10 rounded-full grid place-items-center hover:bg-slate-100">
              <ShoppingBag className="w-[22px] h-[22px]" />
              {cartCount > 0 && <span className="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-brand text-white text-[11px] font-bold grid place-items-center">{cartCount}</span>}
            </Link>
            {!user && <Link to="/giris" className="hidden sm:inline-flex btn-primary h-10 text-sm ml-1">Giriş yap</Link>}
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 pt-4 pb-safe md:pb-16">
        <div key={loc.pathname} className="page"><Outlet /></div>
      </main>

      <footer className="hidden md:block border-t border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-4 py-8 flex flex-wrap items-center gap-6 justify-between text-sm text-slate-500">
          <Logo />
          <p className="max-w-xl">KAMPÜS+ demo sürümüdür. İşletme adları, fiyatlar, saatler, hava durumu ve kampanyalar örnek veridir; gerçek ödeme alınmaz.</p>
          <div className="flex gap-4 font-semibold text-navy-900"><Link to="/destek">Destek</Link><Link to="/harita">Harita</Link><Link to="/duyurular">Duyurular</Link></div>
        </div>
      </footer>

      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
        <div className="grid grid-cols-5 h-[64px]">
          {tabs.map(t => (
            <NavLink key={t.to} to={t.to} end={t.end} className={({ isActive }) => `flex flex-col items-center justify-center gap-0.5 text-[11px] font-bold ${isActive ? 'text-navy-900' : 'text-slate-400'}`}>
              {({ isActive }) => (<>
                <span className={`w-12 h-7 rounded-full grid place-items-center transition ${isActive ? 'bg-brand-light' : ''}`}><t.icon className={`w-[21px] h-[21px] ${isActive ? 'text-brand-dark' : ''}`} /></span>{t.label}
              </>)}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
