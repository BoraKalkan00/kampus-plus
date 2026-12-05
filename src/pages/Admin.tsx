import { useState } from 'react'
import { Link } from 'react-router-dom'
import { LayoutDashboard, Plus, Pencil, Trash2, Users, Receipt, ListChecks, Bike, Wallet, Store, RotateCcw, Search } from 'lucide-react'
import { useStore } from '../services/store'
import type { DB } from '../data/types'
import { ORDER_STEPS } from '../data/types'
import { FOOD_CATEGORIES, MARKET_CATEGORIES } from '../data/seed'
import { IMAGES } from '../data/images'
import { genId, taskPlatformFee, tl } from '../services/pricing'
import { Badge, DemoNote, Empty, Img, PageHeader, Sheet, timeAgo } from '../components/ui'
import { OrderStatusBadge } from './Orders'
import { TaskStatusBadge } from '../components/cards'

type Field = { k: string; l: string; t: 'text' | 'number' | 'bool' | 'select' | 'list' | 'textarea' | 'image' | 'date' | 'time'; o?: string[] }
type Coll = 'users' | 'businesses' | 'products' | 'campaigns' | 'events' | 'news' | 'routes' | 'mapPoints'
type Rec = Record<string, unknown> & { id: string }

const imageKeys = Object.keys(IMAGES)
const FIELDS: Record<Coll, Field[]> = {
  users: [{ k: 'name', l: 'Ad soyad', t: 'text' }, { k: 'email', l: 'E-posta', t: 'text' }, { k: 'phone', l: 'Telefon', t: 'text' }, { k: 'role', l: 'Rol', t: 'select', o: ['student', 'business', 'admin'] }, { k: 'rating', l: 'Puan', t: 'number' }, { k: 'password', l: 'Şifre (demo)', t: 'text' }],
  businesses: [{ k: 'name', l: 'Ad', t: 'text' }, { k: 'kind', l: 'Tür', t: 'select', o: ['restaurant', 'market'] }, { k: 'tagline', l: 'Kısa açıklama', t: 'text' }, { k: 'cover', l: 'Kapak görseli', t: 'image' }, { k: 'color', l: 'Marka rengi', t: 'text' }, { k: 'rating', l: 'Puan', t: 'number' }, { k: 'ratingCount', l: 'Değerlendirme sayısı', t: 'number' }, { k: 'prepMin', l: 'Hazırlık min (dk)', t: 'number' }, { k: 'prepMax', l: 'Hazırlık max (dk)', t: 'number' }, { k: 'minOrder', l: 'Minimum sipariş', t: 'number' }, { k: 'deliveryFee', l: 'Teslimat ücreti', t: 'number' }, { k: 'location', l: 'Konum', t: 'text' }, { k: 'tags', l: 'Etiketler (virgülle)', t: 'list' }, { k: 'sponsored', l: 'Sponsorlu', t: 'bool' }, { k: 'open', l: 'Açık', t: 'bool' }],
  products: [{ k: 'name', l: 'Ad', t: 'text' }, { k: 'businessId', l: 'İşletme', t: 'select' }, { k: 'category', l: 'Kategori', t: 'select', o: [...FOOD_CATEGORIES, ...MARKET_CATEGORIES, 'Kahvaltı', 'Atıştırmalık'] }, { k: 'price', l: 'Fiyat (TL)', t: 'number' }, { k: 'unit', l: 'Birim', t: 'text' }, { k: 'description', l: 'Açıklama', t: 'textarea' }, { k: 'image', l: 'Görsel', t: 'image' }, { k: 'popular', l: 'Öne çıkan ürün', t: 'bool' }],
  campaigns: [{ k: 'title', l: 'Başlık', t: 'text' }, { k: 'businessId', l: 'İşletme', t: 'select' }, { k: 'description', l: 'Açıklama', t: 'textarea' }, { k: 'badge', l: 'Rozet', t: 'text' }, { k: 'color', l: 'Renk', t: 'text' }, { k: 'image', l: 'Görsel', t: 'image' }, { k: 'active', l: 'Aktif', t: 'bool' }],
  events: [{ k: 'title', l: 'Başlık', t: 'text' }, { k: 'type', l: 'Tür', t: 'select', o: ['Konser', 'Üniversite etkinliği', 'Kulüp toplantısı', 'Spor', 'Seminer', 'Sosyal aktivite', 'Öğrenci organizasyonu'] }, { k: 'date', l: 'Tarih', t: 'date' }, { k: 'time', l: 'Saat', t: 'time' }, { k: 'location', l: 'Konum', t: 'text' }, { k: 'capacity', l: 'Kontenjan', t: 'number' }, { k: 'image', l: 'Görsel', t: 'image' }, { k: 'description', l: 'Açıklama', t: 'textarea' }],
  news: [{ k: 'title', l: 'Başlık', t: 'text' }, { k: 'category', l: 'Kategori', t: 'select', o: ['Üniversite', 'Kampüs haberi', 'Önemli', 'Etkinlik'] }, { k: 'date', l: 'Tarih', t: 'date' }, { k: 'body', l: 'Metin', t: 'textarea' }, { k: 'pinned', l: 'Sabitle', t: 'bool' }],
  routes: [{ k: 'from', l: 'Nereden', t: 'text' }, { k: 'to', l: 'Nereye', t: 'text' }, { k: 'durationMin', l: 'Süre (dk)', t: 'number' }, { k: 'stops', l: 'Duraklar (virgülle)', t: 'list' }, { k: 'weekday', l: 'Hafta içi saatler (virgülle, SS:DD)', t: 'list' }, { k: 'weekend', l: 'Hafta sonu saatler', t: 'list' }, { k: 'note', l: 'Not', t: 'text' }],
  mapPoints: [{ k: 'name', l: 'Ad', t: 'text' }, { k: 'type', l: 'Tür', t: 'select', o: ['Yurt', 'Yemekhane', 'Kafeterya', 'Derslik', 'Kütüphane', 'Spor', 'Durak'] }, { k: 'x', l: 'X (0-1000)', t: 'number' }, { k: 'y', l: 'Y (0-640)', t: 'number' }, { k: 'hours', l: 'Saatler', t: 'text' }, { k: 'description', l: 'Açıklama', t: 'textarea' }],
}
const DEFAULTS: Record<Coll, Rec> = {
  users: { id: '', name: '', email: '', phone: '', role: 'student', rating: 5, password: 'demo123', avatarHue: 200, addresses: [], notifyPrefs: { orders: true, tasks: true, campaigns: true, events: true } },
  businesses: { id: '', name: '', kind: 'restaurant', tagline: '', cover: 'cover-restaurant', color: '#1d3266', rating: 4.5, ratingCount: 0, prepMin: 15, prepMax: 25, minOrder: 100, deliveryFee: 20, location: 'Kampüs', tags: [], sponsored: false, open: true },
  products: { id: '', name: '', businessId: 'r1', category: 'İçecek', price: 50, unit: '', description: '', image: 'coffee', popular: false },
  campaigns: { id: '', title: '', businessId: 'r1', description: '', badge: '%10', color: '#0b1736', image: 'coffee', active: true },
  events: { id: '', title: '', type: 'Seminer', date: '2026-12-20', time: '18:00', location: '', capacity: 100, image: 'seminar', description: '', attendees: [] },
  news: { id: '', title: '', category: 'Kampüs haberi', date: '2026-12-05', body: '', pinned: false },
  routes: { id: '', from: '', to: '', durationMin: 20, stops: [], weekday: [], weekend: [], note: '' },
  mapPoints: { id: '', name: '', type: 'Derslik', x: 500, y: 320, hours: '', description: '' },
}
const TITLE: Record<Coll, string> = { users: 'Kullanıcılar', businesses: 'İşletmeler', products: 'Ürünler ve menüler', campaigns: 'Kampanyalar', events: 'Etkinlikler', news: 'Duyurular', routes: 'Otobüs güzergâhları', mapPoints: 'Harita noktaları' }
const label = (r: Rec) => String(r.name ?? r.title ?? `${r.from} → ${r.to}`)

