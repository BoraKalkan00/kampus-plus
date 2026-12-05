// TÜM VERİLER DEMODUR. İşletme adları, fiyatlar, kampanyalar, saatler ve hava durumu
// gerçek ortaklık, güncel fiyat veya resmi bilgi iddiası taşımaz.
import type { Business, BusRoute, CampusEvent, Campaign, Courier, DB, MapPoint, NewsItem, OptionGroup, Product, Task, User, WeatherDemo } from './types'
import { genCode, taskTotals } from '../services/pricing'

export const DB_VERSION = 3

const prefs = { orders: true, tasks: true, campaigns: true, events: false }
const DAY = 86400000
const now = Date.now()

export const DEMO_ACCOUNTS = [
  { email: 'ogrenci@kampus.plus', password: 'demo123', label: 'Öğrenci (müşteri + kurye)' },
  { email: 'ali@kampus.plus', password: 'demo123', label: 'İkinci öğrenci (kurye testi)' },
  { email: 'isletme@kampus.plus', password: 'demo123', label: 'İşletme (X Kafe)' },
  { email: 'admin@kampus.plus', password: 'demo123', label: 'Yönetici' },
]

const users: User[] = [
  { id: 'u1', name: 'Deniz Yılmaz', email: 'ogrenci@kampus.plus', phone: '0533 000 00 01', password: 'demo123', role: 'student', rating: 4.8, avatarHue: 152, addresses: ['Yurt 2, Oda 214', 'Mühendislik Binası, giriş'], notifyPrefs: { ...prefs } },
  { id: 'u2', name: 'Ali Kaya', email: 'ali@kampus.plus', phone: '0533 000 00 02', password: 'demo123', role: 'student', rating: 4.9, avatarHue: 210, addresses: ['Yurt 1, Oda 108'], notifyPrefs: { ...prefs } },
  { id: 'u3', name: 'Elif Demir', email: 'elif@kampus.plus', phone: '0533 000 00 03', password: 'demo123', role: 'student', rating: 4.7, avatarHue: 330, addresses: ['Yurt 3, Oda 05'], notifyPrefs: { ...prefs } },
  { id: 'u4', name: 'Mert Aydın', email: 'mert@kampus.plus', phone: '0533 000 00 04', password: 'demo123', role: 'student', rating: 4.6, avatarHue: 30, addresses: ['Yurt 4, Oda 301'], notifyPrefs: { ...prefs } },
  { id: 'u5', name: 'Zeynep Şahin', email: 'zeynep@kampus.plus', phone: '0533 000 00 05', password: 'demo123', role: 'student', rating: 5, avatarHue: 270, addresses: ['Yurt 1, Oda 220'], notifyPrefs: { ...prefs } },
  { id: 'u6', name: 'X Kafe İşletme', email: 'isletme@kampus.plus', phone: '0533 000 00 06', password: 'demo123', role: 'business', businessId: 'r1', rating: 4.8, avatarHue: 24, addresses: ['Kampüs Çarşı'], notifyPrefs: { ...prefs } },
  { id: 'u7', name: 'Kampüs+ Yönetim', email: 'admin@kampus.plus', phone: '0533 000 00 07', password: 'demo123', role: 'admin', rating: 5, avatarHue: 225, addresses: [], notifyPrefs: { ...prefs } },
]

const B = (b: Partial<Business> & Pick<Business, 'id' | 'kind' | 'name'>): Business => ({
  tagline: '', cover: 'cover-restaurant', color: '#0b1736', rating: 4.6, ratingCount: 120, prepMin: 15, prepMax: 25,
  minOrder: 100, deliveryFee: 20, location: 'Kampüs', sponsored: false, tags: [], open: true, ...b,
})

