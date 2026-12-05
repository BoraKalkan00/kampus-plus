import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Search, UtensilsCrossed, ShoppingBasket, ListChecks, Bus, CloudSun, CalendarDays, Map, Megaphone, ChevronRight, Sparkles, Pin } from 'lucide-react'
import { useStore } from '../services/store'
import { BusinessCard, BusMini, EventCard, GroceryTile, ProductSheet, TaskCard, WeatherMini } from '../components/cards'
import { Badge, Img, Rating, SectionHead } from '../components/ui'
import type { Product } from '../data/types'
import { tl } from '../services/pricing'

const cats = [
  { to: '/yemek', label: 'Yemek', icon: UtensilsCrossed, c: 'bg-orange-100 text-accent' },
  { to: '/market', label: 'Market', icon: ShoppingBasket, c: 'bg-brand-light text-brand-dark' },
  { to: '/gorevler', label: 'Görevler', icon: ListChecks, c: 'bg-indigo-100 text-indigo-700' },
  { to: '/ulasim', label: 'Otobüs', icon: Bus, c: 'bg-sky-100 text-sky-700' },
  { to: '/hava', label: 'Hava', icon: CloudSun, c: 'bg-amber-100 text-amber-700' },
  { to: '/etkinlikler', label: 'Etkinlik', icon: CalendarDays, c: 'bg-pink-100 text-pink-700' },
  { to: '/harita', label: 'Harita', icon: Map, c: 'bg-teal-100 text-teal-700' },
  { to: '/duyurular', label: 'Duyurular', icon: Megaphone, c: 'bg-slate-200 text-navy-900' },
]