function CrudTable({ coll }: { coll: Coll }) {
  const { db, update, toast } = useStore()
  const [edit, setEdit] = useState<Rec | null>(null)
  const [q, setQ] = useState('')
  const [del, setDel] = useState<Rec | null>(null)
  const rows = (db[coll] as unknown as Rec[]).filter(r => !q || label(r).toLocaleLowerCase('tr').includes(q.toLocaleLowerCase('tr')))
  const fields = FIELDS[coll]
  const save = () => {
    if (!edit) return
    const rec = { ...edit }
    if (!label(rec).trim() || label(rec) === 'undefined → undefined') { toast('Ad / başlık zorunlu', 'err'); return }
    update(d => {
      const arr = d[coll] as unknown as Rec[]
      if (!rec.id) { rec.id = genId(coll.slice(0, 2)); arr.unshift(rec) } else { const i = arr.findIndex(x => x.id === rec.id); if (i >= 0) arr[i] = rec }
      if (coll === 'events' && !edit.id) d.notices.unshift({ id: genId('nt'), userId: '*', title: 'Yeni etkinlik eklendi', body: String(rec.title), at: Date.now(), read: false, link: `/etkinlik/${rec.id}` })
      if (coll === 'campaigns' && !edit.id) d.notices.unshift({ id: genId('nt'), userId: '*', title: 'Yeni kampanya yayınlandı', body: String(rec.title), at: Date.now(), read: false, link: `/isletme/${rec.businessId}` })
    })
    toast(edit.id ? 'Kaydedildi' : 'Eklendi'); setEdit(null)
  }
  const setV = (k: string, v: unknown) => setEdit(e => e ? { ...e, [k]: v } : e)
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2 items-center">
        <h2 className="text-lg font-extrabold flex-1">{TITLE[coll]} <span className="text-slate-400 font-semibold text-base">({rows.length})</span></h2>
        <div className="relative"><Search className="w-4 h-4 absolute left-3 top-3.5 text-slate-400" /><input className="input pl-9 w-52" placeholder="Ara" value={q} onChange={e => setQ(e.target.value)} /></div>
        <button className="btn-green" onClick={() => setEdit(structuredClone(DEFAULTS[coll]))}><Plus className="w-4 h-4" />Ekle</button>
      </div>
      <div className="card divide-y divide-slate-100 overflow-hidden">
        {rows.map(r => (
          <div key={r.id} className="flex items-center gap-3 p-3">
            {typeof (r.image ?? r.cover) === 'string' && <Img k={String(r.image ?? r.cover)} alt="" className="w-11 h-11 rounded-lg shrink-0" w={120} />}
            <div className="flex-1 min-w-0"><p className="font-bold truncate">{label(r)}</p><p className="text-xs text-slate-500 truncate">{fields.slice(1, 4).map(f => { const v = r[f.k]; return f.k === 'businessId' ? db.businesses.find(b => b.id === v)?.name : Array.isArray(v) ? `${v.length} kayıt` : typeof v === 'boolean' ? (v ? f.l : '') : f.t === 'number' && f.k === 'price' ? tl(Number(v)) : String(v ?? '') }).filter(Boolean).join(' · ')}</p></div>
            {r.sponsored === true && <Badge tone="orange">Sponsorlu</Badge>}
            <button aria-label="Düzenle" className="w-9 h-9 rounded-lg grid place-items-center hover:bg-slate-100" onClick={() => setEdit(structuredClone(r))}><Pencil className="w-4 h-4" /></button>
            <button aria-label="Sil" className="w-9 h-9 rounded-lg grid place-items-center hover:bg-red-50 text-red-500" onClick={() => setDel(r)}><Trash2 className="w-4 h-4" /></button>
          </div>
        ))}
        {!rows.length && <p className="p-6 text-center text-slate-500">Kayıt yok.</p>}
      </div>
      <Sheet open={!!edit} onClose={() => setEdit(null)} title={edit?.id ? 'Düzenle' : 'Yeni kayıt'}>
        {edit && <form className="space-y-3" onSubmit={e => { e.preventDefault(); save() }}>
          {fields.map(f => {
            const v = edit[f.k]
            const id = `f-${f.k}`
            if (f.t === 'bool') return <label key={f.k} className="flex items-center gap-3 font-semibold"><input type="checkbox" className="w-5 h-5 accent-[#16c172]" checked={!!v} onChange={e => setV(f.k, e.target.checked)} />{f.l}</label>
            return (
              <div key={f.k}><label className="label" htmlFor={id}>{f.l}</label>
                {f.t === 'textarea' ? <textarea id={id} className="input h-24 py-2.5" value={String(v ?? '')} onChange={e => setV(f.k, e.target.value)} />
                  : f.t === 'select' || f.t === 'image' ? <select id={id} className="input" value={String(v ?? '')} onChange={e => setV(f.k, e.target.value)}>{(f.k === 'businessId' ? db.businesses.map(b => [b.id, b.name]) : (f.t === 'image' ? imageKeys : f.o ?? []).map(o => [o, o])).map(([a, b]) => <option key={a} value={a}>{b}</option>)}</select>
                    : f.t === 'list' ? <input id={id} className="input" value={(v as string[] ?? []).join(', ')} onChange={e => setV(f.k, e.target.value.split(',').map(s => s.trim()).filter(Boolean))} />
                      : <input id={id} type={f.t === 'number' ? 'number' : f.t === 'date' ? 'date' : f.t === 'time' ? 'time' : 'text'} step="any" className="input" value={String(v ?? '')} onChange={e => setV(f.k, f.t === 'number' ? Number(e.target.value) : e.target.value)} />}
                {f.t === 'image' && <Img k={String(v)} alt="" className="h-28 w-full rounded-xl mt-2" w={500} />}
              </div>
            )
          })}
          <button className="btn-primary w-full h-12">Kaydet</button>
        </form>}
      </Sheet>
      <Sheet open={!!del} onClose={() => setDel(null)} title="Silinsin mi?">
        <p className="text-slate-600"><b>{del && label(del)}</b> kalıcı olarak silinecek. Bu işlem geri alınamaz (demo verisini sıfırlayarak geri yükleyebilirsin).</p>
        <div className="grid grid-cols-2 gap-2 mt-4"><button className="btn-ghost" onClick={() => setDel(null)}>Vazgeç</button><button className="btn-danger" onClick={() => { if (del) update(d => { (d as unknown as Record<string, Rec[]>)[coll] = (d[coll] as unknown as Rec[]).filter(x => x.id !== del.id) }); toast('Silindi'); setDel(null) }}>Sil</button></div>
      </Sheet>
    </div>
  )
}