const businesses: Business[] = [
  B({ id: 'r1', kind: 'restaurant', name: 'X Kafe', tagline: 'Üçüncü dalga kahve ve tatlılar', cover: 'cover-cafe', color: '#7c4a2d', rating: 4.8, ratingCount: 412, prepMin: 8, prepMax: 15, minOrder: 80, deliveryFee: 15, location: 'Kampüs Çarşı', sponsored: true, tags: ['Kahve', 'Tatlı', 'Kahvaltı'] }),
  B({ id: 'r2', kind: 'restaurant', name: 'Y Restoran', tagline: 'Burger, makarna ve salatalar', cover: 'cover-restaurant', color: '#1d3266', rating: 4.6, ratingCount: 288, prepMin: 20, prepMax: 30, minOrder: 150, deliveryFee: 25, location: 'Kalkanlı yolu', tags: ['Burger', 'Makarna', 'Salata'] }),
  B({ id: 'r3', kind: 'restaurant', name: 'Z Döner', tagline: 'Odun ateşinde dürüm ve döner', cover: 'cover-doner', color: '#9a3412', rating: 4.7, ratingCount: 531, prepMin: 10, prepMax: 20, minOrder: 100, deliveryFee: 20, location: 'Kampüs girişi', sponsored: true, tags: ['Döner', 'Dürüm', 'Kebap'] }),
  B({ id: 'r4', kind: 'restaurant', name: 'Pizza Vira', tagline: 'İnce hamur, taş fırın', cover: 'cover-pizza', color: '#b91c1c', rating: 4.5, ratingCount: 197, prepMin: 25, prepMax: 35, minOrder: 180, deliveryFee: 25, location: 'Güzelyurt merkez', tags: ['Pizza', 'İtalyan'] }),
  B({ id: 'r5', kind: 'restaurant', name: 'Kampüs Kafeteryası', tagline: 'Uygun fiyatlı günlük menü', cover: 'cover-cafeteria', color: '#0e9a59', rating: 4.3, ratingCount: 860, prepMin: 5, prepMax: 12, minOrder: 40, deliveryFee: 10, location: 'Merkez Kafeterya', tags: ['Ev yemeği', 'Çorba', 'Ekonomik'] }),
  B({ id: 'r6', kind: 'restaurant', name: 'Pide Evi', tagline: 'Karadeniz usulü pide ve lahmacun', cover: 'cover-pide', color: '#92400e', rating: 4.6, ratingCount: 241, prepMin: 20, prepMax: 30, minOrder: 120, deliveryFee: 20, location: 'Kalkanlı köyü', tags: ['Pide', 'Lahmacun'] }),
  B({ id: 'm1', kind: 'market', name: 'A Market', tagline: 'Geniş ürün yelpazesi', cover: 'cover-market-a', color: '#0e7c4a', rating: 4.6, ratingCount: 330, prepMin: 15, prepMax: 25, minOrder: 150, deliveryFee: 20, location: 'Kalkanlı', tags: ['Market', 'Manav'] }),
  B({ id: 'm2', kind: 'market', name: 'B Market', tagline: 'Her gün uygun fiyat', cover: 'cover-market-b', color: '#1d3266', rating: 4.4, ratingCount: 158, prepMin: 20, prepMax: 30, minOrder: 120, deliveryFee: 25, location: 'Güzelyurt', tags: ['Market', 'Temizlik'] }),
  B({ id: 'm3', kind: 'market', name: 'Kampüs Market', tagline: 'Yurtlara en yakın market', cover: 'cover-market-c', color: '#ff7a1a', rating: 4.7, ratingCount: 602, prepMin: 5, prepMax: 12, minOrder: 50, deliveryFee: 10, location: 'Yurtlar bölgesi', sponsored: true, tags: ['Market', '7/24'] }),
]

const size = (s = 0, l = 30): OptionGroup => ({ name: 'Boyut', type: 'single', options: [{ label: 'Normal', price: s }, { label: 'Büyük', price: l }] })
const coffeeSize: OptionGroup = { name: 'Boyut', type: 'single', options: [{ label: 'Small', price: 0 }, { label: 'Medium', price: 10 }, { label: 'Large', price: 20 }] }
const milk: OptionGroup = { name: 'Süt', type: 'single', options: [{ label: 'Normal süt', price: 0 }, { label: 'Yulaf sütü', price: 15 }, { label: 'Laktozsuz', price: 10 }] }
const syrup: OptionGroup = { name: 'Ekstra', type: 'multi', options: [{ label: 'Ekstra shot', price: 15 }, { label: 'Karamel şurup', price: 10 }, { label: 'Vanilya şurup', price: 10 }] }
const burgerExtra: OptionGroup = { name: 'Ekstra malzeme', type: 'multi', options: [{ label: 'Cheddar', price: 20 }, { label: 'Ekstra köfte', price: 70 }, { label: 'Karamelize soğan', price: 15 }, { label: 'Jalapeño', price: 15 }] }
const burgerMenu: OptionGroup = { name: 'Boyut', type: 'single', options: [{ label: 'Sadece burger', price: 0 }, { label: 'Menü (patates + içecek)', price: 60 }] }
const sauce: OptionGroup = { name: 'Sos', type: 'single', options: [{ label: 'Sossuz', price: 0 }, { label: 'Ketçap', price: 0 }, { label: 'Mayonez', price: 0 }, { label: 'Barbekü', price: 5 }, { label: 'Acı sos', price: 5 }] }
const pizzaSize: OptionGroup = { name: 'Boyut', type: 'single', options: [{ label: 'Küçük', price: -40 }, { label: 'Orta', price: 0 }, { label: 'Büyük', price: 60 }] }
const pizzaExtra: OptionGroup = { name: 'Ekstra malzeme', type: 'multi', options: [{ label: 'Ekstra peynir', price: 25 }, { label: 'Mantar', price: 15 }, { label: 'Zeytin', price: 15 }, { label: 'Sucuk', price: 30 }] }
const durumExtra: OptionGroup = { name: 'Ekstra', type: 'multi', options: [{ label: 'Ekstra et', price: 50 }, { label: 'Közlenmiş biber', price: 10 }, { label: 'Acılı', price: 0 }, { label: 'Soğansız', price: 0 }] }
const durumSize: OptionGroup = { name: 'Boyut', type: 'single', options: [{ label: 'Normal', price: 0 }, { label: '1,5 porsiyon', price: 50 }] }
const drinkSize: OptionGroup = { name: 'Boyut', type: 'single', options: [{ label: '33 cl', price: 0 }, { label: '1 L', price: 25 }] }

let pc = 0
const P = (businessId: string, category: string, name: string, price: number, image: string, description: string, extra: Partial<Product> = {}): Product => ({
  id: `p${++pc}`, businessId, category, name, price, image, description, ...extra,
})

