// YÜZ KATMANI: allık ve eyeliner için. Kafa modelinin ön yüzündeki ten üçgenleri kopyalanır, yüzün önünden
// düzlemsel bir UV ile şeffaf bir tuvale bağlanır ve kafa ile AYNI iskelete bağlanır. Böylece makyaj yüzün
// biçimini ve animasyonu izler; konumlar modelin kendi göz ve ağız köşelerinden hesaplanır.
import * as THREE from 'three';
import { makyajSecenegi, type Makyaj } from '../mantik/kombin';

const S = 256;
export interface Goz { x: number; y: number; gen: number; ust: number; alt: number }
export interface YuzKatmani {
  ag: THREE.SkinnedMesh; tuval: HTMLCanvasElement; doku: THREE.CanvasTexture;
  /** model uzayından tuvale */
  uv: (x: number, y: number) => [number, number];
  gozler: Goz[]; agiz: { x: number; y: number } | null;
  /** model uzayında kafanın önü (z) ve gözlerin yüksekliği: aksesuarlar için */
  on: number;
}

const hucreAdi = (u: number, v: number) => `${Math.floor((u * 512) / 32)},${Math.floor((v * 512) / 128)}`;

export function yuzKatmaniKur(kafa: THREE.SkinnedMesh, gozHucre: string, tenHucre: string): YuzKatmani | null {
  const g = kafa.geometry;
  // UV'ler karakterGorunum'da değişmeden önceki hâliyle okunmalı: bu işlev UV taşımadan sonra çağrıldığı için
  // ten ve göz hücreleri taşınmamış köşelerdir (ten hiç taşınmaz; gözler de taşınmaz).
  const pos = g.getAttribute('position'), nor = g.getAttribute('normal'), uv = g.getAttribute('uv');
  const si = g.getAttribute('skinIndex'), sw = g.getAttribute('skinWeight');
  const idx = g.index ? Array.from(g.index.array as ArrayLike<number>) : Array.from({ length: pos.count }, (_, i) => i);
  const hucre = (i: number) => hucreAdi(uv.getX(i), uv.getY(i));
  // gözler ve ağız
  const koyu: number[] = [];
  for (let i = 0; i < pos.count; i++) if (hucre(i) === gozHucre) koyu.push(i);
  const ys = koyu.map((i) => pos.getY(i)).sort((a, b) => a - b);
  let sinir = -Infinity, enB = 0;
  for (let i = 1; i < ys.length; i++) if (ys[i] - ys[i - 1] > enB) { enB = ys[i] - ys[i - 1]; sinir = (ys[i] + ys[i - 1]) / 2; }
  const gozK = koyu.filter((i) => pos.getY(i) >= sinir), agizK = koyu.filter((i) => pos.getY(i) < sinir);
  const gozler: Goz[] = [];
  for (const isaret of [-1, 1]) {
    const k = gozK.filter((i) => Math.sign(pos.getX(i)) === isaret);
    if (!k.length) continue;
    const xs = k.map((i) => pos.getX(i)), yy = k.map((i) => pos.getY(i));
    gozler.push({ x: (Math.min(...xs) + Math.max(...xs)) / 2, y: (Math.min(...yy) + Math.max(...yy)) / 2, gen: Math.max(...xs) - Math.min(...xs), ust: Math.max(...yy), alt: Math.min(...yy) });
  }
  const agiz = agizK.length ? { x: agizK.reduce((t, i) => t + pos.getX(i), 0) / agizK.length, y: agizK.reduce((t, i) => t + pos.getY(i), 0) / agizK.length } : null;
  // ön yüzdeki ten üçgenleri
  const secili: number[] = [];
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, on = -Infinity;
  for (let t = 0; t < idx.length; t += 3) {
    const [a, b, c] = [idx[t], idx[t + 1], idx[t + 2]];
    if (![a, b, c].every((i) => hucre(i) === tenHucre)) continue;
    const nz = (nor.getZ(a) + nor.getZ(b) + nor.getZ(c)) / 3;
    if (nz < 0.55) continue;
    secili.push(a, b, c);
    for (const i of [a, b, c]) { x0 = Math.min(x0, pos.getX(i)); x1 = Math.max(x1, pos.getX(i)); y0 = Math.min(y0, pos.getY(i)); y1 = Math.max(y1, pos.getY(i)); on = Math.max(on, pos.getZ(i)); }
  }
  if (!secili.length || gozler.length < 2) { console.warn('Yüz katmanı kurulamadı: allık ve eyeliner görünmeyecek'); return null; }
  const yeni = new THREE.BufferGeometry();
  const P: number[] = [], N: number[] = [], U: number[] = [], SI: number[] = [], SW: number[] = [];
  for (const i of secili) {
    P.push(pos.getX(i), pos.getY(i), pos.getZ(i)); N.push(nor.getX(i), nor.getY(i), nor.getZ(i));
    U.push((pos.getX(i) - x0) / (x1 - x0), (y1 - pos.getY(i)) / (y1 - y0));
    for (let k = 0; k < 4; k++) { SI.push(si.getComponent(i, k)); SW.push(sw.getComponent(i, k)); }
  }
  yeni.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  yeni.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  yeni.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  yeni.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(SI, 4));
  yeni.setAttribute('skinWeight', new THREE.Float32BufferAttribute(SW, 4));
  const tuval = document.createElement('canvas');
  tuval.width = tuval.height = S;
  const doku = new THREE.CanvasTexture(tuval);
  doku.colorSpace = THREE.SRGBColorSpace; doku.flipY = false;
  const mat = new THREE.MeshLambertMaterial({ map: doku, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
  const ag = new THREE.SkinnedMesh(yeni, mat);
  ag.name = 'yuz-katmani';
  ag.frustumCulled = false;
  ag.renderOrder = 2;
  ag.bind(kafa.skeleton, kafa.bindMatrix);
  kafa.parent?.add(ag);
  const uvF = (x: number, y: number): [number, number] => [((x - x0) / (x1 - x0)) * S, ((y1 - y) / (y1 - y0)) * S];
  return { ag, tuval, doku, uv: uvF, gozler: gozler.sort((a, b) => a.x - b.x), agiz, on };
}

/** Makyajı tuvale çizer: allık elmacık kemiklerine, eyeliner gözlerin üst kenarına (kanatlıda dışa doğru kuyruk) */
export function yuzKatmaniBoya(y: YuzKatmani, m: Makyaj) {
  const g = y.tuval.getContext('2d')!;
  g.clearRect(0, 0, S, S);
  const allik = makyajSecenegi('allik', m.allik), liner = makyajSecenegi('eyeliner', m.eyeliner);
  const orta = (y.gozler[0].x + y.gozler[1].x) / 2;
  if (allik) {
    for (const goz of y.gozler) {
      const dis = Math.sign(goz.x - orta);
      const [cx, cy] = y.uv(goz.x + dis * goz.gen * 0.35, goz.alt - goz.gen * 0.75);
      const ppu = Math.abs(y.uv(1, 0)[0] - y.uv(0, 0)[0]); // model biriminde 1'in piksel karşılığı
      const yaricap = goz.gen * ppu * 0.85;
      const gr = g.createRadialGradient(cx, cy, 0, cx, cy, yaricap);
      gr.addColorStop(0, hexA(allik.renk, 0.75)); gr.addColorStop(0.6, hexA(allik.renk, 0.42)); gr.addColorStop(1, hexA(allik.renk, 0));
      g.fillStyle = gr;
      g.beginPath(); g.ellipse(cx, cy, yaricap, yaricap * 0.62, 0, 0, Math.PI * 2); g.fill();
    }
  }
  // Barbie Üni: her zaman uzun kirpikler (gözlerin üst-dış kenarında üç ince fırça çizgisi)
  g.strokeStyle = '#1d1720'; g.lineCap = 'round';
  for (const goz of y.gozler) {
    const dis = Math.sign(goz.x - orta);
    const [ax, ay] = y.uv(goz.x, goz.ust);
    const ppu = Math.abs(y.uv(1, 0)[0] - y.uv(0, 0)[0]);
    g.lineWidth = Math.max(2, goz.gen * ppu * 0.09);
    for (let i = 0; i < 3; i++) {
      const sx = ax + dis * goz.gen * ppu * (0.1 + i * 0.2), sy = ay + goz.gen * ppu * (0.02 + i * 0.05);
      g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + dis * goz.gen * ppu * (0.12 + i * 0.06), sy - goz.gen * ppu * (0.32 - i * 0.05)); g.stroke();
    }
  }
  if (liner) {
    g.strokeStyle = liner.renk; g.fillStyle = liner.renk; g.lineCap = 'round'; g.lineJoin = 'round';
    for (const goz of y.gozler) {
      const dis = Math.sign(goz.x - orta);
      const [ix, iy] = y.uv(goz.x - dis * goz.gen * 0.5, goz.ust + goz.gen * 0.02);
      const [ox, oy] = y.uv(goz.x + dis * goz.gen * 0.55, goz.ust + goz.gen * 0.02);
      const [mx, my] = y.uv(goz.x, goz.ust + goz.gen * 0.12);
      g.lineWidth = Math.max(3, Math.abs(ox - ix) * 0.13);
      g.beginPath(); g.moveTo(ix, iy); g.quadraticCurveTo(mx, my, ox, oy); g.stroke();
      if (liner.stil === 'kanatli') {
        const [kx, ky] = y.uv(goz.x + dis * goz.gen * 0.95, goz.ust + goz.gen * 0.3);
        g.beginPath(); g.moveTo(ox, oy - g.lineWidth * 0.4); g.lineTo(kx, ky); g.lineTo(ox - (kx - ox) * 0.25, oy + g.lineWidth * 0.5); g.closePath(); g.fill();
      }
    }
  }
  y.doku.needsUpdate = true;
  y.ag.visible = true; // kirpikler her zaman
}

function hexA(hex: string, a: number) { const c = new THREE.Color(hex); return `rgba(${Math.round(c.r * 255)},${Math.round(c.g * 255)},${Math.round(c.b * 255)},${a})`; }
