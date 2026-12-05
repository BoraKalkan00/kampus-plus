import type { BusRoute, WeatherDemo } from '../data/types'

export const toMin = (hhmm: string) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m }
export const fromMin = (m: number) => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
export const isWeekend = (d = new Date()) => d.getDay() === 0 || d.getDay() === 6

export function schedule(r: BusRoute, d = new Date()) { return isWeekend(d) ? r.weekend : r.weekday }

/** Bugünkü bir sonraki sefer ve kalan dakika. Sefer kalmadıysa null. */
export function nextDeparture(r: BusRoute, d = new Date()) {
  const cur = d.getHours() * 60 + d.getMinutes()
  const t = schedule(r, d).find(x => toMin(x) >= cur)
  if (!t) return null
  return { time: t, arrive: fromMin(toMin(t) + r.durationMin), inMin: toMin(t) - cur }
}

// Hava durumu adaptörü: şimdilik demo veriyi döndürür. Gerçek API (ör. Open-Meteo) sonraki
// aşamada bu fonksiyonun içine bağlanır; arayüz `source` alanına göre "DEMO" etiketini gösterir.
export interface WeatherResult extends WeatherDemo { source: 'demo' | 'live' }
export function getWeather(demo: WeatherDemo): WeatherResult { return { ...demo, source: 'demo' } }
