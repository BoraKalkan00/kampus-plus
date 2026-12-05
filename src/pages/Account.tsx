import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Bell, Bike, ChevronRight, CreditCard, Heart, LifeBuoy, ListChecks, LogOut, MapPin, Receipt, Settings, Star, Wallet, Eye, EyeOff, LayoutDashboard, Store, Trash2, Plus, Check, X as XIcon } from 'lucide-react'
import { useStore } from '../services/store'
import { DEMO_ACCOUNTS } from '../data/seed'
import { ORDER_STEPS, type Role } from '../data/types'
import { tl } from '../services/pricing'
import { BusinessCard, TaskCard } from '../components/cards'
import { OrderStatusBadge } from './Orders'
import { Avatar, Badge, DemoNote, Empty, PageHeader, Sheet, timeAgo } from '../components/ui'
import { Logo } from '../components/Layout'

function AuthShell({ title, sub, children }: { title: string; sub: string; children: React.ReactNode }) {
  return (
    <div className="grid lg:grid-cols-2 gap-8 items-center min-h-[70vh]">
      <div className="hidden lg:flex flex-col gap-4 rounded-3xl bg-navy-900 text-white p-10 h-full justify-end relative overflow-hidden">
        <div className="absolute -top-20 -right-20 w-80 h-80 rounded-full bg-brand/30 blur-3xl" />
        <Logo light />
        <h2 className="text-4xl font-extrabold leading-tight relative">Kampüs hayatının her şeyi, tek yerde.</h2>
        <p className="text-white/70 relative">Tek hesapla sipariş ver, görev yayınla, kurye olup kazan.</p>
      </div>
      <div className="max-w-md w-full mx-auto">
        <h1 className="text-3xl font-extrabold tracking-tight">{title}</h1>
        <p className="text-slate-500 mb-6">{sub}</p>
        {children}
      </div>
    </div>
  )
}

export function Login() {
  const { auth, toast } = useStore()
  const nav = useNavigate()
  const [sp] = useSearchParams()
  const r = sp.get('r') || '/'
  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')
  const [show, setShow] = useState(false)
  const [err, setErr] = useState('')
  const [forgot, setForgot] = useState(false)
  const go = () => { toast('Giriş yapıldı'); nav(r, { replace: true }) }
  return (
    <AuthShell title="Giriş yap" sub="Sipariş, görev ve kazançların için hesabına giriş yap.">
      <form className="space-y-3" onSubmit={e => { e.preventDefault(); const res = auth.login(email, pw); if (res.ok) go(); else setErr(res.error) }}>
        <div><label className="label" htmlFor="em">E-posta</label><input id="em" type="email" autoComplete="email" className="input" value={email} onChange={e => setEmail(e.target.value)} /></div>
        <div><label className="label" htmlFor="pw">Şifre</label><div className="relative"><input id="pw" type={show ? 'text' : 'password'} autoComplete="current-password" className="input pr-11" value={pw} onChange={e => setPw(e.target.value)} /><button type="button" aria-label="Şifreyi göster" onClick={() => setShow(!show)} className="absolute right-2 top-1.5 w-8 h-8 grid place-items-center text-slate-400">{show ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}</button></div></div>
        {err && <p className="text-sm text-red-600 font-semibold">{err}</p>}
        <div className="flex justify-end"><button type="button" className="text-sm font-bold text-brand-dark" onClick={() => setForgot(true)}>Şifremi unuttum</button></div>
        <button className="btn-primary w-full h-12">Giriş yap</button>
        <button type="button" className="btn w-full h-12 border border-slate-200 bg-white hover:bg-slate-50" onClick={() => { auth.googleDemo(); go() }}>
          <svg viewBox="0 0 48 48" className="w-5 h-5"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" /><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" /><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" /><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" /></svg>
          Google ile devam et (demo)
        </button>
        <p className="text-center text-sm text-slate-600">Hesabın yok mu? <Link to={`/kayit?r=${encodeURIComponent(r)}`} className="font-bold text-brand-dark">Kayıt ol</Link></p>
      </form>
      <div className="card p-4 mt-6">
        <p className="text-sm font-extrabold mb-2">Demo hesapları <span className="font-semibold text-slate-500">(şifre: demo123)</span></p>
        <div className="grid gap-1.5">{DEMO_ACCOUNTS.map(a => <button key={a.email} className="flex items-center justify-between text-left text-sm rounded-xl px-3 py-2 hover:bg-slate-100" onClick={() => { setEmail(a.email); setPw(a.password); const res = auth.login(a.email, a.password); if (res.ok) go() }}><span><b>{a.label}</b><span className="block text-xs text-slate-500">{a.email}</span></span><ChevronRight className="w-4 h-4" /></button>)}</div>
      </div>
      <Sheet open={forgot} onClose={() => setForgot(false)} title="Şifremi unuttum">
        <p className="text-slate-600">Demo sürümünde e-posta gönderilmez. Gerçek sürümde kimlik doğrulama sağlayıcısı (ör. Supabase Auth) sıfırlama bağlantısı gönderecek.</p>
        <p className="text-sm mt-3">Demo hesapların şifresi: <b>demo123</b></p>
      </Sheet>
    </AuthShell>
  )
}

