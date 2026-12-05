import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import {
  Bike, Check, ChefHat, CircleCheck, ClipboardCheck, CreditCard, LifeBuoy, MapPin, MessageCircle, Minus, PackageCheck, Phone, Plus, Receipt, ScanLine,
  Search, ShoppingBag, Store, Trash2, TriangleAlert, Banknote, Navigation, Hand, KeyRound,
} from 'lucide-react'
import { useStore } from '../services/store'
import { ORDER_STEPS, type Order } from '../data/types'
import { cartTotals, refundPercentForOrder, tl } from '../services/pricing'
import { Avatar, Badge, DemoNote, Empty, Img, PageHeader, QR, Row, Sheet, StarInput, timeAgo, useRequireAuth } from '../components/ui'

export function Cart() {
  const { db, cart, cartApi } = useStore()
  const need = useRequireAuth()
  const nav = useNavigate()
  if (!cart.length) return (<><PageHeader title="Sepetim" /><Empty icon={<ShoppingBag />} title="Sepetin boş" text="Restoranlardan ve marketlerden ürün ekleyerek başla. Giriş yapmadan da sepet oluşturabilirsin." action={<div className="flex gap-2"><Link to="/yemek" className="btn-primary">Yemek</Link><Link to="/market" className="btn-ghost">Market</Link></div>} /></>)
  const biz = db.businesses.find(b => b.id === cart[0].businessId)!
  const t = cartTotals(cart, biz.deliveryFee, db.settings.foodPlatformFee)
  const short = biz.minOrder - t.subtotal
  return (
    <div className="grid lg:grid-cols-[1fr_380px] gap-6 items-start">
      <div>
        <PageHeader title="Sepetim" sub={biz.name} right={<button className="btn-danger h-10 text-sm" onClick={() => cartApi.clear()}><Trash2 className="w-4 h-4" />Temizle</button>} />
        <div className="card divide-y divide-slate-100">
          {cart.map(i => (
            <div key={i.key} className="p-4 flex gap-3">
              <Img k={i.image} alt={i.name} className="w-20 h-20 rounded-xl shrink-0" w={200} />
              <div className="flex-1 min-w-0">
                <p className="font-bold">{i.name}</p>
                {i.choices.length > 0 && <p className="text-xs text-slate-500 line-clamp-2">{i.choices.join(' · ')}</p>}
                {i.note && <p className="text-xs text-slate-500 italic">Not: {i.note}</p>}
                <div className="flex items-center justify-between mt-2">
                  <div className="flex items-center bg-slate-100 rounded-xl h-9">
                    <button aria-label="Azalt" className="w-9 h-9 grid place-items-center" onClick={() => cartApi.setQty(i.key, i.qty - 1)}>{i.qty === 1 ? <Trash2 className="w-4 h-4 text-red-500" /> : <Minus className="w-4 h-4" />}</button>
                    <span className="w-7 text-center font-extrabold">{i.qty}</span>
                    <button aria-label="Arttır" className="w-9 h-9 grid place-items-center" onClick={() => cartApi.setQty(i.key, i.qty + 1)}><Plus className="w-4 h-4" /></button>
                  </div>
                  <span className="font-extrabold whitespace-nowrap">{tl(i.unitPrice * i.qty)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
        <Link to={`/isletme/${biz.id}`} className="inline-flex mt-3 text-sm font-bold text-brand-dark"><Plus className="w-4 h-4" />Ürün eklemeye devam et</Link>
      </div>
      <aside className="card p-5 lg:sticky lg:top-24">
        <h2 className="font-extrabold text-lg mb-2">Sipariş özeti</h2>
        <Row label="Ara toplam" value={tl(t.subtotal)} />
        <Row label="Teslimat ücreti" value={tl(t.deliveryFee)} />
        <Row label="Platform ücreti" value={tl(t.platformFee)} />
        <div className="border-t border-slate-100 my-2" />
        <Row label="Genel toplam" value={tl(t.total)} strong />
        {short > 0 && <p className="mt-3 text-sm bg-accent-light text-accent font-semibold rounded-xl p-3">Minimum sipariş tutarı {tl(biz.minOrder)}. {tl(short)} daha ekle.</p>}
        <button className="btn-green w-full h-12 mt-4" disabled={short > 0} onClick={() => { if (need('/odeme', 'Siparişi tamamlamak için giriş yap. Sepetin korunuyor.')) nav('/odeme') }}>Siparişi tamamla</button>
        <DemoNote>Gerçek ödeme alınmaz; ödeme adımları simüle edilir.</DemoNote>
      </aside>
    </div>
  )
}

export function Checkout() {
  const { db, user, cart, orders, toast, misc } = useStore()
  const nav = useNavigate()
  const [addr, setAddr] = useState(user?.addresses[0] ?? '')
  const [custom, setCustom] = useState('')
  const [pay, setPay] = useState('Kart (demo)')
  if (!user) return null
  if (!cart.length) return <Empty icon={<ShoppingBag />} title="Sepetin boş" text="Ödeme için önce ürün ekle." action={<Link to="/" className="btn-primary">Keşfet</Link>} />
  const biz = db.businesses.find(b => b.id === cart[0].businessId)!
  const t = cartTotals(cart, biz.deliveryFee, db.settings.foodPlatformFee)
  const address = addr === '__new' ? custom.trim() : addr
  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <PageHeader title="Ödeme" sub={`${biz.name} · ${cart.length} kalem`} />
      <section className="card p-5">
        <h2 className="font-extrabold mb-3 flex items-center gap-2"><MapPin className="w-5 h-5 text-accent" />Teslimat adresi</h2>
        <div className="grid gap-2">
          {[...user.addresses, '__new'].map(a => (
            <label key={a} className={`flex items-center gap-3 rounded-xl border px-3.5 min-h-12 py-2 cursor-pointer ${addr === a ? 'border-brand bg-brand-light/40' : 'border-slate-200'}`}>
              <input type="radio" name="addr" checked={addr === a} onChange={() => setAddr(a)} className="accent-[#16c172]" />
              <span className="font-semibold text-sm">{a === '__new' ? 'Yeni adres' : a}</span>
            </label>
          ))}
          {addr === '__new' && <input className="input" placeholder="Örn. Yurt 2, Oda 214" value={custom} onChange={e => setCustom(e.target.value)} />}
        </div>
      </section>
      <section className="card p-5">
        <h2 className="font-extrabold mb-3 flex items-center gap-2"><CreditCard className="w-5 h-5 text-accent" />Ödeme yöntemi</h2>
        {[['Kart (demo)', CreditCard, 'Kart bilgisi istenmez, ödeme simüle edilir.'], ['Kapıda nakit (demo)', Banknote, 'Teslimatta ödeme senaryosu.']].map(([l, I, d]) => {
          const Icon = I as typeof CreditCard
          return (
            <label key={l as string} className={`flex items-center gap-3 rounded-xl border px-3.5 py-3 mb-2 cursor-pointer ${pay === l ? 'border-brand bg-brand-light/40' : 'border-slate-200'}`}>
              <input type="radio" name="pay" checked={pay === l} onChange={() => setPay(l as string)} className="accent-[#16c172]" />
              <Icon className="w-5 h-5" /><span><b className="text-sm">{l as string}</b><span className="block text-xs text-slate-500">{d as string}</span></span>
            </label>
          )
        })}
      </section>
      <section className="card p-5">
        <Row label="Ara toplam" value={tl(t.subtotal)} /><Row label="Teslimat ücreti" value={tl(t.deliveryFee)} /><Row label="Platform ücreti" value={tl(t.platformFee)} />
        <div className="border-t border-slate-100 my-2" /><Row label="Ödenecek tutar" value={tl(t.total)} strong />
        <button className="btn-green w-full h-12 mt-4" disabled={!address} onClick={() => {
          if (addr === '__new' && !user.addresses.includes(address)) misc.updateUser({ addresses: [...user.addresses, address] })
          const id = orders.place(address, pay)
          if (id) { toast('Sipariş oluşturuldu'); nav(`/siparis/${id}`, { replace: true }) }
        }}>Siparişi onayla · {tl(t.total)}</button>
        <div className="mt-3"><DemoNote>Bu bir demo. Hiçbir karttan para çekilmez; ödeme durumu “simülasyon” olarak işaretlenir.</DemoNote></div>
      </section>
    </div>
  )
}

const stepIcons = [Receipt, Store, ChefHat, Search, Bike, Hand, Navigation, PackageCheck]

export function OrderStatusBadge({ o }: { o: Order }) {
  if (o.status === 'iptal') return <Badge tone="red">İptal</Badge>
  if (o.status === 'tamamlandı') return <Badge tone="slate">Teslim edildi</Badge>
  return <Badge tone="green">{ORDER_STEPS[o.step]}</Badge>
}

export function OrderTrack() {
  const { id } = useParams()
  const { db, user, orders, toast } = useStore()
  const [chat, setChat] = useState(false)
  const [call, setCall] = useState(false)
  const [cancel, setCancel] = useState(false)
  const [dispute, setDispute] = useState(false)
  const o = db.orders.find(x => x.id === id)
  if (!o || !user || (o.userId !== user.id && user.role === 'student' && o.courier?.id !== user.id)) return <Empty icon={<Receipt />} title="Sipariş bulunamadı" text="Bu siparişi görüntüleme yetkin yok veya sipariş silinmiş." action={<Link to="/siparisler" className="btn-primary">Siparişlerim</Link>} />
  const biz = db.businesses.find(b => b.id === o.businessId)
  const active = o.status === 'aktif'
  const waitingConfirm = active && !!o.delivery.scannedAt
  return (
    <div className="grid lg:grid-cols-[1fr_380px] gap-6 items-start">
      <div className="space-y-5">
        <PageHeader title={biz?.name ?? 'Sipariş'} sub={`#${o.id.slice(-6).toUpperCase()} · ${timeAgo(o.createdAt)}`} right={<OrderStatusBadge o={o} />} />
        {o.status === 'iptal' && <div className="card p-4 bg-red-50 text-red-700 font-semibold">Sipariş iptal edildi: {o.cancelReason}. Ödeme durumu: {o.payment}.</div>}

        {active && o.step >= 6 && (
          <section className="card p-5 md:p-6 border-2 border-brand">
            {!waitingConfirm ? (
              <div className="flex flex-col md:flex-row items-center gap-5">
                <div className="p-3 bg-white rounded-2xl shadow-inner border border-slate-100"><QR text={o.delivery.token} size={180} /></div>
                <div className="text-center md:text-left">
                  <h2 className="text-xl font-extrabold">Teslimat kodun</h2>
                  <p className="text-slate-600 text-sm mt-1">Kurye geldiğinde bu QR kodu okutsun. Kod tek kullanımlıktır.</p>
                  <p className="mt-3 text-xs font-semibold text-slate-500">Yedek 6 haneli kod</p>
                  <p className="text-3xl font-extrabold tracking-[.3em] tabular-nums">{o.delivery.code}</p>
                  <Link to={`/tara?type=order&id=${o.id}`} className="btn-ghost mt-3 text-sm"><ScanLine className="w-4 h-4" />Demo: kurye ekranında tara</Link>
                </div>
              </div>
            ) : (
              <div className="text-center">
                <CircleCheck className="w-12 h-12 text-brand mx-auto" />
                <h2 className="text-xl font-extrabold mt-2">Kurye kodunu doğruladı</h2>
                <p className="text-slate-600 mt-1">Ürünlerini kontrol et ve teslimatı onayla.</p>
                <div className="grid sm:grid-cols-2 gap-2 mt-4">
                  <button className="btn-green h-12" onClick={() => { orders.confirm(o.id); toast('Teslimat onaylandı. Afiyet olsun!') }}><Check className="w-5 h-5" />Ürünü eksiksiz teslim aldım</button>
                  <button className="btn-danger h-12" onClick={() => setDispute(true)}><TriangleAlert className="w-5 h-5" />Yanlış / eksik ürün</button>
                </div>
              </div>
            )}
          </section>
        )}

        {o.status === 'tamamlandı' && (
          <section className="card p-5 text-center">
            <PackageCheck className="w-12 h-12 text-brand mx-auto" />
            <h2 className="text-xl font-extrabold mt-2">Sipariş teslim edildi</h2>
            {o.dispute && <p className="text-sm text-slate-600 mt-1">İtiraz: {o.dispute.reason}{o.dispute.refund ? ` · ${tl(o.dispute.refund)} kısmi iade (simülasyon)` : ''}</p>}
            {o.userId === user.id && (o.rating ? <p className="mt-2 font-semibold">Puanın: {'★'.repeat(o.rating)}</p> : <div className="mt-3 flex flex-col items-center gap-1"><p className="font-semibold">Siparişini değerlendir</p><StarInput value={0} onChange={n => { orders.rate(o.id, n); toast('Değerlendirmen için teşekkürler!') }} /></div>)}
          </section>
        )}

        <section className="card p-5">
          <h2 className="font-extrabold mb-4">Sipariş durumu</h2>
          <ol className="relative">
            {ORDER_STEPS.map((s, i) => {
              const done = o.step > i || o.status === 'tamamlandı'
              const cur = o.step === i && active
              const Icon = stepIcons[i]
              const at = o.history.find(h => h.step === i)?.at
              return (
                <li key={s} className="flex gap-3 pb-4 last:pb-0 relative">
                  {i < ORDER_STEPS.length - 1 && <span className={`absolute left-[19px] top-10 bottom-0 w-0.5 ${done ? 'bg-brand' : 'bg-slate-200'}`} />}
                  <span className={`w-10 h-10 rounded-full grid place-items-center shrink-0 z-[1] ${done ? 'bg-brand text-white' : cur ? 'bg-navy-900 text-white pulse' : 'bg-slate-100 text-slate-400'}`}>{done ? <Check className="w-5 h-5" /> : <Icon className="w-5 h-5" />}</span>
                  <div className="pt-2"><p className={`font-bold text-sm ${!done && !cur ? 'text-slate-400' : ''}`}>{s}</p>{at && (done || cur) && <p className="text-xs text-slate-500">{new Date(at).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}</p>}</div>
                </li>
              )
            })}
          </ol>
          {active && o.step < 6 && o.userId === user.id && (
            <div className="mt-4 p-3 rounded-2xl bg-amber-50 border border-amber-200">
              <p className="text-sm font-semibold text-amber-900 mb-2">Demo kontrolü: işletme ve kurye adımlarını sen ilerletebilirsin.</p>
              <button className="btn-primary w-full" onClick={() => orders.setStep(o.id, o.step + 1)}>Sonraki aşama: {ORDER_STEPS[o.step + 1]}</button>
            </div>
          )}
        </section>
      </div>

      <aside className="space-y-4 lg:sticky lg:top-24">
        {o.courier && o.status !== 'iptal' && (
          <section className="card p-5">
            <h2 className="font-extrabold mb-3">Kuryen</h2>
            <div className="flex items-center gap-3">
              <Avatar name={o.courier.name} hue={o.courier.hue} size={52} />
              <div className="flex-1"><p className="font-bold">{o.courier.name}</p><p className="text-sm text-slate-500">★ {o.courier.rating.toFixed(1)} · {ORDER_STEPS[o.step]}</p></div>
            </div>
            {active && <div className="grid grid-cols-2 gap-2 mt-4">
              <button className="btn-ghost" onClick={() => setCall(true)}><Phone className="w-4 h-4" />Ara</button>
              <button className="btn-ghost" onClick={() => setChat(true)}><MessageCircle className="w-4 h-4" />Mesaj</button>
            </div>}
          </section>
        )}
        <section className="card p-5">
          <h2 className="font-extrabold mb-2">Sipariş detayı</h2>
          {o.items.map(i => <Row key={i.key} label={`${i.qty} × ${i.name}`} value={tl(i.unitPrice * i.qty)} />)}
          <div className="border-t border-slate-100 my-2" />
          <Row label="Teslimat" value={tl(o.deliveryFee)} /><Row label="Platform ücreti" value={tl(o.platformFee)} /><Row label="Toplam" value={tl(o.total)} strong />
          <p className="text-xs text-slate-500 mt-2 flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{o.address}</p>
          <p className="text-xs mt-1"><span className="font-semibold">Ödeme:</span> {o.payMethod} · <Badge tone="orange">{o.payment}</Badge></p>
        </section>
        {active && o.userId === user.id && (
          <section className="card p-5 grid gap-2">
            <button className="btn-danger" onClick={() => setCancel(true)}>Siparişi iptal et</button>
            <Link to={`/destek?ref=${o.id}`} className="btn-ghost"><LifeBuoy className="w-4 h-4" />Destek al</Link>
            {o.courier && o.step < 6 && <button className="text-xs font-semibold text-slate-500 hover:text-navy-900" onClick={() => { orders.courierDrop(o.id); toast('Demo: kurye görevi bıraktı, yeni kurye aranıyor', 'info') }}>Demo: kurye gelemiyor senaryosu</button>}
          </section>
        )}
      </aside>

      <Sheet open={call} onClose={() => setCall(false)} title="Kuryeyi ara">
        <p className="text-slate-600">Demo sürümünde gerçek arama yapılmaz. Gerçek sürümde numaralar gizli bir köprü hattıyla bağlanacak.</p>
        <p className="text-2xl font-extrabold mt-3">{o.courier?.phone}</p>
      </Sheet>
      <ChatSheet open={chat} onClose={() => setChat(false)} name={o.courier?.name ?? ''} />
      <Sheet open={cancel} onClose={() => setCancel(false)} title="Siparişi iptal et">
        <p className="text-slate-600">Mevcut aşama: <b>{ORDER_STEPS[o.step]}</b>. İade kuralına göre iade oranı <b>%{refundPercentForOrder(o.step, db.settings)}</b> ({tl(o.total * refundPercentForOrder(o.step, db.settings) / 100)}). İade yalnızca simüle edilir.</p>
        <div className="grid grid-cols-2 gap-2 mt-4"><button className="btn-ghost" onClick={() => setCancel(false)}>Vazgeç</button><button className="btn-danger" onClick={() => { const r = orders.cancel(o.id, 'Müşteri iptal etti'); toast(`İptal edildi. Simüle iade: ${tl(r)}`); setCancel(false) }}>İptal et</button></div>
      </Sheet>
      <DisputeSheet open={dispute} onClose={() => setDispute(false)} max={o.subtotal} onSubmit={(r, d, amt) => { orders.dispute(o.id, r, d, amt); toast('İtirazın alındı'); setDispute(false) }} />
    </div>
  )
}

export function ChatSheet({ open, onClose, name }: { open: boolean; onClose: () => void; name: string }) {
  const [msgs, setMsgs] = useState<{ me: boolean; t: string }[]>([{ me: false, t: `Merhaba, ben ${name}. Yoldayım!` }])
  const [v, setV] = useState('')
  const send = (t: string) => { if (!t.trim()) return; setMsgs(m => [...m, { me: true, t }]); setV(''); setTimeout(() => setMsgs(m => [...m, { me: false, t: 'Tamamdır, not aldım.' }]), 900) }
  return (
    <Sheet open={open} onClose={onClose} title={`${name} ile mesajlaşma`}>
      <div className="space-y-2 min-h-40 mb-3">{msgs.map((m, i) => <p key={i} className={`max-w-[80%] w-fit rounded-2xl px-3.5 py-2 text-sm ${m.me ? 'ml-auto bg-navy-900 text-white' : 'bg-slate-100'}`}>{m.t}</p>)}</div>
      <div className="flex flex-wrap gap-2 mb-3">{['Kapıdayım', 'Lobide bekliyorum', 'Zili çalmayın lütfen'].map(q => <button key={q} className="chip border-slate-200 h-8 text-xs" onClick={() => send(q)}>{q}</button>)}</div>
      <form className="flex gap-2" onSubmit={e => { e.preventDefault(); send(v) }}><input className="input" value={v} onChange={e => setV(e.target.value)} placeholder="Mesaj yaz" /><button className="btn-primary">Gönder</button></form>
      <div className="mt-3"><DemoNote>Mesajlar yalnızca bu ekranda simüle edilir.</DemoNote></div>
    </Sheet>
  )
}

export function DisputeSheet({ open, onClose, onSubmit, max }: { open: boolean; onClose: () => void; onSubmit: (reason: string, detail: string, amount: number) => void; max: number }) {
  const [reason, setReason] = useState('Eksik ürün')
  const [detail, setDetail] = useState('')
  const [amt, setAmt] = useState(0)
  return (
    <Sheet open={open} onClose={onClose} title="Sorun bildir">
      <div className="grid gap-2 mb-3">{['Eksik ürün', 'Yanlış ürün', 'Ürün hasarlı'].map(r => <label key={r} className={`flex items-center gap-3 rounded-xl border px-3.5 h-12 cursor-pointer ${reason === r ? 'border-brand bg-brand-light/40' : 'border-slate-200'}`}><input type="radio" checked={reason === r} onChange={() => setReason(r)} className="accent-[#16c172]" /><span className="font-semibold text-sm">{r}</span></label>)}</div>
      {reason === 'Eksik ürün' && <><label className="label" htmlFor="amt">Eksik ürünlerin tutarı (kısmi iade için)</label><input id="amt" type="number" min={0} max={max} className="input mb-3" value={amt || ''} onChange={e => setAmt(Math.min(max, Number(e.target.value)))} /></>}
      <label className="label" htmlFor="dd">Açıklama</label>
      <textarea id="dd" className="input h-24 py-2.5" value={detail} onChange={e => setDetail(e.target.value)} placeholder="Ne oldu? Kısaca anlat." />
      <button className="btn-primary w-full mt-4" disabled={!detail.trim()} onClick={() => onSubmit(reason, detail, amt)}>İtirazı gönder</button>
      <div className="mt-3"><DemoNote>Kısmi iade yalnızca simüle edilir; destek kaydı oluşturulur.</DemoNote></div>
    </Sheet>
  )
}

export function OrdersList() {
  const { db, user } = useStore()
  if (!user) return null
  const mine = db.orders.filter(o => o.userId === user.id)
  const active = mine.filter(o => o.status === 'aktif')
  const past = mine.filter(o => o.status !== 'aktif')
  const Card = ({ o }: { o: Order }) => {
    const b = db.businesses.find(x => x.id === o.businessId)
    return (
      <Link to={`/siparis/${o.id}`} className="card lift p-4 flex items-center gap-3">
        <Img k={b?.cover ?? ''} alt="" className="w-14 h-14 rounded-xl shrink-0" w={160} />
        <div className="flex-1 min-w-0"><p className="font-bold truncate">{b?.name}</p><p className="text-xs text-slate-500 truncate">{o.items.map(i => `${i.qty}× ${i.name}`).join(', ')}</p><p className="text-xs text-slate-400">{new Date(o.createdAt).toLocaleString('tr-TR', { dateStyle: 'medium', timeStyle: 'short' })}</p></div>
        <div className="text-right shrink-0"><p className="font-extrabold">{tl(o.total)}</p><OrderStatusBadge o={o} /></div>
      </Link>
    )
  }
  return (
    <div className="space-y-6 max-w-3xl">
      <PageHeader title="Siparişlerim" />
      {!mine.length && <Empty icon={<Receipt />} title="Henüz siparişin yok" text="İlk siparişini ver, burada takip et." action={<Link to="/yemek" className="btn-primary">Yemek siparişi ver</Link>} />}
      {active.length > 0 && <section className="space-y-2"><h2 className="font-extrabold">Aktif siparişler</h2>{active.map(o => <Card key={o.id} o={o} />)}</section>}
      {past.length > 0 && <section className="space-y-2"><h2 className="font-extrabold">Geçmiş</h2>{past.map(o => <Card key={o.id} o={o} />)}</section>}
    </div>
  )
}

/** Kurye tarafı QR tarama simülasyonu (sipariş veya görev). */
export function Scan() {
  const [sp] = useSearchParams()
  const type = sp.get('type') === 'task' ? 'task' : 'order'
  const id = sp.get('id') ?? ''
  const { db, orders, tasks, toast } = useStore()
  const nav = useNavigate()
  const [code, setCode] = useState('')
  const [scanning, setScanning] = useState(false)
  const [done, setDone] = useState(false)
  const [err, setErr] = useState('')
  const target = type === 'order' ? db.orders.find(o => o.id === id) : db.tasks.find(t => t.id === id)
  const verify = (c: string) => {
    const r = type === 'order' ? orders.verify(id, c) : tasks.verify(id, c)
    if (r.ok) { setDone(true); toast('Kod doğrulandı') } else setErr(r.error)
  }
  useEffect(() => {
    if (!scanning || !target) return
    const t = setTimeout(() => { setScanning(false); verify(target.delivery.token) }, 1800)
    return () => clearTimeout(t)
  }, [scanning])
  if (!target) return <Empty icon={<ScanLine />} title="Teslimat bulunamadı" text="Tarama için geçerli bir sipariş veya görev seçilmedi." action={<Link to="/kurye" className="btn-primary">Kurye paneli</Link>} />
  const back = type === 'order' ? `/siparis/${id}` : `/gorev/${id}`
  if (done) return (
    <div className="max-w-md mx-auto text-center card p-8 mt-6">
      <span className="w-20 h-20 rounded-full bg-brand text-white grid place-items-center mx-auto pulse"><ClipboardCheck className="w-10 h-10" /></span>
      <h1 className="text-2xl font-extrabold mt-4">Teslimat doğrulandı</h1>
      <p className="text-slate-600 mt-1">Kod tek kullanımlık olarak işaretlendi. Müşterinin “Ürünü eksiksiz teslim aldım” onayı bekleniyor.</p>
      <div className="grid gap-2 mt-5"><button className="btn-primary" onClick={() => nav(back)}>Müşteri ekranına git (demo)</button><Link to="/kurye" className="btn-ghost">Kurye paneline dön</Link></div>
    </div>
  )
  return (
    <div className="max-w-md mx-auto space-y-5">
      <PageHeader title="QR kodu tara" sub={type === 'order' ? `Sipariş #${id.slice(-6).toUpperCase()}` : `Görev: ${(target as { title: string }).title}`} />
      <div className="relative aspect-square rounded-3xl bg-navy-950 overflow-hidden grid place-items-center">
        <div className="absolute inset-10 border-2 border-white/30 rounded-3xl" />
        {[['top-8 left-8', 'border-t-4 border-l-4 rounded-tl-2xl'], ['top-8 right-8', 'border-t-4 border-r-4 rounded-tr-2xl'], ['bottom-8 left-8', 'border-b-4 border-l-4 rounded-bl-2xl'], ['bottom-8 right-8', 'border-b-4 border-r-4 rounded-br-2xl']].map(([p, b]) => <span key={p} className={`absolute w-12 h-12 border-brand ${p} ${b}`} />)}
        {scanning && <span className="scanline absolute left-10 right-10 h-0.5 bg-brand shadow-[0_0_16px_4px_rgba(22,193,114,.6)]" />}
        <p className="text-white/80 text-sm font-semibold px-10 text-center">{scanning ? 'Taranıyor…' : 'Müşterinin ekranındaki QR kodu çerçeveye hizala'}</p>
      </div>
      <button className="btn-green w-full h-12" disabled={scanning} onClick={() => { setErr(''); setScanning(true) }}><ScanLine className="w-5 h-5" />Taramayı başlat (simülasyon)</button>
      <form className="card p-4" onSubmit={e => { e.preventDefault(); setErr(''); verify(code) }}>
        <label className="label flex items-center gap-1.5" htmlFor="code"><KeyRound className="w-4 h-4" />QR okunmuyorsa 6 haneli kodu gir</label>
        <div className="flex gap-2"><input id="code" inputMode="numeric" maxLength={6} className="input tracking-[.3em] font-bold text-center" value={code} onChange={e => setCode(e.target.value.replace(/\D/g, ''))} placeholder="••••••" /><button className="btn-primary" disabled={code.length !== 6}>Doğrula</button></div>
        {err && <p className="text-sm text-red-600 font-semibold mt-2">{err}</p>}
      </form>
      <DemoNote>Kamera erişimi kullanılmaz; tarama, siparişe ait tek kullanımlık QR içeriğiyle simüle edilir. Gerçek sürümde cihaz kamerası kullanılacak.</DemoNote>
    </div>
  )
}
