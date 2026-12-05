import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Bike, Check, CircleCheck, ClipboardList, Clock, MapPin, Plus, ScanLine, TriangleAlert, Wallet, Star, Package, Navigation, PartyPopper } from 'lucide-react'
import { useStore } from '../services/store'
import { TASK_CATEGORIES } from '../data/seed'
import { ORDER_STEPS, type Task } from '../data/types'
import { taskTotals, tl } from '../services/pricing'
import { TaskCard, TaskStatusBadge } from '../components/cards'
import { Avatar, DemoNote, Empty, PageHeader, QR, Row, Sheet, StarInput, timeAgo, useRequireAuth } from '../components/ui'
import { ChatSheet, DisputeSheet } from './Orders'

export function Tasks() {
  const { db, user } = useStore()
  const need = useRequireAuth()
  const nav = useNavigate()
  const [cat, setCat] = useState('')
  const [tab, setTab] = useState<'open' | 'mine' | 'taken'>('open')
  const list = db.tasks.filter(t => {
    if (tab === 'open') return t.status === 'açık' && (!cat || t.category === cat)
    if (tab === 'mine') return t.ownerId === user?.id
    return t.courierId === user?.id
  })
  return (
    <div className="space-y-5">
      <PageHeader title="Görev pazarı" sub="Öğrenciden öğrenciye küçük işler" right={<button className="btn-green" onClick={() => need('/gorev/yeni', 'Görev yayınlamak için giriş yap.') && nav('/gorev/yeni')}><Plus className="w-5 h-5" /><span className="hidden sm:inline">Görev ver</span></button>} />
      <div className="grid grid-cols-3 gap-1 bg-white rounded-2xl p-1 card">
        {([['open', 'Açık görevler'], ['mine', 'Verdiğim'], ['taken', 'Üstlendiğim']] as const).map(([k, l]) => (
          <button key={k} onClick={() => (k === 'open' || need('/gorevler', 'Görevlerini görmek için giriş yap.')) && setTab(k)} className={`h-10 rounded-xl text-sm font-bold ${tab === k ? 'bg-navy-900 text-white' : 'text-slate-600'}`}>{l}</button>
        ))}
      </div>
      {tab === 'open' && <div className="scroll-x">
        <button onClick={() => setCat('')} className={`chip ${!cat ? 'bg-navy-900 text-white border-navy-900' : 'bg-white border-slate-200'}`}>Tümü</button>
        {TASK_CATEGORIES.map(c => <button key={c} onClick={() => setCat(c === cat ? '' : c)} className={`chip ${cat === c ? 'bg-navy-900 text-white border-navy-900' : 'bg-white border-slate-200'}`}>{c}</button>)}
      </div>}
      {list.length ? <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">{list.map(t => <TaskCard key={t.id} t={t} />)}</div>
        : <Empty icon={<ClipboardList />} title={tab === 'open' ? 'Şu an açık görev yok' : 'Burada henüz görev yok'} text={tab === 'taken' ? 'Açık görevlerden birini kabul ederek kazanmaya başla.' : 'İlk görevini yayınla, kampüsteki öğrenciler üstlensin.'} action={<button className="btn-primary" onClick={() => tab === 'taken' ? setTab('open') : need('/gorev/yeni') && nav('/gorev/yeni')}>{tab === 'taken' ? 'Açık görevler' : 'Görev ver'}</button>} />}
    </div>
  )
}

