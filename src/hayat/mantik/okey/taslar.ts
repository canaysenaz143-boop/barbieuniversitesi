// 101 OKEY: taş seti, gösterge, okey (joker) ve sahte okey.
// 106 taş: 4 renk × 1–13 × 2 kopya = 104 + 2 sahte okey. Kimlikler 0–105.
export type Renk = 0 | 1 | 2 | 3;
export const RENK_ADI = ['Sarı', 'Mavi', 'Siyah', 'Kırmızı'] as const;
export const RENK_KODU = ['#d99a06', '#2a72c7', '#2a2730', '#d4334b'] as const;
export const TAS_SAYISI = 106;
export const SAHTE = [104, 105] as const;

export interface Tas { id: number; renk: Renk; sayi: number; sahte: boolean }
export interface Deger { renk: Renk; sayi: number }

export function tas(id: number): Tas {
  if (id >= 104) return { id, renk: 0, sayi: 0, sahte: true };
  return { id, renk: Math.floor(id / 26) as Renk, sayi: (id % 13) + 1, sahte: false };
}
/** Bir renk/sayının iki kopyasının kimlikleri */
export const kimlik = (renk: Renk, sayi: number, kopya: 0 | 1 = 0) => renk * 26 + kopya * 13 + (sayi - 1);

/** Gösterge taşından okey: aynı renk, bir büyük sayı (13'ten sonra 1) */
export function okeyHesapla(gosterge: number): Deger {
  const g = tas(gosterge);
  if (g.sahte) throw new Error('Gösterge sahte okey olamaz');
  return { renk: g.renk, sayi: g.sayi === 13 ? 1 : g.sayi + 1 };
}
/** Gerçek okey: okeyin renk ve sayısındaki iki taş; her taşın yerine geçebilir */
export const jokerMi = (id: number, okey: Deger) => { const t = tas(id); return !t.sahte && t.renk === okey.renk && t.sayi === okey.sayi; };
/** Taşın oyundaki değeri: okey için null (serbest), sahte okey için okeyin değeri */
export function etkin(id: number, okey: Deger): Deger | null {
  const t = tas(id);
  if (t.sahte) return { renk: okey.renk, sayi: okey.sayi };
  if (jokerMi(id, okey)) return null;
  return { renk: t.renk, sayi: t.sayi };
}
export function tasAdi(id: number, okey?: Deger): string {
  const t = tas(id);
  if (t.sahte) return okey ? `Sahte okey (${RENK_ADI[okey.renk]} ${okey.sayi})` : 'Sahte okey';
  const ad = `${RENK_ADI[t.renk]} ${t.sayi}`;
  return okey && jokerMi(id, okey) ? `${ad} (okey)` : ad;
}
