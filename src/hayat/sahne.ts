// Sahne ile arayüz arasındaki kare başına paylaşılan küçük durumlar (React'e bağlı değildir):
// kamera odağı (ayna yakın çekimi, dolap, sunum), oyuncunun kafa yüksekliği, haritadaki hedefler.
import * as THREE from 'three';
import { oyun } from '../durum';
import { IC_MEKANLAR, dunyaNokta, mekanDurumu, type IcMekanId } from './mekan';
import { KAPILAR, MEKAN_BINASI, kapiDisi } from './dunya/noktalar';

/** aktifken Denetim kamerayı serbest bırakır, bu noktadan bu noktaya bakar */
export const kameraOdak = { aktif: false, poz: new THREE.Vector3(), bak: new THREE.Vector3() };
/** oyuncunun kafa kemiğinin zeminden yüksekliği (her karede ölçülür) */
export const oyuncuOlcu = { kafaYuk: 1.25, kemik: null as THREE.Object3D | null };
/** haritada ve sahnede işaretlenen görev hedefleri (dünya koordinatı); ilki ana hedeftir */
export const hedefler: { x: number; z: number; ic: boolean }[] = [];

export function odakKapat() { kameraOdak.aktif = false; }
export function odakAc(px: number, py: number, pz: number, bx: number, by: number, bz: number) {
  kameraOdak.aktif = true; kameraOdak.poz.set(px, py, pz); kameraOdak.bak.set(bx, by, bz);
}
/** oyuncunun yüzüne önden yakın çekim (ayna) */
export function yuzOdagi(uzak = 1.5, yanKay = 0.32) {
  const o = oyun.oyuncu, ky = o.zy + oyuncuOlcu.kafaYuk + 0.3; // kafa kemiği boyundadır; yüzün ortası biraz yukarıda
  const fx = Math.sin(o.yon), fz = Math.cos(o.yon), sx = fz, sz = -fx;
  odakAc(o.x + fx * uzak + sx * yanKay, ky + 0.06, o.z + fz * uzak + sz * yanKay, o.x + sx * yanKay * 0.95, ky, o.z + sz * yanKay * 0.95);
}
/** oyuncuya önden boy çekimi (dolap: kıyafet anında görünür) */
export function boyOdagi(uzak = 2.6, yanKay = 0.55) {
  const o = oyun.oyuncu;
  const fx = Math.sin(o.yon), fz = Math.cos(o.yon), sx = fz, sz = -fx;
  odakAc(o.x + fx * uzak + sx * yanKay, o.zy + 1.25, o.z + fz * uzak + sz * yanKay, o.x + sx * yanKay * 0.9, o.zy + 0.75, o.z + sz * yanKay * 0.9);
}
/** iç mekânda yerel noktalarla odak */
export function icOdak(m: IcMekanId, p: [number, number, number], b: [number, number, number]) {
  const [px, pz] = dunyaNokta(m, p[0], p[2]), [bx, bz] = dunyaNokta(m, b[0], b[2]);
  odakAc(px, IC_MEKANLAR[m].koken[1] + p[1], pz, bx, IC_MEKANLAR[m].koken[1] + b[1], bz);
}

/** oyuncuyu bir çapaya koy ve pozunu ver (oturma, dolaba dönme) */
export function pozla(x: number, z: number, yon: number, anim = 'idle') {
  const o = oyun.oyuncu;
  Object.assign(o, { x, z, yon, hiz: 0, vy: 0, y: 0, yerde: true, anim, animHiz: 1, gorunur: true });
}
export const icNokta = (m: IcMekanId, c: { x: number; z: number }) => dunyaNokta(m, c.x, c.z);
export const simdikiMekan = () => mekanDurumu.mekan;

/** Haritada oyuncunun yeri: iç mekândayken bulunulan binanın kapısı */
export function haritaKonumu(): { x: number; z: number; yon: number } {
  const m = mekanDurumu.mekan;
  if (m === 'kampus') return oyun.arabada ? oyun.araba : oyun.oyuncu;
  const yer = m === 'sinif' ? mekanDurumu.sinifYeri : MEKAN_BINASI[m];
  const k = KAPILAR.find((x) => x.yer === yer) ?? KAPILAR[0];
  const [x, z] = kapiDisi(k, 0.5);
  return { x, z, yon: oyun.oyuncu.yon };
}