const menu: Product[] = [
  // X Kafe
  P('r1', 'İçecek', 'Caffè Latte', 85, 'latte', 'Çift shot espresso, ipeksi süt köpüğü.', { popular: true, options: [coffeeSize, milk, syrup] }),
  P('r1', 'İçecek', 'Americano', 70, 'americano', 'Sıcak su ile yumuşatılmış espresso.', { options: [coffeeSize, syrup] }),
  P('r1', 'İçecek', 'Filtre Kahve', 60, 'coffee', 'Günün çekirdeğiyle demlenmiş filtre kahve.', { options: [coffeeSize, milk] }),
  P('r1', 'İçecek', 'Ev Yapımı Limonata', 65, 'lemonade', 'Taze sıkım limon, nane yaprakları.', { options: [size(0, 20)] }),
  P('r1', 'Tatlı', 'Tiramisu', 110, 'tiramisu', 'Mascarpone kreması ve espressoya batırılmış kedi dili.'),
  P('r1', 'Tatlı', 'San Sebastian Cheesecake', 115, 'cheesecake', 'Yanık yüzeyli, akışkan kıvamlı cheesecake.', { popular: true }),
  P('r1', 'Hamburger', 'Kulüp Sandviç', 150, 'sandwich', 'Tavuk göğsü, cheddar, domates ve marul, patates ile.', { options: [sauce] }),
  P('r1', 'Kahvaltı', 'Kahvaltı Tabağı', 220, 'breakfast', 'Peynir çeşitleri, zeytin, yumurta, domates, salatalık, bal.'),
  // Y Restoran
  P('r2', 'Hamburger', 'Hamburger', 160, 'burger', '150 g dana köfte, marul, domates, turşu, özel sos.', { options: [burgerMenu, burgerExtra, sauce] }),
  P('r2', 'Cheeseburger', 'Cheeseburger', 180, 'cheeseburger', '150 g dana köfte, çift cheddar, karamelize soğan.', { popular: true, options: [burgerMenu, burgerExtra, sauce] }),
  P('r2', 'Hamburger', 'Double Burger', 240, 'doubleburger', 'İki kat köfte, cheddar, turşu, barbekü sos.', { options: [burgerMenu, burgerExtra, sauce] }),
  P('r2', 'Atıştırmalık', 'Patates Kızartması', 70, 'fries', 'Çıtır elma dilim patates.', { options: [size(0, 25), sauce] }),
  P('r2', 'Çorba', 'Mercimek Çorbası', 75, 'soup', 'Limon ve kıtır ekmek ile.'),
  P('r2', 'Salata', 'Tavuk Sezar Salata', 165, 'caesar', 'Izgara tavuk, parmesan, kruton, sezar sos.', { options: [sauce] }),
  P('r2', 'Makarna', 'Penne Arrabbiata', 155, 'pasta', 'Acılı domates sos, sarımsak, fesleğen.', { options: [size(0, 40)] }),
  P('r2', 'Makarna', 'Fettuccine Alfredo', 175, 'alfredo', 'Kremalı parmesan sos, mantar, tavuk.', { options: [size(0, 40)] }),
  P('r2', 'İçecek', 'Kola', 45, 'cola', 'Soğuk servis edilir.', { options: [drinkSize] }),
  // Z Döner
  P('r3', 'Adana dürüm', 'Adana Dürüm', 145, 'adana', 'Acılı Adana kebap, közlenmiş domates, sumaklı soğan.', { popular: true, options: [durumSize, durumExtra] }),
  P('r3', 'Tavuk dürüm', 'Tavuk Dürüm', 120, 'durum', 'Tavuk döner, patates, turşu, özel sos.', { popular: true, options: [durumSize, durumExtra, sauce] }),
  P('r3', 'Adana dürüm', 'Et Döner Dürüm', 160, 'doner', 'Yaprak et döner, domates, soğan, maydanoz.', { options: [durumSize, durumExtra] }),
  P('r3', 'Tavuk dürüm', 'Tavuk Döner Porsiyon', 170, 'doner', 'Pilav, közlenmiş biber ve salata ile.', { options: [durumExtra] }),
  P('r3', 'İçecek', 'Ayran', 30, 'ayran', 'Köpüklü yayık ayran.'),
  P('r3', 'Tatlı', 'Künefe', 130, 'kunefe', 'Sıcak servis, antep fıstığı ile.'),
  // Pizza Vira
  P('r4', 'Pizza', 'Margherita Pizza', 190, 'margherita', 'Domates sos, mozzarella, taze fesleğen.', { popular: true, options: [pizzaSize, pizzaExtra] }),
  P('r4', 'Pizza', 'Karışık Pizza', 240, 'pizza', 'Sucuk, salam, mantar, biber, zeytin.', { options: [pizzaSize, pizzaExtra] }),
  P('r4', 'Pizza', 'Sucuklu Pizza', 220, 'pepperoni', 'Bol sucuk ve mozzarella.', { options: [pizzaSize, pizzaExtra] }),
  P('r4', 'Pizza', 'Vejetaryen Pizza', 210, 'veggiepizza', 'Mantar, mısır, biber, zeytin, roka.', { options: [pizzaSize, pizzaExtra] }),
  P('r4', 'Salata', 'Akdeniz Salata', 120, 'salad', 'Mevsim yeşillikleri, beyaz peynir, nar ekşisi.'),
  P('r4', 'İçecek', 'Kola', 45, 'cola', 'Soğuk servis edilir.', { options: [drinkSize] }),
  // Kafeterya
  P('r5', 'Çorba', 'Günün Çorbası', 45, 'soup', 'Her gün değişen ev usulü çorba.'),
  P('r5', 'Makarna', 'Günün Menüsü', 110, 'dailymenu', 'Ana yemek + pilav/makarna + salata + ekmek.', { popular: true }),
  P('r5', 'Makarna', 'Domates Soslu Makarna', 80, 'pasta', 'Klasik domates sos, rendelenmiş peynir.'),
  P('r5', 'Hamburger', 'Kaşarlı Tost', 60, 'toast', 'Bol kaşarlı, çıtır tost.', { options: [{ name: 'Ekstra', type: 'multi', options: [{ label: 'Sucuk', price: 20 }, { label: 'Domates', price: 5 }] }] }),
  P('r5', 'Atıştırmalık', 'Simit', 20, 'simit', 'Günlük taze susamlı simit.'),
  P('r5', 'İçecek', 'Çay', 15, 'tea', 'İnce belli bardakta demli çay.'),
  // Pide Evi
  P('r6', 'Pide', 'Kıymalı Pide', 150, 'pide', 'Kıyma, domates, biber, tereyağı.', { popular: true, options: [size(0, 40)] }),
  P('r6', 'Pide', 'Kaşarlı Pide', 140, 'pide', 'Bol kaşar, isteğe göre yumurtalı.', { options: [size(0, 40), { name: 'Ekstra', type: 'multi', options: [{ label: 'Yumurta', price: 10 }, { label: 'Sucuk', price: 30 }] }] }),
  P('r6', 'Pide', 'Kuşbaşılı Pide', 190, 'pide', 'Dana kuşbaşı, domates, sivri biber.', { options: [size(0, 50)] }),
  P('r6', 'Pide', 'Lahmacun', 80, 'lahmacun', 'İnce hamur, maydanoz ve limon ile.', { options: [{ name: 'Acı', type: 'single', options: [{ label: 'Acısız', price: 0 }, { label: 'Acılı', price: 0 }] }] }),
  P('r6', 'İçecek', 'Ayran', 30, 'ayran', 'Köpüklü yayık ayran.'),
  P('r6', 'Tatlı', 'Fırın Sütlaç', 70, 'sutlac', 'Üzeri nar gibi kızarmış fırın sütlaç.'),
]

