// Oyunu başlatma, devam etme, sunum demosu ve bozuk kayıt kurtarma
import * as M from './mantik/motor';
import * as K from './mantik/kayit';
import { useHayat, depoAl, kaydet, bildir } from './depo';
import { isinlaYerel, mekanDurumu, IC_MEKANLAR, dunyaNokta } from './mekan';
import { pozla, odakKapat } from './sahne';
import { useArayuz } from '../durum';
import { girdiTemizle } from '../oyun/girdi';
import { sesBaslat } from '../oyun/ses';
import { SUNUM_GUNU } from '../icerik/barbie/takvim';

/** Güne başlarken oyuncu yatağının kenarında oturur */
export function yatagaOtur() {
  const c = IC_MEKANLAR.oda.capalar.yatak;
  const [x, z] = dunyaNokta('oda', c.x, c.z);
  isinlaYerel('oda', c.x, c.z, c.yon);
  pozla(x, z, c.yon, 'sit');
}

export function oyunuYukle(d: M.OyunDurumu) {
  odakKapat();
  useHayat.setState({ durum: d, panel: null, okey: null, okeyGorev: false, kurtarma: null, sunumSlayt: 0 });
  const k = d.konum;
  mekanDurumu.sinifYeri = k.mekan === 'sinif' ? k.sinifYeri ?? 'dk' : null;
  if (k.mekan === 'oda' && !d.uyandi) yatagaOtur();
  else isinlaYerel(k.mekan, k.x, k.z, k.yon);
  girdiTemizle();
  sesBaslat();
  useArayuz.getState().ayarla({ faz: 'oyun', gece: d.dakika >= 19 * 60 + 30, yardim: false, buyukHarita: false, foto: false });
  kaydet();
}

export function yeniOyunBaslat() {
  oyunuYukle(M.yeniOyun(Math.floor(Math.random() * 1e9) + 1, 'normal', 1));
  bildir('Günaydın! Yatağın kenarındasın: E ile uyan.');
}
export function devamEt(): boolean {
  const y = K.oku(depoAl(), K.KAYIT_ANAHTARI);
  if (y.tur === 'tamam') { oyunuYukle(y.durum); bildir(`${y.durum.gun}. güne devam`); return true; }
  if (y.tur === 'bozuk') useHayat.setState({ kurtarma: { neden: y.neden, yedek: y.yedek, ham: y.ham } });
  return false;
}
/** Sunum Günü demosu: ayrı anahtara yazılır, normal kaydı değiştirmez */
export function demoBaslat() {
  oyunuYukle(M.yeniOyun(2213, 'demo', SUNUM_GUNU.gun));
  bildir(`Sunum Günü demosu: ${SUNUM_GUNU.dersKodu}. Normal kaydın etkilenmez.`);
}
export const kayitVar = () => K.oku(depoAl(), K.KAYIT_ANAHTARI).tur !== 'yok';

/** Bozuk kayıt: ham metin ayrı anahtarda saklanır (silinmez), sonra yedekten ya da yeni oyunla devam edilir */
export function kurtar(secim: 'yedek' | 'yeni') {
  const k = useHayat.getState().kurtarma;
  if (!k) return;
  const depo = depoAl();
  try { depo.setItem('barbie-uni-kayit-bozuk', k.ham); } catch { /* yer yoksa geç */ }
  if (secim === 'yedek' && k.yedek) { oyunuYukle(k.yedek); bildir('Yedek kayıttan devam ediliyor.'); }
  else { K.sil(depo, K.KAYIT_ANAHTARI); yeniOyunBaslat(); }
}