export function Register() {
  const { auth, toast } = useStore()
  const nav = useNavigate()
  const [sp] = useSearchParams()
  const [f, setF] = useState({ name: '', email: '', phone: '', password: '', role: 'student' as Role })
  const [err, setErr] = useState('')
  return (
    <AuthShell title="Kayıt ol" sub="Öğrenciler tek hesapla hem müşteri hem kurye olabilir.">
      <form className="space-y-3" onSubmit={e => { e.preventDefault(); const r = auth.register(f); if (r.ok) { toast('Hesabın oluşturuldu'); nav(sp.get('r') || '/', { replace: true }) } else setErr(r.error) }}>
        <div><label className="label" htmlFor="rn">Ad soyad</label><input id="rn" className="input" autoComplete="name" value={f.name} onChange={e => setF({ ...f, name: e.target.value })} /></div>
        <div><label className="label" htmlFor="re">E-posta</label><input id="re" type="email" className="input" autoComplete="email" value={f.email} onChange={e => setF({ ...f, email: e.target.value })} /></div>
        <div><label className="label" htmlFor="rp">Telefon numarası</label><input id="rp" type="tel" className="input" autoComplete="tel" placeholder="05xx xxx xx xx" value={f.phone} onChange={e => setF({ ...f, phone: e.target.value })} /></div>
        <div><label className="label" htmlFor="rw">Şifre</label><input id="rw" type="password" className="input" autoComplete="new-password" value={f.password} onChange={e => setF({ ...f, password: e.target.value })} placeholder="En az 6 karakter" /></div>
        <div><span className="label">Kullanıcı türü</span><div className="grid grid-cols-3 gap-2">{([['student', 'Öğrenci'], ['business', 'İşletme'], ['admin', 'Yönetici']] as const).map(([k, l]) => <button type="button" key={k} onClick={() => setF({ ...f, role: k })} className={`h-11 rounded-xl border-2 font-bold text-sm ${f.role === k ? 'border-brand bg-brand-light text-brand-dark' : 'border-slate-200'}`}>{l}</button>)}</div></div>
        {f.role === 'admin' && <p className="text-xs text-slate-500">Demo: gerçek sürümde yönetici hesapları yalnızca davetle açılır.</p>}
        {err && <p className="text-sm text-red-600 font-semibold">{err}</p>}
        <button className="btn-primary w-full h-12">Hesap oluştur</button>
        <p className="text-center text-sm text-slate-600">Zaten hesabın var mı? <Link to="/giris" className="font-bold text-brand-dark">Giriş yap</Link></p>
        <DemoNote>Bilgiler yalnızca bu tarayıcıda saklanır; gerçek kimlik doğrulama sonraki aşamada bağlanacak.</DemoNote>
      </form>
    </AuthShell>
  )
}