const M = (businessId: string, category: string, name: string, price: number, image: string, description: string, unit: string, popular = false) =>
  P(businessId, category, name, price, image, description, { unit, popular })

const groceries: Product[] = [
  M('m1', 'Süt ve süt ürünleri', 'Tam Yağlı Süt', 42, 'milk', 'Günlük pastörize süt.', '1 L', true),
  M('m1', 'Süt ve süt ürünleri', 'Beyaz Peynir', 165, 'cheese', 'Klasik tam yağlı beyaz peynir.', '500 g'),
  M('m1', 'Süt ve süt ürünleri', 'Süzme Yoğurt', 70, 'yogurt', 'Kremamsı kıvamlı süzme yoğurt.', '750 g'),
  M('m1', 'Kahvaltılık', 'Yumurta', 78, 'eggs', 'L boy gezen tavuk yumurtası.', '15 adet', true),
  M('m1', 'Kahvaltılık', 'Süzme Bal', 210, 'honey', 'Çiçek balı.', '450 g'),
  M('m1', 'Kahvaltılık', 'Siyah Zeytin', 95, 'olives', 'Gemlik tipi siyah zeytin.', '400 g'),
  M('m1', 'Makarna ve bakliyat', 'Pirinç', 100, 'rice', 'Baldo pirinç.', '1 kg', true),
  M('m1', 'Makarna ve bakliyat', 'Kırmızı Mercimek', 62, 'lentil', 'Çorbalık kırmızı mercimek.', '1 kg'),
  M('m1', 'Meyve ve sebze', 'Muz', 55, 'banana', 'İthal muz.', '1 kg', true),
  M('m1', 'Meyve ve sebze', 'Elma', 40, 'apple', 'Kırmızı elma.', '1 kg'),
  M('m1', 'Meyve ve sebze', 'Domates', 35, 'tomato', 'Salkım domates.', '1 kg'),
  M('m1', 'Meyve ve sebze', 'Salatalık', 30, 'cucumber', 'Taze çengelköy salatalık.', '1 kg'),
  M('m2', 'Makarna ve bakliyat', 'Spagetti Makarna', 35, 'pastadry', 'Durum buğdayı spagetti.', '500 g', true),
  M('m2', 'İçecek', 'Su', 15, 'water', 'Doğal kaynak suyu.', '1,5 L', true),
  M('m2', 'İçecek', 'Portakal Suyu', 65, 'juice', '%100 meyve suyu.', '1 L'),
  M('m2', 'İçecek', 'Kola', 45, 'cola', 'Gazlı içecek.', '1 L'),
  M('m2', 'Atıştırmalık', 'Patates Cipsi', 50, 'chips', 'Klasik tuzlu cips.', 'Parti boy'),
  M('m2', 'Atıştırmalık', 'Sütlü Çikolata', 45, 'chocolate', 'Tablet sütlü çikolata.', '80 g'),
  M('m2', 'Atıştırmalık', 'Kurabiye', 55, 'cookies', 'Çikolata parçacıklı kurabiye.', '200 g'),
  M('m2', 'Temizlik', 'Çamaşır Deterjanı', 240, 'cleaning', 'Sıvı çamaşır deterjanı.', '2,5 L'),
  M('m2', 'Temizlik', 'Bulaşık Deterjanı', 85, 'dishsoap', 'Limon kokulu sıvı bulaşık deterjanı.', '750 ml'),
  M('m2', 'Temizlik', 'Kağıt Havlu', 95, 'tissue', '3 katlı kağıt havlu.', '6 rulo'),
  M('m2', 'Dondurulmuş ürünler', 'Dondurulmuş Pizza', 120, 'frozenpizza', 'Fırında 12 dakikada hazır.', '2 adet'),
  M('m3', 'Kahvaltılık', 'Ekmek', 25, 'bread', 'Günlük taze somun ekmek.', '1 adet', true),
  M('m3', 'Süt ve süt ürünleri', 'Süt', 42, 'milk', 'Günlük pastörize süt.', '1 L'),
  M('m3', 'İçecek', 'Su', 15, 'water', 'Doğal kaynak suyu.', '1,5 L'),
  M('m3', 'İçecek', 'Damacana Su', 90, 'water', 'Yurda teslim damacana su.', '19 L', true),
  M('m3', 'Atıştırmalık', 'Patates Cipsi', 50, 'chips', 'Klasik tuzlu cips.', 'Parti boy'),
  M('m3', 'Kişisel bakım', 'Şampuan', 130, 'shampoo', 'Her saç tipi için.', '500 ml'),
  M('m3', 'Kişisel bakım', 'Diş Macunu', 75, 'toothpaste', 'Florürlü diş macunu.', '75 ml'),
  M('m3', 'Dondurulmuş ürünler', 'Dondurma', 110, 'icecream', 'Vanilyalı kutu dondurma.', '750 ml'),
  M('m3', 'İçecek', 'Filtre Kahve Çekirdeği', 260, 'coffeebeans', 'Orta kavrum, öğütülmüş.', '250 g'),
  M('m3', 'Makarna ve bakliyat', 'Makarna', 35, 'pastadry', 'Burgu makarna.', '500 g'),
  M('m3', 'Meyve ve sebze', 'Muz', 58, 'banana', 'İthal muz.', '1 kg'),
]

