// İç mekânlar (Mavi Yurt odası, sınıf, market) ve kampüs ile aralarındaki kapı geçişleri.
// İç mekânlar kampüsten uzakta, kendi zemininde kurulan ayrı sahnelerdir: içerideyken kampüs çizilmez,
// hareket ve kamera odanın duvarlarına ve eşyalarına göre sınırlanır. Kapılar iki yönlü bağlantıdır.
import { carpisma } from '../oyun/carpisma';
import { DENIZ_Y, yerY, yuk } from '../arazi';
import { SINIR } from '../veri';
import { oyun } from '../durum';

export type IcMekanId = 'oda' | 'sinif' | 'market' | 'smGiris' | 'smAlt' | 'kahve' | 'kafes' | 'kola' | 'kenOda';
export type MekanId = 'kampus' | IcMekanId;
export interface Kutu { x0: number; z0: number; x1: number; z1: number; h: number }
export interface Capa { x: number; z: number; yon: number }
export interface IcMekanTanim {
  id: IcMekanId; ad: string; gen: number; der: number; yuk: number;
  koken: [number, number, number];
  giris: Capa;
  engeller: Kutu[];
  capalar: Record<string, Capa>;
}

const PI = Math.PI;
/** merkezli kutu */
const kutu = (x: number, z: number, g: number, d: number, h: number): Kutu => ({ x0: x - g / 2, z0: z - d / 2, x1: x + g / 2, z1: z + d / 2, h });

/** yön: ileri = (sin yon, cos yon); π kuzeye (-z), 0 güneye (+z), π/2 doğuya (+x), -π/2 batıya.
 *  Kapı her zaman güney duvarındadır (z = +der/2). */
