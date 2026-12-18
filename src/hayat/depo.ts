// Barbie Üni oyun deposu (zustand): kalıcı oyun durumu, açık panel, yakındaki etkileşim, bildirimler.
// Durumu değiştiren her şey src/hayat/mantik/motor.ts işlevlerinden geçer ve `uygula` ile buraya yazılır;
// her değişiklik sürümlü kayda (localStorage) yazılır. Görev tamamlanınca afiş gösterilir.
import { create } from 'zustand';
import * as M from './mantik/motor';
import * as K from './mantik/kayit';
import type { OkeyDurum } from './mantik/okey/motor';
import type { YerId } from '../icerik/barbie/yerler';
import type { Urun } from '../icerik/barbie/market';
import { useArayuz, oyun } from '../durum';
import { fareyiBirak, girdiTemizle } from '../oyun/girdi';
import { mekanDurumu, yerelKonum } from './mekan';

export type Panel =
  | { tur: 'dolap' } | { tur: 'ayna' } | { tur: 'odev' } | { tur: 'prova' } | { tur: 'yatak' }
  | { tur: 'raf'; raf: Urun['raf'] } | { tur: 'kasa' } | { tur: 'yemek'; yer: YerId } | { tur: 'ders'; yer: YerId }
  | { tur: 'kulup' } | { tur: 'sunum' } | { tur: 'okey'; yer: YerId } | { tur: 'gorevler' } | { tur: 'duraklat' }
  | { tur: 'ken' } | { tur: 'parti' } | { tur: 'tatli' } | { tur: 'arac' };

export interface Bildirim { n: number; tur: 'bilgi' | 'hata' | 'eksik'; metin: string; satirlar?: string[] }

interface Hayat {
  durum: M.OyunDurumu | null;
  panel: Panel | null;
  /** yakındaki etkileşim: E istemi ya da kilit nedeni */
  yakin: null | { id: string; etiket: string; kilit?: string };
  bildirimler: Bildirim[];
  kurtarma: null | { neden: string; yedek: M.OyunDurumu | null; ham: string };
  okey: OkeyDurum | null;
  okeyGorev: boolean;
  /** derste perdede gösterilen slayt (-1: ders yok) */
  dersSlayt: number;
  sunumSlayt: number;
  perde: number;
  mobil: boolean;
}

let bildirimNo = 0;
export const useHayat = create<Hayat>(() => ({
  durum: null, panel: null, yakin: null, bildirimler: [], kurtarma: null, okey: null, okeyGorev: false, dersSlayt: -1, sunumSlayt: 0, perde: 0,
  mobil: typeof window !== 'undefined' && (window.matchMedia?.('(pointer: coarse)').matches || location.search.includes('mobil')),
}));

// ---------------------------------------------------------------- kayıt deposu
let bellek: K.Depo | null = null;
export function depoAl(): K.Depo {
  try { localStorage.setItem('__barbie_deneme', '1'); localStorage.removeItem('__barbie_deneme'); return localStorage; }
  catch { return (bellek ??= K.bellekDeposu()); }
}

/** Konum o anki oyuncu yerinden alınır ve durumla birlikte kaydedilir */
export function kaydet() {
  const d = useHayat.getState().durum;
  if (!d) return;
  const y = yerelKonum();
  const konum: M.Konum = { mekan: mekanDurumu.mekan, x: y.x, z: y.z, yon: oyun.oyuncu.yon, sinifYeri: (mekanDurumu.sinifYeri as YerId) ?? undefined };
  try { K.yaz(depoAl(), { ...d, konum }); } catch (e) { console.warn('Kayıt yazılamadı', e); }
}

export function bildir(metin: string, tur: Bildirim['tur'] = 'bilgi', satirlar?: string[]) {
  const n = ++bildirimNo;
  // aynı yazı zaten ekrandaysa üst üste yığılmaz: eskisi kalkar, yenisi tek kopya olarak gelir; en çok 2 bildirim
  useHayat.setState((s) => ({ bildirimler: [...s.bildirimler.filter((b) => b.metin !== metin).slice(-1), { n, tur, metin, satirlar }] }));
  setTimeout(() => useHayat.setState((s) => ({ bildirimler: s.bildirimler.filter((b) => b.n !== n) })), tur === 'bilgi' ? 3200 : 5200);
}

/** Saf motor sonucunu uygular: durumu yazar, kaydeder, afiş ve bildirimleri gösterir */
export function uygula(s: M.Sonuc, sessiz = false): M.Sonuc {
  const eski = useHayat.getState().durum;
  if (s.durum !== eski) { useHayat.setState({ durum: s.durum }); kaydet(); }
  if (s.tamam) {
    const k = s.durum.gorevler[s.tamam.id];
    const puan = k?.gecikti ? Math.ceil(s.tamam.odul / 2) : s.tamam.odul;
    const sonraki = M.aktifGorev(s.durum);
    useArayuz.getState().afisGoster({ tur: 'tamam', ust: 'GÖREV TAMAM', baslik: s.tamam.baslik, alt: `+${puan} puan${k?.gecikti ? ' (geç: yarım)' : ''}${sonraki ? ` · Sıradaki: ${sonraki.baslik}` : ' · Bugünün görevleri bitti, yatakta günü bitirebilirsin'}` }, 4600);
  } else if (!sessiz) {
    if (s.hata) bildir(s.hata, 'hata', s.eksikler?.length ? s.eksikler : undefined);
    else if (s.eksikler?.length) bildir(s.mesaj ?? 'Görev için eksikler var', 'eksik', s.eksikler);
    else if (s.mesaj) bildir(s.mesaj);
  }
  return s;
}
/** Durumu bildirim göstermeden değiştir (zaman akışı) */
export function degistir(d: M.OyunDurumu, kayit = false) { useHayat.setState({ durum: d }); if (kayit) kaydet(); }
export const durumAl = () => useHayat.getState().durum!;

// ---------------------------------------------------------------- paneller
export function panelAc(p: Panel) {
  fareyiBirak();
  girdiTemizle();
  oyun.oyuncu.hiz = 0;
  useHayat.setState({ panel: p });
}
export function panelKapat() {
  girdiTemizle();
  useHayat.setState({ panel: null });
  kapatinca.forEach((f) => f());
  kapatinca.length = 0;
  kaydet();
}
/** Panel kapanınca bir kez çalışacak geri yükleme (kamera, oturma pozu) */
export const kapatinca: (() => void)[] = [];

export function perdeIndir() { useHayat.setState((s) => ({ perde: s.perde + 1 })); }
