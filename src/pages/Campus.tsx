import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowRight, Bus, CalendarDays, Clock, Droplets, MapPin, Megaphone, Pin, Users, Wind, Thermometer, Umbrella, CalendarPlus, CalendarCheck } from 'lucide-react'
import { useStore } from '../services/store'
import { getWeather, isWeekend, nextDeparture, schedule, toMin, fromMin } from '../services/transit'
import { EventCard, WeatherIcon } from '../components/cards'
import { Badge, DemoNote, Empty, Img, PageHeader, fmtDate, useRequireAuth } from '../components/ui'

export function Transit() {
  const { db } = useStore()
  const [sel, setSel] = useState(db.routes[0]?.id)
  const [day, setDay] = useState<'weekday' | 'weekend'>(isWeekend() ? 'weekend' : 'weekday')
  const r = db.routes.find(x => x.id === sel) ?? db.routes[0]
  if (!r) return <Empty icon={<Bus />} title="Güzergâh yok" text="Yönetici panelinden güzergâh ekleyin." />
  const next = nextDeparture(r)
  const now = new Date(); const cur = now.getHours() * 60 + now.getMinutes()
  const todayKind = isWeekend() ? 'weekend' : 'weekday'
  const times = r[day]
  return (
    <div className="space-y-5">
      <PageHeader title="Otobüs saatleri" sub="Kampüs ulaşımı ve sonraki seferler" />
      <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3"><DemoNote>Saatler örnek veridir, resmi tarife değildir. Gerçek tarife için ilgili ulaşım birimine danışın.</DemoNote></div>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
        {db.routes.map(x => {
          const n = nextDeparture(x)
          return (
            <button key={x.id} onClick={() => setSel(x.id)} className={`card lift p-4 text-left border-2 ${x.id === r.id ? 'border-brand' : 'border-transparent'}`}>
              <p className="font-extrabold flex items-center gap-1.5">{x.from}<ArrowRight className="w-4 h-4" />{x.to}</p>
              <p className="text-sm text-slate-500">{x.durationMin} dk · {x.stops.length} durak</p>
              <p className="mt-2 text-sm">{n ? <>Sonraki: <b className="text-lg tabular-nums">{n.time}</b> <span className={`font-bold ${n.inMin <= 15 ? 'text-accent' : 'text-slate-500'}`}>({n.inMin} dk sonra)</span></> : <span className="text-slate-400">Bugün sefer kalmadı</span>}</p>
            </button>
          )
        })}
      </div>
      <div className="grid lg:grid-cols-[1fr_340px] gap-5 items-start">
        <section className="card p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h2 className="text-lg font-extrabold">{r.from} → {r.to}</h2>
            <div className="flex bg-slate-100 rounded-xl p-1">{([['weekday', 'Hafta içi'], ['weekend', 'Hafta sonu']] as const).map(([k, l]) => <button key={k} onClick={() => setDay(k)} className={`px-3 h-8 rounded-lg text-sm font-bold ${day === k ? 'bg-white shadow' : 'text-slate-500'}`}>{l}</button>)}</div>
          </div>
          {next && day === todayKind && (
            <div className="rounded-2xl bg-navy-900 text-white p-5 mb-4 flex items-center gap-4">
              <span className="w-12 h-12 rounded-xl bg-brand grid place-items-center"><Bus className="w-6 h-6" /></span>
              <div className="flex-1"><p className="text-sm text-white/70">Sonraki otobüs</p><p className="text-3xl font-extrabold tabular-nums">{next.time} <span className="text-base font-semibold text-white/70">→ varış {next.arrive}</span></p></div>
              <p className="text-right"><span className="text-3xl font-extrabold text-brand">{next.inMin}</span><span className="block text-xs text-white/70">dakika</span></p>
            </div>
          )}
          <ul className="divide-y divide-slate-100">
            {times.map(t => {
              const past = day === todayKind && toMin(t) < cur
              const isNext = day === todayKind && next?.time === t
              return (
                <li key={t} className={`flex items-center gap-4 py-3 ${past ? 'opacity-40' : ''}`}>
                  <span className={`text-2xl font-extrabold tabular-nums w-20 ${isNext ? 'text-brand-dark' : ''}`}>{t}</span>
                  <span className="text-sm text-slate-500 flex-1">Varış {fromMin(toMin(t) + r.durationMin)} · {r.durationMin} dk</span>
                  {isNext && <Badge tone="green">Sıradaki</Badge>}{past && <span className="text-xs">Kalktı</span>}
                </li>
              )
            })}
          </ul>
        </section>
        <aside className="card p-5">
          <h3 className="font-extrabold mb-3">Duraklar</h3>
          <ol className="relative">
            {r.stops.map((s, i) => (
              <li key={s} className="flex gap-3 pb-4 last:pb-0 relative">
                {i < r.stops.length - 1 && <span className="absolute left-[7px] top-4 bottom-0 w-0.5 bg-slate-200" />}
                <span className={`w-4 h-4 rounded-full mt-0.5 z-[1] shrink-0 ${i === 0 ? 'bg-accent' : i === r.stops.length - 1 ? 'bg-brand' : 'bg-white border-2 border-slate-300'}`} />
                <span className="text-sm font-semibold">{s}</span>
              </li>
            ))}
          </ol>
          <p className="text-sm text-slate-500 mt-4">{r.note}</p>
          <p className="text-xs text-slate-400 mt-2">Bugünkü toplam sefer: {schedule(r).length}</p>
        </aside>
      </div>
    </div>
  )
}

