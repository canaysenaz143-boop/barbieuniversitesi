// MERKEZİ GÖREV DURUM MAKİNESİ
// Oyunun bütün kalıcı durumu (gün, saat, plan, görevler, görünüm, para, envanter) burada tutulur ve
// yalnızca bu dosyadaki saf işlevlerle değişir. Her işlev durumu kopyalayıp yeni durum döndürür;
// aynı işlem kimliği (islenenler) ikinci kez gelirse yok sayılır: çift tıklama ya da sayfa yenileme
// görevi, parayı ya da ödülü iki kez işleyemez. Sahneden (three.js) bağımsızdır; testler: testler/*.test.ts
import { planUret, listeTutari, type Adim, type GunPlani, type OlayTip, type PlanGorevi } from './plan.ts';
import { BOS_MAKYAJ, giy, kombinGiy, kombinTamam, makyajDenetle, makyajTemiz, stilDenetle, cikar, type Giyilen, type Makyaj } from './kombin.ts';
import { HAZIR_KOMBINLER, type Kategori } from '../../icerik/barbie/kiyafetler.ts';
import type { MakyajTur } from '../../icerik/barbie/makyaj.ts';
import { BASLANGIC_PARASI, GUNLUK_HARCLIK, urunBul } from '../../icerik/barbie/market.ts';
import { yemekYeriBul } from '../../icerik/barbie/yemekYerleri.ts';
import { GECE_SINIRI, UYANMA, saatYaz } from '../../icerik/barbie/takvim.ts';
import { YERLER, YEMEK_YERLERI, IKRAM_YERLERI, type YerId } from '../../icerik/barbie/yerler.ts';
import { ODEV_SORULARI } from '../../icerik/barbie/odevSorulari.ts';
import { rastgele, karistir, metinTohum } from './rastgele.ts';

export const KAYIT_SURUMU = 1;
export type GorevDurumu = 'kilitli' | 'aktif' | 'tamamlandi';
export interface GorevKaydi { durum: GorevDurumu; olaylar: string[]; gecikti: boolean; tamamSaat?: number }
export interface ParaHareketi { id: string; tutar: number; aciklama: string; gun: number; saat: number }
export interface Siparis { id: string; yer: YerId; kalemler: string[]; tutar: number; odendi: boolean; yendi: boolean; gorevId: string | null }
export type Mekan = 'kampus' | 'oda' | 'sinif' | 'market' | 'smGiris' | 'smAlt' | 'kahve' | 'kafes' | 'kola' | 'kenOda';
export interface Konum { mekan: Mekan; x: number; z: number; yon: number; sinifYeri?: YerId }

export interface OyunDurumu {
  surum: number;
  mod: 'normal' | 'demo';
  tohum: number;
  gun: number;
  dakika: number;
  uyandi: boolean;
  plan: GunPlani;
  gorevler: Record<string, GorevKaydi>;
  kiyafet: Giyilen;
  makyaj: Makyaj;
  para: number;
  envanter: Record<string, number>;
  sepet: Record<string, number>;
  /** ödenmiş alışverişlerden alışveriş görevine sayılanlar: görev kimliği → ürün → adet */
  gorevAlimlari: Record<string, Record<string, number>>;
  /** son ödemenin ürünleri (iade yalnızca bunlardan yapılabilir) */
  sonFis: { id: string; urunler: Record<string, number> } | null;
  siparis: Siparis | null;
  odev: { gorevId: string; sorular: string[]; cozulen: string[] } | null;
  hareketler: ParaHareketi[];
  islenenler: string[];
  puan: number;
  destekGunu: number;
  konum: Konum;
}
export interface Sonuc { durum: OyunDurumu; tamam?: PlanGorevi; mesaj?: string; eksikler?: string[]; hata?: string }

const kopya = (d: OyunDurumu): OyunDurumu => structuredClone(d);
const islendi = (d: OyunDurumu, id: string) => d.islenenler.includes(id);
const isle = (d: OyunDurumu, id: string) => { d.islenenler.push(id); if (d.islenenler.length > 400) d.islenenler.splice(0, d.islenenler.length - 400); };
function paraHareketi(d: OyunDurumu, id: string, tutar: number, aciklama: string) {
  d.para += tutar;
  d.hareketler.push({ id, tutar, aciklama, gun: d.gun, saat: Math.floor(d.dakika) });
  if (d.hareketler.length > 60) d.hareketler.splice(0, d.hareketler.length - 60);
}