export const FOOD_CATEGORIES = ['Adana dürüm', 'Tavuk dürüm', 'Hamburger', 'Cheeseburger', 'Pizza', 'Pide', 'Makarna', 'Çorba', 'Salata', 'İçecek', 'Tatlı']
export const MARKET_CATEGORIES = ['Süt ve süt ürünleri', 'Kahvaltılık', 'Makarna ve bakliyat', 'İçecek', 'Atıştırmalık', 'Temizlik', 'Kişisel bakım', 'Meyve ve sebze', 'Dondurulmuş ürünler']
export const TASK_CATEGORIES = ['Kahve getir', 'Yemek getir', 'Market', 'Su getir', 'Kırtasiye', 'Eşya taşıma', 'Küçük iş']

const defaultSettings = { taskFeeMode: 'percent' as const, taskPercent: 10, taskFixed: 5 }

const T = (id: string, ownerId: string, title: string, category: string, description: string, from: string, to: string, itemPrice: number, courierFee: number, status: Task['status'], hoursAgo: number, deadline: string, courierId?: string): Task => {
  const t = taskTotals(itemPrice, courierFee, defaultSettings)
  const at = now - hoursAgo * 3600000
  return { id, ownerId, courierId, title, category, description, from, to, ...t, status, createdAt: at, deadline, delivery: { code: genCode(), token: `KP-${id}-${genCode()}`, used: status === 'tamamlandı' }, history: [{ status, at }] }
}

const tasks: Task[] = [
  T('t1', 'u3', "Break Zone'dan bir latte", 'Kahve getir', 'Orta boy latte, yulaf sütüyle. Kütüphane 2. kattayım.', 'Break Zone', 'Kütüphane, 2. kat', 60, 30, 'açık', 0.3, '30 dk içinde'),
  T('t2', 'u4', 'Yemekhaneden öğle yemeği', 'Yemek getir', 'Günün menüsü, ekstra ekmek lütfen.', 'Merkez Yemekhane', 'Yurt 4, Oda 301', 110, 35, 'açık', 0.6, '13:00’e kadar'),
  T('t3', 'u5', 'Yurda damacana su', 'Su getir', 'Bir adet 19 L damacana. Asansör var.', 'Kampüs Market', 'Yurt 1, Oda 220', 90, 50, 'açık', 1, 'Bugün'),
  T('t4', 'u2', 'Kırtasiyeden 2 defter', 'Kırtasiye', 'A4 kareli spiralli 2 defter ve 1 kalem.', 'Kampüs Kırtasiye', 'Mühendislik Binası', 120, 30, 'açık', 1.5, '16:00’ya kadar'),
  T('t5', 'u3', 'Marketten kahvaltılık', 'Market', 'Ekmek, 15’li yumurta, beyaz peynir.', 'A Market', 'Yurt 3, Oda 05', 270, 45, 'açık', 2, 'Yarın 09:00'),
  T('t6', 'u4', 'Kitabı Yurt 2’ye götür', 'Eşya taşıma', 'Kütüphaneden aldığım kitabı arkadaşıma bırakır mısın?', 'Yurt 4 resepsiyon', 'Yurt 2 resepsiyon', 0, 25, 'açık', 3, 'Bugün'),
  T('t7', 'u5', 'Çıktı alıp getir', 'Küçük iş', '12 sayfa siyah-beyaz çıktı, PDF’i mesajla atarım.', 'Kütüphane fotokopi', 'Yurt 1 lobi', 30, 30, 'açık', 4, '18:00’e kadar'),
  T('t8', 'u2', 'Pizza Vira’dan paket al', 'Yemek getir', 'Siparişim hazır, sadece teslim alıp getirmen yeterli.', 'Pizza Vira', 'Yurt 1, Oda 108', 0, 60, 'açık', 0.1, '45 dk içinde'),
  T('t9', 'u3', 'Spor salonuna havlu getir', 'Küçük iş', 'Yurt odamdaki çantayı spor salonuna getirebilir misin?', 'Yurt 3', 'Spor Merkezi', 0, 30, 'kabul edildi', 5, 'Bugün', 'u2'),
  T('t10', 'u1', 'Kafeteryadan tost ve çay', 'Yemek getir', 'Kaşarlı tost ve bir çay.', 'Kampüs Kafeteryası', 'Mühendislik Binası', 75, 25, 'tamamlandı', 30, 'Dün', 'u2'),
  T('t11', 'u4', 'Laboratuvara kablo götür', 'Eşya taşıma', 'HDMI kablosunu Lab B-12’ye bırakman yeterli.', 'Yurt 4', 'Mühendislik Lab B-12', 0, 25, 'açık', 2.5, '15:00’e kadar'),
]

