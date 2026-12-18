// SÜRÜMLÜ KAYIT: localStorage'a yazılır. Bozuk kayıt sessizce silinmez; oyuncuya kurtarma seçenekleri sunulur.
// Demo modu ayrı bir anahtar kullanır ve normal kaydı hiçbir zaman değiştirmez.
import { KAYIT_SURUMU, type OyunDurumu } from './motor.ts';
import { planDogrula } from './plan.ts';

export const KAYIT_ANAHTARI = 'barbie-uni-kayit';
export const YEDEK_ANAHTARI = 'barbie-uni-kayit-yedek';
export const DEMO_ANAHTARI = 'barbie-uni-demo';

export interface Depo { getItem(k: string): string | null; setItem(k: string, v: string): void; removeItem(k: string): void }
export type Yukleme = { tur: 'yok' } | { tur: 'tamam'; durum: OyunDurumu } | { tur: 'bozuk'; neden: string; ham: string; yedek: OyunDurumu | null };

/** Kaydın yapısını denetler: boş dizi = sağlam */
export function kayitDenetle(d: unknown): string[] {
  const h: string[] = [];
  const o = d as Partial<OyunDurumu> | null;
  if (!o || typeof o !== 'object') return ['Kayıt bir nesne değil'];
  if (typeof o.surum !== 'number') h.push('Sürüm yok');
  else if (o.surum > KAYIT_SURUMU) h.push(`Kayıt daha yeni bir sürümden (${o.surum})`);
  if (!Number.isInteger(o.gun) || (o.gun as number) < 1) h.push('Gün geçersiz');
  if (typeof o.dakika !== 'number' || !isFinite(o.dakika)) h.push('Saat geçersiz');
  if (typeof o.para !== 'number' || !isFinite(o.para) || o.para < 0) h.push('Bütçe geçersiz');
  if (!o.plan || !Array.isArray(o.plan.gorevler)) h.push('Gün planı yok');
  else {
    h.push(...planDogrula(o.plan).map((x) => `Plan: ${x}`));
    if (!o.gorevler || o.plan.gorevler.some((g) => !o.gorevler![g.id])) h.push('Görev durumları eksik');
    else if (o.plan.gorevler.filter((g) => o.gorevler![g.id].durum === 'aktif').length > 1) h.push('Birden çok aktif görev');
  }
  if (!o.kiyafet || !o.makyaj) h.push('Görünüm yok');
  if (!o.envanter || typeof o.envanter !== 'object') h.push('Envanter yok');
  if (!Array.isArray(o.islenenler)) h.push('İşlem günlüğü yok');
  return h;
}

/** Eski sürümleri yükseltir (şimdilik yalnızca sürüm 1 var) */
export function gocEt(o: OyunDurumu): OyunDurumu { return o; }

export function oku(depo: Depo, anahtar: string): Yukleme {
  const ham = depo.getItem(anahtar);
  if (ham == null) return { tur: 'yok' };
  const yedek = (): OyunDurumu | null => {
    if (anahtar !== KAYIT_ANAHTARI) return null;
    try { const y = JSON.parse(depo.getItem(YEDEK_ANAHTARI) ?? 'null')?.durum; return y && !kayitDenetle(y).length ? gocEt(y) : null; } catch { return null; }
  };
  try {
    const p = JSON.parse(ham) as { surum: number; durum: OyunDurumu };
    const h = kayitDenetle(p?.durum);
    if (h.length) return { tur: 'bozuk', neden: h.join('; '), ham, yedek: yedek() };
    return { tur: 'tamam', durum: gocEt(p.durum) };
  } catch (e) {
    return { tur: 'bozuk', neden: `Kayıt okunamadı (${(e as Error).message})`, ham, yedek: yedek() };
  }
}

/** Yazar; normal kayıtta önceki sağlam kaydı yedeğe alır. Demo durumu yalnızca demo anahtarına yazılır. */
export function yaz(depo: Depo, d: OyunDurumu): void {
  const anahtar = d.mod === 'demo' ? DEMO_ANAHTARI : KAYIT_ANAHTARI;
  if (anahtar === KAYIT_ANAHTARI) {
    const onceki = depo.getItem(KAYIT_ANAHTARI);
    if (onceki) { try { if (!kayitDenetle(JSON.parse(onceki)?.durum).length) depo.setItem(YEDEK_ANAHTARI, onceki); } catch { /* bozuk önceki kayıt yedeğe alınmaz */ } }
  }
  depo.setItem(anahtar, JSON.stringify({ surum: KAYIT_SURUMU, kaydedildi: d.gun + '/' + Math.floor(d.dakika), durum: d }));
}
export function sil(depo: Depo, anahtar: string) { depo.removeItem(anahtar); }

/** Bellekte duran depo (testler ve localStorage kapalıysa) */
export function bellekDeposu(): Depo & { veri: Map<string, string> } {
  const veri = new Map<string, string>();
  return { veri, getItem: (k) => veri.get(k) ?? null, setItem: (k, v) => { veri.set(k, v); }, removeItem: (k) => { veri.delete(k); } };
}