export const BASLANGIC_KONUMU: Konum = { mekan: 'oda', x: 0, z: 0, yon: Math.PI };

export function yeniOyun(tohum: number, mod: 'normal' | 'demo' = 'normal', gun = 1): OyunDurumu {
  const d: OyunDurumu = {
    surum: KAYIT_SURUMU, mod, tohum, gun, dakika: UYANMA, uyandi: false,
    plan: planUret(tohum, gun, BASLANGIC_PARASI),
    gorevler: {}, kiyafet: kombinGiy(HAZIR_KOMBINLER.find((k) => k.stil === 'pijama')!.parcalar), makyaj: { ...BOS_MAKYAJ },
    para: BASLANGIC_PARASI, envanter: {}, sepet: {}, gorevAlimlari: {}, sonFis: null, siparis: null, odev: null,
    hareketler: [{ id: 'baslangic', tutar: BASLANGIC_PARASI, aciklama: 'Dönem başı bütçesi', gun, saat: UYANMA }],
    islenenler: [], puan: 0, destekGunu: 0, konum: { ...BASLANGIC_KONUMU },
  };
  d.gorevler = gorevKayitlari(d.plan);
  return d;
}

function gorevKayitlari(p: GunPlani): Record<string, GorevKaydi> {
  const k: Record<string, GorevKaydi> = {};
  p.gorevler.forEach((g, i) => { k[g.id] = { durum: i === 0 ? 'aktif' : 'kilitli', olaylar: [], gecikti: false }; });
  return k;
}

// ---------------------------------------------------------------- sorgular
export const aktifGorev = (d: OyunDurumu): PlanGorevi | null => d.plan.gorevler.find((g) => d.gorevler[g.id]?.durum === 'aktif') ?? null;
export const gorevIndex = (d: OyunDurumu, id: string) => d.plan.gorevler.findIndex((g) => g.id === id);
export const tumZorunlularBitti = (d: OyunDurumu) => d.plan.gorevler.every((g) => !g.zorunlu || d.gorevler[g.id]?.durum === 'tamamlandi');

/** Bir adımın şu an sağlanıp sağlanmadığı ve sağlanmıyorsa nedeni */
export function adimDurumu(d: OyunDurumu, g: PlanGorevi, a: Adim): { tamam: boolean; neden?: string } {
  const k = d.gorevler[g.id];
  switch (a.tip) {
    case 'olay': return { tamam: !!k?.olaylar.includes(a.id) };
    case 'kiyafet': { const s = stilDenetle(d.kiyafet, a.stil); return { tamam: s.uygun, neden: s.eksikler.join(', ') }; }
    case 'makyaj': { const s = makyajDenetle(d.makyaj, a.gerekli); return { tamam: s.uygun, neden: s.eksikler.join(', ') }; }
    case 'makyajYok': return { tamam: makyajTemiz(d.makyaj), neden: 'Makyaj henüz çıkarılmadı' };
    case 'liste': {
      const alinan = d.gorevAlimlari[g.id] ?? {};
      const eksik = (g.liste ?? []).filter((l) => (alinan[l.urun] ?? 0) < l.adet).map((l) => `${l.adet - (alinan[l.urun] ?? 0)} × ${urunBul(l.urun)?.ad}`);
      return { tamam: eksik.length === 0, neden: eksik.length ? `Eksik (ödenmiş): ${eksik.join(', ')}` : undefined };
    }
  }
}
export const eksikAdimlar = (d: OyunDurumu, g: PlanGorevi) => g.adimlar.map((a) => ({ a, ...adimDurumu(d, g, a) })).filter((x) => !x.tamam);