const ev = (id: string, title: string, type: string, date: string, time: string, location: string, image: string, capacity: number, description: string, att = 0): CampusEvent => ({
  id, title, type, date, time, location, image, capacity, description, attendees: Array.from({ length: att }, (_, i) => `seed${i}`),
})

const events: CampusEvent[] = [
  ev('e1', 'Kış Konseri: Kampüs Grupları', 'Konser', '2026-12-11', '20:00', 'Kültür ve Kongre Merkezi', 'concert', 400, 'Öğrenci gruplarının sahne aldığı akustik ve rock gecesi. Giriş öğrenci kartıyla ücretsizdir.', 212),
  ev('e2', 'Kariyer Günleri: Yazılım ve Startup', 'Seminer', '2026-12-09', '14:00', 'Mühendislik Amfi 1', 'seminar', 180, 'Bölgedeki teknoloji şirketlerinin katılımıyla staj ve kariyer söyleşisi.', 96),
  ev('e3', 'Bölümler Arası Futbol Turnuvası – Final', 'Spor', '2026-12-13', '16:30', 'Ana Futbol Sahası', 'football', 600, 'Mühendislik ve İİBF takımları kupa için karşı karşıya.', 340),
  ev('e4', 'Bilgisayar Topluluğu Haftalık Toplantı', 'Kulüp toplantısı', '2026-12-08', '18:00', 'Öğrenci Merkezi S-104', 'club', 60, 'Hackathon hazırlıkları ve yeni proje ekiplerinin oluşturulması.', 34),
  ev('e5', 'Film Gecesi: Klasikler', 'Sosyal aktivite', '2026-12-10', '21:00', 'Öğrenci Merkezi Sinema Salonu', 'cinema', 120, 'Mısır ikramlı açık oturumlu film gecesi.', 71),
  ev('e6', 'Kampüs Koşusu 5K', 'Spor', '2026-12-14', '09:00', 'Spor Merkezi önü', 'running', 250, 'Kampüs çevresinde 5 km eğlence koşusu. Kayıt yerinde.', 128),
  ev('e7', 'Final Haftası Gece Kütüphanesi', 'Üniversite etkinliği', '2026-12-15', '22:00', 'Kütüphane', 'library', 300, 'Final dönemi boyunca kütüphane 24 saat açık; gece çay ikramı.', 0),
  ev('e8', 'Yeni Yıl Yemek Festivali', 'Öğrenci organizasyonu', '2026-12-19', '17:00', 'Kampüs Çarşı', 'foodfest', 500, 'Öğrenci kulüplerinin stantları, canlı müzik ve kampüs işletmelerinden ikramlar.', 187),
  ev('e9', 'Tanışma Buluşması: Uluslararası Öğrenciler', 'Sosyal aktivite', '2026-12-12', '19:00', 'Öğrenci Merkezi Teras', 'social', 150, 'Farklı ülkelerden öğrencilerle tanışma ve kültür paylaşımı akşamı.', 58),
]

const n = (id: string, title: string, category: NewsItem['category'], date: string, body: string, pinned = false): NewsItem => ({ id, title, category, date, body, pinned })

const news: NewsItem[] = [
  n('n1', 'Final sınav programı yayımlandı', 'Önemli', '2026-12-04', 'Güz dönemi final sınav takvimi öğrenci bilgi sisteminde yayımlandı. Çakışma durumunda bölüm sekreterliğine başvurunuz.', true),
  n('n2', 'Kütüphane final haftasında 24 saat açık', 'Üniversite', '2026-12-03', '14–28 Aralık tarihleri arasında kütüphane 7/24 hizmet verecek. Gece saatlerinde öğrenci kartı ile giriş yapılır.'),
  n('n3', 'Ders kayıt yenileme hatırlatması', 'Önemli', '2026-12-02', 'Bahar dönemi ders kayıt yenileme dönemi Ocak ayında başlayacak. Danışman onayı gereklidir.', true),
  n('n4', 'Yurtlarda planlı su kesintisi', 'Kampüs haberi', '2026-12-05', 'Yurt 3 ve Yurt 4’te 7 Aralık Pazartesi 10:00–14:00 arasında bakım çalışması nedeniyle su kesintisi olacaktır.'),
  n('n5', 'Kış konseri için kayıtlar açıldı', 'Etkinlik', '2026-12-01', '11 Aralık’taki kış konserine katılım için KAMPÜS+ Etkinlikler bölümünden yerinizi ayırabilirsiniz.'),
  n('n6', 'Ring servis kış tarifesi', 'Kampüs haberi', '2026-11-30', 'Kampüs içi ring servisleri kış tarifesine geçti. Güncel saatler Ulaşım bölümündedir.'),
  n('n7', 'Spor Merkezi yeni dönem kayıtları', 'Üniversite', '2026-11-28', 'Fitness, yüzme ve tenis kurslarına kayıtlar Spor Merkezi sekreterliğinde devam ediyor.'),
  n('n8', 'Burs başvuru sonuçları', 'Önemli', '2026-11-27', 'Dönem içi burs başvuru sonuçları öğrenci e-posta adreslerine iletildi.'),
  n('n9', 'Kampüs geri dönüşüm haftası', 'Kampüs haberi', '2026-11-25', 'Yurt lobilerine yeni geri dönüşüm kutuları yerleştirildi. Plastik, kağıt ve camı ayrı atmayı unutmayın.'),
  n('n10', 'Hackathon takım başvuruları', 'Etkinlik', '2026-11-24', 'Bilgisayar Topluluğu’nun düzenleyeceği 24 saatlik hackathon için takım başvuruları 10 Aralık’ta kapanıyor.'),
  n('n11', 'Kayıp eşya bürosu yer değiştirdi', 'Kampüs haberi', '2026-11-20', 'Kayıp eşya bürosu Öğrenci Merkezi zemin kata taşındı.'),
]