export function Weather() {
  const { db } = useStore()
  const w = getWeather(db.weather)
  return (
    <div className="space-y-5">
      <PageHeader title="Hava durumu" sub={w.city} right={w.source === 'demo' ? <span className="demo-tag">DEMO VERİ</span> : null} />
      <section className="rounded-3xl bg-gradient-to-br from-sky-500 via-indigo-500 to-navy-800 text-white p-6 md:p-8 grid md:grid-cols-2 gap-6">
        <div className="flex items-center gap-5"><WeatherIcon c={w.condition} className="w-20 h-20" /><div><p className="text-7xl font-extrabold leading-none">{w.temp}°</p><p className="text-lg font-semibold mt-1">{w.condition}</p></div></div>
        <div className="grid grid-cols-2 gap-3">
          {[[Thermometer, 'Hissedilen', `${w.feels}°`], [Wind, 'Rüzgâr', `${w.wind} km/s`], [Umbrella, 'Yağış ihtimali', `%${w.rain}`], [Droplets, 'Nem', `%${w.humidity}`]].map(([I, l, v]) => {
            const Icon = I as typeof Wind
            return <div key={l as string} className="rounded-2xl bg-white/15 p-3"><Icon className="w-5 h-5 opacity-85" /><p className="text-xs opacity-80 mt-1">{l as string}</p><p className="text-xl font-extrabold">{v as string}</p></div>
          })}
        </div>
      </section>
      <section className="card p-5">
        <h2 className="font-extrabold mb-3">Saatlik tahmin</h2>
        <div className="scroll-x">
          {w.hourly.map(h => <div key={h.h} className="w-20 rounded-2xl bg-slate-50 p-3 text-center"><p className="text-xs font-bold text-slate-500">{h.h}</p><WeatherIcon c={h.c} className="w-7 h-7 mx-auto my-2 text-indigo-600" /><p className="font-extrabold">{h.t}°</p><p className="text-[11px] text-sky-600 font-bold">%{h.r}</p></div>)}
        </div>
      </section>
      <section className="card p-5">
        <h2 className="font-extrabold mb-2">7 günlük tahmin</h2>
        {(() => { const lo = Math.min(...w.daily.map(d => d.min)), hi = Math.max(...w.daily.map(d => d.max)); return w.daily.map(d => (
          <div key={d.d} className="flex items-center gap-3 py-2.5 border-b border-slate-100 last:border-0">
            <span className="w-14 font-bold">{d.d}</span><WeatherIcon c={d.c} className="w-6 h-6 text-indigo-600" /><span className="w-12 text-xs font-bold text-sky-600">%{d.r}</span>
            <span className="w-8 text-right text-slate-500 tabular-nums">{d.min}°</span>
            <span className="flex-1 h-2 rounded-full bg-slate-100 relative"><span className="absolute h-full rounded-full bg-gradient-to-r from-sky-400 to-accent" style={{ left: `${((d.min - lo) / (hi - lo || 1)) * 100}%`, right: `${100 - ((d.max - lo) / (hi - lo || 1)) * 100}%` }} /></span>
            <span className="w-8 font-bold tabular-nums">{d.max}°</span>
          </div>)) })()}
      </section>
      <DemoNote>Bu ekrandaki değerler örnek veridir ve gerçek hava durumunu yansıtmaz. Gerçek API entegrasyonu servis katmanında (getWeather) hazırdır.</DemoNote>
    </div>
  )
}

const typeColor: Record<string, string> = { Yurt: '#6366f1', Yemekhane: '#ff7a1a', Kafeterya: '#f59e0b', Derslik: '#0b1736', Kütüphane: '#7c3aed', Spor: '#16c172', Durak: '#0ea5e9' }