/** Aktif görev tüm adımları sağlıyorsa tamamlar ve sıradakini açar (yalnızca bir kez) */
function degerlendir(d: OyunDurumu): PlanGorevi | undefined {
  const g = aktifGorev(d);
  if (!g) return undefined;
  if (eksikAdimlar(d, g).length) return undefined;
  const islemId = `tamam:${g.id}`;
  if (islendi(d, islemId)) return undefined;
  isle(d, islemId);
  const k = d.gorevler[g.id];
  k.durum = 'tamamlandi'; k.tamamSaat = Math.floor(d.dakika);
  d.puan += k.gecikti ? Math.ceil(g.odul / 2) : g.odul;
  const i = gorevIndex(d, g.id);
  const sonraki = d.plan.gorevler[i + 1];
  if (sonraki && d.gorevler[sonraki.id].durum === 'kilitli') d.gorevler[sonraki.id].durum = 'aktif';
  if (g.tur === 'odev' || g.tur === 'prova') d.odev = null;
  return g;
}

/** Bir etkileşim aktif görevin hangi adımına denk düşer; kilitliyse açık nedenini verir */
export function etkilesimDenetle(d: OyunDurumu, olay: OlayTip, yer?: YerId): { izin: boolean; neden?: string; gorev?: PlanGorevi; adim?: Adim } {
  const g = aktifGorev(d);
  const uyan = (gg: PlanGorevi) => gg.adimlar.find((a) => a.tip === 'olay' && a.olay === olay && (!a.yerler || !yer || a.yerler.includes(yer)));
  if (g) { const a = uyan(g); if (a) return { izin: true, gorev: g, adim: a }; }
  const ileri = d.plan.gorevler.find((x) => d.gorevler[x.id].durum === 'kilitli' && uyan(x));
  if (ileri) return { izin: false, neden: `"${ileri.baslik}" görevi kilitli: önce "${g?.baslik ?? '—'}" görevini tamamla.` };
  return { izin: false, neden: g ? `Şu anki görev: "${g.baslik}".` : 'Bugünün görevleri bitti.' };
}

/** Görev olayı: yalnızca aktif görevin uygun adımına işlenir. Adım koşulları sağlanınca görev biter. */
export function olay(d0: OyunDurumu, tip: OlayTip, yer?: YerId, islemId?: string): Sonuc {
  if (islemId && islendi(d0, islemId)) return { durum: d0, mesaj: 'Bu işlem zaten yapıldı.' };
  const e = etkilesimDenetle(d0, tip, yer);
  if (!e.izin || !e.gorev || !e.adim) {
    // yere varmak ya da "Hazırım" kilitli bir görevi açmaz ama hata da değildir
    return { durum: d0, mesaj: tip === 'vardi' || tip === 'hazirim' ? undefined : e.neden, hata: tip === 'vardi' || tip === 'hazirim' ? undefined : e.neden };
  }
  const d = kopya(d0);
  if (islemId) isle(d, islemId);
  // olay adımları sırayla: bir olay adımı, ondan önceki olay adımları tamamlanmadan sayılmaz
  const g = e.gorev, k = d.gorevler[g.id];
  const olayAdimlari: Adim[] = g.adimlar.filter((a) => a.tip === 'olay');
  const sira = olayAdimlari.indexOf(e.adim);
  const onceki = olayAdimlari.slice(0, sira).filter((a) => !k.olaylar.includes(a.id));
  if (onceki.length) return { durum: d0, hata: `Önce: ${onceki.map((a) => a.metin).join(', ')}` };
  // görevi bitiren son olay, canlı koşullar (kıyafet, makyaj, liste) sağlanmadan işlenmez: pijamayla sunum olmaz
  if (g.adimlar[g.adimlar.length - 1] === e.adim) {
    const canli = eksikAdimlar(d0, g).filter((x) => x.a.tip !== 'olay');
    if (canli.length) return { durum: d0, eksikler: canli.map((x) => (x.neden ? `${x.a.metin}: ${x.neden}` : x.a.metin)) };
  }
  if (!k.olaylar.includes(e.adim.id)) k.olaylar.push(e.adim.id);
  if (tip === 'uyandi') d.uyandi = true;
  const tamam = degerlendir(d);
  if (tamam) return { durum: d, tamam };
  const eksik = eksikAdimlar(d, g);
  return { durum: d, eksikler: eksik.map((x) => x.neden ?? x.a.metin) };
}