export const IC_MEKANLAR: Record<IcMekanId, IcMekanTanim> = {
  oda: {
    id: 'oda', ad: 'Mavi Yurt · Oda 214 (üç kişilik)', gen: 8, der: 7, yuk: 3, koken: [3000, 0, 3000],
    giris: { x: 0.8, z: 2.6, yon: PI },
    engeller: [
      { x0: -4, z0: -3.5, x1: -2.95, z1: -1.35, h: 2.0 }, // ranza
      { x0: -2.9, z0: -3.5, x1: -2.4, z1: -3.0, h: 0.55 }, // komodin
      { x0: -2.3, z0: -3.5, x1: -0.5, z1: -1.25, h: 0.6 }, // çift kişilik yatak
      { x0: 0.8, z0: -3.5, x1: 2.8, z1: -2.85, h: 2.2 }, // dolap
      { x0: 3.35, z0: -1.6, x1: 4, z1: 0.1, h: 0.8 }, // makyaj masası
      { x0: -4, z0: 0.6, x1: -3.25, z1: 2.3, h: 0.78 }, // çalışma masası
    ],
    capalar: {
      yatak: { x: -0.3, z: -2.3, yon: -PI / 2 },
      dolap: { x: 1.8, z: -2.05, yon: PI },
      ayna: { x: 2.65, z: -0.75, yon: PI / 2 },
      aynaOtur: { x: 2.95, z: -0.75, yon: PI / 2 },
      masa: { x: -2.45, z: 1.45, yon: -PI / 2 },
      masaOtur: { x: -2.8, z: 1.45, yon: -PI / 2 },
      kapi: { x: 0.8, z: 3.05, yon: 0 },
    },
  },
  sinif: {
    id: 'sinif', ad: 'Sınıf', gen: 12, der: 10, yuk: 3.4, koken: [3100, 0, 3000],
    giris: { x: 4.5, z: 4.1, yon: PI },
    engeller: [
      ...[-1.4, 0.8, 3.0].flatMap((z) => [-3.2, 0, 3.2].map((x) => ({ x0: x - 0.65, z0: z - 0.32, x1: x + 0.65, z1: z + 0.32, h: 0.75 }))),
      { x0: -3.05, z0: -3.95, x1: -2.15, z1: -3.35, h: 1.15 }, // kürsü
      { x0: -6, z0: -5, x1: 6, z1: -4.85, h: 2.5 }, // perde duvarı payı
    ],
    capalar: {
      sira: { x: 3.2, z: 1.75, yon: PI },
      siraOtur: { x: 3.2, z: 1.45, yon: PI },
      kursu: { x: -2.6, z: -2.75, yon: PI },
      kursuArkasi: { x: -2.6, z: -4.4, yon: 0 },
      kapi: { x: 4.5, z: 4.6, yon: 0 },
    },
  },
  market: {
    id: 'market', ad: 'Kampüs Marketi', gen: 10, der: 8, yuk: 3.2, koken: [3200, 0, 3000],
    giris: { x: -3.5, z: 3.1, yon: PI },
    engeller: [
      { x0: -4.2, z0: -4, x1: -1.4, z1: -3.3, h: 1.8 }, // içecek rafı
      { x0: 1.4, z0: -4, x1: 4.2, z1: -3.3, h: 1.8 }, // süt rafı
      { x0: -3.4, z0: -0.7, x1: -0.7, z1: 0.0, h: 1.2 }, // meyve tezgâhı
      { x0: 0.7, z0: -0.7, x1: 3.4, z1: 0.0, h: 1.4 }, // atıştırmalık rafı
      { x0: 1.8, z0: 2.0, x1: 4.2, z1: 2.8, h: 1.0 }, // kasa
    ],
    capalar: {
      icecek: { x: -2.8, z: -2.5, yon: PI },
      sut: { x: 2.8, z: -2.5, yon: PI },
      meyve: { x: -2.05, z: 0.75, yon: PI },
      atistirmalik: { x: 2.05, z: 0.75, yon: PI },
      kasa: { x: 3.0, z: 1.3, yon: 0 },
      kapi: { x: -3.5, z: 3.55, yon: 0 },
    },
  },
  // Sosyal Merkez giriş katı: girişte yan yana Ondi ve The Favorite, karşılarında market, kuzeyde okey kafe, merdivenle yemekhaneye iniş
  smGiris: {
    id: 'smGiris', ad: 'Sosyal Merkez · Giriş katı', gen: 18, der: 12, yuk: 3.6, koken: [3300, 0, 3000],
    giris: { x: 0, z: 5.0, yon: PI },
    engeller: [
      { x0: -9, z0: 1.0, x1: -8.1, z1: 4.2, h: 1.1 }, // Ondi tezgâhı
      { x0: -9, z0: -3.2, x1: -8.1, z1: 0.0, h: 1.1 }, // The Favorite tezgâhı
      kutu(-5, 2.6, 0.95, 0.95, 0.75), kutu(-5, -1.6, 0.95, 0.95, 0.75), // yemek masaları
      { x0: 8.4, z0: -4.5, x1: 9, z1: -0.1, h: 3 }, { x0: 8.4, z0: 2.1, x1: 9, z1: 5, h: 3 }, // market vitrini
      kutu(2, -3.8, 1.3, 1.3, 0.75), // okey masası
      { x0: 5.2, z0: -6, x1: 7.6, z1: -5.3, h: 1.0 }, // çay ocağı
      { x0: -5.6, z0: -6, x1: -2.4, z1: -4.2, h: 1.0 }, // merdiven boşluğu korkuluğu
    ],
    capalar: {
      ondi: { x: -7.25, z: 2.6, yon: -PI / 2 },
      favorite: { x: -7.25, z: -1.6, yon: -PI / 2 },
      ondiMasa: { x: -5, z: 3.45, yon: PI },
      favoriteMasa: { x: -5, z: -0.75, yon: PI },
      market: { x: 7.6, z: 1.0, yon: PI / 2 },
      okey: { x: 2, z: -2.75, yon: PI },
      cayOcagi: { x: 6.4, z: -4.55, yon: PI },
      merdiven: { x: -4, z: -3.45, yon: PI },
      kapi: { x: 0, z: 5.55, yon: 0 },
    },
  },
  // Sosyal Merkez en alt kat: yemekhane
  smAlt: {
    id: 'smAlt', ad: 'Sosyal Merkez · Alt kat (Yemekhane)', gen: 16, der: 11, yuk: 3.2, koken: [3400, 0, 3000],
    giris: { x: 6.4, z: 3.6, yon: PI },
    engeller: [
      { x0: -6, z0: -5.5, x1: 2, z1: -4.6, h: 1.0 }, // servis bankosu
      ...[-4.5, 0, 4.5].flatMap((x) => [-0.5, 2.8].map((z) => kutu(x, z, 2.4, 0.9, 0.75))),
      { x0: 5.2, z0: 4.75, x1: 8, z1: 5.5, h: 1.2 }, // merdiven
    ],
    capalar: {
      yemekhane: { x: -2, z: -3.8, yon: PI },
      yemekhaneMasa: { x: 0, z: -1.25, yon: 0 },
      merdiven: { x: 6.4, z: 4.2, yon: 0 },
    },
  },
  // Kahve Dünyası (eski Bado binası): bar ve kulüp toplantı masası
  kahve: {
    id: 'kahve', ad: 'Kahve Dünyası', gen: 13, der: 9, yuk: 3.4, koken: [3500, 0, 3000],
    giris: { x: -4, z: 3.5, yon: PI },
    engeller: [
      { x0: 1, z0: -4.5, x1: 6.5, z1: -3.6, h: 1.1 }, // bar
      { x0: -4.1, z0: -1.7, x1: -0.9, z1: -0.3, h: 0.76 }, // kulüp masası
      kutu(3.5, 1.2, 0.8, 0.8, 0.75), kutu(5.2, 2.6, 0.8, 0.8, 0.75),
    ],
    capalar: {
      tezgah: { x: 3.7, z: -2.85, yon: PI },
      kulup: { x: -2.5, z: 0.4, yon: PI },
      kahveMasa: { x: 3.5, z: 2.0, yon: PI },
      kapi: { x: -4, z: 4.05, yon: 0 },
    },
  },
  // Kafes: okulun dışındaki kafe, 101 masaları
  kafes: {
    id: 'kafes', ad: 'Kafes', gen: 14, der: 10, yuk: 3.2, koken: [3600, 0, 3000],
    giris: { x: 0, z: 4.0, yon: PI },
    engeller: [
      kutu(-3, -2, 1.3, 1.3, 0.75), kutu(3.5, -2, 1.3, 1.3, 0.75),
      { x0: 6.2, z0: 0, x1: 7, z1: 3.5, h: 1.1 }, // çay tezgâhı
    ],
    capalar: {
      okey: { x: -3, z: -0.95, yon: PI },
      tezgah: { x: 5.4, z: 1.75, yon: PI / 2 },
      kapi: { x: 0, z: 4.55, yon: 0 },
    },
  },
  // İki Kola Kafası: Dream House partisi
  kola: {
    id: 'kola', ad: 'İki Kola Kafası', gen: 15, der: 11, yuk: 3.8, koken: [3700, 0, 3000],
    giris: { x: -5, z: 4.5, yon: PI },
    engeller: [
      { x0: -1.5, z0: -5.5, x1: 1.5, z1: -4.6, h: 1.1 }, // DJ kabini
      { x0: 6.4, z0: -2, x1: 7.5, z1: 2.5, h: 1.1 }, // bar
    ],
    capalar: {
      pist: { x: 0, z: -0.5, yon: PI },
      tezgah: { x: 5.6, z: 0.25, yon: PI / 2 },
      kapi: { x: -5, z: 5.05, yon: 0 },
    },
  },
  // Ken'in odası (Bordo Yurt A)
  kenOda: {
    id: 'kenOda', ad: 'Bordo Yurt A · Ken\'in odası', gen: 7, der: 6, yuk: 3, koken: [3800, 0, 3000],
    giris: { x: 1.5, z: 2.0, yon: PI },
    engeller: [
      { x0: -3.5, z0: -3, x1: -1.6, z1: -0.7, h: 0.6 }, // yatak
      kutu(1, -1.2, 1.0, 1.0, 0.75), // masa
      { x0: 2.8, z0: -3, x1: 3.5, z1: -2.3, h: 0.9 }, // küçük buzdolabı
    ],
    capalar: {
      masa: { x: 1, z: -0.3, yon: PI },
      kapi: { x: 1.5, z: 2.55, yon: 0 },
    },
  },
};

