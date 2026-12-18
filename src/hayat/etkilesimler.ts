// Etkileşim kaydı: her nesnenin yeri, yarıçapı, istemi, kilit nedeni ve eylemi.
// Oyuncu yalnızca bulunduğu mekândaki, yarıçap içindeki ve yüzünü döndüğü en yakın nesneyle etkileşir;
// bir E basışı yalnızca bir nesneyi tetikler. Kapalı etkileşimler nedenini söyler.
import * as M from './mantik/motor';
import { pijamaliMi } from './mantik/kombin';
import type { Adim, PlanGorevi } from './mantik/plan';
import { uygula, panelAc, kapatinca, durumAl, kaydet, perdeIndir, bildir } from './depo';
import { IC_MEKANLAR, isinlaYerel, mekanDurumu, dunyaNokta, type IcMekanId, type MekanId } from './mekan';
import { KAPILAR, TEZGAHLAR, CIKISLAR, YEMEK_KONUMU, kapiDisi } from './dunya/noktalar';
import { odakKapat, odakAc, yuzOdagi, boyOdagi, icOdak, pozla, icNokta } from './sahne';
import { YERLER, type YerId } from '../icerik/barbie/yerler';
import { yemekYeriBul } from '../icerik/barbie/yemekYerleri';
import { RAF_ADI, urunBul, type Urun } from '../icerik/barbie/market';
import { oyun } from '../durum';

export interface Etkilesim {
  id: string; mekan: MekanId; x: number; z: number; r: number;
  etiket: (d: M.OyunDurumu) => string;
  kilit?: (d: M.OyunDurumu) => string | undefined;
  eylem: () => void;
}

// ---------------------------------------------------------------- kapılar
export function kapidanGir(yer: YerId) {
  const k = KAPILAR.find((x) => x.yer === yer);
  if (!k) return;
  perdeIndir();
  mekanDurumu.sinifYeri = k.ic === 'sinif' ? k.yer : null;
  const m = IC_MEKANLAR[k.ic];
  isinlaYerel(k.ic, m.giris.x, m.giris.z, m.giris.yon);
  kaydet();
}
/** İç mekândan bir başka iç mekâna (merdiven, market kapısı) */
export function iceGec(m: IcMekanId, capa?: string) {
  perdeIndir();
  const t = IC_MEKANLAR[m], c = capa ? t.capalar[capa] : t.giris;
  // çapanın önüne, yüzü odaya dönük bırak
  const yon = capa ? c.yon + Math.PI : c.yon;
  isinlaYerel(m, c.x + Math.sin(yon) * 0.6, c.z + Math.cos(yon) * 0.6, yon);
  kaydet();
}
export function disariCik() {
  const m = mekanDurumu.mekan;
  if (m === 'kampus') return;
  const c = CIKISLAR[m];
  if (c.tur === 'ic') { iceGec(c.mekan, c.capa); return; }
  if (c.tur === 'yok') return;
  const yer: YerId | null = c.tur === 'kapi' ? c.yer : (mekanDurumu.sinifYeri as YerId | null);
  const k = KAPILAR.find((x) => x.yer === yer) ?? KAPILAR[0];
  const [x, z] = kapiDisi(k, 2.6);
  perdeIndir();
  mekanDurumu.sinifYeri = null;
  isinlaYerel('kampus', x, z, Math.atan2(k.normal[0], k.normal[1]));
  kaydet();
}
const yakin = (m: IcMekanId, capa: string, r: number) => {
  if (mekanDurumu.mekan !== m) return false;
  const c = IC_MEKANLAR[m].capalar[capa], [x, z] = dunyaNokta(m, c.x, c.z);
  return Math.hypot(oyun.oyuncu.x - x, oyun.oyuncu.z - z) < r;
};
/** O an bulunulan yer (varış olayı için) */
export function bulunulanYer(): YerId | null {
  const m = mekanDurumu.mekan;
  switch (m) {
    case 'oda': return 'maviYurt';
    case 'market': return 'market';
    case 'sinif': return mekanDurumu.sinifYeri as YerId | null;
    case 'smAlt': return 'yemekhane';
    case 'kahve': return 'kulupOdasi';
    case 'kafes': return 'okeyMasasi';
    case 'kola': return 'ikiKola';
    case 'kenOda': return 'kenOdasi';
    case 'smGiris':
      if (yakin('smGiris', 'ondi', 2.2)) return 'ondi';
      if (yakin('smGiris', 'favorite', 2.2)) return 'theFavorite';
      if (yakin('smGiris', 'okey', 3.5)) return 'okeyKafe';
      return 'sosyalMerkez';
  }
  const o = oyun.oyuncu;
  for (const t of TEZGAHLAR) if (Math.hypot(o.x - t.nokta[0], o.z - t.nokta[1]) < 5) return t.yer;
  return null;
}