/** Görünüm, envanter gibi canlı koşullar değişince aktif görevi yeniden değerlendirir */
function canliDegerlendir(d: OyunDurumu): PlanGorevi | undefined { return degerlendir(d); }

/** Görevin bitmesi için "tamamla" denince eksikleri açıkça söyler (örn. pijamayla sunuma gitmek) */
export function gorevEksikleri(d: OyunDurumu): string[] {
  const g = aktifGorev(d);
  return g ? eksikAdimlar(d, g).map((x) => (x.neden ? `${x.a.metin}: ${x.neden}` : x.a.metin)) : [];
}

// ---------------------------------------------------------------- görünüm
export function kiyafetGiy(d0: OyunDurumu, id: string): Sonuc {
  const d = kopya(d0); d.kiyafet = giy(d.kiyafet, id);
  return { durum: d, tamam: canliDegerlendir(d) };
}
export function kiyafetCikar(d0: OyunDurumu, kategori: Kategori): Sonuc {
  const d = kopya(d0); d.kiyafet = cikar(d.kiyafet, kategori);
  return { durum: d, tamam: canliDegerlendir(d) };
}
export function hazirKombin(d0: OyunDurumu, kombinId: string): Sonuc {
  const k = HAZIR_KOMBINLER.find((x) => x.id === kombinId);
  if (!k) return { durum: d0, hata: 'Kombin bulunamadı' };
  const d = kopya(d0); d.kiyafet = kombinGiy(k.parcalar);
  return { durum: d, tamam: canliDegerlendir(d) };
}
/** "Hazırım": kombin tamam değilse düğme pasiftir; tamamsa görevin olay adımı işlenir */
export function hazirim(d: OyunDurumu): Sonuc {
  if (!kombinTamam(d.kiyafet)) return { durum: d, hata: 'Önce eksik parçaları giy.' };
  const g = aktifGorev(d);
  if (!g?.adimlar.some((a) => a.tip === 'olay' && a.olay === 'hazirim')) return { durum: d, mesaj: 'Kombinin kaydedildi.' };
  const s = olay(d, 'hazirim');
  if (!s.tamam && !s.hata) {
    const eksik = gorevEksikleri(s.durum);
    return { ...s, eksikler: eksik, mesaj: eksik.length ? undefined : 'Hazırsın!' };
  }
  return s;
}
export function makyajSec(d0: OyunDurumu, tur: MakyajTur, id: string | null): Sonuc {
  const d = kopya(d0); d.makyaj = { ...d.makyaj, [tur]: id };
  return { durum: d, tamam: canliDegerlendir(d) };
}
export function makyajCikar(d0: OyunDurumu): Sonuc {
  const d = kopya(d0); d.makyaj = { ...BOS_MAKYAJ };
  return { durum: d, tamam: canliDegerlendir(d) };
}

// ---------------------------------------------------------------- zaman
export function zamanIlerle(d0: OyunDurumu, dakika: number): OyunDurumu {
  if (dakika <= 0 || d0.dakika >= GECE_SINIRI) return d0;
  const d = kopya(d0);
  d.dakika = Math.min(GECE_SINIRI, d.dakika + dakika);
  gecikmeIsaretle(d);
  return d;
}
/** Zaman pencereleri kilitlemez: süresi geçen aktif görev "gecikti" olur ve telafi yolu gösterilir */
function gecikmeIsaretle(d: OyunDurumu) {
  const g = aktifGorev(d);
  if (g && d.dakika > g.bitis && !d.gorevler[g.id].gecikti) d.gorevler[g.id].gecikti = true;
}
/** Etkinlik saatine kadar bekle (erken gelindiyse) */
export function bekle(d: OyunDurumu, hedefDakika: number): OyunDurumu { return zamanIlerle(d, hedefDakika - d.dakika); }