export function CampusMap() {
  const { db } = useStore()
  const [sel, setSel] = useState(db.mapPoints[0]?.id)
  const [filter, setFilter] = useState('')
  const types = [...new Set(db.mapPoints.map(p => p.type))]
  const p = db.mapPoints.find(x => x.id === sel)
  const pts = db.mapPoints.filter(x => !filter || x.type === filter)
  return (
    <div className="space-y-4">
      <PageHeader title="Kampüs haritası" sub="Temsili şema · noktaya dokun" />
      <div className="scroll-x">
        <button onClick={() => setFilter('')} className={`chip ${!filter ? 'bg-navy-900 text-white border-navy-900' : 'bg-white border-slate-200'}`}>Tümü</button>
        {types.map(t => <button key={t} onClick={() => setFilter(t === filter ? '' : t)} className={`chip ${filter === t ? 'bg-navy-900 text-white border-navy-900' : 'bg-white border-slate-200'}`}><span className="w-2.5 h-2.5 rounded-full" style={{ background: typeColor[t] ?? '#64748b' }} />{t}</button>)}
      </div>
      <div className="grid lg:grid-cols-[1fr_320px] gap-4 items-start">
        <div className="card overflow-hidden">
          <svg viewBox="0 0 1000 640" className="w-full h-auto block bg-[#eef3ea]" role="img" aria-label="Temsili kampüs haritası">
            <defs><pattern id="g" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#dde6d6" strokeWidth="1" /></pattern></defs>
            <rect width="1000" height="640" fill="url(#g)" />
            <ellipse cx="470" cy="560" rx="120" ry="50" fill="#bfe3f2" /><ellipse cx="60" cy="60" rx="140" ry="90" fill="#d4e8c8" /><ellipse cx="960" cy="80" rx="120" ry="100" fill="#d4e8c8" />
            <path d="M60 240 C 300 240, 340 300, 520 300 S 800 260, 960 300 L 960 540 L 880 540" fill="none" stroke="#fff" strokeWidth="26" strokeLinecap="round" />
            <path d="M60 240 C 300 240, 340 300, 520 300 S 800 260, 960 300 L 960 540 L 880 540" fill="none" stroke="#cbd5c0" strokeWidth="2" strokeDasharray="12 12" />
            <path d="M300 60 L 300 600 M 600 100 L 600 600 M 150 420 L 850 420" stroke="#fff" strokeWidth="16" strokeLinecap="round" fill="none" />
            {pts.map(x => {
              const on = x.id === sel
              return (
                <g key={x.id} transform={`translate(${x.x} ${x.y})`} onClick={() => setSel(x.id)} style={{ cursor: 'pointer' }} role="button" aria-label={x.name}>
                  {on && <circle r="34" fill={typeColor[x.type]} opacity=".18" />}
                  <circle r={on ? 20 : 15} fill={typeColor[x.type] ?? '#64748b'} stroke="#fff" strokeWidth="4" />
                  <text y={on ? 44 : 36} textAnchor="middle" fontSize={on ? 19 : 16} fontWeight={on ? 800 : 600} fill="#0b1736" paintOrder="stroke" stroke="#eef3ea" strokeWidth="5">{x.name}</text>
                </g>
              )
            })}
          </svg>
        </div>
        {p && (
          <aside className="card p-5 lg:sticky lg:top-24">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold rounded-full px-2.5 py-1 text-white" style={{ background: typeColor[p.type] ?? '#64748b' }}>{p.type}</span>
            <h2 className="text-xl font-extrabold mt-2">{p.name}</h2>
            <p className="text-slate-600 mt-1">{p.description}</p>
            <p className="text-sm font-semibold mt-3 flex items-center gap-1.5"><Clock className="w-4 h-4" />{p.hours}</p>
            <div className="grid gap-1.5 mt-4 max-h-64 overflow-y-auto">{pts.map(x => <button key={x.id} onClick={() => setSel(x.id)} className={`text-left text-sm px-3 py-2 rounded-xl ${x.id === sel ? 'bg-navy-900 text-white' : 'hover:bg-slate-100'}`}>{x.name}</button>)}</div>
          </aside>
        )}
      </div>
      <DemoNote>Harita temsilidir; binaların gerçek konum ve ölçeklerini göstermez.</DemoNote>
    </div>
  )
}

export function Events() {
  const { db } = useStore()
  const [type, setType] = useState('')
  const types = [...new Set(db.events.map(e => e.type))]
  const list = [...db.events].filter(e => !type || e.type === type).sort((a, b) => a.date.localeCompare(b.date))
  return (
    <div className="space-y-5">
      <PageHeader title="Etkinlikler" sub="Konserler, seminerler, spor ve daha fazlası" />
      <div className="scroll-x">
        <button onClick={() => setType('')} className={`chip ${!type ? 'bg-navy-900 text-white border-navy-900' : 'bg-white border-slate-200'}`}>Tümü</button>
        {types.map(t => <button key={t} onClick={() => setType(t === type ? '' : t)} className={`chip ${type === t ? 'bg-navy-900 text-white border-navy-900' : 'bg-white border-slate-200'}`}>{t}</button>)}
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{list.map(e => <EventCard key={e.id} e={e} />)}</div>
      <DemoNote>Etkinlikler örnek veridir.</DemoNote>
    </div>
  )
}