const oturmaGeriAl = () => { oyun.oyuncu.anim = 'idle'; };
const kapanista = (...f: (() => void)[]) => kapatinca.push(...f);

/** Masadaki görev (ödev ya da prova) ve kilit nedeni */
function masaGorevi(d: M.OyunDurumu): { tur: 'odev' | 'prova' | null; neden?: string } {
  const g = M.aktifGorev(d);
  if (g?.tur === 'odev') return { tur: 'odev' };
  if (g?.tur === 'prova') return { tur: 'prova' };
  const plandaki = d.plan.gorevler.find((x) => x.tur === 'odev' || x.tur === 'prova');
  if (plandaki && d.gorevler[plandaki.id].durum === 'tamamlandi') return { tur: null, neden: `"${plandaki.baslik}" bugün tamamlandı.` };
  if (plandaki) return { tur: null, neden: M.etkilesimDenetle(d, plandaki.tur === 'odev' ? 'odevBitti' : 'provaBitti', 'maviYurt').neden };
  return { tur: null, neden: 'Bugün masada yapılacak ödev ya da prova yok.' };
}

function sinifKilidi(d: M.OyunDurumu, olay: 'dersKatildi' | 'sunumBitti'): string | undefined {
  const yer = mekanDurumu.sinifYeri as YerId | null;
  if (!yer) return 'Sınıf bilinmiyor';
  const g = M.aktifGorev(d);
  const ilgili = d.plan.gorevler.find((x) => x.adimlar.some((a) => a.tip === 'olay' && a.olay === olay));
  if (g && ilgili && g.id === ilgili.id && !g.yerler.includes(yer)) return `${g.baslik} ${YERLER[g.yerler[0]].ad} sınıfında; burası ${YERLER[yer].kisa}.`;
  const e = M.etkilesimDenetle(d, olay, yer);
  return e.izin ? undefined : e.neden;
}

// ---------------------------------------------------------------- kayıt
const ic = (m: IcMekanId, capa: string, r: number, e: Omit<Etkilesim, 'id' | 'mekan' | 'x' | 'z' | 'r'>): Etkilesim => {
  const [x, z] = icNokta(m, IC_MEKANLAR[m].capalar[capa]);
  return { id: `${m}:${capa}`, mekan: m, x, z, r, ...e };
};
const C = (m: IcMekanId, capa: string) => IC_MEKANLAR[m].capalar[capa];

/** Bir okey masasına otur: güney sandalyesi, masaya arkadan yukarıdan bakış */
function okeyeOtur(m: IcMekanId, yer: YerId) {
  const c = C(m, 'okey'); const [x, z] = icNokta(m, c);
  pozla(x, z, c.yon, 'sit');
  const o = oyun.oyuncu;
  const [mx, mz] = [x + Math.sin(c.yon) * 1.05, z + Math.cos(c.yon) * 1.05];
  odakAc(x - Math.sin(c.yon) * 2.4, o.zy + 3.2, z - Math.cos(c.yon) * 2.4, mx, o.zy + 0.7, mz);
  panelAc({ tur: 'okey', yer }); kapanista(odakKapat, oturmaGeriAl);
}