const campaigns: Campaign[] = [
  { id: 'c1', businessId: 'r1', title: 'Kahvelerde %20 indirim', description: 'Hafta içi 08:00–11:00 arası tüm kahvelerde geçerli.', badge: '%20', color: '#7c4a2d', image: 'latte', active: true },
  { id: 'c2', businessId: 'r2', title: 'Burger menüsü 199 TL', description: 'Cheeseburger + patates + içecek, sadece bu hafta.', badge: '199 TL', color: '#1d3266', image: 'cheeseburger', active: true },
  { id: 'c3', businessId: 'm1', title: 'Market fırsatları', description: 'Kahvaltılık ürünlerde 2 al 1 öde.', badge: '2=1', color: '#0e7c4a', image: 'eggs', active: true },
  { id: 'c4', businessId: 'r4', title: 'Büyük pizza orta fiyatına', description: 'Salı ve perşembe akşamları.', badge: 'Salı/Per', color: '#b91c1c', image: 'margherita', active: true },
]

const W = ['06:45', '07:30', '08:15', '09:00', '10:30', '12:00', '13:30', '15:00', '16:30', '17:45', '19:00', '21:00', '23:00']
const routes: BusRoute[] = [
  { id: 'b1', from: 'Kampüs', to: 'Güzelyurt', durationMin: 20, stops: ['Kampüs Ana Kapı', 'Kalkanlı', 'Güzelyurt Sanayi', 'Güzelyurt Merkez'], weekday: W, weekend: ['09:00', '11:00', '13:00', '15:00', '17:00', '19:00', '22:00'], note: 'Öğrenci kartı ile indirimli.' },
  { id: 'b2', from: 'Güzelyurt', to: 'Kampüs', durationMin: 20, stops: ['Güzelyurt Merkez', 'Güzelyurt Sanayi', 'Kalkanlı', 'Kampüs Ana Kapı'], weekday: ['07:10', '07:55', '08:40', '09:30', '11:00', '12:30', '14:00', '15:30', '17:00', '18:15', '19:30', '21:30', '23:30'], weekend: ['09:30', '11:30', '13:30', '15:30', '17:30', '19:30', '22:30'], note: 'Son sefer gece 23:30.' },
  { id: 'b3', from: 'Kampüs', to: 'Lefkoşa', durationMin: 50, stops: ['Kampüs Ana Kapı', 'Kalkanlı', 'Zümrütköy', 'Lefkoşa Otogar', 'Lefkoşa Merkez'], weekday: ['07:00', '09:30', '12:30', '15:30', '18:00', '20:30'], weekend: ['09:30', '13:30', '17:30', '20:30'], note: 'Bagaj bölmesi mevcut.' },
  { id: 'b4', from: 'Lefkoşa', to: 'Kampüs', durationMin: 50, stops: ['Lefkoşa Merkez', 'Lefkoşa Otogar', 'Zümrütköy', 'Kalkanlı', 'Kampüs Ana Kapı'], weekday: ['08:00', '11:00', '14:00', '17:00', '19:30', '22:00'], weekend: ['11:00', '15:00', '19:00', '22:00'], note: 'Cuma 22:00 seferi yoğundur.' },
  { id: 'b5', from: 'Kampüs Ring', to: 'Yurtlar ↔ Akademik Bölge', durationMin: 8, stops: ['Yurtlar', 'Yemekhane', 'Kütüphane', 'Mühendislik', 'Spor Merkezi'], weekday: ['07:40', '08:10', '08:40', '09:10', '10:10', '11:10', '12:10', '13:10', '14:10', '15:10', '16:10', '17:10', '18:10'], weekend: ['10:00', '12:00', '14:00', '16:00'], note: 'Kampüs içi ücretsiz ring.' },
]

const weather: WeatherDemo = {
  city: 'Güzelyurt', temp: 17, feels: 16, condition: 'Parçalı bulutlu', wind: 14, rain: 20, humidity: 64,
  hourly: [
    { h: '11:00', t: 17, c: 'Parçalı bulutlu', r: 10 }, { h: '12:00', t: 18, c: 'Güneşli', r: 5 }, { h: '13:00', t: 19, c: 'Güneşli', r: 5 },
    { h: '14:00', t: 19, c: 'Parçalı bulutlu', r: 10 }, { h: '15:00', t: 18, c: 'Bulutlu', r: 20 }, { h: '16:00', t: 17, c: 'Bulutlu', r: 30 },
    { h: '17:00', t: 15, c: 'Hafif yağmur', r: 55 }, { h: '18:00', t: 14, c: 'Hafif yağmur', r: 60 }, { h: '19:00', t: 13, c: 'Bulutlu', r: 30 },
  ],
  daily: [
    { d: 'Bugün', min: 11, max: 19, c: 'Parçalı bulutlu', r: 20 }, { d: 'Paz', min: 10, max: 17, c: 'Hafif yağmur', r: 70 },
    { d: 'Pzt', min: 9, max: 16, c: 'Yağmurlu', r: 80 }, { d: 'Sal', min: 9, max: 17, c: 'Bulutlu', r: 30 },
    { d: 'Çar', min: 10, max: 19, c: 'Güneşli', r: 5 }, { d: 'Per', min: 11, max: 20, c: 'Güneşli', r: 0 }, { d: 'Cum', min: 11, max: 19, c: 'Parçalı bulutlu', r: 10 },
  ],
}

