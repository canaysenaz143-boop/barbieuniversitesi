// 101 OKEY OYUN MOTORU: tek el, bir insan + üç bot, seri ve per açmalı.
// Kurallar ekrandaki yardımda da yazar (src/hayat/arayuz/Okey101.tsx): çifte açma, katlamalı açma, okey atarak
// bitirme ve turnuva puanlaması bu sürümde YOKTUR.
import { okeyHesapla, tas, TAS_SAYISI, jokerMi, type Deger, kimlik, SAHTE } from './taslar.ts';
import { acilisDenetle, elPuani, perDegerlendir } from './kurallar.ts';
import { rastgele, karistir } from '../rastgele.ts';
import { enIyiPerler } from './bulucu.ts';

export interface Oyuncu { ad: string; insan: boolean; el: number[]; acti: boolean; atilanlar: number[] }
export interface MasaPeri { id: number; sahip: number; taslar: number[]; tur: 'seri' | 'grup'; deger: number }
export interface Sonuc101 { neden: 'bitirdi' | 'desteBitti'; kazanan: number | null; puanlar: number[] }
export interface OkeyDurum {
  oyuncular: Oyuncu[];
  deste: number[];
  gosterge: number;
  okey: Deger;
  masa: MasaPeri[];
  sira: number;
  faz: 'cek' | 'at';
  yandanAlinan: number | null;
  bitti: Sonuc101 | null;
  hamle: number;
  gunluk: string[];
  demo: boolean;
  sonPerId: number;
}
export type Tepki = { tamam: true; durum: OkeyDurum } | { tamam: false; hata: string; durum: OkeyDurum };

const ADLAR = ['Sen', 'Elif', 'Zeynep', 'Deniz'];
const ilet = (d: OkeyDurum, s: string) => { d.gunluk.push(s); if (d.gunluk.length > 40) d.gunluk.shift(); };
const kopya = (d: OkeyDurum): OkeyDurum => structuredClone(d);
const hata = (d: OkeyDurum, h: string): Tepki => ({ tamam: false, hata: h, durum: d });

/** Yeni el: karıştır, göstergeyi aç, başlayan 22, diğerleri 21 taş alır. Başlayan çekmeden atar. */
export function yeniEl(tohum: number, baslayan = 0): OkeyDurum {
  const r = rastgele(tohum);
  const torba = karistir(r, Array.from({ length: TAS_SAYISI }, (_, i) => i));
  const gi = torba.findIndex((id) => !tas(id).sahte);
  const gosterge = torba.splice(gi, 1)[0];
  const oyuncular: Oyuncu[] = ADLAR.map((ad, i) => ({ ad, insan: i === 0, el: [], acti: false, atilanlar: [] }));
  for (let i = 0; i < 4; i++) { const p = (baslayan + i) % 4; oyuncular[p].el = torba.splice(0, i === 0 ? 22 : 21); }
  const d: OkeyDurum = { oyuncular, deste: torba, gosterge, okey: okeyHesapla(gosterge), masa: [], sira: baslayan, faz: 'at', yandanAlinan: null, bitti: null, hamle: 0, gunluk: [], demo: false, sonPerId: 0 };
  ilet(d, `Gösterge ${tas(gosterge).sayi}; okey ${['Sarı', 'Mavi', 'Siyah', 'Kırmızı'][d.okey.renk]} ${d.okey.sayi}. ${ADLAR[baslayan]} 22 taşla başlıyor.`);
  return d;
}