export const ETKILESIMLER: Etkilesim[] = [
  // ---- Mavi Yurt odası
  ic('oda', 'yatak', 1.3, {
    etiket: (d) => (!d.uyandi ? 'Uyan ve kalk' : 'Yatak: dinlen / günü bitir'),
    eylem: () => {
      const d = durumAl();
      if (!d.uyandi) { const s = uygula(M.olay(d, 'uyandi', 'maviYurt', `uyan:${d.gun}`)); if (s.durum.uyandi) oyun.oyuncu.anim = 'emote-yes'; setTimeout(() => { if (oyun.oyuncu.anim === 'emote-yes') oyun.oyuncu.anim = 'idle'; }, 1200); return; }
      const c = C('oda', 'yatak'); const [x, z] = icNokta('oda', c);
      pozla(x, z, c.yon, 'sit');
      icOdak('oda', [0.6, 2.1, 1.4], [-1.6, 0.8, -1.6]);
      panelAc({ tur: 'yatak' }); kapanista(odakKapat, oturmaGeriAl);
    },
  }),
  ic('oda', 'dolap', 1.2, {
    etiket: () => 'Dolabı aç',
    eylem: () => {
      const c = C('oda', 'dolap'); const [x, z] = icNokta('oda', c);
      pozla(x, z, 0); boyOdagi(2.4, 0.5);
      panelAc({ tur: 'dolap' }); kapanista(odakKapat);
    },
  }),
  ic('oda', 'ayna', 1.1, {
    etiket: () => 'Makyaj aynası',
    eylem: () => {
      const c = C('oda', 'ayna'); const [x, z] = icNokta('oda', c);
      pozla(x, z, c.yon); yuzOdagi();
      panelAc({ tur: 'ayna' }); kapanista(odakKapat);
    },
  }),
  ic('oda', 'masa', 1.2, {
    etiket: (d) => (masaGorevi(d).tur === 'prova' ? 'Masaya otur: sunum provası' : 'Masaya otur: dizüstü'),
    kilit: (d) => masaGorevi(d).neden,
    eylem: () => {
      const d = durumAl(), t = masaGorevi(d).tur;
      if (!t) return;
      if (t === 'odev') { const s = uygula(M.odevBaslat(d)); if (s.hata) return; }
      const c = C('oda', 'masaOtur'); const [x, z] = icNokta('oda', c);
      pozla(x, z, c.yon, 'sit');
      icOdak('oda', [-0.9, 2.2, -0.3], [-3.3, 0.85, 2.0]);
      panelAc({ tur: t }); kapanista(odakKapat, oturmaGeriAl);
    },
  }),
  ic('oda', 'kapi', 1.1, { etiket: () => 'Dışarı çık (kampüs)', kilit: (d) => (pijamaliMi(d.kiyafet) ? 'Pijama yalnızca yurtta giyilir: önce dolaptan üstünü değiştir' : undefined), eylem: disariCik }),
  // ---- sınıf
  ic('sinif', 'sira', 1.3, {
    etiket: () => 'Sıraya otur: derse katıl',
    kilit: (d) => sinifKilidi(d, 'dersKatildi'),
    eylem: () => {
      const c = C('sinif', 'siraOtur'); const [x, z] = icNokta('sinif', c);
      pozla(x, z, c.yon, 'sit');
      icOdak('sinif', [4.6, 2.3, 3.6], [0.5, 1.4, -4.5]);
      panelAc({ tur: 'ders', yer: mekanDurumu.sinifYeri as YerId }); kapanista(odakKapat, oturmaGeriAl);
    },
  }),
  ic('sinif', 'kursu', 1.4, {
    etiket: () => 'Kürsüye geç: sunumu başlat',
    kilit: (d) => sinifKilidi(d, 'sunumBitti'),
    eylem: () => {
      const c = C('sinif', 'kursuArkasi'); const [x, z] = icNokta('sinif', c);
      pozla(x, z, c.yon);
      icOdak('sinif', [-1.2, 2.0, 1.6], [-0.4, 1.5, -4.4]);
      panelAc({ tur: 'sunum' }); kapanista(odakKapat, oturmaGeriAl);
    },
  }),
  ic('sinif', 'kapi', 1.1, { etiket: () => 'Sınıftan çık', eylem: disariCik }),
  // ---- market
  ...(['icecek', 'sut', 'meyve', 'atistirmalik'] as Urun['raf'][]).map((raf) => ic('market', raf, 1.3, {
    etiket: () => `Raf: ${RAF_ADI[raf]}`,
    eylem: () => panelAc({ tur: 'raf', raf }),
  })),
  ic('market', 'kasa', 1.3, { etiket: () => 'Kasa: öde', eylem: () => panelAc({ tur: 'kasa' }) }),
  ic('market', 'kapi', 1.1, { etiket: () => 'Marketten çık (Sosyal Merkez)', eylem: disariCik }),
  // ---- Sosyal Merkez giriş katı
  ...([['ondi', 'ondi'], ['favorite', 'theFavorite'], ['cayOcagi', 'okeyKafe']] as const).map(([capa, yer]) => ic('smGiris', capa, 1.4, {
    etiket: () => `Menü: ${yemekYeriBul(yer)?.ad ?? yer}`,
    eylem: () => panelAc({ tur: 'yemek', yer }),
  })),
  ic('smGiris', 'market', 1.5, { etiket: () => 'Markete gir', eylem: () => iceGec('market') }),
  ic('smGiris', 'okey', 1.5, { etiket: () => 'Okey kafe: 101 oyna', eylem: () => okeyeOtur('smGiris', 'okeyKafe') }),
  ic('smGiris', 'merdiven', 1.4, { etiket: () => 'Merdivenden in: Yemekhane', eylem: () => iceGec('smAlt') }),
  ic('smGiris', 'kapi', 1.2, { etiket: () => 'Sosyal Merkez\'den çık', eylem: disariCik }),
  // ---- yemekhane (alt kat)
  ic('smAlt', 'yemekhane', 1.6, { etiket: () => 'Yemekhane: tabldot al', eylem: () => panelAc({ tur: 'yemek', yer: 'yemekhane' }) }),
  ic('smAlt', 'merdiven', 1.4, { etiket: () => 'Merdivenden çık: giriş katı', eylem: () => iceGec('smGiris', 'merdiven') }),
  // ---- Kahve Dünyası
  ic('kahve', 'tezgah', 1.5, { etiket: () => 'Kahve Dünyası: menü', eylem: () => panelAc({ tur: 'yemek', yer: 'kulupOdasi' }) }),
  ic('kahve', 'kulup', 1.6, {
    etiket: (d) => { const g = d.plan.gorevler.find((x) => x.kulup); return g?.kulup ? `Kulüp masası: ${g.kulup.ad}` : 'Kulüp masası'; },
    kilit: (d) => { const e = M.etkilesimDenetle(d, 'kulupTamam', 'kulupOdasi'); return e.izin ? undefined : e.neden; },
    eylem: () => {
      const c = C('kahve', 'kulup'); const [x, z] = icNokta('kahve', c);
      pozla(x, z, c.yon, 'sit'); icOdak('kahve', [-2.5, 2.4, 2.4], [-2.5, 0.8, -1.2]);
      panelAc({ tur: 'kulup' }); kapanista(odakKapat, oturmaGeriAl);
    },
  }),
  ic('kahve', 'kapi', 1.2, { etiket: () => 'Kahve Dünyası\'ndan çık', eylem: disariCik }),
  // ---- Kafes
  ic('kafes', 'okey', 1.5, { etiket: () => 'Arkadaş masası: 101 oyna', eylem: () => okeyeOtur('kafes', 'okeyMasasi') }),
  ic('kafes', 'tezgah', 1.5, { etiket: () => 'Kafes: çay ve tost', eylem: () => panelAc({ tur: 'yemek', yer: 'okeyMasasi' }) }),
  ic('kafes', 'kapi', 1.2, { etiket: () => 'Kafes\'ten çık', eylem: disariCik }),
  // ---- İki Kola Kafası (Dream House partisi)
  ic('kola', 'pist', 1.8, {
    etiket: () => 'Dans pisti: Dream House partisi',
    eylem: () => {
      const c = C('kola', 'pist'); const [x, z] = icNokta('kola', c);
      pozla(x, z, 0); icOdak('kola', [0, 2.6, 3.8], [0, 1.0, -0.6]);
      panelAc({ tur: 'parti' }); kapanista(odakKapat, oturmaGeriAl);
    },
  }),
  ic('kola', 'tezgah', 1.5, { etiket: () => 'Bar: içecekler', eylem: () => panelAc({ tur: 'yemek', yer: 'ikiKola' }) }),
  ic('kola', 'kapi', 1.2, { etiket: () => 'Partiden çık', eylem: disariCik }),
  // ---- Ken'in odası
  ic('kenOda', 'masa', 1.4, {
    etiket: () => 'Ken\'le masaya otur',
    eylem: () => {
      const c = C('kenOda', 'masa'); const [x, z] = icNokta('kenOda', c);
      pozla(x, z, c.yon, 'sit'); icOdak('kenOda', [2.6, 2.0, 0.9], [0.9, 0.9, -1.4]);
      panelAc({ tur: 'ken' }); kapanista(odakKapat, oturmaGeriAl);
    },
  }),
  ic('kenOda', 'kapi', 1.2, { etiket: () => 'Ken\'in odasından çık', eylem: disariCik }),
  // ---- kampüs: binalara giriş
  ...KAPILAR.map((k): Etkilesim => {
    const [x, z] = kapiDisi(k, 1.0);
    return { id: `kapi:${k.yer}`, mekan: 'kampus', x, z, r: 2.6, etiket: () => `Gir: ${YERLER[k.yer].ad}`, eylem: () => kapidanGir(k.yer) };
  }),
  // ---- açık hava tezgâhları
  ...TEZGAHLAR.map((t): Etkilesim => ({
    id: `tezgah:${t.yer}`, mekan: 'kampus', x: t.nokta[0], z: t.nokta[1], r: 2.8,
    etiket: () => (t.yer === 'tatlici' ? 'Tatlıcı: menü / cupcake süsle' : `Menü: ${yemekYeriBul(t.yer)?.ad ?? t.tabela}`),
    eylem: () => {
      const d = durumAl(), g = M.aktifGorev(d);
      if (t.yer === 'tatlici' && g?.tur === 'tatliSusleme') { panelAc({ tur: 'tatli' }); return; }
      panelAc({ tur: 'yemek', yer: t.yer });
    },
  })),
];

