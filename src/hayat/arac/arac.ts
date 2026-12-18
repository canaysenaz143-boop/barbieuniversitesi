// Barbie arabası ve bisikleti: özgün oyunun tek aracı (oyun.araba) ikisi için de kullanılır; burada yalnızca
// türü ve çağırma tutulur. C: araba, B: bisiklet (oyuncunun yanına gelir), F: bin / in.
import { oyun } from '../../durum';
import { yuk } from '../../arazi';
import { carpisma } from '../../oyun/carpisma';
import { mekanDurumu } from '../mekan';
import { bildir } from '../depo';

export type AracTuru = 'araba' | 'bisiklet';
export const arac = { tur: 'araba' as AracTuru, cagrildi: 0 };

/** tür başına sürüş ayarları */
export const SURUS: Record<AracTuru, { maks: number; geri: number; ivme: number; dir: number; koltuk: [number, number, number] }> = {
  araba: { maks: 23, geri: -7, ivme: 10, dir: 0.62, koltuk: [0.42, 0.42, -0.15] },
  bisiklet: { maks: 11, geri: -2.5, ivme: 7, dir: 0.75, koltuk: [0, 0.78, -0.2] },
};

/** Aracı oyuncunun yanına çağırır. Başarılıysa true. */
export function aracCagir(tur: AracTuru): boolean {
  if (mekanDurumu.mekan !== 'kampus') { bildir('Araç yalnızca kampüste çağrılabilir; önce dışarı çık.', 'eksik'); return false; }
  if (oyun.arabada) { bildir('Önce araçtan in (F).', 'eksik'); return false; }
  const o = oyun.oyuncu, s = Math.sin(o.yon), c = Math.cos(o.yon);
  for (const [yan, ileri] of [[2.6, 1.5], [-2.6, 1.5], [0, 4], [3.5, -1], [-3.5, -1], [0, -4]]) {
    const x = o.x + c * yan + s * ileri, z = o.z - s * yan + c * ileri;
    if (carpisma.icindeMi(x, z) || Math.abs(yuk(x, z) - o.zy) > 1.2) continue;
    Object.assign(oyun.araba, { x, y: yuk(x, z), z, yon: o.yon, hiz: 0, direksiyon: 0, egim: 0, yatis: 0 });
    arac.tur = tur; arac.cagrildi = performance.now();
    bildir(tur === 'araba' ? '💗 Pembe Barbie arabası geldi! F ile bin.' : '🚲 Pembe bisiklet geldi! F ile bin.');
    return true;
  }
  bildir('Burada araca yer yok; biraz açık alana çık.', 'eksik');
  return false;
}
