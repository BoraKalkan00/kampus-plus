# KAMPÜS+

**Kampüs hayatının her şeyi, tek yerde.** ODTÜ Kuzey Kıbrıs Kampüsü için yemek siparişi, market, öğrenci görev pazarı, QR kodlu teslimat, otobüs saatleri, hava durumu, etkinlikler, duyurular, kampüs haritası ve yönetici panelini tek uygulamada toplayan demo sürüm.

> ⚠️ **Bu bir demodur.** İşletme adları, fiyatlar, otobüs saatleri, hava durumu, etkinlik ve duyurular örnek veridir; gerçek ortaklık, güncel fiyat veya resmi bilgi iddiası taşımaz. Gerçek ödeme alınmaz, iade ve ödeme dağıtımı yalnızca simüle edilir.

## Demo hesapları (şifre: `demo123`)

| Rol | E-posta |
|---|---|
| Öğrenci (müşteri + kurye) | `ogrenci@kampus.plus` |
| İkinci öğrenci (kurye testi) | `ali@kampus.plus` |
| İşletme (X Kafe) | `isletme@kampus.plus` |
| Yönetici | `admin@kampus.plus` |

Giriş yapmadan ana sayfa, restoranlar, menüler, market, otobüs, hava, harita, etkinlik ve duyurular gezilebilir; sepete ürün eklenebilir. Sipariş, görev, kuryelik, ödeme, kazanç ve değerlendirme için giriş gerekir.

## Denenecek akışlar

1. **Yemek siparişi:** Yemek → restoran → ürün (boyut, ekstra, sos, not, adet) → Sepet → giriş → Ödeme → sipariş takibi. Demo kontrolüyle 8 aşamayı ilerlet.
2. **QR teslimat:** “Kurye yolda” aşamasında QR + 6 haneli kod çıkar → “Demo: kurye ekranında tara” → kodu doğrula → “Ürünü eksiksiz teslim aldım” veya itiraz (eksik ürün = kısmi iade simülasyonu).
3. **Görev pazarı:** Görev ver → toplamı onayla (simüle ödeme) → başka hesapla kabul et → Ürünü aldım → Yola çıktım → QR tara → görev sahibi onaylar.
4. **Kurye paneli:** Profil → Kurye paneli: kazanç, puan, aktif işler, kurye bekleyen siparişleri üstlenme.
5. **Yönetici:** İstatistikler, kullanıcı/işletme/ürün/kampanya/etkinlik/duyuru/otobüs/harita CRUD, komisyon (%10 ya da sabit 5 TL — biri seçilir), iade kuralları, hava durumu demo ayarları, destek talepleri, demoyu sıfırlama.
6. **İşletme paneli:** Siparişi kabul et / reddet (tam iade simülasyonu), hazırlık aşamaları, açık/kapalı.

## Teknik

- React 19 + TypeScript + Vite + Tailwind CSS v4 + Lucide ikonları, React Router (HashRouter — GitHub Pages uyumlu)
- `src/services/store.tsx`: tüm iş kuralları tek servis katmanında; kalıcılık `persistence` adaptöründe (şu an LocalStorage). Supabase’e geçişte yalnızca bu adaptör ve auth bölümü değişir.
- `src/services/pricing.ts`: saf fiyat/komisyon/iade fonksiyonları (birim testli)
- `src/services/transit.ts`: otobüs hesapları + hava durumu adaptörü (`getWeather`, gerçek API’ye hazır)
- `src/data/seed.ts`: demo verisi (6 restoran, 3 market, 40+ menü ürünü, 34 market ürünü, 11 görev, 9 etkinlik, 11 duyuru, 5 güzergâh)
- Görseller: Unsplash lisanslı fotoğraflar; yüklenemezse tasarımlı yedek görsel gösterilir.

```bash
npm install
npm run dev     # geliştirme
npm test        # birim testleri
npm run build   # üretim derlemesi (dist/)
```

`main` dalına her push’ta GitHub Actions testleri çalıştırır, derler ve GitHub Pages’e yayınlar.