/** Sunum için önceden dizilmiş, kurallara uygun kısa el: sen ilk turda 101+ açarsın, ikinci turda bitirirsin. */
export function demoEli(): OkeyDurum {
  const k = kimlik;
  const insan = [
    k(3, 9), k(3, 10), k(3, 11), k(3, 12), k(3, 13), // kırmızı 9-13 = 55
    k(1, 10), k(1, 11), k(1, 12), k(1, 13), // mavi 10-13 = 46
    k(0, 3), k(0, 4), k(0, 5), k(0, 6), // sarı 3-6 = 18
    k(0, 8), k(1, 8), k(2, 8), k(3, 8), // 8'ler = 32
    k(1, 1), k(1, 2), k(1, 3), // mavi 1-2-3 = 6
    k(2, 7), k(2, 10), // tek kalanlar
  ];
  const gosterge = k(2, 4); // okey: siyah 5
  const cekilecek = k(0, 7); // ikinci turda çekeceğin sarı 7: sarı seriye işlenir
  const ayrik = new Set([...insan, gosterge, cekilecek, k(2, 5), k(2, 5, 1), ...SAHTE]);
  const r = rastgele(2213);
  for (let deneme = 0; deneme < 200; deneme++) {
    const kalan = karistir(r, Array.from({ length: TAS_SAYISI }, (_, i) => i).filter((i) => !ayrik.has(i)));
    const botlar = [kalan.slice(0, 21), kalan.slice(21, 42), kalan.slice(42, 63)];
    const ok = { renk: 2 as const, sayi: 5 };
    // botlar bu elde 101 açamamalı ki demo kısa ve öngörülebilir kalsın
    if (botlar.some((b) => enIyiPerler(b, ok, 6000).toplam >= 90)) continue;
    const deste = [...kalan.slice(63, 66), cekilecek, ...kalan.slice(66), k(2, 5), k(2, 5, 1), ...SAHTE];
    const oyuncular: Oyuncu[] = ADLAR.map((ad, i) => ({ ad, insan: i === 0, el: i === 0 ? insan : botlar[i - 1], acti: false, atilanlar: [] }));
    const d: OkeyDurum = { oyuncular, deste, gosterge, okey: ok, masa: [], sira: 0, faz: 'at', yandanAlinan: null, bitti: null, hamle: 0, gunluk: [], demo: true, sonPerId: 0 };
    ilet(d, 'DEMO ELİ: taşlar sunum için önceden dizildi. Gösterge siyah 4, okey siyah 5.');
    return d;
  }
  throw new Error('Demo eli kurulamadı');
}

export const solundaki = (sira: number) => (sira + 3) % 4;
export const yanTasi = (d: OkeyDurum): number | null => { const a = d.oyuncular[solundaki(d.sira)].atilanlar; return a.length ? a[a.length - 1] : null; };

/** Sıradaki oyuncu taş çeker: ortadaki desteden ya da solundakinin son attığı taşı */
export function cek(d0: OkeyDurum, kaynak: 'deste' | 'yan'): Tepki {
  if (d0.bitti) return hata(d0, 'El bitti');
  if (d0.faz !== 'cek') return hata(d0, 'Bu tur zaten taş aldın; şimdi taş at');
  const d = kopya(d0), o = d.oyuncular[d.sira];
  if (kaynak === 'deste') {
    if (!d.deste.length) return hata(d0, 'Deste bitti');
    o.el.push(d.deste.shift()!);
    ilet(d, `${o.ad} ortadan çekti.`);
  } else {
    const sol = d.oyuncular[solundaki(d.sira)];
    if (!sol.atilanlar.length) return hata(d0, 'Yanda alınacak taş yok');
    const t = sol.atilanlar.pop()!;
    o.el.push(t); d.yandanAlinan = t;
    ilet(d, `${o.ad} yandan aldı.`);
  }
  d.faz = 'at'; d.hamle++;
  return { tamam: true, durum: d };
}

/** Yandan alınan taş kullanılmadıysa yerine konur ve oyuncu yeniden seçer */
export function geriKoy(d0: OkeyDurum): Tepki {
  if (d0.yandanAlinan == null || d0.faz !== 'at') return hata(d0, 'Geri konacak taş yok');
  const d = kopya(d0), o = d.oyuncular[d.sira];
  if (!o.el.includes(d.yandanAlinan!)) return hata(d0, 'Taş artık elinde değil');
  o.el.splice(o.el.indexOf(d.yandanAlinan!), 1);
  d.oyuncular[solundaki(d.sira)].atilanlar.push(d.yandanAlinan!);
  d.yandanAlinan = null; d.faz = 'cek';
  return { tamam: true, durum: d };
}

/** Per açma. İlk açılışta toplam ≥ 101. Yandan taş alındıysa açılışta kullanılmalı. Elde atacak en az bir taş kalmalı. */
export function ac(d0: OkeyDurum, gruplar: number[][]): Tepki {
  if (d0.bitti) return hata(d0, 'El bitti');
  if (d0.faz !== 'at') return hata(d0, 'Önce taş çek');
  const o0 = d0.oyuncular[d0.sira];
  const hepsi = gruplar.flat();
  if (hepsi.some((id) => !o0.el.includes(id))) return hata(d0, 'Seçilen taşlar elinde değil');
  const s = acilisDenetle(gruplar, d0.okey, !o0.acti);
  if (!s.gecerli) return hata(d0, s.hata!);
  if (!o0.acti && d0.yandanAlinan != null && !hepsi.includes(d0.yandanAlinan)) return hata(d0, 'Yandan aldığın taşı açılışta kullanmalısın (ya da geri koy)');
  if (o0.el.length - hepsi.length < 1) return hata(d0, 'Elde atacak bir taş kalmalı');
  const d = kopya(d0), o = d.oyuncular[d.sira];
  o.el = o.el.filter((id) => !hepsi.includes(id));
  gruplar.forEach((g, i) => d.masa.push({ id: ++d.sonPerId, sahip: d.sira, taslar: [...g], tur: s.sonuclar[i].tur!, deger: s.sonuclar[i].deger }));
  if (d.yandanAlinan != null && hepsi.includes(d.yandanAlinan)) d.yandanAlinan = null;
  ilet(d, o.acti ? `${o.ad} ${gruplar.length} per daha açtı (${s.toplam}).` : `${o.ad} ${s.toplam} ile elini açtı!`);
  o.acti = true;
  return { tamam: true, durum: d };
}