export default function Home() {
  const { db, user } = useStore()
  const nav = useNavigate()
  const [q, setQ] = useState('')
  const [open, setOpen] = useState<Product | null>(null)
  const restaurants = db.businesses.filter(b => b.kind === 'restaurant')
  const markets = db.businesses.filter(b => b.kind === 'market')
  const sponsored = db.businesses.filter(b => b.sponsored)
  const topRest = [...restaurants].sort((a, b) => b.ratingCount - a.ratingCount)
  const popularFood = db.products.filter(p => p.popular && restaurants.some(r => r.id === p.businessId))
  const popularGrocery = db.products.filter(p => markets.some(m => m.id === p.businessId)).filter(p => p.popular).concat(db.products.filter(p => markets.some(m => m.id === p.businessId) && !p.popular)).slice(0, 10)
  const today = new Date().toISOString().slice(0, 10)
  const events = [...db.events].filter(e => e.date >= today).sort((a, b) => a.date.localeCompare(b.date))
  const openTasks = db.tasks.filter(t => t.status === 'açık')
  const news = [...db.news].sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned) || b.date.localeCompare(a.date)).slice(0, 4)
  const hour = new Date().getHours()
  const greet = hour < 12 ? 'Günaydın' : hour < 18 ? 'İyi günler' : 'İyi akşamlar'
  const featured = sponsored.find(b => b.kind === 'restaurant')

  return (
    <div className="space-y-9">
      {/* Karşılama + arama */}
      <section className="relative overflow-hidden rounded-3xl bg-navy-900 text-white px-5 py-7 md:px-10 md:py-11">
        <svg className="absolute -right-10 -top-10 w-72 h-72 opacity-[.12]" viewBox="0 0 200 200" aria-hidden><circle cx="100" cy="100" r="90" fill="none" stroke="#16c172" strokeWidth="28" /><path d="M100 40v120M40 100h120" stroke="#fff" strokeWidth="18" strokeLinecap="round" /></svg>
        <div className="absolute -left-16 -bottom-24 w-72 h-72 rounded-full bg-brand/25 blur-3xl" aria-hidden />
        <div className="relative max-w-2xl">
          <p className="text-brand font-bold text-sm mb-1">{greet}{user ? `, ${user.name.split(' ')[0]}` : ''}!</p>
          <h1 className="text-[28px] md:text-[44px] font-extrabold leading-[1.08] tracking-tight text-balance">Kampüs hayatının her şeyi, tek yerde.</h1>
          <p className="text-white/70 mt-2 md:text-lg">Yemek, market, görevler, otobüs saatleri ve etkinlikler — ODTÜ KKK için.</p>
          <form className="mt-5 flex items-center bg-white rounded-2xl p-1.5 shadow-xl" onSubmit={e => { e.preventDefault(); nav(`/ara?q=${encodeURIComponent(q)}`) }}>
            <Search className="w-5 h-5 text-slate-400 ml-3 shrink-0" />
            <input value={q} onChange={e => setQ(e.target.value)} placeholder="Yemek, ürün, restoran veya görev ara" className="flex-1 h-11 px-3 text-navy-900 outline-none bg-transparent min-w-0" aria-label="Arama" />
            <button className="btn-green h-11 px-5">Ara</button>
          </form>
        </div>
      </section>

      {/* Kategoriler */}
      <section aria-label="Öne çıkan kategoriler" className="grid grid-cols-4 md:grid-cols-8 gap-3">
        {cats.map(c => (
          <Link key={c.to} to={c.to} className="flex flex-col items-center gap-1.5 group">
            <span className={`w-14 h-14 md:w-16 md:h-16 rounded-2xl grid place-items-center ${c.c} transition group-hover:-translate-y-1 group-hover:shadow-lg`}><c.icon className="w-6 h-6 md:w-7 md:h-7" /></span>
            <span className="text-xs md:text-sm font-bold">{c.label}</span>
          </Link>
        ))}
      </section>

      {/* Kampanyalar */}
      <section>
        <SectionHead title="Haftanın kampanyaları" sub="İşletmelerin bu haftaki fırsatları" />
        <div className="scroll-x">
          {db.campaigns.filter(c => c.active).map(c => {
            const b = db.businesses.find(x => x.id === c.businessId)
            return (
              <Link key={c.id} to={`/isletme/${c.businessId}`} className="relative overflow-hidden rounded-3xl w-[300px] md:w-[360px] h-[180px] text-white lift" style={{ background: c.color }}>
                <Img k={c.image} alt="" className="absolute right-0 top-0 h-full w-[45%] [mask-image:linear-gradient(to_right,transparent,black_35%)]" w={400} />
                <div className="relative p-5 w-[64%] h-full flex flex-col">
                  <span className="text-xs font-bold opacity-80">{b?.name}</span>
                  <h3 className="text-lg font-extrabold leading-tight mt-1 line-clamp-2">{c.title}</h3>
                  <p className="text-xs opacity-85 mt-1 line-clamp-1">{c.description}</p>
                  <span className="mt-auto inline-flex w-fit bg-white text-navy-900 rounded-full px-3 py-1 text-sm font-extrabold">{c.badge}</span>
                </div>
              </Link>
            )
          })}
        </div>
      </section>

      {/* Sponsorlu */}
      {featured && (
        <section className="card overflow-hidden grid md:grid-cols-[1.1fr_1fr]">
          <Img k={featured.cover} alt={featured.name} className="h-48 md:h-full min-h-48" w={900} />
          <div className="p-5 md:p-7 flex flex-col gap-2">
            <span className="self-start"><Badge tone="slate">Sponsorlu</Badge></span>
            <p className="text-sm font-semibold text-slate-500">Bu haftanın önerilen {featured.tags[0] === 'Kahve' ? 'kafesi' : 'işletmesi'}</p>
            <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">{featured.name}</h2>
            <p className="text-slate-600">{featured.tagline}. {featured.location} · {featured.prepMin}-{featured.prepMax} dk</p>
            <Rating value={featured.rating} count={featured.ratingCount} />
            <div className="flex flex-wrap gap-2 mt-2">
              {sponsored.filter(s => s.id !== featured.id).map(s => <Link key={s.id} to={`/isletme/${s.id}`} className="chip border-slate-200 hover:border-navy-900">{s.name} <span className="text-[10px] text-slate-400 font-bold">Sponsorlu</span></Link>)}
            </div>
            <Link to={`/isletme/${featured.id}`} className="btn-primary w-fit mt-3">Menüyü gör<ChevronRight className="w-4 h-4" /></Link>
          </div>
        </section>
      )}

      {/* Hızlı bilgi */}
      <section className="grid md:grid-cols-3 gap-4">
        <BusMini routes={db.routes} />
        <WeatherMini />
        <Link to="/duyurular" className="card lift p-4 flex flex-col gap-2 min-h-[168px]">
          <span className="font-extrabold flex items-center gap-2"><span className="w-8 h-8 rounded-lg bg-accent text-white grid place-items-center"><Megaphone className="w-4 h-4" /></span>Kampüs duyuruları</span>
          {news.slice(0, 3).map(n => (
            <p key={n.id} className="text-sm flex gap-2 items-start"><span className={`mt-1.5 w-1.5 h-1.5 rounded-full shrink-0 ${n.category === 'Önemli' ? 'bg-red-500' : 'bg-slate-300'}`} />{n.pinned && <Pin className="w-3.5 h-3.5 mt-0.5 text-accent shrink-0" />}<span className="line-clamp-1 font-semibold">{n.title}</span></p>
          ))}
        </Link>
      </section>

      <section>
        <SectionHead title="En çok tercih edilen restoranlar" to="/yemek" />
        <div className="scroll-x">{topRest.map(b => <BusinessCard key={b.id} b={b} wide />)}</div>
      </section>

      <section>
        <SectionHead title="Haftanın en popüler yemekleri" sub="Kampüste en çok sipariş edilenler" />
        <div className="scroll-x">
          {popularFood.map(p => {
            const b = db.businesses.find(x => x.id === p.businessId)
            return (
              <button key={p.id} onClick={() => setOpen(p)} className="card lift overflow-hidden w-[200px] text-left">
                <Img k={p.image} alt={p.name} className="h-32 w-full" w={400} />
                <div className="p-3"><p className="font-bold truncate">{p.name}</p><p className="text-xs text-slate-500 truncate">{b?.name}</p><p className="font-extrabold mt-1">{tl(p.price)}</p></div>
              </button>
            )
          })}
        </div>
      </section>

      <section>
        <SectionHead title="Yakındaki marketler" to="/market" />
        <div className="grid sm:grid-cols-3 gap-4">{markets.map(b => <BusinessCard key={b.id} b={b} />)}</div>
      </section>

      <section>
        <SectionHead title="Popüler market ürünleri" to="/market" />
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">{popularGrocery.map(p => <GroceryTile key={p.id} p={p} onOpen={() => setOpen(p)} />)}</div>
      </section>

      <section>
        <SectionHead title="Yakındaki öğrenci görevleri" sub="Görev üstlen, kazanmaya başla" to="/gorevler" />
        <div className="scroll-x">{openTasks.slice(0, 8).map(t => <TaskCard key={t.id} t={t} compact />)}</div>
      </section>

      <section>
        <SectionHead title="Yaklaşan kampüs etkinlikleri" to="/etkinlikler" />
        <div className="scroll-x">{events.slice(0, 8).map(e => <EventCard key={e.id} e={e} wide />)}</div>
      </section>

      <section className="rounded-3xl bg-brand-light p-6 md:p-8 flex flex-col md:flex-row md:items-center gap-4">
        <span className="w-12 h-12 rounded-2xl bg-brand text-white grid place-items-center shrink-0"><Sparkles className="w-6 h-6" /></span>
        <div className="flex-1"><h2 className="text-xl font-extrabold">Boş vaktinde kurye ol, kazan.</h2><p className="text-navy-800/80">Tek hesapla hem sipariş ver hem görev üstlen. Kazançların profilinde.</p></div>
        <Link to="/kurye" className="btn-primary">Kurye modunu aç</Link>
      </section>

      <ProductSheet p={open} onClose={() => setOpen(null)} />
    </div>
  )
}