const mapPoints: MapPoint[] = [
  { id: 'mp1', name: 'Yurt 1 & 2', type: 'Yurt', x: 150, y: 150, description: 'Lisans öğrenci yurtları, çamaşırhane ve çalışma salonu.', hours: '7/24' },
  { id: 'mp2', name: 'Yurt 3 & 4', type: 'Yurt', x: 140, y: 330, description: 'Yurtlar bölgesi; yakınında Kampüs Market bulunur.', hours: '7/24' },
  { id: 'mp3', name: 'Merkez Yemekhane', type: 'Yemekhane', x: 380, y: 210, description: 'Öğle ve akşam tabldot servisi.', hours: '11:30–14:00, 17:00–19:30' },
  { id: 'mp4', name: 'Kampüs Kafeteryası', type: 'Kafeterya', x: 470, y: 300, description: 'Günlük menü, tost, çay-kahve.', hours: '08:00–22:00' },
  { id: 'mp5', name: 'Kampüs Çarşı (X Kafe)', type: 'Kafeterya', x: 560, y: 190, description: 'Kafe, kırtasiye ve küçük dükkanlar.', hours: '08:00–00:00' },
  { id: 'mp6', name: 'Mühendislik Binası', type: 'Derslik', x: 720, y: 140, description: 'Mühendislik bölümleri, laboratuvarlar ve amfiler.', hours: '08:00–21:00' },
  { id: 'mp7', name: 'İİBF & Ortak Derslikler', type: 'Derslik', x: 760, y: 330, description: 'Ortak dersler ve seminer salonları.', hours: '08:00–21:00' },
  { id: 'mp8', name: 'Kütüphane', type: 'Kütüphane', x: 600, y: 420, description: 'Sessiz çalışma alanları, grup odaları, fotokopi.', hours: 'Final haftası 7/24' },
  { id: 'mp9', name: 'Spor Merkezi', type: 'Spor', x: 300, y: 470, description: 'Kapalı salon, fitness, yüzme havuzu.', hours: '07:00–23:00' },
  { id: 'mp10', name: 'Ana Futbol Sahası', type: 'Spor', x: 170, y: 520, description: 'Çim saha ve atletizm pisti.', hours: '07:00–22:00' },
  { id: 'mp11', name: 'Ana Kapı Durağı', type: 'Durak', x: 880, y: 520, description: 'Güzelyurt ve Lefkoşa otobüsleri buradan kalkar.', hours: 'Sefer saatlerine göre' },
  { id: 'mp12', name: 'Yurtlar Ring Durağı', type: 'Durak', x: 260, y: 240, description: 'Kampüs içi ring servis durağı.', hours: '07:40–18:10' },
  { id: 'mp13', name: 'Kültür ve Kongre Merkezi', type: 'Derslik', x: 860, y: 230, description: 'Konser, mezuniyet ve konferanslar.', hours: 'Etkinliğe göre' },
  { id: 'mp14', name: 'Kampüs Market', type: 'Kafeterya', x: 250, y: 380, description: 'Yurtlara en yakın market.', hours: '07:00–02:00' },
]

const couriers: Courier[] = [
  { id: 'c-1', name: 'Can Öztürk', rating: 4.9, hue: 200, phone: '0533 111 22 33' },
  { id: 'c-2', name: 'Ece Arslan', rating: 4.8, hue: 330, phone: '0533 444 55 66' },
  { id: 'c-3', name: 'Burak Çelik', rating: 4.7, hue: 40, phone: '0533 777 88 99' },
]

export function createSeed(): DB {
  return {
    version: DB_VERSION,
    users: structuredClone(users),
    businesses: structuredClone(businesses),
    products: [...structuredClone(menu), ...structuredClone(groceries)],
    orders: [],
    tasks: structuredClone(tasks),
    events: structuredClone(events),
    news: structuredClone(news),
    campaigns: structuredClone(campaigns),
    routes: structuredClone(routes),
    weather: structuredClone(weather),
    notices: [
      { id: 'nt1', userId: '*', title: 'Yeni kampanya yayınlandı', body: 'X Kafe’de kahvelerde %20 indirim başladı.', at: now - 2 * 3600000, read: false, link: '/isletme/r1' },
      { id: 'nt2', userId: '*', title: 'Yeni etkinlik eklendi', body: 'Kış Konseri 11 Aralık’ta. Yerini ayırt!', at: now - DAY, read: false, link: '/etkinlik/e1' },
    ],
    tickets: [],
    favorites: { u1: ['r1', 'r3'] },
    settings: { ...defaultSettings, foodPlatformFee: 5, businessCommission: 12, refund: { cancelBeforeAccept: 100, cancelAfterAccept: 50, cancelAfterPickup: 0, missingItemPartial: true } },
    mapPoints: structuredClone(mapPoints),
    couriers: structuredClone(couriers),
  }
}
