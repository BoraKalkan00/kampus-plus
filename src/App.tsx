import { Component, type ReactNode } from 'react'
import { HashRouter, Link, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { StoreProvider, useStore } from './services/store'
import Layout from './components/Layout'
import Home from './pages/Home'
import { BusinessPage, Food, Market, SearchPage } from './pages/Shop'
import { Cart, Checkout, OrdersList, OrderTrack, Scan } from './pages/Orders'
import { Courier, TaskDetail, TaskNew, Tasks } from './pages/Tasks'
import { CampusMap, EventDetail, Events, News, Transit, Weather } from './pages/Campus'
import { BusinessPanel, Login, Notifications, Profile, Register, Support } from './pages/Account'
import Admin from './pages/Admin'

function RequireAuth({ children }: { children: ReactNode }) {
  const { user } = useStore()
  const loc = useLocation()
  if (!user) return <Navigate to={`/giris?r=${encodeURIComponent(loc.pathname + loc.search)}`} replace />
  return <>{children}</>
}

class ErrorBoundary extends Component<{ children: ReactNode }, { err: boolean }> {
  state = { err: false }
  static getDerivedStateFromError() { return { err: true } }
  componentDidCatch(e: unknown) { console.error(e) }
  render() {
    if (!this.state.err) return this.props.children
    return (
      <div className="min-h-dvh grid place-items-center p-6 text-center">
        <div className="card p-8 max-w-md">
          <h1 className="text-xl font-extrabold">Bir şeyler ters gitti</h1>
          <p className="text-slate-500 mt-2">Demo verisi bozulmuş olabilir. Sıfırlayıp tekrar deneyebilirsin.</p>
          <button className="btn-primary mt-4" onClick={() => { try { localStorage.removeItem('kampusplus:db') } catch { /* */ } location.reload() }}>Demo verisini sıfırla</button>
        </div>
      </div>
    )
  }
}

function NotFound() {
  return (
    <div className="card p-10 text-center max-w-md mx-auto mt-8">
      <p className="text-6xl font-extrabold text-brand">404</p>
      <h1 className="text-xl font-extrabold mt-2">Sayfa bulunamadı</h1>
      <p className="text-slate-500 mt-1">Aradığın sayfa taşınmış ya da hiç olmamış olabilir.</p>
      <Link to="/" className="btn-primary mt-5">Ana sayfaya dön</Link>
    </div>
  )
}

export default function App() {
  return (
    <ErrorBoundary>
      <StoreProvider>
        <HashRouter>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<Home />} />
              <Route path="yemek" element={<Food />} />
              <Route path="market" element={<Market />} />
              <Route path="isletme/:id" element={<BusinessPage />} />
              <Route path="ara" element={<SearchPage />} />
              <Route path="sepet" element={<Cart />} />
              <Route path="odeme" element={<RequireAuth><Checkout /></RequireAuth>} />
              <Route path="siparisler" element={<RequireAuth><OrdersList /></RequireAuth>} />
              <Route path="siparis/:id" element={<RequireAuth><OrderTrack /></RequireAuth>} />
              <Route path="tara" element={<RequireAuth><Scan /></RequireAuth>} />
              <Route path="gorevler" element={<Tasks />} />
              <Route path="gorev/yeni" element={<RequireAuth><TaskNew /></RequireAuth>} />
              <Route path="gorev/:id" element={<TaskDetail />} />
              <Route path="kurye" element={<RequireAuth><Courier /></RequireAuth>} />
              <Route path="ulasim" element={<Transit />} />
              <Route path="hava" element={<Weather />} />
              <Route path="harita" element={<CampusMap />} />
              <Route path="etkinlikler" element={<Events />} />
              <Route path="etkinlik/:id" element={<EventDetail />} />
              <Route path="duyurular" element={<News />} />
              <Route path="giris" element={<Login />} />
              <Route path="kayit" element={<Register />} />
              <Route path="profil" element={<Profile />} />
              <Route path="bildirimler" element={<Notifications />} />
              <Route path="destek" element={<Support />} />
              <Route path="isletme-paneli" element={<BusinessPanel />} />
              <Route path="yonetim" element={<Admin />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </HashRouter>
      </StoreProvider>
    </ErrorBoundary>
  )
}