/** İşleme: elini açmış oyuncu masadaki bir pere taş ekler; per geçerli kalmalı */
export function isle(d0: OkeyDurum, taslar: number[], perId: number): Tepki {
  if (d0.bitti) return hata(d0, 'El bitti');
  if (d0.faz !== 'at') return hata(d0, 'Önce taş çek');
  const o0 = d0.oyuncular[d0.sira];
  if (!o0.acti) return hata(d0, 'Masadaki perlere taş eklemek için önce elini açmalısın');
  if (!taslar.length || taslar.some((id) => !o0.el.includes(id))) return hata(d0, 'Seçilen taş elinde değil');
  if (o0.el.length - taslar.length < 1) return hata(d0, 'Elde atacak bir taş kalmalı');
  const p0 = d0.masa.find((p) => p.id === perId);
  if (!p0) return hata(d0, 'Per bulunamadı');
  const s = perDegerlendir([...p0.taslar, ...taslar], d0.okey);
  if (!s.gecerli) return hata(d0, `Bu pere eklenemez: ${s.hata}`);
  const d = kopya(d0), o = d.oyuncular[d.sira], p = d.masa.find((x) => x.id === perId)!;
  p.taslar.push(...taslar); p.tur = s.tur!; p.deger = s.deger;
  o.el = o.el.filter((id) => !taslar.includes(id));
  if (d.yandanAlinan != null && taslar.includes(d.yandanAlinan)) d.yandanAlinan = null;
  ilet(d, `${o.ad} masaya ${taslar.length} taş işledi.`);
  return { tamam: true, durum: d };
}

/** Taş atma: turu bitirir. El boşalırsa oyuncu biter; deste biterse el sonuçlanır. */
export function at(d0: OkeyDurum, id: number): Tepki {
  if (d0.bitti) return hata(d0, 'El bitti');
  if (d0.faz !== 'at') return hata(d0, 'Önce taş çek');
  const o0 = d0.oyuncular[d0.sira];
  if (!o0.el.includes(id)) return hata(d0, 'Bu taş elinde değil');
  if (d0.yandanAlinan != null) return hata(d0, o0.acti ? 'Yandan aldığın taşı bu tur masaya işlemelisin (ya da geri koy)' : 'Yandan aldığın taşla bu tur açmalısın (ya da geri koy)');
  const d = kopya(d0), o = d.oyuncular[d.sira];
  o.el.splice(o.el.indexOf(id), 1);
  o.atilanlar.push(id);
  ilet(d, `${o.ad} taş attı.`);
  if (!o.el.length) {
    d.bitti = { neden: 'bitirdi', kazanan: d.sira, puanlar: puanla(d, d.sira) };
    ilet(d, `${o.ad} eli bitirdi!`);
    return { tamam: true, durum: d };
  }
  d.sira = (d.sira + 1) % 4; d.faz = 'cek'; d.yandanAlinan = null;
  if (!d.deste.length) {
    d.bitti = { neden: 'desteBitti', kazanan: null, puanlar: puanla(d, null) };
    ilet(d, 'Ortadaki deste bitti; el sona erdi.');
  }
  return { tamam: true, durum: d };
}

/** Tek el puanı (düşük iyi): biten −101; açmayan 202; açan, elinde kalan taşların toplamı. Katlama yok. */
export function puanla(d: OkeyDurum, kazanan: number | null): number[] {
  return d.oyuncular.map((o, i) => (i === kazanan ? -101 : !o.acti ? 202 : elPuani(o.el, d.okey)));
}

/** Tutarlılık: 106 taşın her biri tam olarak bir yerde */
export function tasSayimi(d: OkeyDurum): { toplam: number; tekrar: boolean } {
  const hepsi = [d.gosterge, ...d.deste, ...d.masa.flatMap((p) => p.taslar), ...d.oyuncular.flatMap((o) => [...o.el, ...o.atilanlar])];
  return { toplam: hepsi.length, tekrar: new Set(hepsi).size !== hepsi.length };
}
export const okeyTasiMi = (d: OkeyDurum, id: number) => jokerMi(id, d.okey);
