// Kıyafet ve makyaj kuralları: giymek, kombinin tamam ve göreve uygun olup olmadığını denetlemek.
import { KIYAFETLER, STIL_ADI, type Kategori, type Kiyafet, type Stil } from '../../icerik/barbie/kiyafetler.ts';
import { MAKYAJ, MAKYAJ_ADI, type MakyajTur } from '../../icerik/barbie/makyaj.ts';

export interface Giyilen { ust: string | null; alt: string | null; elbise: string | null; ayakkabi: string | null; aksesuar: string[] }
export type Makyaj = Record<MakyajTur, string | null>;

export const BOS_MAKYAJ: Makyaj = { ruj: null, allik: null, far: null, eyeliner: null };
export const kiyafetBul = (id: string | null | undefined): Kiyafet | undefined => (id ? KIYAFETLER.find((k) => k.id === id) : undefined);

/** Bir parçayı giyer (aynı parçaya yeniden basmak aksesuarı çıkarır). Elbise üst/altı, üst/alt elbiseyi çıkarır. */
export function giy(g: Giyilen, id: string): Giyilen {
  const k = kiyafetBul(id);
  if (!k) return g;
  const y: Giyilen = { ...g, aksesuar: [...g.aksesuar] };
  switch (k.kategori) {
    case 'elbise': y.elbise = id; y.ust = null; y.alt = null; break;
    case 'ust': y.ust = id; y.elbise = null; break;
    case 'alt': y.alt = id; y.elbise = null; break;
    case 'ayakkabi': y.ayakkabi = id; break;
    case 'aksesuar': {
      if (y.aksesuar.includes(id)) y.aksesuar = y.aksesuar.filter((a) => a !== id);
      else y.aksesuar = [...y.aksesuar.filter((a) => kiyafetBul(a)?.yer !== k.yer), id];
    }
  }
  return y;
}

export function cikar(g: Giyilen, kategori: Kategori): Giyilen {
  const y: Giyilen = { ...g, aksesuar: [...g.aksesuar] };
  if (kategori === 'aksesuar') y.aksesuar = [];
  else y[kategori] = null;
  return y;
}

export function kombinGiy(parcalar: string[]): Giyilen {
  let g: Giyilen = { ust: null, alt: null, elbise: null, ayakkabi: null, aksesuar: [] };
  for (const p of parcalar) g = giy(g, p);
  return g;
}

/** Zorunlu parçalar: (üst + alt) ya da elbise, ve ayakkabı. Eksik olanların adları. */
export function eksikParcalar(g: Giyilen): string[] {
  const e: string[] = [];
  if (!g.elbise) {
    if (!g.ust) e.push('Üst');
    if (!g.alt) e.push('Alt (ya da elbise)');
  }
  if (!g.ayakkabi) e.push('Ayakkabı');
  return e;
}
export const kombinTamam = (g: Giyilen) => eksikParcalar(g).length === 0;

/** Giyilen asıl parçalar (aksesuarlar hariç) */
export const asilParcalar = (g: Giyilen): Kiyafet[] => [g.ust, g.alt, g.elbise, g.ayakkabi].map(kiyafetBul).filter((k): k is Kiyafet => !!k);

/** Yalnızca pijama olan parça (pijama üstü/altı, gecelik, terlik): yurt odası dışında giyilmez */
export const pijamaParcasi = (k: Kiyafet) => k.stiller.length === 1 && k.stiller[0] === 'pijama';
/** Üstte pijama parçası var mı (varsa odadan dışarı çıkılmaz) */
export const pijamaliMi = (g: Giyilen) => asilParcalar(g).some(pijamaParcasi);

/** Kombinin bir göreve uygunluğu. Oyuncu istediğini giyer: dışarıdaki görevler için tek kural kombinin tamam olması
 *  ve pijama olmaması (pijama yalnızca yurtta). "Pijama giy" görevinde ise her asıl parça pijama olmalı. */
export function stilDenetle(g: Giyilen, stil: Stil): { uygun: boolean; eksikler: string[] } {
  const eksikler = eksikParcalar(g).map((p) => `${p} giyilmemiş`);
  if (stil === 'pijama') { for (const k of asilParcalar(g)) if (!pijamaParcasi(k)) eksikler.push(`${k.ad} pijama değil`); }
  else for (const k of asilParcalar(g)) if (pijamaParcasi(k)) eksikler.push(`${k.ad} pijama: pijama yalnızca yurtta giyilir`);
  return { uygun: eksikler.length === 0, eksikler };
}

/** Kombinin hangi stillere uyduğu (ekranda "Bu kombin: Ders, Günlük" diye gösterilir) */
export function uyanStiller(g: Giyilen): Stil[] {
  if (!kombinTamam(g)) return [];
  const p = asilParcalar(g);
  return (Object.keys(STIL_ADI) as Stil[]).filter((s) => p.every((k) => k.stiller.includes(s)));
}

export const makyajSecenegi = (tur: MakyajTur, id: string | null) => (id ? MAKYAJ[tur].find((m) => m.id === id) : undefined);
export function makyajDenetle(m: Makyaj, gerekli: MakyajTur[]): { uygun: boolean; eksikler: string[] } {
  const eksikler = gerekli.filter((t) => !m[t]).map((t) => `${MAKYAJ_ADI[t]} sürülmemiş`);
  return { uygun: eksikler.length === 0, eksikler };
}
export const makyajTemiz = (m: Makyaj) => !m.ruj && !m.allik && !m.far && !m.eyeliner;
