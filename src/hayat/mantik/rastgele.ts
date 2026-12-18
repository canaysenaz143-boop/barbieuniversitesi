// Tohumlu rastgele sayı üreteci: aynı tohum her zaman aynı sırayı verir.
// Gün planı ve 101 dağıtımı bununla yapılır; böylece kayıt yenilenince plan değişmez.
export type Rastgele = () => number;

/** mulberry32: küçük ve hızlı, 0 ≤ x < 1 */
export function rastgele(tohum: number): Rastgele {
  let t = (Math.floor(tohum) >>> 0) || 0x9e3779b9;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let x = t;
    x = Math.imul(x ^ (x >>> 15), x | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

export const tamsayi = (r: Rastgele, enAz: number, enCok: number) => enAz + Math.floor(r() * (enCok - enAz + 1));
export const sec = <T>(r: Rastgele, liste: readonly T[]): T => liste[Math.floor(r() * liste.length)];
export function karistir<T>(r: Rastgele, liste: readonly T[]): T[] {
  const a = [...liste];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
/** Metinden tohum (gün planı tohumu için) */
export function metinTohum(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
