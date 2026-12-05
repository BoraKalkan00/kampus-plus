import { useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { Bike, Clock, Heart, MapPin, Search, ShoppingBag, Store as StoreIcon, Wallet } from 'lucide-react'
import { useStore } from '../services/store'
import { FOOD_CATEGORIES, MARKET_CATEGORIES } from '../data/seed'
import type { Product } from '../data/types'
import { BusinessCard, FoodItem, GroceryTile, ProductSheet, TaskCard } from '../components/cards'
import { Badge, DemoNote, Empty, Img, PageHeader, Rating, SectionHead, useRequireAuth } from '../components/ui'
import { tl } from '../services/pricing'

const norm = (s: string) => s.toLocaleLowerCase('tr')

function CartBar() {
  const { cart } = useStore()
  if (!cart.length) return null
  const total = cart.reduce((a, i) => a + i.unitPrice * i.qty, 0)
  return (
    <Link to="/sepet" className="fixed z-30 left-4 right-4 bottom-[84px] md:bottom-6 md:left-auto md:right-8 md:w-96 btn-primary h-14 rounded-2xl shadow-2xl justify-between px-5">
      <span className="flex items-center gap-2"><ShoppingBag className="w-5 h-5" />{cart.reduce((a, i) => a + i.qty, 0)} ürün</span>
      <span>Sepete git · {tl(total)}</span>
    </Link>
  )
}

export function Food() {
  const { db } = useStore()
  const [cat, setCat] = useState('')
  const [q, setQ] = useState('')
  const [sort, setSort] = useState<'pop' | 'rating' | 'fast' | 'fee'>('pop')
  const [open, setOpen] = useState<Product | null>(null)
  const rest = db.businesses.filter(b => b.kind === 'restaurant')
  const dishes = db.products.filter(p => rest.some(r => r.id === p.businessId))
    .filter(p => (!cat || p.category === cat) && (!q || norm(p.name + p.description).includes(norm(q))))
  const list = rest
    .filter(r => (!cat || dishes.some(d => d.businessId === r.id)) && (!q || norm(r.name + r.tags.join(' ')).includes(norm(q)) || dishes.some(d => d.businessId === r.id)))
    .sort((a, b) => sort === 'rating' ? b.rating - a.rating : sort === 'fast' ? a.prepMin - b.prepMin : sort === 'fee' ? a.deliveryFee - b.deliveryFee : Number(b.sponsored) - Number(a.sponsored) || b.ratingCount - a.ratingCount)
  return (
    <div className="space-y-6">
      <PageHeader title="Yemek" sub="Kampüse teslim restoran ve kafeler" />
      <div className="relative"><Search className="w-5 h-5 absolute left-3.5 top-3 text-slate-400" /><input value={q} onChange={e => setQ(e.target.value)} placeholder="Restoran veya yemek ara" className="input pl-11 h-12" aria-label="Yemek ara" /></div>
      <div className="scroll-x">
        <button onClick={() => setCat('')} className={`chip ${!cat ? 'bg-navy-900 text-white border-navy-900' : 'bg-white border-slate-200'}`}>Tümü</button>
        {FOOD_CATEGORIES.map(c => <button key={c} onClick={() => setCat(c === cat ? '' : c)} className={`chip ${cat === c ? 'bg-navy-900 text-white border-navy-900' : 'bg-white border-slate-200 hover:border-slate-400'}`}>{c}</button>)}
      </div>
      <div className="flex items-center gap-2 text-sm flex-wrap">
        <span className="font-semibold text-slate-500">Sırala:</span>
        {([['pop', 'Önerilen'], ['rating', 'Puan'], ['fast', 'En hızlı'], ['fee', 'Teslimat ücreti']] as const).map(([k, l]) => (
          <button key={k} onClick={() => setSort(k)} className={`chip h-8 ${sort === k ? 'border-brand bg-brand-light text-brand-dark' : 'border-slate-200 bg-white'}`}>{l}</button>
        ))}
      </div>
      {(cat || q) && (
        <section>
          <SectionHead title={`${dishes.length} yemek bulundu`} />
          {dishes.length ? <div className="grid md:grid-cols-2 gap-3">{dishes.map(p => <FoodItem key={p.id} p={p} onOpen={() => setOpen(p)} />)}</div>
            : <Empty icon={<Search />} title="Sonuç yok" text="Farklı bir kategori ya da kelime dene." />}
        </section>
      )}
      <section>
        <SectionHead title={cat || q ? 'Bu yemekleri sunan işletmeler' : 'Tüm restoranlar'} />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{list.map(b => <BusinessCard key={b.id} b={b} />)}</div>
      </section>
      <DemoNote>İşletme adları ve fiyatlar örnektir; gerçek bir ortaklık veya güncel fiyat iddiası taşımaz.</DemoNote>
      <ProductSheet p={open} onClose={() => setOpen(null)} />
      <CartBar />
    </div>
  )
}

export function Market() {
  const { db } = useStore()
  const [cat, setCat] = useState('')
  const [store, setStore] = useState('')
  const [q, setQ] = useState('')
  const [open, setOpen] = useState<Product | null>(null)
  const markets = db.businesses.filter(b => b.kind === 'market')
  const items = db.products.filter(p => markets.some(m => m.id === p.businessId))
    .filter(p => (!cat || p.category === cat) && (!store || p.businessId === store) && (!q || norm(p.name + p.description + p.category).includes(norm(q))))
  return (
    <div className="space-y-6">
      <PageHeader title="Market" sub="Dakikalar içinde kapına" />
      <div className="grid sm:grid-cols-3 gap-3">
        {markets.map(m => (
          <button key={m.id} onClick={() => setStore(store === m.id ? '' : m.id)} className={`card lift p-3 flex items-center gap-3 text-left border-2 ${store === m.id ? 'border-brand' : 'border-transparent'}`}>
            <Img k={m.cover} alt={m.name} className="w-14 h-14 rounded-xl shrink-0" w={160} />
            <div className="min-w-0"><p className="font-extrabold flex items-center gap-1.5">{m.name}{m.sponsored && <span className="text-[10px] text-slate-400 font-bold">Sponsorlu</span>}</p><p className="text-xs text-slate-500">{m.prepMin}-{m.prepMax} dk · {tl(m.deliveryFee)}</p><Link to={`/isletme/${m.id}`} onClick={e => e.stopPropagation()} className="text-xs font-bold text-brand-dark">Mağazaya git</Link></div>
          </button>
        ))}
      </div>
      <div className="relative"><Search className="w-5 h-5 absolute left-3.5 top-3 text-slate-400" /><input value={q} onChange={e => setQ(e.target.value)} placeholder="Süt, ekmek, deterjan…" className="input pl-11 h-12" aria-label="Market ara" /></div>
      <div className="scroll-x">
        <button onClick={() => setCat('')} className={`chip ${!cat ? 'bg-navy-900 text-white border-navy-900' : 'bg-white border-slate-200'}`}>Tümü</button>
        {MARKET_CATEGORIES.map(c => <button key={c} onClick={() => setCat(c === cat ? '' : c)} className={`chip ${cat === c ? 'bg-navy-900 text-white border-navy-900' : 'bg-white border-slate-200 hover:border-slate-400'}`}>{c}</button>)}
      </div>
      <p className="text-sm font-semibold text-slate-500">{items.length} ürün{store && ` · ${markets.find(m => m.id === store)?.name}`}</p>
      {items.length ? <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">{items.map(p => <GroceryTile key={p.id} p={p} onOpen={() => setOpen(p)} />)}</div>
        : <Empty icon={<Search />} title="Ürün bulunamadı" text="Filtreleri temizleyip tekrar dene." action={<button className="btn-ghost" onClick={() => { setCat(''); setStore(''); setQ('') }}>Filtreleri temizle</button>} />}
      <DemoNote>Market adları ve fiyatlar örnektir.</DemoNote>
      <ProductSheet p={open} onClose={() => setOpen(null)} />
      <CartBar />
    </div>
  )
}

export function BusinessPage() {
  const { id } = useParams()
  const { db, user, misc, toast } = useStore()
  const need = useRequireAuth()
  const [open, setOpen] = useState<Product | null>(null)
  const [tab, setTab] = useState('')
  const b = db.businesses.find(x => x.id === id)
  const products = useMemo(() => db.products.filter(p => p.businessId === id), [db.products, id])
  if (!b) return <Empty icon={<StoreIcon />} title="İşletme bulunamadı" text="Bu işletme kaldırılmış olabilir." action={<Link to="/" className="btn-primary">Ana sayfa</Link>} />
  const cats = [...new Set(products.map(p => p.category))]
  const fav = user ? (db.favorites[user.id] ?? []).includes(b.id) : false
  const camps = db.campaigns.filter(c => c.businessId === b.id && c.active)
  const shown = tab ? products.filter(p => p.category === tab) : products
  return (
    <div className="space-y-6">
      <div className="relative -mx-4 md:mx-0 md:rounded-3xl overflow-hidden">
        <Img k={b.cover} alt={b.name} className="h-56 md:h-72 w-full" w={1400} />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950/80 via-navy-950/10 to-transparent" />
        <div className="absolute bottom-0 inset-x-0 p-5 md:p-7 flex items-end gap-4 text-white">
          <div className="w-16 h-16 md:w-20 md:h-20 rounded-2xl grid place-items-center text-2xl md:text-3xl font-extrabold shadow-xl ring-4 ring-white shrink-0" style={{ background: b.color }}>{b.name.split(' ').map(s => s[0]).slice(0, 2).join('')}</div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">{b.sponsored && <span className="bg-white/90 text-navy-900 text-[11px] font-extrabold rounded px-1.5">Sponsorlu</span>}{!b.open && <Badge tone="red">Kapalı</Badge>}</div>
            <h1 className="text-2xl md:text-4xl font-extrabold tracking-tight truncate">{b.name}</h1>
            <p className="text-white/80 truncate">{b.tagline}</p>
          </div>
          <button aria-label="Favorilere ekle" onClick={() => { if (need(`/isletme/${b.id}`, 'Favoriler için giriş yap.')) { misc.toggleFav(b.id); toast(fav ? 'Favorilerden çıkarıldı' : 'Favorilere eklendi') } }} className="w-11 h-11 rounded-full bg-white grid place-items-center shrink-0">
            <Heart className={`w-5 h-5 ${fav ? 'fill-red-500 text-red-500' : 'text-navy-900'}`} />
          </button>
        </div>
      </div>
      <div className="card p-4 grid grid-cols-2 md:grid-cols-5 gap-3 text-sm">
        <div><p className="text-slate-500 text-xs font-semibold">Puan</p><Rating value={b.rating} count={b.ratingCount} /></div>
        <div><p className="text-slate-500 text-xs font-semibold">Hazırlık</p><p className="font-bold flex items-center gap-1"><Clock className="w-4 h-4" />{b.prepMin}-{b.prepMax} dk</p></div>
        <div><p className="text-slate-500 text-xs font-semibold">Minimum sipariş</p><p className="font-bold flex items-center gap-1"><Wallet className="w-4 h-4" />{tl(b.minOrder)}</p></div>
        <div><p className="text-slate-500 text-xs font-semibold">Teslimat ücreti</p><p className="font-bold flex items-center gap-1"><Bike className="w-4 h-4" />{tl(b.deliveryFee)}</p></div>
        <div className="col-span-2 md:col-span-1"><p className="text-slate-500 text-xs font-semibold">Konum</p><p className="font-bold flex items-center gap-1"><MapPin className="w-4 h-4" />{b.location}</p></div>
      </div>
      {camps.length > 0 && (
        <div className="grid md:grid-cols-2 gap-3">
          {camps.map(c => <div key={c.id} className="rounded-2xl p-4 text-white flex items-center gap-4" style={{ background: c.color }}><span className="bg-white text-navy-900 rounded-xl px-3 py-2 font-extrabold whitespace-nowrap">{c.badge}</span><div><p className="font-extrabold">{c.title}</p><p className="text-sm opacity-85">{c.description}</p></div></div>)}
        </div>
      )}
      <div className="sticky top-16 z-20 -mx-4 px-4 py-2 bg-surface/95 backdrop-blur scroll-x">
        <button onClick={() => setTab('')} className={`chip ${!tab ? 'bg-navy-900 text-white border-navy-900' : 'bg-white border-slate-200'}`}>Tümü ({products.length})</button>
        {cats.map(c => <button key={c} onClick={() => setTab(c)} className={`chip ${tab === c ? 'bg-navy-900 text-white border-navy-900' : 'bg-white border-slate-200'}`}>{c}</button>)}
      </div>
      {b.kind === 'restaurant'
        ? (tab ? [tab] : cats).map(c => (
          <section key={c}><h2 className="text-lg font-extrabold mb-3">{c}</h2>
            <div className="grid md:grid-cols-2 gap-3">{products.filter(p => p.category === c).map(p => <FoodItem key={p.id} p={p} onOpen={() => setOpen(p)} />)}</div></section>))
        : <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">{shown.map(p => <GroceryTile key={p.id} p={p} onOpen={() => setOpen(p)} />)}</div>}
      {!products.length && <Empty icon={<StoreIcon />} title="Menü henüz hazır değil" text="İşletme ürünlerini yakında ekleyecek." />}
      <DemoNote>Bu işletme demo verisidir.</DemoNote>
      <ProductSheet p={open} onClose={() => setOpen(null)} />
      <CartBar />
    </div>
  )
}

export function SearchPage() {
  const [sp, setSp] = useSearchParams()
  const { db } = useStore()
  const [open, setOpen] = useState<Product | null>(null)
  const q = sp.get('q') ?? ''
  const nq = norm(q)
  const biz = q ? db.businesses.filter(b => norm(b.name + b.tagline + b.tags.join(' ')).includes(nq)) : []
  const prods = q ? db.products.filter(p => norm(p.name + p.description + p.category).includes(nq)) : []
  const tasks = q ? db.tasks.filter(t => t.status === 'açık' && norm(t.title + t.description).includes(nq)) : []
  const events = q ? db.events.filter(e => norm(e.title + e.type).includes(nq)) : []
  return (
    <div className="space-y-6">
      <PageHeader title="Arama" />
      <div className="relative"><Search className="w-5 h-5 absolute left-3.5 top-3 text-slate-400" /><input autoFocus value={q} onChange={e => setSp({ q: e.target.value }, { replace: true })} placeholder="Yemek, ürün, işletme, görev, etkinlik" className="input pl-11 h-12" aria-label="Arama" /></div>
      {!q && <div className="flex flex-wrap gap-2">{['Latte', 'Adana', 'Pizza', 'Süt', 'Su', 'Kahve getir', 'Konser'].map(s => <button key={s} className="chip bg-white border-slate-200" onClick={() => setSp({ q: s })}>{s}</button>)}</div>}
      {q && !biz.length && !prods.length && !tasks.length && !events.length && <Empty icon={<Search />} title={`“${q}” için sonuç yok`} text="Yazımı kontrol et veya daha genel bir kelime dene." />}
      {biz.length > 0 && <section><SectionHead title="İşletmeler" /><div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{biz.map(b => <BusinessCard key={b.id} b={b} />)}</div></section>}
      {prods.length > 0 && <section><SectionHead title="Ürünler" /><div className="grid md:grid-cols-2 gap-3">{prods.map(p => <FoodItem key={p.id} p={p} onOpen={() => setOpen(p)} />)}</div></section>}
      {tasks.length > 0 && <section><SectionHead title="Görevler" /><div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">{tasks.map(t => <TaskCard key={t.id} t={t} />)}</div></section>}
      {events.length > 0 && <section><SectionHead title="Etkinlikler" /><div className="grid gap-2">{events.map(e => <Link key={e.id} to={`/etkinlik/${e.id}`} className="card p-3 font-semibold hover:bg-slate-50">{e.title}</Link>)}</div></section>}
      <ProductSheet p={open} onClose={() => setOpen(null)} />
    </div>
  )
}