/** Gün yalnızca zorunlu görevler bitince ve yatakta "Günü bitir" seçilince değişir */
export function gunuBitir(d0: OyunDurumu): Sonuc {
  if (!tumZorunlularBitti(d0)) return { durum: d0, hata: 'Günü bitirmek için önce bugünün zorunlu görevlerini tamamla.', eksikler: gorevEksikleri(d0) };
  const islemId = `gunSonu:${d0.gun}`;
  if (islendi(d0, islemId)) return { durum: d0 };
  const d = kopya(d0);
  isle(d, islemId);
  d.gun += 1;
  d.dakika = UYANMA;
  d.uyandi = false;
  d.plan = planUret(d.tohum, d.gun, d.para + GUNLUK_HARCLIK, d0.plan.sablon);
  d.gorevler = gorevKayitlari(d.plan);
  d.kiyafet = kombinGiy(HAZIR_KOMBINLER.find((k) => k.stil === 'pijama')!.parcalar);
  d.makyaj = { ...BOS_MAKYAJ };
  d.sepet = {}; d.siparis = null; d.odev = null; d.sonFis = null;
  d.konum = { ...BASLANGIC_KONUMU };
  const harc = `harclik:${d.gun}`;
  if (!islendi(d, harc)) { isle(d, harc); paraHareketi(d, harc, GUNLUK_HARCLIK, `${d.gun}. gün harçlığı`); }
  return { durum: d, mesaj: `${d.gun}. gün başladı` };
}

// ---------------------------------------------------------------- market
export const sepetTutari = (s: Record<string, number>) => Object.entries(s).reduce((t, [u, a]) => t + (urunBul(u)?.fiyat ?? 0) * a, 0);
export function sepeteEkle(d0: OyunDurumu, urun: string, adet = 1): Sonuc {
  if (!urunBul(urun)) return { durum: d0, hata: 'Ürün bulunamadı' };
  const d = kopya(d0);
  d.sepet[urun] = Math.max(0, (d.sepet[urun] ?? 0) + adet);
  if (!d.sepet[urun]) delete d.sepet[urun];
  return { durum: d };
}
/** Kasada ödeme. Ürünler ancak ödeme tamamlanınca envantere geçer. fisId aynıysa ikinci kez ödenmez. */
export function odemeYap(d0: OyunDurumu, fisId: string): Sonuc {
  const islemId = `fis:${fisId}`;
  if (islendi(d0, islemId)) return { durum: d0, mesaj: 'Bu fiş zaten ödendi.' };
  const tutar = sepetTutari(d0.sepet);
  if (tutar <= 0) return { durum: d0, hata: 'Sepet boş.' };
  if (tutar > d0.para) return { durum: d0, hata: `Bütçe yetmiyor: sepet ${tutar} TL, bütçe ${d0.para} TL. Sepetten ürün çıkar ya da öğrenci desteği al.` };
  let d = kopya(d0);
  isle(d, islemId);
  paraHareketi(d, islemId, -tutar, `Market alışverişi (${Object.values(d.sepet).reduce((a, b) => a + b, 0)} ürün)`);
  for (const [u, a] of Object.entries(d.sepet)) d.envanter[u] = (d.envanter[u] ?? 0) + a;
  d.sonFis = { id: fisId, urunler: { ...d.sepet } };
  const g = aktifGorev(d);
  if (g?.tur === 'alisveris') {
    const al = (d.gorevAlimlari[g.id] ??= {});
    for (const [u, a] of Object.entries(d.sepet)) al[u] = (al[u] ?? 0) + a;
  }
  d.sepet = {};
  let tamam: PlanGorevi | undefined;
  if (g?.tur === 'alisveris') {
    const s = olay(d, 'odemeYapildi', 'market');
    d = s.durum; tamam = s.tamam;
    if (!tamam) return { durum: d, eksikler: gorevEksikleri(d), mesaj: `Ödendi: ${tutar} TL` };
  }
  return { durum: d, tamam, mesaj: g?.tur === 'alisveris' ? undefined : `Ödendi: ${tutar} TL (alışveriş görevi şu an aktif değil; bu alışveriş göreve sayılmaz)` };
}
/** Son fişteki, listede olmayan (fazla) ürünleri iade eder: para geri gelir, envanterden düşer */
export function iadeEt(d0: OyunDurumu, urun: string): Sonuc {
  const f = d0.sonFis;
  if (!f || !f.urunler[urun] || (d0.envanter[urun] ?? 0) < 1) return { durum: d0, hata: 'Bu ürün son fişte yok ya da envanterde kalmadı.' };
  const g = aktifGorev(d0);
  const gerekli = g?.tur === 'alisveris' ? g.liste?.find((l) => l.urun === urun)?.adet ?? 0 : 0;
  const alinan = g ? d0.gorevAlimlari[g.id]?.[urun] ?? 0 : 0;
  if (gerekli && alinan <= gerekli) return { durum: d0, hata: 'Bu ürün alışveriş listende; iade edersen görev eksik kalır.' };
  const d = kopya(d0);
  const id = `iade:${f.id}:${urun}:${f.urunler[urun]}`;
  isle(d, id);
  d.sonFis!.urunler[urun]--;
  d.envanter[urun]--;
  if (g && d.gorevAlimlari[g.id]?.[urun]) d.gorevAlimlari[g.id][urun]--;
  paraHareketi(d, id, urunBul(urun)!.fiyat, `İade: ${urunBul(urun)!.ad}`);
  return { durum: d, mesaj: `${urunBul(urun)!.ad} iade edildi` };
}
/** Bütçe zorunlu alışverişe ya da yemeğe yetmezse günde bir kez açık telafi: eksik tutar kadar öğrenci desteği */
export function destekGerekli(d: OyunDurumu): number {
  const g = aktifGorev(d);
  if (!g) return 0;
  if (g.tur === 'alisveris') {
    const alinan = d.gorevAlimlari[g.id] ?? {};
    const kalan = (g.liste ?? []).reduce((t, l) => t + Math.max(0, l.adet - (alinan[l.urun] ?? 0)) * (urunBul(l.urun)?.fiyat ?? 0), 0);
    return Math.max(0, kalan - d.para);
  }
  if (g.tur === 'yemek' && !d.siparis?.odendi) return Math.max(0, 55 - d.para);
  return 0;
}
export function destekAl(d0: OyunDurumu): Sonuc {
  const miktar = destekGerekli(d0);
  if (miktar <= 0) return { durum: d0, hata: 'Şu an desteğe gerek yok.' };
  if (d0.destekGunu === d0.gun) return { durum: d0, hata: 'Bugünün desteği kullanıldı.' };
  const d = kopya(d0);
  const id = `destek:${d.gun}`;
  isle(d, id); d.destekGunu = d.gun;
  paraHareketi(d, id, miktar, 'Öğrenci desteği (görev telafisi)');
  return { durum: d, mesaj: `${miktar} TL öğrenci desteği eklendi` };
}
export const listeTutariGorev = (g: PlanGorevi) => listeTutari(g.liste ?? []);