const TABS = ['Genel bakış', 'Siparişler', 'Görevler', 'Kullanıcılar', 'İşletmeler', 'Ürünler', 'Kampanyalar', 'Etkinlikler', 'Duyurular', 'Otobüs', 'Harita', 'Hava durumu', 'Komisyon ve iade', 'Destek'] as const
const TAB_COLL: Partial<Record<(typeof TABS)[number], Coll>> = { Kullanıcılar: 'users', İşletmeler: 'businesses', Ürünler: 'products', Kampanyalar: 'campaigns', Etkinlikler: 'events', Duyurular: 'news', Otobüs: 'routes', Harita: 'mapPoints' }

function stats(db: DB) {
  const doneOrders = db.orders.filter(o => o.status === 'tamamlandı')
  const doneTasks = db.tasks.filter(t => t.status === 'tamamlandı')
  const revenue = doneOrders.reduce((a, o) => a + o.platformFee + o.subtotal * db.settings.businessCommission / 100, 0) + doneTasks.reduce((a, t) => a + t.platformFee, 0)
  const couriers = new Set([...db.tasks.filter(t => t.courierId && !['tamamlandı', 'iptal'].includes(t.status)).map(t => t.courierId), ...db.orders.filter(o => o.status === 'aktif' && o.courier).map(o => o.courier!.id)])
  return { users: db.users.length, students: db.users.filter(u => u.role === 'student').length, orders: db.orders.length, doneTasks: doneTasks.length, couriers: couriers.size, revenue, biz: db.businesses.length }
}