export function TaskNew() {
  const { db, tasks, toast } = useStore()
  const nav = useNavigate()
  const [f, setF] = useState({ title: '', description: '', category: TASK_CATEGORIES[0], from: '', to: '', itemPrice: 0, courierFee: 30, deadline: '1 saat içinde' })
  const [confirm, setConfirm] = useState<string | null>(null)
  const t = taskTotals(f.itemPrice || 0, f.courierFee || 0, db.settings)
  const set = (k: keyof typeof f, v: string | number) => setF(x => ({ ...x, [k]: v }))
  const valid = f.title.trim().length >= 3 && f.from.trim() && f.to.trim() && f.courierFee >= 10
  return (
    <div className="grid lg:grid-cols-[1fr_360px] gap-6 items-start">
      <form className="card p-5 md:p-6 space-y-4" onSubmit={e => { e.preventDefault(); if (!valid) return; const id = tasks.create({ ...f, title: f.title.trim(), itemPrice: Number(f.itemPrice) || 0, courierFee: Number(f.courierFee) }); setConfirm(id) }}>
        <PageHeader title="Yeni görev" sub="Ne lazım? Kampüste biri getirsin." />
        <div><label className="label" htmlFor="tt">Görev başlığı</label><input id="tt" className="input" maxLength={70} value={f.title} onChange={e => set('title', e.target.value)} placeholder="Örn. Break Zone'dan bana bir kahve getir" /></div>
        <div><label className="label">Kategori</label><div className="flex flex-wrap gap-2">{TASK_CATEGORIES.map(c => <button type="button" key={c} onClick={() => set('category', c)} className={`chip ${f.category === c ? 'bg-navy-900 text-white border-navy-900' : 'bg-white border-slate-200'}`}>{c}</button>)}</div></div>
        <div><label className="label" htmlFor="td">Açıklama</label><textarea id="td" className="input h-24 py-2.5" value={f.description} onChange={e => set('description', e.target.value)} placeholder="Boyut, marka, notlar…" /></div>
        <div className="grid sm:grid-cols-2 gap-3">
          <div><label className="label" htmlFor="tf">Alınacak yer</label><input id="tf" className="input" value={f.from} onChange={e => set('from', e.target.value)} placeholder="Break Zone" list="places" /></div>
          <div><label className="label" htmlFor="tto">Teslim edilecek yer</label><input id="tto" className="input" value={f.to} onChange={e => set('to', e.target.value)} placeholder="Yurt 2, Oda 214" list="places" /></div>
          <datalist id="places">{db.mapPoints.map(p => <option key={p.id} value={p.name} />)}</datalist>
        </div>
        <div className="grid sm:grid-cols-3 gap-3">
          <div><label className="label" htmlFor="tp">Ürün bedeli (TL)</label><input id="tp" type="number" min={0} className="input" value={f.itemPrice || ''} onChange={e => set('itemPrice', Math.max(0, Number(e.target.value)))} placeholder="0" /></div>
          <div><label className="label" htmlFor="tc">Getirme ücreti (TL)</label><input id="tc" type="number" min={10} className="input" value={f.courierFee || ''} onChange={e => set('courierFee', Math.max(0, Number(e.target.value)))} /></div>
          <div><label className="label" htmlFor="tdl">Ne zamana?</label><select id="tdl" className="input" value={f.deadline} onChange={e => set('deadline', e.target.value)}>{['30 dk içinde', '1 saat içinde', 'Bugün', 'Yarın'].map(x => <option key={x}>{x}</option>)}</select></div>
        </div>
        {f.courierFee < 10 && <p className="text-sm text-red-600 font-semibold">Getirme ücreti en az 10 TL olmalı.</p>}
        <button className="btn-green w-full h-12" disabled={!valid}>Devam et · {tl(t.total)}</button>
      </form>
      <aside className="card p-5 lg:sticky lg:top-24">
        <h2 className="font-extrabold mb-2">Ödeme özeti</h2>
        <Row label="Ürün bedeli" value={tl(t.itemPrice)} /><Row label="Getirme ücreti (kuryeye)" value={tl(t.courierFee)} />
        <Row label={db.settings.taskFeeMode === 'percent' ? `Platform ücreti (%${db.settings.taskPercent})` : 'Platform ücreti (sabit)'} value={tl(t.platformFee)} />
        <div className="border-t border-slate-100 my-2" /><Row label="Toplam" value={tl(t.total)} strong />
        <p className="text-xs text-slate-500 mt-3">Ödeme, görev tamamlanıp sen teslimatı onaylayana kadar bloke tutulur. Kimse kabul etmezse tam iade edilir.</p>
        <div className="mt-2"><DemoNote>Ödemeler simüle edilir; para çekilmez.</DemoNote></div>
      </aside>
      <Sheet open={!!confirm} onClose={() => setConfirm(null)} title="Toplamı onayla">
        <Row label="Ürün bedeli" value={tl(t.itemPrice)} /><Row label="Getirme ücreti" value={tl(t.courierFee)} /><Row label="Platform ücreti" value={tl(t.platformFee)} />
        <div className="border-t border-slate-100 my-2" /><Row label="Ödenecek toplam" value={tl(t.total)} strong />
        <button className="btn-green w-full h-12 mt-4" onClick={() => { if (confirm) { tasks.pay(confirm); toast('Görev yayınlandı'); nav(`/gorev/${confirm}`, { replace: true }) } }}><Check className="w-5 h-5" />Onayla ve öde (simülasyon)</button>
        <p className="text-xs text-slate-500 mt-2 text-center">Görev şimdilik “ödeme bekliyor” olarak kaydedildi.</p>
      </Sheet>
    </div>
  )
}