// ---------------------------------------------------------------- yemek
/** Sipariş ver ve öde. Aynı sipariş kimliği ikinci kez ödenmez. Sadece menüyü açmak bir şey yapmaz. */
export function siparisVer(d0: OyunDurumu, yer: YerId, kalemler: string[], siparisId: string): Sonuc {
  const islemId = `siparis:${siparisId}`;
  if (islendi(d0, islemId)) return { durum: d0, mesaj: 'Bu sipariş zaten verildi.' };
  const y = yemekYeriBul(yer);
  const yemekYeri = YEMEK_YERLERI.includes(yer);
  if (!y || (!yemekYeri && !IKRAM_YERLERI.includes(yer))) return { durum: d0, hata: 'Burası bir yemek noktası değil.' };
  const menu = kalemler.map((k) => y.menu.find((m) => m.id === k));
  if (!kalemler.length || menu.some((m) => !m)) return { durum: d0, hata: 'Menüden seçim yap.' };
  if (yemekYeri && !menu.some((m) => m!.ana)) return { durum: d0, hata: 'Doymak için en az bir ana yemek seç.' };
  if (d0.siparis && d0.siparis.odendi && !d0.siparis.yendi) return { durum: d0, hata: 'Önce önündeki yemeği bitir.' };
  const tutar = menu.reduce((t, m) => t + m!.fiyat, 0);
  if (tutar > d0.para) return { durum: d0, hata: `Bütçe yetmiyor: ${tutar} TL. Daha ucuz bir şey seç.` };
  let d = kopya(d0);
  isle(d, islemId);
  paraHareketi(d, islemId, -tutar, `${y.ad} siparişi`);
  const g = aktifGorev(d);
  d.siparis = { id: siparisId, yer, kalemler: [...kalemler], tutar, odendi: true, yendi: false, gorevId: g?.tur === 'yemek' && yemekYeri ? g.id : null };
  if (g?.tur === 'yemek' && yemekYeri) { const s = olay(d, 'odemeYapildi', yer); d = s.durum; }
  return { durum: d, mesaj: `${y.ad}: ${tutar} TL ödendi. Masaya geç ve ye.` };
}
export function yemekYe(d0: OyunDurumu): Sonuc {
  const s = d0.siparis;
  if (!s || !s.odendi) return { durum: d0, hata: 'Önce sipariş verip ödemelisin.' };
  if (s.yendi) return { durum: d0, mesaj: 'Yemek zaten bitti.' };
  let d = kopya(d0);
  d.siparis!.yendi = true;
  d = zamanIlerle(d, 25);
  const g = aktifGorev(d);
  if (g?.tur === 'yemek' && s.gorevId === g.id) {
    const r = olay(d, 'yemekYendi', s.yer, `ye:${s.id}`);
    return { ...r, mesaj: r.tamam ? undefined : r.hata };
  }
  return { durum: d, mesaj: 'Afiyet olsun! (Yemek görevi şu an aktif değil.)' };
}