export function Profile() {
  const { db, user, auth, misc, toast } = useStore()
  const nav = useNavigate()
  const [sheet, setSheet] = useState<'' | 'addr' | 'notif' | 'earn' | 'pay'>('')
  const [newAddr, setNewAddr] = useState('')
  if (!user) return (
    <div className="space-y-4 max-w-lg mx-auto">
      <Empty icon={<Settings />} title="Profiline giriş yap" text="Sipariş geçmişi, görevler, kazançlar ve favoriler için giriş yapmalısın. Giriş yapmadan da keşfetmeye devam edebilirsin." action={<div className="flex gap-2"><Link to="/giris?r=/profil" className="btn-primary">Giriş yap</Link><Link to="/kayit" className="btn-ghost">Kayıt ol</Link></div>} />
      <Link to="/destek" className="card p-4 flex items-center gap-3 font-bold"><LifeBuoy className="w-5 h-5" />Yardım ve destek<ChevronRight className="w-4 h-4 ml-auto" /></Link>
    </div>
  )
  const myOrders = db.orders.filter(o => o.userId === user.id)
  const given = db.tasks.filter(t => t.ownerId === user.id)
  const taken = db.tasks.filter(t => t.courierId === user.id)
  const earnRows = [...taken.filter(t => t.status === 'tamamlandı').map(t => ({ l: t.title, v: t.courierFee, at: t.history.at(-1)?.at ?? t.createdAt })), ...db.orders.filter(o => o.courier?.id === user.id && o.status === 'tamamlandı').map(o => ({ l: `Sipariş teslimatı #${o.id.slice(-5)}`, v: o.deliveryFee, at: o.createdAt }))]
  const payRows = [...myOrders.map(o => ({ l: db.businesses.find(b => b.id === o.businessId)?.name ?? 'Sipariş', v: o.total, s: o.payment, at: o.createdAt })), ...given.map(t => ({ l: `Görev: ${t.title}`, v: t.total, s: t.status === 'iptal' ? 'iade (simülasyon)' : t.status === 'tamamlandı' ? 'dağıtıldı (simülasyon)' : t.status === 'ödeme bekliyor' ? 'beklemede' : 'provizyon (simülasyon)', at: t.createdAt }))].sort((a, b) => b.at - a.at)
  const favs = db.businesses.filter(b => (db.favorites[user.id] ?? []).includes(b.id))
  const totalEarn = earnRows.reduce((a, r) => a + r.v, 0)
  const activeOrders = myOrders.filter(o => o.status === 'aktif')
  const roleLabel = { student: 'Öğrenci · müşteri + kurye', business: 'İşletme hesabı', admin: 'Yönetici' }[user.role]
  return (
    <div className="space-y-6">
      <section className="card p-5 md:p-6 flex flex-wrap items-center gap-4">
        <Avatar name={user.name} hue={user.avatarHue} size={72} />
        <div className="flex-1 min-w-0"><h1 className="text-2xl font-extrabold">{user.name}</h1><p className="text-slate-500 text-sm">{user.email} · {user.phone}</p><div className="flex gap-2 mt-1.5 flex-wrap"><Badge tone="navy">{roleLabel}</Badge><Badge tone="orange"><Star className="w-3 h-3 fill-current" />{user.rating.toFixed(1)}</Badge></div></div>
        <div className="flex gap-2">
          {user.role === 'admin' && <Link to="/yonetim" className="btn-primary"><LayoutDashboard className="w-4 h-4" />Yönetici paneli</Link>}
          {user.role === 'business' && <Link to="/isletme-paneli" className="btn-primary"><Store className="w-4 h-4" />İşletme paneli</Link>}
          <button className="btn-ghost" onClick={() => { auth.logout(); toast('Çıkış yapıldı'); nav('/') }}><LogOut className="w-4 h-4" />Çıkış</button>
        </div>
      </section>

      <section className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <button onClick={() => setSheet('earn')} className="card lift p-4 text-left"><Wallet className="w-5 h-5 text-brand-dark" /><p className="text-2xl font-extrabold mt-1">{tl(totalEarn)}</p><p className="text-xs font-semibold text-slate-500">Kazanç (simülasyon)</p></button>
        <Link to="/siparisler" className="card lift p-4"><Receipt className="w-5 h-5 text-accent" /><p className="text-2xl font-extrabold mt-1">{myOrders.length}</p><p className="text-xs font-semibold text-slate-500">Sipariş</p></Link>
        <Link to="/gorevler" className="card lift p-4"><ListChecks className="w-5 h-5 text-indigo-600" /><p className="text-2xl font-extrabold mt-1">{given.length} / {taken.length}</p><p className="text-xs font-semibold text-slate-500">Verdiğim / üstlendiğim</p></Link>
        <Link to="/kurye" className="card lift p-4 bg-navy-900 !text-white"><Bike className="w-5 h-5 text-brand" /><p className="text-lg font-extrabold mt-1">Kurye paneli</p><p className="text-xs text-white/70">{taken.filter(t => t.status === 'tamamlandı').length} tamamlanan görev</p></Link>
      </section>

      {activeOrders.length > 0 && <section><h2 className="text-lg font-extrabold mb-3">Aktif siparişler</h2><div className="grid md:grid-cols-2 gap-3">{activeOrders.map(o => <Link key={o.id} to={`/siparis/${o.id}`} className="card lift p-4 flex items-center justify-between gap-3"><div><p className="font-bold">{db.businesses.find(b => b.id === o.businessId)?.name}</p><p className="text-sm text-slate-500">{ORDER_STEPS[o.step]}</p></div><OrderStatusBadge o={o} /></Link>)}</div></section>}

      <div className="grid lg:grid-cols-2 gap-6">
        <section><div className="flex justify-between mb-3"><h2 className="text-lg font-extrabold">Verdiğim görevler</h2><Link to="/gorev/yeni" className="text-sm font-bold text-brand-dark">+ Yeni</Link></div>
          {given.length ? <div className="grid gap-3">{given.slice(0, 3).map(t => <TaskCard key={t.id} t={t} />)}</div> : <p className="text-sm text-slate-500">Henüz görev vermedin.</p>}</section>
        <section><h2 className="text-lg font-extrabold mb-3">Üstlendiğim görevler</h2>
          {taken.length ? <div className="grid gap-3">{taken.slice(0, 3).map(t => <TaskCard key={t.id} t={t} />)}</div> : <p className="text-sm text-slate-500">Henüz görev üstlenmedin.</p>}</section>
      </div>

      <section><h2 className="text-lg font-extrabold mb-3">Favori işletmeler</h2>
        {favs.length ? <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{favs.map(b => <BusinessCard key={b.id} b={b} />)}</div> : <p className="text-sm text-slate-500">İşletme kartlarındaki kalp simgesiyle favori ekleyebilirsin.</p>}</section>

      <section className="card divide-y divide-slate-100">
        {[
          [Receipt, 'Sipariş geçmişi', () => nav('/siparisler')],
          [CreditCard, 'Ödeme geçmişi', () => setSheet('pay')],
          [Wallet, 'Kazanç geçmişi', () => setSheet('earn')],
          [MapPin, `Adresler (${user.addresses.length})`, () => setSheet('addr')],
          [Bell, 'Bildirim ayarları', () => setSheet('notif')],
          [Heart, 'Favoriler', () => document.querySelector('h2')?.scrollIntoView()],
          [LifeBuoy, 'Yardım ve destek', () => nav('/destek')],
        ].map(([I, l, fn]) => { const Icon = I as typeof Bell; return <button key={l as string} onClick={fn as () => void} className="w-full flex items-center gap-3 p-4 text-left font-semibold hover:bg-slate-50"><Icon className="w-5 h-5 text-slate-500" />{l as string}<ChevronRight className="w-4 h-4 ml-auto text-slate-400" /></button> })}
      </section>

      <Sheet open={sheet === 'earn'} onClose={() => setSheet('')} title="Kazanç geçmişi">
        <p className="text-3xl font-extrabold">{tl(totalEarn)}</p><p className="text-sm text-slate-500 mb-3">Toplam kurye kazancı (simülasyon)</p>
        {earnRows.length ? earnRows.map((r, i) => <div key={i} className="flex justify-between py-2 border-b border-slate-100 text-sm"><span>{r.l}<span className="block text-xs text-slate-400">{timeAgo(r.at)}</span></span><b className="text-brand-dark">+{tl(r.v)}</b></div>) : <p className="text-sm text-slate-500">Henüz kazanç yok.</p>}
        <div className="mt-3"><DemoNote>Gerçek ödeme altyapısı bağlanana kadar para transferi yapılmaz.</DemoNote></div>
      </Sheet>
      <Sheet open={sheet === 'pay'} onClose={() => setSheet('')} title="Ödeme geçmişi">
        {payRows.length ? payRows.map((r, i) => <div key={i} className="flex justify-between gap-3 py-2 border-b border-slate-100 text-sm"><span className="min-w-0">{r.l}<span className="block text-xs text-slate-400">{r.s}</span></span><b className="whitespace-nowrap">{tl(r.v)}</b></div>) : <p className="text-sm text-slate-500">Henüz ödeme yok.</p>}
        <div className="mt-3"><DemoNote>Tüm ödeme durumları simülasyondur.</DemoNote></div>
      </Sheet>
      <Sheet open={sheet === 'addr'} onClose={() => setSheet('')} title="Adreslerim">
        {user.addresses.map(a => <div key={a} className="flex items-center gap-2 py-2 border-b border-slate-100"><MapPin className="w-4 h-4 text-accent" /><span className="flex-1 text-sm font-semibold">{a}</span><button aria-label="Sil" className="w-9 h-9 grid place-items-center text-red-500" onClick={() => misc.updateUser({ addresses: user.addresses.filter(x => x !== a) })}><Trash2 className="w-4 h-4" /></button></div>)}
        <form className="flex gap-2 mt-3" onSubmit={e => { e.preventDefault(); if (newAddr.trim()) { misc.updateUser({ addresses: [...user.addresses, newAddr.trim()] }); setNewAddr('') } }}><input className="input" value={newAddr} onChange={e => setNewAddr(e.target.value)} placeholder="Yurt 2, Oda 214" /><button className="btn-primary"><Plus className="w-4 h-4" /></button></form>
      </Sheet>
      <Sheet open={sheet === 'notif'} onClose={() => setSheet('')} title="Bildirim ayarları">
        {([['orders', 'Sipariş durumları'], ['tasks', 'Görev güncellemeleri'], ['campaigns', 'Kampanyalar'], ['events', 'Yeni etkinlikler']] as const).map(([k, l]) => (
          <label key={k} className="flex items-center justify-between py-3 border-b border-slate-100 font-semibold">{l}
            <button role="switch" aria-checked={user.notifyPrefs[k]} onClick={() => misc.updateUser({ notifyPrefs: { ...user.notifyPrefs, [k]: !user.notifyPrefs[k] } })} className={`w-12 h-7 rounded-full p-1 transition ${user.notifyPrefs[k] ? 'bg-brand' : 'bg-slate-300'}`}><span className={`block w-5 h-5 rounded-full bg-white transition ${user.notifyPrefs[k] ? 'translate-x-5' : ''}`} /></button>
          </label>
        ))}
      </Sheet>
    </div>
  )
}

