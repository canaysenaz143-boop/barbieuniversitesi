// Tuvalden yazı dokusu: tabelalar, ekranlar, raf etiketleri. Yazı dokunun içine düz çizilir (ayna görüntüsü yok),
// yüzey düzlemin ön yüzüne konur; eski yazının üstüne bindirme yapılmaz.
import * as THREE from 'three';

export interface YaziSecenek { zemin?: string; renk?: string; kenar?: string; boy?: number; alt?: string; altRenk?: string; yazi?: string }
const onbellek = new Map<string, THREE.CanvasTexture>();

export function yaziDokusu(metin: string, gen = 512, yuk = 128, s: YaziSecenek = {}): THREE.CanvasTexture {
  const anahtar = JSON.stringify([metin, gen, yuk, s]);
  const var_ = onbellek.get(anahtar);
  if (var_) return var_;
  const c = document.createElement('canvas');
  c.width = gen; c.height = yuk;
  const g = c.getContext('2d')!;
  g.fillStyle = s.zemin ?? '#d94a92'; g.fillRect(0, 0, gen, yuk);
  if (s.kenar) { g.strokeStyle = s.kenar; g.lineWidth = Math.max(4, yuk * 0.06); g.strokeRect(g.lineWidth / 2, g.lineWidth / 2, gen - g.lineWidth, yuk - g.lineWidth); }
  g.fillStyle = s.renk ?? '#fff8fb'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const boy = s.boy ?? yuk * (s.alt ? 0.42 : 0.56);
  let px = boy;
  g.font = `800 ${px}px "Barlow Condensed", sans-serif`;
  while (g.measureText(metin).width > gen * 0.9 && px > 8) { px -= 2; g.font = `800 ${px}px "Barlow Condensed", sans-serif`; }
  g.fillText(metin, gen / 2, s.alt ? yuk * 0.4 : yuk / 2 + px * 0.04);
  if (s.alt) {
    let ap = yuk * 0.22; g.font = `700 ${ap}px "Barlow Condensed", sans-serif`;
    while (g.measureText(s.alt).width > gen * 0.9 && ap > 8) { ap -= 2; g.font = `700 ${ap}px "Barlow Condensed", sans-serif`; }
    g.fillStyle = s.altRenk ?? s.renk ?? '#fff8fb'; g.fillText(s.alt, gen / 2, yuk * 0.76);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  onbellek.set(anahtar, t);
  return t;
}

/** Çizgili tente dokusu */
export function cizgiDokusu(a: string, b: string, n = 8): THREE.CanvasTexture {
  const c = document.createElement('canvas'); c.width = 256; c.height = 32;
  const g = c.getContext('2d')!;
  for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? b : a; g.fillRect((i * 256) / n, 0, 256 / n + 1, 32); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