// ---------------------------------------------------------------- HTML ödevi
export function odevBaslat(d0: OyunDurumu): Sonuc {
  const g = aktifGorev(d0);
  if (!g || g.tur !== 'odev') return { durum: d0, hata: etkilesimDenetle(d0, 'odevBitti', 'maviYurt').neden };
  if (d0.odev?.gorevId === g.id) return { durum: d0 };
  const d = kopya(d0);
  const r = rastgele(metinTohum(`${d.tohum}:${g.id}:odev`));
  d.odev = { gorevId: g.id, sorular: karistir(r, ODEV_SORULARI.map((s) => s.id)).slice(0, 3), cozulen: [] };
  return { durum: d };
}
/** Cevap: doğruysa soru çözülür; yanlışsa ipucu verilir ve aynı soru yeniden denenebilir (kilit yok) */
export function odevCevapla(d0: OyunDurumu, soruId: string, secim: number): Sonuc & { dogru: boolean; aciklama: string } {
  const o = d0.odev;
  const s = ODEV_SORULARI.find((x) => x.id === soruId);
  if (!o || !s || !o.sorular.includes(soruId)) return { durum: d0, dogru: false, aciklama: 'Soru bulunamadı', hata: 'Soru bulunamadı' };
  if (o.cozulen.includes(soruId)) return { durum: d0, dogru: true, aciklama: s.aciklama };
  if (secim !== s.dogru) return { durum: d0, dogru: false, aciklama: `İpucu: ${s.ipucu}` };
  let d = kopya(d0);
  d.odev!.cozulen.push(soruId);
  if (d.odev!.cozulen.length === 3) {
    const r = olay(d, 'odevBitti', 'maviYurt', `odev:${o.gorevId}`);
    d = r.durum;
    return { ...r, dogru: true, aciklama: s.aciklama };
  }
  return { durum: d, dogru: true, aciklama: s.aciklama };
}

// ---------------------------------------------------------------- yardımcı metinler
export function gorevOzeti(d: OyunDurumu, g: PlanGorevi): string {
  return `${saatYaz(g.saat)}–${saatYaz(g.bitis)} · ${g.yerler.length > 1 ? 'Beş yemek noktasından biri' : YERLER[g.yerler[0]].ad}`;
}
export function telafiGerekli(d: OyunDurumu): string | null {
  const g = aktifGorev(d);
  return g && d.gorevler[g.id].gecikti ? `Geç kaldın (${saatYaz(g.bitis)} geçti). ${g.telafi}` : null;
}