export function Notifications() {
  const { db, user, misc } = useStore()
  const nav = useNavigate()
  const list = db.notices.filter(n => n.userId === '*' || n.userId === user?.id)
  return (
    <div className="max-w-2xl space-y-4">
      <PageHeader title="Bildirimler" right={user && list.some(n => !n.read) ? <button className="btn-ghost h-10 text-sm" onClick={misc.readAll}><Check className="w-4 h-4" />Tümünü okundu yap</button> : null} />
      {!user && <p className="text-sm text-slate-500">Kişisel bildirimler için <Link to="/giris?r=/bildirimler" className="font-bold text-brand-dark">giriş yap</Link>.</p>}
      {list.length ? list.map(n => (
        <button key={n.id} onClick={() => n.link && nav(n.link)} className={`card w-full p-4 text-left flex gap-3 ${!n.read ? 'ring-2 ring-brand/30' : ''}`}>
          <span className={`mt-1.5 w-2.5 h-2.5 rounded-full shrink-0 ${n.read ? 'bg-slate-200' : 'bg-brand'}`} />
          <span className="flex-1"><b className="block">{n.title}</b><span className="text-sm text-slate-600">{n.body}</span><span className="block text-xs text-slate-400 mt-1">{timeAgo(n.at)}</span></span>
          {n.link && <ChevronRight className="w-4 h-4 text-slate-400 self-center" />}
        </button>
      )) : <Empty icon={<Bell />} title="Bildirim yok" text="Sipariş ve görev güncellemeleri burada görünecek." />}
    </div>
  )
}