export const dunyaNokta = (m: IcMekanId, x: number, z: number): [number, number] => [IC_MEKANLAR[m].koken[0] + x, IC_MEKANLAR[m].koken[2] + z];

/** Oyuncunun o an bulunduğu yer: kampüs ya da bir iç mekân (kare başına okunur, React'e bağlı değildir) */
export const mekanDurumu = { mekan: 'kampus' as MekanId, donus: null as null | Capa, sinifYeri: null as null | string };

const R = 0.38;
/** Oda içinde çarpışma: duvarlar ve eşya kutuları (daire–kutu itme) */
function icCoz(m: IcMekanTanim, x: number, z: number, r: number, cikti: { x: number; z: number }) {
  let lx = x - m.koken[0], lz = z - m.koken[2], carpti = false;
  const gx = m.gen / 2 - r, gz = m.der / 2 - r;
  if (lx < -gx) { lx = -gx; carpti = true; } if (lx > gx) { lx = gx; carpti = true; }
  if (lz < -gz) { lz = -gz; carpti = true; } if (lz > gz) { lz = gz; carpti = true; }
  for (const k of m.engeller) {
    const px = Math.max(k.x0, Math.min(k.x1, lx)), pz = Math.max(k.z0, Math.min(k.z1, lz));
    const dx = lx - px, dz = lz - pz, u = Math.hypot(dx, dz);
    if (u < r) {
      carpti = true;
      if (u > 1e-4) { lx = px + (dx / u) * r; lz = pz + (dz / u) * r; }
      else { // kutunun içinde: en yakın kenara it
        const s = [lx - k.x0, k.x1 - lx, lz - k.z0, k.z1 - lz], i = s.indexOf(Math.min(...s));
        if (i === 0) lx = k.x0 - r; else if (i === 1) lx = k.x1 + r; else if (i === 2) lz = k.z0 - r; else lz = k.z1 + r;
      }
    }
  }
  cikti.x = lx + m.koken[0]; cikti.z = lz + m.koken[2];
  return carpti;
}

