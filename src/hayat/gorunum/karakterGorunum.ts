// OYUNCU KARAKTERİNİN GÖRÜNÜMÜ: kıyafet ve makyaj.
// Kenney "Mini Characters" modelleri tek bir renk paleti dokusu (colormap.png) kullanır; her parça paletin bir
// hücresine eşlenir. Oyuncunun modelinde (female-f) her köşe iskelet kemiğine ve palet hücresine göre bir
// "yuvaya" ayrılır (üst, alt, ayakkabı, saç, ağız, göz kapağı...) ve UV'si oyuncuya özel dokudaki o yuvaya taşınır.
// Kıyafet ya da makyaj değişince yalnızca bu yuvaların renkleri yeniden boyanır: değişiklik karakterde anında görünür.
// Etek ve aksesuarlar (fiyonk, taç, bant, gözlük, kolye, çanta) kemiklere bağlanan küçük, kodla çizilmiş parçalardır.
// Allık ve eyeliner, kafa modelinin ön yüzünden kopyalanan ve aynı iskelete bağlanan ince bir yüz katmanına çizilir:
// yüzün kendi biçimini izler (dikdörtgen bir resim bindirmesi değildir).
import * as THREE from 'three';
import { kiyafetBul, makyajSecenegi, type Giyilen, type Makyaj } from '../mantik/kombin';
import { yuzKatmaniKur, yuzKatmaniBoya, type YuzKatmani } from './yuzKatmani';
import { aksesuarlariKur, type Aksesuarlar } from './aksesuarlar';

export const OYUNCU_MODELI = 'female-f';
const B = 512, HUCRE_G = 32;

/** Dokudaki yuvalar (üstteki boş siyah bantta, her biri 32 piksel genişlik) */
export const YUVA = { ust: 0, ustVurgu: 1, alt: 2, ayakkabi: 3, taban: 4, sac: 5, sacVurgu: 6, agiz: 7, kapak: 8, bacakTen: 9 } as const;
type Yuva = keyof typeof YUVA;

/** female-f modelinin palet hücreleri (x hücresi 32 px, y satırı 128 px): bkz. CREDITS ve README */
const TEN = '5,2', GOZ_AGIZ = '7,3', KAPAK = '5,1';
function yuvaSec(kemik: string, hucre: string, kafa: boolean, y: number, agizSiniri: number): Yuva | null {
  if (kafa) {
    if (hucre === TEN) return null;
    if (hucre === GOZ_AGIZ) return y < agizSiniri ? 'agiz' : null; // gözler olduğu gibi kalır
    if (hucre === KAPAK) return 'kapak';
    return hucre === '1,2' ? 'sacVurgu' : 'sac';
  }
  if (hucre === TEN || hucre === '4,2') return null;
  if (kemik.startsWith('leg')) return hucre === '1,1' ? 'alt' : hucre === '15,3' ? 'taban' : 'ayakkabi';
  return hucre === '7,3' ? 'ust' : 'ustVurgu';
}

export interface OyuncuGorunumu {
  doku: THREE.CanvasTexture;
  tuval: HTMLCanvasElement;
  yuz: YuzKatmani | null;
  aksesuar: Aksesuarlar;
  kafaKemigi: THREE.Bone | null;
  tenRengi: string;
  sacRengi: string;
  uygula(k: Giyilen, m: Makyaj): void;
}

const renkKoyu = (hex: string, k: number) => { const c = new THREE.Color(hex); c.multiplyScalar(k); return '#' + c.getHexString(); };