// ---------------------------------------------------------------- görev hedefi
/** Hedef: hangi yer(ler) ve o yerin iç mekânında hangi çapa */
function adimYeri(d: M.OyunDurumu, g: PlanGorevi, a: Adim): { yerler: YerId[]; obje: string | null } {
  switch (a.tip) {
    case 'kiyafet': return { yerler: ['maviYurt'], obje: 'dolap' };
    case 'makyaj': case 'makyajYok': return { yerler: ['maviYurt'], obje: 'ayna' };
    case 'liste': {
      const alinan = d.gorevAlimlari[g.id] ?? {};
      const eksik = (g.liste ?? []).find((l) => (alinan[l.urun] ?? 0) + (d.sepet[l.urun] ?? 0) < l.adet);
      return { yerler: ['market'], obje: eksik ? urunBul(eksik.urun)!.raf : 'kasa' };
    }
    case 'olay':
      switch (a.olay) {
        case 'hazirim': return { yerler: ['maviYurt'], obje: 'dolap' };
        case 'uyandi': case 'dinlendi': return { yerler: ['maviYurt'], obje: 'yatak' };
        case 'odevBitti': case 'provaBitti': return { yerler: ['maviYurt'], obje: 'masa' };
        case 'dersKatildi': return { yerler: g.yerler, obje: 'sira' };
        case 'sunumBitti': return { yerler: g.yerler, obje: 'kursu' };
        case 'kulupTamam': return { yerler: ['kulupOdasi'], obje: 'kulup' };
        case 'okeyElBitti': return { yerler: ['okeyKafe'], obje: 'okey' };
        case 'kenBitti': return { yerler: ['kenOdasi'], obje: 'masa' };
        case 'partiBitti': return { yerler: ['ikiKola'], obje: 'pist' };
        case 'tatliBitti': return { yerler: ['tatlici'], obje: null };
        case 'odemeYapildi': return g.tur === 'alisveris' ? { yerler: ['market'], obje: 'kasa' } : { yerler: g.yerler, obje: null };
        case 'yemekYendi': return { yerler: d.siparis?.yer ? [d.siparis.yer] : g.yerler, obje: null };
        default: return { yerler: a.yerler ?? g.yerler, obje: null };
      }
  }
}
/** Bir yerin bulunduğu iç mekân (yoksa kampüs) ve o mekândaki çapası */
function yerinMekani(y: YerId): { mekan: MekanId; sinif?: YerId; capa?: string } {
  if (y === 'maviYurt') return { mekan: 'oda' };
  if (y === 'market') return { mekan: 'market' };
  const yk = YEMEK_KONUMU[y];
  if (yk) return { mekan: yk.mekan, capa: yk.tezgah };
  const k = KAPILAR.find((x) => x.yer === y);
  if (k) return k.ic === 'sinif' ? { mekan: 'sinif', sinif: y } : { mekan: k.ic };
  return { mekan: 'kampus' };
}
/** Kampüste bir yerin hedef noktası: kendi kapısı, tezgâhı ya da bulunduğu binanın kapısı */
function kampusNoktasi(y: YerId): [number, number] | null {
  const k = KAPILAR.find((x) => x.yer === y); if (k) return kapiDisi(k, 1.0);
  const t = TEZGAHLAR.find((x) => x.yer === y); if (t) return t.nokta;
  const ym = yerinMekani(y);
  if (ym.mekan !== 'kampus') {
    // iç mekânın binasının kapısı (market ve yemekhane Sosyal Merkez'de)
    let m: IcMekanId = ym.mekan as IcMekanId;
    for (let i = 0; i < 4; i++) { const c = CIKISLAR[m]; if (c.tur === 'ic') m = c.mekan; else if (c.tur === 'yok') m = 'smGiris'; else break; }
    const c = CIKISLAR[m];
    if (c.tur === 'kapi') { const kk = KAPILAR.find((x) => x.yer === c.yer); if (kk) return kapiDisi(kk, 1.0); }
  }
  return null;
}
/** İç mekândan hedefe giden ilk çıkış çapası (merdiven, market kapısı ya da dış kapı) */
function icYol(m: IcMekanId, hedef: MekanId): string {
  if (m === 'smAlt') return 'merdiven';
  if (m === 'smGiris' && hedef === 'smAlt') return 'merdiven';
  if (m === 'smGiris' && hedef === 'market') return 'market';
  return 'kapi';
}

