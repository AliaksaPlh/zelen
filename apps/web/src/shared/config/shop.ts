export const shop = {
  address: 'Гамарника 30, Минск',
  district: 'Зелёный Луг',
  districtIn: 'Зелёном Лугу',
  districtFrom: 'Зелёного Луга',
  hours: '9:00–21:00',
  instagramHandle: 'zelen.minsk',
  instagramUrl: 'https://instagram.com/zelen.minsk',
  // Point for Hamarnika 30, Minsk (Yandex Maps).
  latitude: 53.957201,
  longitude: 27.605588,
} as const;

function mapPoint() {
  return `${shop.longitude},${shop.latitude}`;
}

export function shopMapEmbedUrl() {
  const point = mapPoint();
  return `https://yandex.ru/map-widget/v1/?ll=${point}&z=16&pt=${point},pm2gnm`;
}

export function shopMapUrl() {
  const point = mapPoint();
  return `https://yandex.ru/maps/?ll=${point}&z=17&pt=${point}&text=${encodeURIComponent(shop.address)}`;
}