const flow: Task['status'][] = ['açık', 'kabul edildi', 'ürün alındı', 'yolda', 'teslim edildi', 'tamamlandı']

export function TaskDetail() {
  const { id } = useParams()
  const { db, user, tasks, toast } = useStore()
  const need = useRequireAuth()
  const nav = useNavigate()
  const [dispute, setDispute] = useState(false)
  const [chat, setChat] = useState(false)
  const t = db.tasks.find(x => x.id === id)
  if (!t) return <Empty icon={<ClipboardList />} title="Görev bulunamadı" text="Bu görev kaldırılmış olabilir." action={<Link to="/gorevler" className="btn-primary">Görevler</Link>} />
  const owner = db.users.find(u => u.id === t.ownerId)
  const courier = db.users.find(u => u.id === t.courierId)
  const isOwner = user?.id === t.ownerId
  const isCourier = user?.id === t.courierId
  const idx = flow.indexOf(t.status)
  return (
    <div className="grid lg:grid-cols-[1fr_360px] gap-6 items-start">
      <div className="space-y-5">
        <PageHeader title={t.title} sub={`${t.category} · ${timeAgo(t.createdAt)}`} right={<TaskStatusBadge s={t.status} />} />
        <section className="card p-5 space-y-4">
          {t.description && <p className="text-slate-700">{t.description}</p>}
          <div className="grid sm:grid-cols-2 gap-3">
            <div className="rounded-2xl bg-accent-light p-4"><p className="text-xs font-bold text-accent">Alınacak yer</p><p className="font-bold flex items-center gap-1.5 mt-1"><MapPin className="w-4 h-4" />{t.from}</p></div>
            <div className="rounded-2xl bg-brand-light p-4"><p className="text-xs font-bold text-brand-dark">Teslim edilecek yer</p><p className="font-bold flex items-center gap-1.5 mt-1"><Navigation className="w-4 h-4" />{t.to}</p></div>
          </div>
          <p className="text-sm text-slate-600 flex items-center gap-1.5"><Clock className="w-4 h-4" />{t.deadline}</p>
          {owner && <div className="flex items-center gap-3 pt-3 border-t border-slate-100"><Avatar name={owner.name} hue={owner.avatarHue} /><div><p className="text-xs text-slate-500">Görevi veren</p><p className="font-bold">{owner.name} <span className="text-sm text-slate-500 font-semibold">★ {owner.rating.toFixed(1)}</span></p></div></div>}
        </section>

        {t.status !== 'iptal' && t.status !== 'ödeme bekliyor' && (
          <section className="card p-5">
            <h2 className="font-extrabold mb-4">Görev akışı</h2>
            <div className="flex items-center">
              {flow.map((s, i) => (
                <div key={s} className="flex-1 flex flex-col items-center relative">
                  {i > 0 && <span className={`absolute right-1/2 top-4 w-full h-0.5 ${i <= idx ? 'bg-brand' : 'bg-slate-200'}`} />}
                  <span className={`relative z-[1] w-8 h-8 rounded-full grid place-items-center text-xs font-bold ${i < idx || t.status === 'tamamlandı' ? 'bg-brand text-white' : i === idx ? 'bg-navy-900 text-white pulse' : 'bg-slate-100 text-slate-400'}`}>{i < idx || t.status === 'tamamlandı' ? <Check className="w-4 h-4" /> : i + 1}</span>
                  <span className="text-[10px] sm:text-xs font-semibold mt-1.5 text-center leading-tight">{s}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Görevi veren: QR ve onay */}
        {isOwner && t.status === 'yolda' && (
          <section className="card p-5 border-2 border-brand flex flex-col md:flex-row items-center gap-5">
            <div className="p-3 bg-white rounded-2xl border border-slate-100"><QR text={t.delivery.token} size={170} /></div>
            <div className="text-center md:text-left"><h2 className="text-xl font-extrabold">Teslimat kodun</h2><p className="text-sm text-slate-600">Kurye geldiğinde QR’ı okutsun. Yedek kod:</p><p className="text-3xl font-extrabold tracking-[.3em] mt-1">{t.delivery.code}</p></div>
          </section>
        )}
        {isOwner && t.status === 'teslim edildi' && (
          <section className="card p-5 text-center">
            <CircleCheck className="w-12 h-12 text-brand mx-auto" /><h2 className="text-xl font-extrabold mt-2">Kurye kodu doğruladı</h2>
            <div className="grid sm:grid-cols-2 gap-2 mt-4"><button className="btn-green h-12" onClick={() => { tasks.confirm(t.id); toast('Görev tamamlandı') }}><Check className="w-5 h-5" />Ürünü eksiksiz teslim aldım</button><button className="btn-danger h-12" onClick={() => setDispute(true)}><TriangleAlert className="w-5 h-5" />Sorun var</button></div>
          </section>
        )}
        {t.status === 'tamamlandı' && (
          <section className="card p-5 text-center">
            <PartyPopper className="w-12 h-12 text-brand mx-auto" /><h2 className="text-xl font-extrabold mt-2">Görev tamamlandı</h2>
            <p className="text-sm text-slate-600">Kurye kazancı {tl(t.courierFee)} · ödeme dağıtımı simüle edildi.</p>
            {t.dispute && <p className="text-sm text-slate-600 mt-1">İtiraz: {t.dispute.reason}{t.dispute.refund ? ` · ${tl(t.dispute.refund)} kısmi iade (simülasyon)` : ''}</p>}
            {isOwner && (t.rating ? <p className="mt-2 font-semibold">Kuryeye puanın: {'★'.repeat(t.rating)}</p> : <div className="mt-3 flex flex-col items-center"><p className="font-semibold">Kuryeyi değerlendir</p><StarInput value={0} onChange={n => { tasks.rate(t.id, n); toast('Teşekkürler!') }} /></div>)}
          </section>
        )}
      </div>

      <aside className="space-y-4 lg:sticky lg:top-24">
        <section className="card p-5">
          <Row label="Ürün bedeli" value={tl(t.itemPrice)} /><Row label="Platform ücreti" value={tl(t.platformFee)} /><Row label="Toplam ödeme" value={tl(t.total)} strong />
          <div className="mt-3 rounded-2xl bg-brand-light p-4 flex items-center justify-between"><span className="font-bold text-brand-dark flex items-center gap-1.5"><Wallet className="w-5 h-5" />Kurye kazancı</span><span className="text-2xl font-extrabold text-brand-dark">{tl(t.courierFee)}</span></div>

          {!isOwner && !isCourier && t.status === 'açık' && (
            <button className="btn-primary w-full h-12 mt-4" onClick={() => { if (!need(`/gorev/${t.id}`, 'Görev kabul etmek için giriş yap.')) return; const r = tasks.accept(t.id); if (r.ok) toast('Görevi üstlendin! Artık bu görevin kuryesisin.'); else toast(r.error, 'err') }}><Bike className="w-5 h-5" />Görevi kabul et</button>
          )}
          {isOwner && t.status === 'ödeme bekliyor' && <button className="btn-green w-full mt-4" onClick={() => { tasks.pay(t.id); toast('Görev yayınlandı') }}>Ödemeyi tamamla (simülasyon)</button>}
          {isCourier && t.status === 'kabul edildi' && <button className="btn-primary w-full mt-4" onClick={() => tasks.advance(t.id)}><Package className="w-5 h-5" />Ürünü aldım</button>}
          {isCourier && t.status === 'ürün alındı' && <button className="btn-primary w-full mt-4" onClick={() => tasks.advance(t.id)}><Navigation className="w-5 h-5" />Yola çıktım</button>}
          {isCourier && t.status === 'yolda' && <Link to={`/tara?type=task&id=${t.id}`} className="btn-green w-full mt-4"><ScanLine className="w-5 h-5" />Müşterinin QR kodunu tara</Link>}
          {isOwner && t.status === 'yolda' && <Link to={`/tara?type=task&id=${t.id}`} className="btn-ghost w-full mt-2 text-sm"><ScanLine className="w-4 h-4" />Demo: kurye ekranında tara</Link>}
          {(isOwner || isCourier) && courier && t.status !== 'tamamlandı' && t.status !== 'iptal' && (
            <div className="flex items-center gap-3 mt-4 pt-4 border-t border-slate-100"><Avatar name={courier.name} hue={courier.avatarHue} /><div className="flex-1"><p className="text-xs text-slate-500">Kurye</p><p className="font-bold">{courier.name}</p></div><button className="btn-ghost h-10" onClick={() => setChat(true)}>Mesaj</button></div>
          )}
        </section>
        {(isOwner || isCourier) && !['tamamlandı', 'iptal', 'teslim edildi'].includes(t.status) && (
          <section className="card p-5 grid gap-2">
            {isOwner && <button className="btn-danger" onClick={() => { tasks.cancel(t.id); toast(t.status === 'açık' ? 'İptal edildi, tam iade simüle edildi' : 'İptal talebi oluşturuldu', 'info') }}>{t.status === 'açık' || t.status === 'ödeme bekliyor' ? 'Görevi iptal et (tam iade)' : 'İptal talebi oluştur'}</button>}
            {isCourier && <button className="btn-danger" onClick={() => { tasks.drop(t.id); toast('Görevi bıraktın, yeni kurye aranıyor', 'info'); nav('/kurye') }}>Görevi bırak</button>}
            <Link to={`/destek?ref=${t.id}`} className="btn-ghost">Destek al</Link>
          </section>
        )}
        {t.status === 'iptal' && <div className="card p-4 bg-red-50 text-red-700 font-semibold">Bu görev iptal edildi.</div>}
        <DemoNote>Ödeme ve kazanç dağıtımı yalnızca simüle edilir.</DemoNote>
      </aside>
      <DisputeSheet open={dispute} onClose={() => setDispute(false)} max={t.itemPrice} onSubmit={(r, d) => { tasks.dispute(t.id, r, d); toast('İtirazın alındı'); setDispute(false) }} />
      <ChatSheet open={chat} onClose={() => setChat(false)} name={isOwner ? courier?.name ?? '' : owner?.name ?? ''} />
    </div>
  )
}

export function Courier() {
  const { db, user, orders, toast } = useStore()
  if (!user) return null
  const myTasks = db.tasks.filter(t => t.courierId === user.id)
  const done = myTasks.filter(t => t.status === 'tamamlandı')
  const myOrders = db.orders.filter(o => o.courier?.id === user.id)
  const earnings = done.reduce((a, t) => a + t.courierFee, 0) + myOrders.filter(o => o.status === 'tamamlandı').reduce((a, o) => a + o.deliveryFee, 0)
  const ratings = done.filter(t => t.rating).map(t => t.rating!)
  const avg = ratings.length ? ratings.reduce((a, b) => a + b, 0) / ratings.length : user.rating
  const activeTasks = myTasks.filter(t => !['tamamlandı', 'iptal'].includes(t.status))
  const activeOrders = myOrders.filter(o => o.status === 'aktif')
  const waiting = db.orders.filter(o => o.status === 'aktif' && o.step === 3 && o.userId !== user.id)
  return (
    <div className="space-y-6">
      <PageHeader title="Kurye paneli" sub="Tek hesap: hem müşteri hem kurye" />
      <section className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[['Tamamlanan görev', String(done.length + myOrders.filter(o => o.status === 'tamamlandı').length), Check], ['Ortalama puan', avg.toFixed(1), Star], ['Toplam kazanç', tl(earnings), Wallet], ['Aktif iş', String(activeTasks.length + activeOrders.length), Bike]].map(([l, v, I]) => {
          const Icon = I as typeof Check
          return <div key={l as string} className="card p-4"><Icon className="w-5 h-5 text-brand-dark" /><p className="text-2xl font-extrabold mt-2 tabular-nums">{v as string}</p><p className="text-xs font-semibold text-slate-500">{l as string}</p></div>
        })}
      </section>
      <DemoNote>Kazançlar simülasyondur; gerçek ödeme altyapısı bağlandığında hesabına aktarılacak.</DemoNote>

      <section>
        <h2 className="text-lg font-extrabold mb-3">Aktif işlerin</h2>
        {!activeTasks.length && !activeOrders.length && <p className="text-slate-500 text-sm">Şu an aktif işin yok. Aşağıdan sipariş ya da görev üstlen.</p>}
        <div className="grid md:grid-cols-2 gap-3">
          {activeOrders.map(o => {
            const b = db.businesses.find(x => x.id === o.businessId)
            const cust = db.users.find(u => u.id === o.userId)
            return (
              <div key={o.id} className="card p-4 space-y-3">
                <div className="flex justify-between gap-2"><div><p className="font-extrabold">{b?.name} siparişi</p><p className="text-sm text-slate-500">{cust?.name} · {o.address}</p></div><span className="font-extrabold text-brand-dark whitespace-nowrap">{tl(o.deliveryFee)}</span></div>
                <p className="text-sm font-semibold">{ORDER_STEPS[o.step]}</p>
                {o.step === 4 && <button className="btn-primary w-full" onClick={() => orders.setStep(o.id, 5)}>İşletmeye vardım, teslim alıyorum</button>}
                {o.step === 5 && <button className="btn-primary w-full" onClick={() => orders.setStep(o.id, 6)}>Teslim aldım, yola çıktım</button>}
                {o.step === 6 && !o.delivery.scannedAt && <Link to={`/tara?type=order&id=${o.id}`} className="btn-green w-full"><ScanLine className="w-5 h-5" />QR kodu tara</Link>}
                {o.delivery.scannedAt && <p className="text-sm text-brand-dark font-semibold">Kod doğrulandı · müşteri onayı bekleniyor</p>}
              </div>
            )
          })}
          {activeTasks.map(t => <TaskCard key={t.id} t={t} />)}
        </div>
      </section>

      <section>
        <h2 className="text-lg font-extrabold mb-3">Kurye bekleyen restoran siparişleri</h2>
        {waiting.length ? <div className="grid md:grid-cols-2 gap-3">{waiting.map(o => {
          const b = db.businesses.find(x => x.id === o.businessId)
          return (
            <div key={o.id} className="card p-4 flex items-center gap-3">
              <div className="flex-1"><p className="font-extrabold">{b?.name} → {o.address}</p><p className="text-sm text-slate-500">{o.items.length} kalem · teslimat ücreti {tl(o.deliveryFee)}</p></div>
              <button className="btn-green" onClick={() => { orders.setStep(o.id, 4, user); toast('Siparişi üstlendin') }}>Üstlen</button>
            </div>
          )
        })}</div> : <p className="text-sm text-slate-500">Şu an kurye bekleyen sipariş yok. (Demo: başka bir hesapla sipariş verip “Kurye aranıyor” aşamasına getirdiğinde burada görünür.)</p>}
      </section>

      <section>
        <div className="flex items-center justify-between mb-3"><h2 className="text-lg font-extrabold">Açık öğrenci görevleri</h2><Link to="/gorevler" className="text-sm font-bold text-brand-dark">Tümü</Link></div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">{db.tasks.filter(t => t.status === 'açık' && t.ownerId !== user.id).slice(0, 6).map(t => <TaskCard key={t.id} t={t} />)}</div>
      </section>
    </div>
  )
}
