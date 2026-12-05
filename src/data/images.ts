// Görsel kataloğu. Fotoğraflar Unsplash lisansıyla ücretsiz kullanılabilen görsellerden çekilir.
// Bir görsel yüklenemezse <Img> bileşeni tasarımlı bir yedek (ikon + gradyan) gösterir.

export interface ImageDef {
  id?: string // Unsplash photo id
  icon: string // yedek ikon anahtarı (Img.tsx)
  from: string
  to: string
}

const u = (id: string, icon: string, from: string, to: string): ImageDef => ({ id, icon, from, to })

export const IMAGES: Record<string, ImageDef> = {
  // Restoran kapakları
  'cover-cafe': u('1554118811-1e0d58224f24', 'coffee', '#7c4a2d', '#d6a77a'),
  'cover-restaurant': u('1517248135467-4c7edcad34c4', 'utensils', '#1d3266', '#ff7a1a'),
  'cover-doner': u('1555939594-58d7cb561ad1', 'flame', '#7a2e0e', '#ff9f43'),
  'cover-pizza': u('1513104890138-7c749659a591', 'pizza', '#9a1b1b', '#ffb347'),
  'cover-cafeteria': u('1567521464027-f127ff144326', 'utensils', '#0e9a59', '#a7f3d0'),
  'cover-pide': u('1565299624946-b28f40a0ae38', 'flame', '#8a4b08', '#fcd34d'),
  'cover-market-a': u('1542838132-92c53300491e', 'basket', '#0e7c4a', '#86efac'),
  'cover-market-b': u('1534723452862-4c874018d66d', 'basket', '#1d3266', '#93c5fd'),
  'cover-market-c': u('1604719312566-8912e9227c6a', 'basket', '#ff7a1a', '#fed7aa'),
  // Yemekler
  burger: u('1568901346375-23c9450c58cd', 'burger', '#92400e', '#fbbf24'),
  cheeseburger: u('1550547660-d9450f859349', 'burger', '#a16207', '#fde047'),
  doubleburger: u('1553979459-d2229ba7433b', 'burger', '#78350f', '#f59e0b'),
  fries: u('1573080496219-bb080dd4f877', 'fries', '#b45309', '#fde68a'),
  pizza: u('1513104890138-7c749659a591', 'pizza', '#b91c1c', '#fca5a5'),
  margherita: u('1574071318508-1cdbab80d002', 'pizza', '#dc2626', '#fef3c7'),
  pepperoni: u('1628840042765-356cda07504e', 'pizza', '#991b1b', '#fdba74'),
  veggiepizza: u('1571407970349-bc81e7e96d47', 'pizza', '#15803d', '#fde68a'),
  pide: u('1565299624946-b28f40a0ae38', 'flame', '#92400e', '#fcd34d'),
  lahmacun: u('1590947132387-155cc02f3212', 'flame', '#9a3412', '#fdba74'),
  adana: u('1603360946369-dc9bb6258143', 'flame', '#7f1d1d', '#fb923c'),
  durum: u('1626700051175-6818013e1d4f', 'wrap', '#a16207', '#fde68a'),
  doner: u('1529006557810-274b9b2fc783', 'flame', '#7c2d12', '#fdba74'),
  pasta: u('1621996346565-e3dbc646d9a9', 'pasta', '#b45309', '#fef08a'),
  alfredo: u('1645112411341-6c4fd023714a', 'pasta', '#a16207', '#fefce8'),
  soup: u('1547592166-23ac45744acd', 'soup', '#c2410c', '#fed7aa'),
  salad: u('1512621776951-a57141f2eefd', 'salad', '#15803d', '#bbf7d0'),
  caesar: u('1550304943-4f24f54ddde9', 'salad', '#4d7c0f', '#ecfccb'),
  coffee: u('1509042239860-f550ce710b93', 'coffee', '#451a03', '#d6a77a'),
  latte: u('1461023058943-07fcbe16d735', 'coffee', '#78350f', '#fde68a'),
  americano: u('1495474472287-4d71bcdd2085', 'coffee', '#292524', '#a8a29e'),
  tea: u('1556679343-c7306c1976bc', 'cup', '#9a3412', '#fecaca'),
  cola: u('1554866585-cd94860890b7', 'drink', '#7f1d1d', '#fca5a5'),
  lemonade: u('1621263764928-df1444c5e859', 'drink', '#a16207', '#fef9c3'),
  ayran: u('1571212515416-fef01fc43637', 'drink', '#64748b', '#f1f5f9'),
  cake: u('1578985545062-69928b1d9587', 'cake', '#831843', '#fbcfe8'),
  cheesecake: u('1533134242443-d4fd215305ad', 'cake', '#9d174d', '#fde68a'),
  tiramisu: u('1571877227200-a0d98ea607e9', 'cake', '#44403c', '#e7e5e4'),
  kunefe: u('1519676867240-f03562e64548', 'cake', '#c2410c', '#fde68a'),
  sutlac: u('1488477181946-6428a0291777', 'cake', '#a8a29e', '#fafaf9'),
  sandwich: u('1528735602780-2552fd46c7af', 'sandwich', '#a16207', '#fef3c7'),
  toast: u('1528736235302-52922df5c122', 'sandwich', '#b45309', '#fde68a'),
  breakfast: u('1533089860892-a7c6f0a88666', 'egg', '#a16207', '#fef9c3'),
  simit: u('1509440159596-0249088772ff', 'wheat', '#92400e', '#fde68a'),
  dailymenu: u('1546069901-ba9599a7e63c', 'utensils', '#15803d', '#d9f99d'),
  // Market
  milk: u('1563636619-e9143da7973b', 'milk', '#1d4ed8', '#dbeafe'),
  cheese: u('1486297678162-eb2a19b0a32d', 'milk', '#ca8a04', '#fef9c3'),
  yogurt: u('1488477181946-6428a0291777', 'milk', '#64748b', '#f8fafc'),
  eggs: u('1582722872445-44dc5f7e3c8f', 'egg', '#b45309', '#fef3c7'),
  bread: u('1509440159596-0249088772ff', 'wheat', '#92400e', '#fde68a'),
  rice: u('1586201375761-83865001e31c', 'wheat', '#78716c', '#f5f5f4'),
  pastadry: u('1551462147-37885acc36f1', 'pasta', '#ca8a04', '#fef08a'),
  lentil: u('1515543904379-3d757afe72e4', 'wheat', '#c2410c', '#ffedd5'),
  water: u('1548839140-29a749e1cf4d', 'droplet', '#0369a1', '#e0f2fe'),
  juice: u('1600271886742-f049cd451bba', 'drink', '#ea580c', '#ffedd5'),
  chips: u('1566478989037-eec170784d0b', 'cookie', '#ca8a04', '#fef3c7'),
  chocolate: u('1511381939415-e44015466834', 'cookie', '#451a03', '#a8a29e'),
  cookies: u('1499636136210-6f4ee915583e', 'cookie', '#92400e', '#fde68a'),
  banana: u('1571771894821-ce9b6c11b08e', 'apple', '#ca8a04', '#fef9c3'),
  apple: u('1560806887-1e4cd0b6cbd6', 'apple', '#b91c1c', '#fee2e2'),
  tomato: u('1546094096-0df4bcaaa337', 'apple', '#dc2626', '#fecaca'),
  cucumber: u('1449300079323-02e209d9d3a6', 'carrot', '#15803d', '#dcfce7'),
  icecream: u('1497034825429-c343d7c6a68f', 'icecream', '#db2777', '#fce7f3'),
  honey: u('1587049352846-4a222e784d38', 'droplet', '#b45309', '#fde68a'),
  olives: u('1593030668930-8130abedd2b0', 'apple', '#3f6212', '#ecfccb'),
  cleaning: u('1585421514738-01798e348b17', 'sparkles', '#0e7490', '#cffafe'),
  dishsoap: u('1622560480605-d83c853bc5c3', 'sparkles', '#16a34a', '#dcfce7'),
  tissue: u('1584556812952-905ffd0c611a', 'sparkles', '#64748b', '#f1f5f9'),
  shampoo: u('1631729371254-42c2892f0e6e', 'bath', '#7c3aed', '#ede9fe'),
  toothpaste: u('1559591937-abc4b7d8a9e8', 'bath', '#0284c7', '#e0f2fe'),
  frozenpizza: u('1593560708920-61dd98c46a4e', 'snow', '#1e40af', '#dbeafe'),
  coffeebeans: u('1559056199-641a0ac8b55e', 'coffee', '#451a03', '#d6d3d1'),
  // Etkinlik
  concert: u('1501386761578-eac5c94b800a', 'music', '#4c1d95', '#f0abfc'),
  football: u('1574629810360-7efbbe195018', 'trophy', '#166534', '#bbf7d0'),
  running: u('1461896836934-ffe607ba8211', 'trophy', '#9a3412', '#fed7aa'),
  seminar: u('1540575467063-178a50c2df87', 'mic', '#1e3a8a', '#bfdbfe'),
  club: u('1522202176988-66273c2fd55f', 'users', '#0f766e', '#99f6e4'),
  social: u('1529156069898-49953e39b3ac', 'users', '#be185d', '#fbcfe8'),
  campus: u('1523050854058-8df90110c9f1', 'school', '#0b1736', '#93c5fd'),
  library: u('1521587760476-6c12a4b040da', 'book', '#78350f', '#fde68a'),
  cinema: u('1489599849927-2ee91cede3ba', 'film', '#111827', '#f87171'),
  foodfest: u('1555939594-58d7cb561ad1', 'flame', '#9a3412', '#fdba74'),
}

export function imageUrl(key: string, w = 640): string | undefined {
  const def = IMAGES[key]
  if (!def?.id) return undefined
  return `https://images.unsplash.com/photo-${def.id}?auto=format&fit=crop&w=${w}&q=70`
}
