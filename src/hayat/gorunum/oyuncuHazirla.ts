// Oyuncu modeline görünüm denetleyicisini bağlar: kıyafet ve makyaj oyun durumundan okunur,
// değiştiği anda dokuya ve aksesuarlara yansır (dolap ve ayna kapandıktan sonra da kalır; kayıtla birlikte saklanır).
import type * as THREE from 'three';
import { oyuncuGorunumuKur } from './karakterGorunum';
import { useHayat } from '../depo';
import { oyuncuOlcu } from '../sahne';

export function oyuncuHazirla(sahne: THREE.Object3D) {
  const g = oyuncuGorunumuKur(sahne);
  if (!g) { console.warn('Oyuncu görünümü kurulamadı; model varsayılan dokusuyla çizilecek.'); return; }
  oyuncuOlcu.kemik = g.kafaKemigi;
  let son = '';
  const uygula = () => {
    const d = useHayat.getState().durum;
    if (!d) return;
    const k = JSON.stringify([d.kiyafet, d.makyaj]);
    if (k === son) return;
    son = k;
    g.uygula(d.kiyafet, d.makyaj);
  };
  uygula();
  useHayat.subscribe(uygula);
}