const TOPICS = ['Sipariş sorunu', 'Yanlış ürün', 'Eksik ürün', 'Kurye sorunu', 'İptal talebi', 'Ödeme sorunu', 'Diğer']

export function Support() {
  const { db, user, misc, toast } = useStore()
  const [sp] = useSearchParams()
  const [topic, setTopic] = useState(TOPICS[0])
  const [ref, setRef] = useState(sp.get('ref') ?? '')
  const [msg, setMsg] = useState('')
  const mine = user ? db.tickets.filter(t => t.userId === user.id) : []
  return (
    <div className="max-w-2xl space-y-5">
      <PageHeader title="Yardım ve destek" sub="Sorun mu yaşadın? Hemen bildir." />
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">{TOPICS.map(t => <button key={t} onClick={() => setTopic(t)} className={`h-12 rounded-xl border-2 text-sm font-bold ${topic === t ? 'border-brand bg-brand-light text-brand-dark' : 'border-slate-200 bg-white'}`}>{t}</button>)}</div>
      {user ? (
        <form className="card p-5 space-y-3" onSubmit={e => { e.preventDefault(); misc.ticket(topic, ref, msg); setMsg(''); toast('Destek talebin oluşturuldu') }}>
          <div><label className="label" htmlFor="sr">İlgili sipariş / görev (isteğe bağlı)</label>
            <select id="sr" className="input" value={ref} onChange={e => setRef(e.target.value)}><option value="">Seçilmedi</option>
              {db.orders.filter(o => o.userId === user.id).map(o => <option key={o.id} value={o.id}>Sipariş · {db.businesses.find(b => b.id === o.businessId)?.name} · {tl(o.total)}</option>)}
              {db.tasks.filter(t => t.ownerId === user.id || t.courierId === user.id).map(t => <option key={t.id} value={t.id}>Görev · {t.title}</option>)}
            </select></div>
          <div><label className="label" htmlFor="sm">Mesajın</label><textarea id="sm" className="input h-28 py-2.5" value={msg} onChange={e => setMsg(e.target.value)} placeholder="Sorunu kısaca anlat" /></div>
          <button className="btn-primary w-full" disabled={!msg.trim()}>Talep oluştur</button>
          <DemoNote>Demo sürümünde talepler yönetici panelinde görünür; gerçek destek ekibi bağlı değildir.</DemoNote>
        </form>
      ) : <Empty icon={<LifeBuoy />} title="Talep oluşturmak için giriş yap" text="Destek talepleri hesabına bağlı olarak takip edilir." action={<Link to="/giris?r=/destek" className="btn-primary">Giriş yap</Link>} />}
      {mine.length > 0 && <section className="space-y-2"><h2 className="font-extrabold">Taleplerim</h2>{mine.map(t => <div key={t.id} className="card p-4 flex justify-between gap-3"><span><b>{t.topic}</b><span className="block text-sm text-slate-600">{t.message}</span><span className="text-xs text-slate-400">{timeAgo(t.at)}</span></span><Badge tone={t.status === 'açık' ? 'orange' : 'green'}>{t.status}</Badge></div>)}</section>}
      <section className="card p-5 space-y-3">
        <h2 className="font-extrabold">Sık sorulanlar</h2>
        {[['Siparişimi nasıl iptal ederim?', 'Sipariş takip ekranındaki “Siparişi iptal et” ile. İade oranı siparişin aşamasına göre belirlenir (yönetici panelinden ayarlanabilir).'], ['Görevimi kimse kabul etmezse?', 'Görevi iptal ettiğinde tam iade senaryosu uygulanır.'], ['Kurye gelmezse ne olur?', 'Sistem yeni kurye arar; destek talebi de oluşturabilirsin.'], ['Teslimat kodu nedir?', 'Kurye geldiğinde okuttuğun, tek kullanımlık QR ve 6 haneli koddur. Teslimatı sen onaylayana kadar ödeme dağıtılmaz.']].map(([q, a]) => <details key={q} className="group"><summary className="font-semibold cursor-pointer list-none flex justify-between">{q}<ChevronRight className="w-4 h-4 transition group-open:rotate-90" /></summary><p className="text-sm text-slate-600 mt-1">{a}</p></details>)}
      </section>
    </div>
  )
}

