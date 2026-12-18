// 101 OKEY KURALLARI (bu uygulamanın): per/seri doğrulama, açılış eşiği, puan.
// - Seri: aynı renkte ardışık en az 3 taş. 1 yalnızca küçük sayıdır (1-2-3); 12-13-1 geçişi yoktur.
// - Per (grup): aynı sayıda, hepsi farklı renkte 3 ya da 4 taş.
// - Okey eksik taşın yerine geçer; değeri temsil ettiği taşın sayısıdır. Sahte okey, okeyin kendi değeridir.
// - İlk açılışta açılan perlerin toplamı en az 101 olmalı.
import { etkin, type Deger, type Renk } from './taslar.ts';

export const ACILIS_ESIGI = 101;
export interface PerSonuc { gecerli: boolean; tur?: 'seri' | 'grup'; deger: number; temsil?: Deger[]; hata?: string }

function grupDene(gercek: Deger[], joker: number, n: number): PerSonuc {
  if (n < 3 || n > 4) return { gecerli: false, deger: 0, hata: 'Per 3 ya da 4 taştır' };
  const sayi = gercek[0].sayi;
  if (gercek.some((d) => d.sayi !== sayi)) return { gecerli: false, deger: 0, hata: 'Perdeki taşların sayısı aynı olmalı' };
  const renkler = new Set(gercek.map((d) => d.renk));
  if (renkler.size !== gercek.length) return { gecerli: false, deger: 0, hata: 'Perde aynı renk iki kez olamaz' };
  const bos = ([0, 1, 2, 3] as Renk[]).filter((r) => !renkler.has(r));
  if (bos.length < joker) return { gecerli: false, deger: 0, hata: 'Okey için boş renk kalmadı' };
  const temsil = [...gercek, ...bos.slice(0, joker).map((renk) => ({ renk, sayi }))];
  return { gecerli: true, tur: 'grup', deger: sayi * n, temsil };
}

function seriDene(gercek: Deger[], joker: number, n: number): PerSonuc {
  if (n < 3) return { gecerli: false, deger: 0, hata: 'Seri en az 3 taştır' };
  if (n > 13) return { gecerli: false, deger: 0, hata: 'Seri 13 taştan uzun olamaz' };
  const renk = gercek[0].renk;
  if (gercek.some((d) => d.renk !== renk)) return { gecerli: false, deger: 0, hata: 'Serideki taşlar aynı renkte olmalı' };
  const sayilar = gercek.map((d) => d.sayi).sort((a, b) => a - b);
  for (let i = 1; i < sayilar.length; i++) if (sayilar[i] === sayilar[i - 1]) return { gecerli: false, deger: 0, hata: 'Seride aynı sayı iki kez olamaz' };
  const enKucuk = sayilar[0], enBuyuk = sayilar[sayilar.length - 1];
  // seri [s, s+n-1] aralığında, bütün gerçek taşları içermeli ve 1–13 içinde kalmalı; en yüksek değerli yerleşim seçilir
  const sUst = Math.min(enKucuk, 14 - n), sAlt = Math.max(1, enBuyuk - n + 1);
  if (sAlt > sUst) return { gecerli: false, deger: 0, hata: 'Sayılar ardışık değil (okeyler aradaki boşluğu kapatmıyor)' };
  const s = sUst;
  const temsil: Deger[] = [];
  let deger = 0;
  for (let k = s; k < s + n; k++) { temsil.push({ renk, sayi: k }); deger += k; }
  return { gecerli: true, tur: 'seri', deger, temsil };
}

/** Bir taş kümesi geçerli bir per ya da seri mi? Değeri (okeylerin temsil ettiği sayılarla) nedir? */
export function perDegerlendir(ids: number[], okey: Deger): PerSonuc {
  const n = ids.length;
  if (new Set(ids).size !== n) return { gecerli: false, deger: 0, hata: 'Aynı taş iki kez kullanılamaz' };
  if (n < 3) return { gecerli: false, deger: 0, hata: 'En az 3 taş gerekir' };
  const gercek: Deger[] = [];
  let joker = 0;
  for (const id of ids) { const e = etkin(id, okey); if (e) gercek.push(e); else joker++; }
  if (!gercek.length) return { gecerli: false, deger: 0, hata: 'Yalnızca okeylerden per olmaz' };
  const g = grupDene(gercek, joker, n), s = seriDene(gercek, joker, n);
  if (g.gecerli && s.gecerli) return g.deger >= s.deger ? g : s;
  if (g.gecerli) return g;
  if (s.gecerli) return s;
  // iki yorumdan hangisi daha anlamlıysa onun hatasını göster
  const ayniSayi = gercek.every((d) => d.sayi === gercek[0].sayi);
  return ayniSayi ? g : s;
}

/** Açılış: her grup geçerli, taşlar ayrık, toplam ≥ 101 (ilk açılışta) */
export function acilisDenetle(gruplar: number[][], okey: Deger, ilkAcilis: boolean): { gecerli: boolean; toplam: number; hata?: string; sonuclar: PerSonuc[] } {
  const hepsi = gruplar.flat();
  if (!gruplar.length) return { gecerli: false, toplam: 0, hata: 'Açmak için en az bir per seç', sonuclar: [] };
  if (new Set(hepsi).size !== hepsi.length) return { gecerli: false, toplam: 0, hata: 'Bir taş aynı anda iki perde kullanılamaz', sonuclar: [] };
  const sonuclar = gruplar.map((g) => perDegerlendir(g, okey));
  const kotu = sonuclar.findIndex((s) => !s.gecerli);
  if (kotu >= 0) return { gecerli: false, toplam: 0, hata: `${kotu + 1}. grup geçersiz: ${sonuclar[kotu].hata}`, sonuclar };
  const toplam = sonuclar.reduce((t, s) => t + s.deger, 0);
  if (ilkAcilis && toplam < ACILIS_ESIGI) return { gecerli: false, toplam, hata: `Açılış toplamı ${toplam}; en az ${ACILIS_ESIGI} olmalı`, sonuclar };
  return { gecerli: true, toplam, sonuclar };
}

/** Eldeki taşların ceza puanı: okey ve sahte okey, okeyin sayısı kadar sayılır */
export function elPuani(el: number[], okey: Deger): number {
  return el.reduce((t, id) => t + (etkin(id, okey)?.sayi ?? okey.sayi), 0);
}
