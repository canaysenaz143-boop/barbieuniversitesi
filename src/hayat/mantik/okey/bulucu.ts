// Bir eldeki ayrık perlerin en yüksek toplamlı birleşimini bulur (botlar ve "Perleri öner" düğmesi için).
// Aday perler renk/sayı sayımlarıyla üretilir, sonra sınırlı bir derinlemesine aramayla seçilir.
import { etkin, type Deger, type Renk } from './taslar.ts';

interface Aday { anahtarlar: number[]; joker: number; deger: number }
const anahtar = (renk: number, sayi: number) => renk * 13 + (sayi - 1);

export function enIyiPerler(el: number[], okey: Deger, dugumSiniri = 25000): { gruplar: number[][]; toplam: number } {
  const jokerler: number[] = [];
  const havuz = new Map<number, number[]>();
  for (const id of el) {
    const e = etkin(id, okey);
    if (!e) { jokerler.push(id); continue; }
    const a = anahtar(e.renk, e.sayi);
    if (!havuz.has(a)) havuz.set(a, []);
    havuz.get(a)!.push(id);
  }
  const say = (a: number) => havuz.get(a)?.length ?? 0;
  const J = jokerler.length;
  const adaylar: Aday[] = [];
  // gruplar
  for (let sayi = 1; sayi <= 13; sayi++) {
    const var_ = ([0, 1, 2, 3] as Renk[]).filter((r) => say(anahtar(r, sayi)) > 0);
    const n = var_.length;
    for (let maske = 1; maske < 1 << n; maske++) {
      const sec = var_.filter((_, i) => maske & (1 << i));
      for (let j = 0; j <= Math.min(2, J); j++) {
        const boy = sec.length + j;
        if (boy < 3 || boy > 4) continue;
        adaylar.push({ anahtarlar: sec.map((r) => anahtar(r, sayi)), joker: j, deger: sayi * boy });
      }
    }
  }
  // seriler
  for (const r of [0, 1, 2, 3] as Renk[]) {
    for (let s = 1; s <= 11; s++) for (let L = 3; s + L - 1 <= 13; L++) {
      const a: number[] = [];
      let j = 0, deger = 0;
      for (let k = s; k < s + L; k++) { deger += k; if (say(anahtar(r, k)) > 0) a.push(anahtar(r, k)); else j++; }
      if (j > J || a.length === 0) { if (j > J) break; continue; }
      adaylar.push({ anahtarlar: a, joker: j, deger });
    }
  }
  adaylar.sort((x, y) => y.deger - x.deger || x.joker - y.joker);
  const kalan = new Map<number, number>([...havuz].map(([a, l]) => [a, l.length]));
  let enIyi: Aday[] = [], enIyiDeger = 0, dugum = 0;
  const secilen: Aday[] = [];
  const ara = (i: number, deger: number, jk: number) => {
    if (++dugum > dugumSiniri) return;
    if (deger > enIyiDeger) { enIyiDeger = deger; enIyi = [...secilen]; }
    for (let k = i; k < adaylar.length; k++) {
      const c = adaylar[k];
      if (c.joker > jk || c.anahtarlar.some((a) => (kalan.get(a) ?? 0) < 1)) continue;
      for (const a of c.anahtarlar) kalan.set(a, kalan.get(a)! - 1);
      secilen.push(c);
      ara(k, deger + c.deger, jk - c.joker);
      secilen.pop();
      for (const a of c.anahtarlar) kalan.set(a, kalan.get(a)! + 1);
      if (dugum > dugumSiniri) return;
    }
  };
  ara(0, 0, J);
  // kimliklere çevir
  const kopya = new Map([...havuz].map(([a, l]) => [a, [...l]]));
  const jk = [...jokerler];
  const gruplar = enIyi.map((c) => [...c.anahtarlar.map((a) => kopya.get(a)!.pop()!), ...jk.splice(0, c.joker)]);
  return { gruplar, toplam: enIyiDeger };
}