/** Hareketin ortamı: Denetim.tsx bunu kullanır; kampüste özgün çarpışma ve arazi, iç mekânda oda */
export const ortam = {
  coz(x: number, z: number, r: number, cikti: { x: number; z: number }): boolean {
    const m = mekanDurumu.mekan;
    return m === 'kampus' ? carpisma.coz(x, z, r, cikti) : icCoz(IC_MEKANLAR[m], x, z, r, cikti);
  },
  /** bu noktaya geçilemez mi (bina içi, deniz, dik basamak) */
  gecilmez(x: number, z: number, ayakY: number): boolean {
    if (mekanDurumu.mekan !== 'kampus') return false;
    return carpisma.icindeMi(x, z) || yerY(x, z) < DENIZ_Y + 0.25 || yuk(x, z) - ayakY > 0.9;
  },
  yukseklik(x: number, z: number): number {
    const m = mekanDurumu.mekan;
    return m === 'kampus' ? yuk(x, z) : IC_MEKANLAR[m].koken[1];
  },
  sinir(): number { return mekanDurumu.mekan === 'kampus' ? SINIR - 15 : 99999; },
  /** iç mekânda kamera: odaktan geriye, duvara çarpmadan gidilebilecek en uzun mesafe (yatay) */
  kameraSiniri(ox: number, oz: number, hx: number, hz: number, istenen: number): number {
    const m = mekanDurumu.mekan;
    if (m === 'kampus') return istenen;
    const t = IC_MEKANLAR[m], lx = ox - t.koken[0], lz = oz - t.koken[2];
    const gx = t.gen / 2 - 0.25, gz = t.der / 2 - 0.25;
    let en = istenen;
    if (hx > 1e-4) en = Math.min(en, (gx - lx) / hx); if (hx < -1e-4) en = Math.min(en, (-gx - lx) / hx);
    if (hz > 1e-4) en = Math.min(en, (gz - lz) / hz); if (hz < -1e-4) en = Math.min(en, (-gz - lz) / hz);
    return Math.max(0.6, en);
  },
};
void R;

/** Oyuncuyu bir iç mekâna ya da kampüse taşır */
export function isinlaYerel(m: MekanId, x: number, z: number, yon: number) {
  mekanDurumu.mekan = m;
  const o = oyun.oyuncu;
  let wx = x, wz = z;
  if (m !== 'kampus') [wx, wz] = dunyaNokta(m, x, z);
  Object.assign(o, { x: wx, z: wz, y: 0, zy: ortam.yukseklik(wx, wz), vy: 0, hiz: 0, yerde: true, yon, gorunur: true, anim: 'idle' });
  oyun.kamera.yaw = yon; oyun.kamera.pitch = m === 'kampus' ? 0.24 : 0.32;
  oyun.kamera.mesafe = m === 'kampus' ? 6 : 3.6;
}
/** Oyuncunun iç mekândaki yerel konumu */
export function yerelKonum(): { x: number; z: number } {
  const m = mekanDurumu.mekan;
  if (m === 'kampus') return { x: oyun.oyuncu.x, z: oyun.oyuncu.z };
  return { x: oyun.oyuncu.x - IC_MEKANLAR[m].koken[0], z: oyun.oyuncu.z - IC_MEKANLAR[m].koken[2] };
}