/** Klonlanmış oyuncu sahnesini (lambertYap sonrası) hazırlar ve görünüm denetleyicisini döndürür */
export function oyuncuGorunumuKur(sahne: THREE.Object3D): OyuncuGorunumu | null {
  let kaynak: CanvasImageSource | null = null;
  const agler: THREE.SkinnedMesh[] = [];
  sahne.traverse((o) => { const m = o as THREE.SkinnedMesh; if (m.isSkinnedMesh) { agler.push(m); kaynak ??= ((m.material as THREE.MeshLambertMaterial).map?.image as CanvasImageSource) ?? null; } });
  if (!agler.length || !kaynak) { console.warn('Oyuncu modeli beklenen biçimde değil; kıyafet sistemi kapalı'); return null; }
  const tuval = document.createElement('canvas');
  tuval.width = tuval.height = B;
  const g = tuval.getContext('2d', { willReadFrequently: true })!;
  g.drawImage(kaynak, 0, 0, B, B);
  const ornek = (hx: number, hy: number) => { const p = g.getImageData(hx * HUCRE_G + 16, hy * 128 + 40, 1, 1).data; return '#' + new THREE.Color(p[0] / 255, p[1] / 255, p[2] / 255).convertLinearToSRGB().getHexString(); };
  const tenRengi = (() => { const p = g.getImageData(5 * 32 + 16, 2 * 128 + 30, 1, 1).data; return `rgb(${p[0]},${p[1]},${p[2]})`; })();
  void ornek;
  const doku = new THREE.CanvasTexture(tuval);
  doku.colorSpace = THREE.SRGBColorSpace; doku.flipY = false; doku.magFilter = THREE.NearestFilter; doku.generateMipmaps = false; doku.minFilter = THREE.LinearFilter;
  sahne.updateMatrixWorld(true);
  let kafaKemigi: THREE.Bone | null = null;
  for (const ag of agler) ag.geometry = ag.geometry.clone(); // aynı modeli kullanan başka karakter etkilenmesin
  const kafaAgi = agler.find((a) => a.name.includes('head')) ?? null;
  // yüz katmanı UV'ler taşınmadan önce kurulur (göz ve ağız köşeleri özgün hücrelerinden bulunur)
  const yuz = kafaAgi ? yuzKatmaniKur(kafaAgi, GOZ_AGIZ, TEN) : null;
  for (const ag of agler) {
    const geo = ag.geometry;
    const uv = geo.getAttribute('uv') as THREE.BufferAttribute, pos = geo.getAttribute('position');
    const si = geo.getAttribute('skinIndex'), sw = geo.getAttribute('skinWeight');
    const kemikler = ag.skeleton.bones;
    const kafa = ag.name.includes('head');
    if (kafa) kafaKemigi = kemikler.find((b) => b.name === 'head') ?? null;
    // ağız: göz/ağız hücresindeki köşelerin y'sine göre en büyük boşluktan ikiye ayrılır (alttaki küme ağız)
    let agizSiniri = -Infinity;
    if (kafa) {
      const ys: number[] = [];
      for (let i = 0; i < uv.count; i++) if (hucreAdi(uv.getX(i), uv.getY(i)) === GOZ_AGIZ) ys.push(pos.getY(i));
      ys.sort((a, b) => a - b);
      let enBosluk = 0;
      for (let i = 1; i < ys.length; i++) if (ys[i] - ys[i - 1] > enBosluk) { enBosluk = ys[i] - ys[i - 1]; agizSiniri = (ys[i] + ys[i - 1]) / 2; }
    }
    for (let i = 0; i < uv.count; i++) {
      const u = uv.getX(i), v = uv.getY(i);
      let enW = -1, kemik = '';
      for (let k = 0; k < 4; k++) { const w = sw.getComponent(i, k); if (w > enW) { enW = w; kemik = kemikler[si.getComponent(i, k)]?.name ?? ''; } }
      const yv = yuvaSec(kemik, hucreAdi(u, v), kafa, pos.getY(i), agizSiniri);
      if (!yv) continue;
      const hx = Math.floor((u * B) / HUCRE_G), fu = (u * B - hx * HUCRE_G) / HUCRE_G;
      const hy = Math.floor((v * B) / 128), fv = (v * B - hy * 128) / 128;
      uv.setXY(i, (YUVA[yv] * HUCRE_G + 5 + fu * 22) / B, (6 + fv * 116) / B);
    }
    uv.needsUpdate = true;
    const eski = ag.material as THREE.MeshLambertMaterial;
    ag.material = new THREE.MeshLambertMaterial({ map: doku });
    eski.dispose();
  }
  const aksesuar = aksesuarlariKur(sahne, yuz);
  const sacRengi = '#f6d27a';
  const boya = (y: Yuva, renk: string, kenar = 0.78) => {
    const x = YUVA[y] * HUCRE_G;
    const gr = g.createLinearGradient(0, 0, 0, 128);
    gr.addColorStop(0, renkKoyu(renk, 1.04)); gr.addColorStop(1, renkKoyu(renk, kenar));
    g.fillStyle = gr; g.fillRect(x, 0, HUCRE_G, 128);
  };
  const tenDuz = (y: Yuva) => { const x = YUVA[y] * HUCRE_G; g.fillStyle = tenRengi; g.fillRect(x, 0, HUCRE_G, 128); };
  const durum: OyuncuGorunumu = {
    doku, tuval, yuz, aksesuar, kafaKemigi, tenRengi, sacRengi,
    uygula(k, m) {
      const ust = kiyafetBul(k.elbise ?? k.ust), alt = kiyafetBul(k.elbise ?? k.alt), ayk = kiyafetBul(k.ayakkabi);
      // üst giyilmemişse atlet (krem), alt giyilmemişse şort (açık gri): görünmez kalmaz, eksik olduğu ekranda yazar
      boya('ust', ust?.renk ?? '#f3efe9'); boya('ustVurgu', ust?.vurgu ?? '#e8e2da');
      const etek = alt?.bicim === 'etekKisa' || alt?.bicim === 'etekUzun' || !!k.elbise;
      if (etek) tenDuz('alt'); else boya('alt', alt?.renk ?? '#d8d3dc');
      tenDuz('bacakTen');
      if (ayk) { boya('ayakkabi', ayk.renk); boya('taban', ayk.vurgu, 0.9); } else { tenDuz('ayakkabi'); tenDuz('taban'); }
      boya('sac', sacRengi, 0.86); boya('sacVurgu', '#fbe3a1', 0.9);
      const ruj = makyajSecenegi('ruj', m.ruj), far = makyajSecenegi('far', m.far);
      if (ruj) boya('agiz', ruj.renk, 0.9); else boya('agiz', '#3b3340', 1);
      if (far) boya('kapak', far.renk, 0.95); else tenDuz('kapak');
      doku.needsUpdate = true;
      this.aksesuar.uygula(k, etek ? (alt ?? null) : null);
      if (this.yuz) yuzKatmaniBoya(this.yuz, m);
    },
  };
  return durum;
}

function hucreAdi(u: number, v: number) { return `${Math.floor((u * B) / HUCRE_G)},${Math.floor((v * B) / 128)}`; }