export function EventDetail() {
  const { id } = useParams()
  const { db, user, misc, toast } = useStore()
  const need = useRequireAuth()
  const e = db.events.find(x => x.id === id)
  if (!e) return <Empty icon={<CalendarDays />} title="Etkinlik bulunamadı" text="Bu etkinlik kaldırılmış olabilir." action={<Link to="/etkinlikler" className="btn-primary">Etkinlikler</Link>} />
  const going = !!user && e.attendees.includes(user.id)
  const full = e.attendees.length >= e.capacity && !going
  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="relative -mx-4 md:mx-0 md:rounded-3xl overflow-hidden"><Img k={e.image} alt={e.title} className="h-60 md:h-80 w-full" w={1400} /><span className="absolute top-4 left-4"><Badge tone="navy">{e.type}</Badge></span></div>
      <PageHeader title={e.title} />
      <section className="card p-5 grid sm:grid-cols-3 gap-4">
        <p className="flex items-start gap-2"><CalendarDays className="w-5 h-5 text-accent shrink-0" /><span><b className="block">{fmtDate(e.date)}</b><span className="text-sm text-slate-500">{e.time}</span></span></p>
        <p className="flex items-start gap-2"><MapPin className="w-5 h-5 text-accent shrink-0" /><b>{e.location}</b></p>
        <p className="flex items-start gap-2"><Users className="w-5 h-5 text-accent shrink-0" /><span><b className="block">{e.attendees.length} / {e.capacity}</b><span className="text-sm text-slate-500">katılımcı</span></span></p>
      </section>
      <p className="text-slate-700 leading-relaxed">{e.description}</p>
      <div className="h-2 rounded-full bg-slate-100 overflow-hidden"><div className="h-full bg-brand" style={{ width: `${Math.min(100, (e.attendees.length / e.capacity) * 100)}%` }} /></div>
      <button className={`${going ? 'btn-ghost' : 'btn-green'} w-full h-12`} disabled={full} onClick={() => { if (!need(`/etkinlik/${e.id}`, 'Katılım için giriş yap.')) return; misc.toggleAttend(e.id); toast(going ? 'Katılım iptal edildi' : 'Yerin ayrıldı!') }}>
        {going ? <><CalendarCheck className="w-5 h-5" />Katılıyorsun · iptal et</> : full ? 'Kontenjan doldu' : <><CalendarPlus className="w-5 h-5" />Katılacağım</>}
      </button>
      <DemoNote>Etkinlik bilgisi örnektir.</DemoNote>
    </div>
  )
}

export function News() {
  const { db } = useStore()
  const [cat, setCat] = useState('')
  const [open, setOpen] = useState<string | null>(null)
  const list = [...db.news].filter(n => !cat || n.category === cat).sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned) || b.date.localeCompare(a.date))
  const tone = { Önemli: 'red', Üniversite: 'navy', 'Kampüs haberi': 'blue', Etkinlik: 'orange' } as const
  return (
    <div className="space-y-5 max-w-3xl">
      <PageHeader title="Duyurular" sub="Üniversite ve kampüs haberleri" />
      <div className="scroll-x">
        {['', 'Önemli', 'Üniversite', 'Kampüs haberi', 'Etkinlik'].map(c => <button key={c} onClick={() => setCat(c)} className={`chip ${cat === c ? 'bg-navy-900 text-white border-navy-900' : 'bg-white border-slate-200'}`}>{c || 'Tümü'}</button>)}
      </div>
      <div className="space-y-3">
        {list.map(n => (
          <article key={n.id} className="card p-4">
            <button className="w-full text-left" onClick={() => setOpen(open === n.id ? null : n.id)} aria-expanded={open === n.id}>
              <div className="flex items-center gap-2 mb-1"><Badge tone={tone[n.category]}>{n.category}</Badge>{n.pinned && <span className="text-xs font-bold text-accent flex items-center gap-1"><Pin className="w-3.5 h-3.5" />Sabit</span>}<span className="text-xs text-slate-400 ml-auto">{fmtDate(n.date)}</span></div>
              <h2 className="font-extrabold">{n.title}</h2>
            </button>
            {open === n.id ? <p className="text-slate-600 mt-2 leading-relaxed">{n.body}</p> : <p className="text-sm text-slate-500 line-clamp-1 mt-1">{n.body}</p>}
          </article>
        ))}
        {!list.length && <Empty icon={<Megaphone />} title="Duyuru yok" text="Bu kategoride duyuru bulunmuyor." />}
      </div>
      <DemoNote>Duyurular örnek veridir; resmi üniversite duyurusu değildir.</DemoNote>
    </div>
  )
}