export function BusinessPanel() {
  const { db, user, orders, update, toast } = useStore()
  if (!user || user.role !== 'business') return <Empty icon={<Store />} title="İşletme hesabı gerekli" text="Bu panel işletme hesaplarına özeldir. Demo: isletme@kampus.plus / demo123" action={<Link to="/giris?r=/isletme-paneli" className="btn-primary">Giriş yap</Link>} />
  const b = db.businesses.find(x => x.id === user.businessId)
  if (!b) return null
  const list = db.orders.filter(o => o.businessId === b.id)
  const done = list.filter(o => o.status === 'tamamlandı')
  const gross = done.reduce((a, o) => a + o.subtotal, 0)
  const net = gross * (1 - db.settings.businessCommission / 100)
  return (
    <div className="space-y-5">
      <PageHeader title={`${b.name} paneli`} sub="Siparişleri yönet" right={<button className={b.open ? 'btn-green' : 'btn-danger'} onClick={() => { update(d => { const x = d.businesses.find(y => y.id === b.id); if (x) x.open = !x.open }); toast(b.open ? 'İşletme kapatıldı' : 'İşletme açıldı') }}>{b.open ? 'Açık' : 'Kapalı'}</button>} />
      <section className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[['Bekleyen', list.filter(o => o.status === 'aktif' && o.step === 0).length], ['Aktif', list.filter(o => o.status === 'aktif').length], ['Tamamlanan', done.length], [`Net ciro (%${db.settings.businessCommission} kom.)`, tl(net)]].map(([l, v]) => <div key={l as string} className="card p-4"><p className="text-2xl font-extrabold">{v}</p><p className="text-xs font-semibold text-slate-500">{l}</p></div>)}
      </section>
      {list.length ? <div className="space-y-3">{list.map(o => (
        <div key={o.id} className="card p-4 flex flex-wrap items-center gap-3">
          <div className="flex-1 min-w-[200px]"><p className="font-bold">#{o.id.slice(-6).toUpperCase()} · {tl(o.subtotal)}</p><p className="text-sm text-slate-500">{o.items.map(i => `${i.qty}× ${i.name}`).join(', ')}</p></div>
          <OrderStatusBadge o={o} />
          {o.status === 'aktif' && o.step === 0 && <><button className="btn-green h-10" onClick={() => orders.setStep(o.id, 1)}><Check className="w-4 h-4" />Kabul et</button><button className="btn-danger h-10" onClick={() => { orders.reject(o.id); toast('Sipariş reddedildi, iade simüle edildi', 'info') }}><XIcon className="w-4 h-4" />Reddet</button></>}
          {o.status === 'aktif' && o.step === 1 && <button className="btn-primary h-10" onClick={() => orders.setStep(o.id, 2)}>Hazırlanıyor</button>}
          {o.status === 'aktif' && o.step === 2 && <button className="btn-primary h-10" onClick={() => orders.setStep(o.id, 3)}>Hazır, kurye çağır</button>}
        </div>
      ))}</div> : <Empty icon={<Receipt />} title="Henüz sipariş yok" text="Öğrenci hesabıyla bu işletmeden sipariş verdiğinde burada görünecek." />}
      <DemoNote>Menü ve profil düzenleme yönetici panelinde. Ciro ve komisyon simülasyondur.</DemoNote>
    </div>
  )
}