export default function Admin() {
  const { db, user, update, orders, toast, misc } = useStore()
  const [tab, setTab] = useState<(typeof TABS)[number]>('Genel bakış')
  const [reset, setReset] = useState(false)
  if (!user || user.role !== 'admin') return <Empty icon={<LayoutDashboard />} title="Yönetici yetkisi gerekli" text="Demo yönetici hesabı: admin@kampus.plus / demo123" action={<Link to="/giris?r=/yonetim" className="btn-primary">Giriş yap</Link>} />
  const s = stats(db)
  const coll = TAB_COLL[tab]
  const st = db.settings
  const setS = (fn: (x: DB['settings']) => void) => update(d => fn(d.settings))
  return (
    <div className="space-y-5">
      <PageHeader title="Yönetici paneli" sub="KAMPÜS+ demo yönetimi" right={<button className="btn-ghost h-10 text-sm" onClick={() => setReset(true)}><RotateCcw className="w-4 h-4" /><span className="hidden sm:inline">Demoyu sıfırla</span></button>} />
      <div className="scroll-x">{TABS.map(t => <button key={t} onClick={() => setTab(t)} className={`chip ${tab === t ? 'bg-navy-900 text-white border-navy-900' : 'bg-white border-slate-200'}`}>{t}</button>)}</div>

      {tab === 'Genel bakış' && <>
        <section className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {[[Users, 'Toplam kullanıcı', s.users, `${s.students} öğrenci`], [Receipt, 'Toplam sipariş', s.orders, ''], [ListChecks, 'Tamamlanan görev', s.doneTasks, ''], [Bike, 'Aktif kurye', s.couriers, ''], [Wallet, 'Platform geliri', tl(Math.round(s.revenue)), 'simülasyon'], [Store, 'İşletme sayısı', s.biz, `${db.businesses.filter(b => b.sponsored).length} sponsorlu`]].map(([I, l, v, sub]) => {
            const Icon = I as typeof Users
            return <div key={l as string} className="card p-4"><Icon className="w-5 h-5 text-brand-dark" /><p className="text-2xl font-extrabold mt-2 tabular-nums">{v as string}</p><p className="text-xs font-semibold text-slate-500">{l as string}</p>{sub && <p className="text-[11px] text-slate-400">{sub as string}</p>}</div>
          })}
        </section>
        <section className="card p-5">
          <h2 className="font-extrabold mb-3">Görev durumları</h2>
          {(['açık', 'kabul edildi', 'yolda', 'tamamlandı', 'iptal'] as const).map(k => { const n = db.tasks.filter(t => t.status === k).length; return <div key={k} className="flex items-center gap-3 py-1.5"><span className="w-28 text-sm font-semibold">{k}</span><span className="flex-1 h-3 rounded-full bg-slate-100"><span className="block h-full rounded-full bg-brand" style={{ width: `${(n / Math.max(1, db.tasks.length)) * 100}%` }} /></span><span className="w-8 text-right font-bold tabular-nums">{n}</span></div> })}
        </section>
      </>}

      {coll && <CrudTable key={coll} coll={coll} />}

      {tab === 'Siparişler' && (db.orders.length ? <div className="card divide-y divide-slate-100">{db.orders.map(o => (
        <div key={o.id} className="p-3 flex flex-wrap items-center gap-3">
          <div className="flex-1 min-w-[200px]"><p className="font-bold">#{o.id.slice(-6).toUpperCase()} · {db.businesses.find(b => b.id === o.businessId)?.name} · {tl(o.total)}</p><p className="text-xs text-slate-500">{db.users.find(u => u.id === o.userId)?.name} · {timeAgo(o.createdAt)} · {o.payment}</p></div>
          <OrderStatusBadge o={o} />
          {o.status === 'aktif' && <select className="input w-56 h-10" value={o.step} onChange={e => orders.setStep(o.id, Number(e.target.value))} aria-label="Aşama">{ORDER_STEPS.slice(0, 7).map((s2, i) => <option key={s2} value={i}>{s2}</option>)}</select>}
          {o.status === 'aktif' && <button className="btn-danger h-10" onClick={() => { orders.cancel(o.id, 'Yönetici iptal etti'); toast('İptal edildi') }}>İptal</button>}
        </div>))}</div> : <Empty icon={<Receipt />} title="Sipariş yok" text="Öğrenci hesabıyla sipariş verildiğinde burada listelenir." />)}

      {tab === 'Görevler' && <div className="card divide-y divide-slate-100">{db.tasks.map(t => (
        <div key={t.id} className="p-3 flex flex-wrap items-center gap-3">
          <div className="flex-1 min-w-[200px]"><Link to={`/gorev/${t.id}`} className="font-bold hover:underline">{t.title}</Link><p className="text-xs text-slate-500">{db.users.find(u => u.id === t.ownerId)?.name} · toplam {tl(t.total)} · platform {tl(t.platformFee)}</p></div>
          <TaskStatusBadge s={t.status} />
          <button aria-label="Sil" className="w-9 h-9 rounded-lg grid place-items-center hover:bg-red-50 text-red-500" onClick={() => { update(d => { d.tasks = d.tasks.filter(x => x.id !== t.id) }); toast('Görev silindi') }}><Trash2 className="w-4 h-4" /></button>
        </div>))}</div>}

      {tab === 'Hava durumu' && <section className="card p-5 grid sm:grid-cols-3 gap-3 max-w-3xl">
        {([['city', 'Şehir', 'text'], ['temp', 'Sıcaklık °C', 'number'], ['feels', 'Hissedilen °C', 'number'], ['condition', 'Durum', 'text'], ['wind', 'Rüzgâr km/s', 'number'], ['rain', 'Yağış ihtimali %', 'number'], ['humidity', 'Nem %', 'number']] as const).map(([k, l, t]) => (
          <div key={k}><label className="label" htmlFor={`w-${k}`}>{l}</label><input id={`w-${k}`} type={t} className="input" value={String(db.weather[k])} onChange={e => update(d => { (d.weather as unknown as Record<string, unknown>)[k] = t === 'number' ? Number(e.target.value) : e.target.value })} /></div>
        ))}
        <div className="sm:col-span-3"><DemoNote>Bu değerler uygulamada “DEMO” etiketiyle gösterilir. Durum alanında “Güneşli, Parçalı bulutlu, Bulutlu, Hafif yağmur, Yağmurlu” ikonları eşleşir.</DemoNote></div>
      </section>}

      {tab === 'Komisyon ve iade' && <section className="grid lg:grid-cols-2 gap-4">
        <div className="card p-5 space-y-3">
          <h2 className="font-extrabold">Görev pazarı platform ücreti</h2>
          <p className="text-sm text-slate-500">Yalnızca biri uygulanır: yüzde komisyon veya sabit ücret.</p>
          <div className="grid grid-cols-2 gap-2">{([['percent', 'Yüzde (%)'], ['fixed', 'Sabit (TL)']] as const).map(([k, l]) => <button key={k} onClick={() => setS(x => { x.taskFeeMode = k })} className={`h-11 rounded-xl border-2 font-bold ${st.taskFeeMode === k ? 'border-brand bg-brand-light text-brand-dark' : 'border-slate-200'}`}>{l}</button>)}</div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label" htmlFor="tp">Komisyon oranı %</label><input id="tp" type="number" className="input" value={st.taskPercent} disabled={st.taskFeeMode !== 'percent'} onChange={e => setS(x => { x.taskPercent = Math.max(0, Number(e.target.value)) })} /></div>
            <div><label className="label" htmlFor="tf">Sabit ücret TL</label><input id="tf" type="number" className="input" value={st.taskFixed} disabled={st.taskFeeMode !== 'fixed'} onChange={e => setS(x => { x.taskFixed = Math.max(0, Number(e.target.value)) })} /></div>
          </div>
          <p className="text-sm bg-slate-50 rounded-xl p-3">Örnek: 60 TL ürün + 30 TL getirme → platform ücreti <b>{tl(taskPlatformFee(60, 30, st))}</b>, toplam <b>{tl(90 + taskPlatformFee(60, 30, st))}</b></p>
          <h2 className="font-extrabold pt-3">Yemek / market</h2>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label" htmlFor="fp">Platform ücreti (sipariş başı TL)</label><input id="fp" type="number" className="input" value={st.foodPlatformFee} onChange={e => setS(x => { x.foodPlatformFee = Math.max(0, Number(e.target.value)) })} /></div>
            <div><label className="label" htmlFor="bc">İşletme komisyonu %</label><input id="bc" type="number" className="input" value={st.businessCommission} onChange={e => setS(x => { x.businessCommission = Math.max(0, Number(e.target.value)) })} /></div>
          </div>
        </div>
        <div className="card p-5 space-y-3">
          <h2 className="font-extrabold">İptal ve iade kuralları</h2>
          {([['cancelBeforeAccept', 'İşletme kabul etmeden iptal (% iade)'], ['cancelAfterAccept', 'Kabul sonrası, kurye almadan (% iade)'], ['cancelAfterPickup', 'Kurye teslim aldıktan sonra (% iade)']] as const).map(([k, l]) => (
            <div key={k}><label className="label" htmlFor={k}>{l}</label><input id={k} type="number" min={0} max={100} className="input" value={st.refund[k]} onChange={e => setS(x => { x.refund[k] = Math.min(100, Math.max(0, Number(e.target.value))) })} /></div>
          ))}
          <label className="flex items-center gap-3 font-semibold"><input type="checkbox" className="w-5 h-5 accent-[#16c172]" checked={st.refund.missingItemPartial} onChange={e => setS(x => { x.refund.missingItemPartial = e.target.checked })} />Eksik üründe kısmi iade</label>
          <ul className="text-sm text-slate-600 list-disc pl-5 space-y-1"><li>İşletme reddederse: tam iade.</li><li>Görevi kimse kabul etmezse: tam iade.</li><li>Kurye bırakırsa: yeni kurye aranır.</li><li>Yanlış ürün: itiraz kaydı, destek incelemesi.</li></ul>
          <DemoNote>İadeler gerçek ödeme altyapısı bağlanana kadar yalnızca simüle edilir.</DemoNote>
        </div>
      </section>}

      {tab === 'Destek' && (db.tickets.length ? <div className="card divide-y divide-slate-100">{db.tickets.map(t => (
        <div key={t.id} className="p-3 flex items-center gap-3">
          <div className="flex-1"><p className="font-bold">{t.topic} <span className="text-xs text-slate-400 font-semibold">{t.refId && `#${t.refId.slice(-6)}`}</span></p><p className="text-sm text-slate-600">{t.message}</p><p className="text-xs text-slate-400">{db.users.find(u => u.id === t.userId)?.name} · {timeAgo(t.at)}</p></div>
          <button className={t.status === 'açık' ? 'btn-green h-9 text-sm' : 'btn-ghost h-9 text-sm'} onClick={() => update(d => { const x = d.tickets.find(y => y.id === t.id); if (x) x.status = x.status === 'açık' ? 'çözüldü' : 'açık' })}>{t.status === 'açık' ? 'Çözüldü' : 'Yeniden aç'}</button>
        </div>))}</div> : <Empty icon={<Receipt />} title="Destek talebi yok" text="Kullanıcıların talepleri burada listelenir." />)}

      <Sheet open={reset} onClose={() => setReset(false)} title="Demo verisini sıfırla">
        <p className="text-slate-600">Tüm siparişler, görevler, kullanıcılar ve düzenlemeler başlangıç verisine döner. Oturumun açık kalır.</p>
        <div className="grid grid-cols-2 gap-2 mt-4"><button className="btn-ghost" onClick={() => setReset(false)}>Vazgeç</button><button className="btn-danger" onClick={() => { misc.resetDemo(); toast('Demo verisi sıfırlandı'); setReset(false) }}>Sıfırla</button></div>
      </Sheet>
    </div>
  )
}