/** Aktif görevin şu anki hedef noktaları (dünya koordinatı); bina girişinden odadaki nesneye kadar */
export function hedefNoktalari(d: M.OyunDurumu): { x: number; z: number; ic: boolean }[] {
  const g = M.aktifGorev(d);
  const m = mekanDurumu.mekan;
  let yerler: YerId[], obje: string | null;
  if (!g) { yerler = ['maviYurt']; obje = 'yatak'; }
  else {
    const eksik = M.eksikAdimlar(d, g);
    if (!eksik.length) return [];
    ({ yerler, obje } = adimYeri(d, g, eksik[0].a));
  }
  if (m !== 'kampus') {
    const burada = yerler.find((y) => { const ym = yerinMekani(y); return ym.mekan === m && (m !== 'sinif' || ym.sinif === mekanDurumu.sinifYeri); });
    if (burada) {
      const capa = obje ?? yerinMekani(burada).capa;
      const c = capa ? IC_MEKANLAR[m].capalar[capa] : undefined;
      if (!c) return [];
      const [x, z] = dunyaNokta(m, c.x, c.z);
      return [{ x, z, ic: true }];
    }
    // başka yere gidilecek: önce bu mekândan doğru çıkış
    const hedefMekan = yerinMekani(yerler[0]).mekan;
    const c = IC_MEKANLAR[m].capalar[icYol(m, hedefMekan)];
    if (!c) return [];
    const [x, z] = dunyaNokta(m, c.x, c.z);
    return [{ x, z, ic: true }];
  }
  return yerler.map(kampusNoktasi).filter((p): p is [number, number] => !!p).map(([x, z]) => ({ x, z, ic: false }));
}

export const kilitBildir = (neden: string) => bildir(neden, 'hata');

/** Test ve hata ayıklama: oyuncuyu bir etkileşimin tam üstüne koyar (window.__oyun.git) */
export function testGit(id: string): boolean {
  const e = ETKILESIMLER.find((x) => x.id === id);
  if (!e) return false;
  if (e.mekan === 'kampus') isinlaYerel('kampus', e.x, e.z, oyun.oyuncu.yon);
  else { const k = IC_MEKANLAR[e.mekan].koken; if (e.mekan === 'sinif' && !mekanDurumu.sinifYeri) mekanDurumu.sinifYeri = 'dk'; isinlaYerel(e.mekan, e.x - k[0], e.z - k[2], oyun.oyuncu.yon); }
  return true;
}
