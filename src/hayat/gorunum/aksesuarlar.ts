// Aksesuarlar ve etek: kodla çizilen küçük parçalar, iskeletin kemiklerine (kafa, gövde, kök) bağlanır;
// böylece karakterle birlikte yürür, oturur, döner. Ölçüler modelin kendi kafa/kalça sınırlarından hesaplanır.
import * as THREE from 'three';
import { kiyafetBul, type Giyilen } from '../mantik/kombin';
import type { Kiyafet } from '../../icerik/barbie/kiyafetler';
import type { YuzKatmani } from './yuzKatmani';

export interface Aksesuarlar { uygula(k: Giyilen, etek: Kiyafet | null): void }

const mat = (renk: string) => new THREE.MeshLambertMaterial({ color: renk });
function bagla(kemik: THREE.Object3D, obj: THREE.Object3D, modelNokta: THREE.Vector3) {
  const q = new THREE.Quaternion();
  kemik.getWorldQuaternion(q);
  obj.position.copy(kemik.worldToLocal(modelNokta.clone()));
  obj.quaternion.premultiply(q.invert());
  obj.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.frustumCulled = false; } });
  kemik.add(obj);
  obj.visible = false;
}

export function aksesuarlariKur(sahne: THREE.Object3D, yuz: YuzKatmani | null): Aksesuarlar {
  const kemik = (ad: string) => { let b: THREE.Object3D | null = null; sahne.traverse((o) => { if (o.name === ad && (o as THREE.Bone).isBone) b = o; }); return b as THREE.Object3D | null; };
  const kafaK = kemik('head'), govdeK = kemik('torso'), kokK = kemik('root');
  // sınırlar (model uzayı)
  const kafaKutu = new THREE.Box3(), kalca = { x: 0.09, z: 0.07, y: 0.19 };
  sahne.traverse((o) => {
    const m = o as THREE.SkinnedMesh;
    if (!m.isSkinnedMesh) return;
    const p = m.geometry.getAttribute('position');
    if (m.name.includes('head')) { for (let i = 0; i < p.count; i++) kafaKutu.expandByPoint(new THREE.Vector3(p.getX(i), p.getY(i), p.getZ(i))); }
    else { let mx = 0, mz = 0; for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y > 0.15 && y < 0.22) { mx = Math.max(mx, Math.abs(p.getX(i))); mz = Math.max(mz, Math.abs(p.getZ(i))); } } if (mx) { kalca.x = mx; kalca.z = mz; } }
  });
  const kc = kafaKutu.getCenter(new THREE.Vector3()), ks = kafaKutu.getSize(new THREE.Vector3());
  const parcalar = new Map<string, { obj: THREE.Object3D; mats: THREE.MeshLambertMaterial[] }>();
  const ekle = (sekil: string, obj: THREE.Object3D, mats: THREE.MeshLambertMaterial[]) => parcalar.set(sekil, { obj, mats });

  if (kafaK) {
    // Barbie Üni: uzun sarı saç. Başın arkasından sırta inen tek parça, yumuşak bir perde (ayrı ayrı çubuklar
    // gibi görünmesin) ve yüzün iki yanından omuza dökülen iki ince tutam. Her zaman görünür (aksesuar değildir).
    { const g = new THREE.Group(), a = mat('#f6d27a'), b = mat('#fbe3a0');
      const boy = ks.y * 0.95, ust = kafaKutu.max.y - ks.y * 0.35, arka = kafaKutu.min.z + ks.z * 0.16;
      const perde = new THREE.Mesh(new THREE.CapsuleGeometry(ks.x * 0.4, boy * 0.55, 6, 16), a);
      perde.scale.set(1, 1, 0.42); perde.position.set(0, -boy * 0.38, 0); perde.rotation.x = 0.1;
      g.add(perde);
      const parlak = new THREE.Mesh(new THREE.CapsuleGeometry(ks.x * 0.22, boy * 0.4, 4, 12), b);
      parlak.scale.set(1, 1, 0.3); parlak.position.set(0, -boy * 0.3, -ks.z * 0.05); parlak.rotation.x = 0.1;
      g.add(parlak);
      for (const s of [-1, 1]) { const y = new THREE.Mesh(new THREE.CapsuleGeometry(ks.x * 0.075, boy * 0.42, 4, 10), a); y.position.set(s * ks.x * 0.47, -boy * 0.22, ks.z * 0.34); y.rotation.z = s * 0.08; g.add(y); }
      bagla(kafaK, g, new THREE.Vector3(kc.x, ust, arka));
      g.visible = true; }
    // fiyonk: başın üst yanında iki yassı kanat ve düğüm
    { const g = new THREE.Group(), a = mat('#ff5fa8'), b = mat('#ffd1e6');
      for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.SphereGeometry(ks.x * 0.1, 10, 8), a); c.scale.set(1.15, 0.75, 0.45); c.position.x = s * ks.x * 0.1; c.rotation.z = s * 0.35; g.add(c); }
      g.add(new THREE.Mesh(new THREE.SphereGeometry(ks.x * 0.045, 8, 6), b));
      g.rotation.z = 0.3;
      bagla(kafaK, g, new THREE.Vector3(kc.x + ks.x * 0.26, kafaKutu.max.y - ks.y * 0.04, kc.z + ks.z * 0.34)); ekle('fiyonk', g, [a, b]); }
    // taç
    { const g = new THREE.Group(), a = mat('#f3d27a'), b = mat('#ff9ccf');
      const halka = new THREE.Mesh(new THREE.CylinderGeometry(ks.x * 0.3, ks.x * 0.32, ks.y * 0.05, 18, 1, true), a); g.add(halka);
      for (let i = 0; i < 5; i++) { const sv = new THREE.Mesh(new THREE.ConeGeometry(ks.x * 0.045, ks.y * (i === 2 ? 0.16 : 0.1), 4), a); const aci = (-0.55 + i * 0.275) * Math.PI * 0.55; sv.position.set(Math.sin(aci) * ks.x * 0.3, ks.y * 0.07, Math.cos(aci) * ks.x * 0.3); g.add(sv); }
      const tas = new THREE.Mesh(new THREE.OctahedronGeometry(ks.x * 0.04), b); tas.position.set(0, ks.y * 0.03, ks.x * 0.32); g.add(tas);
      bagla(kafaK, g, new THREE.Vector3(kc.x, kafaKutu.max.y - ks.y * 0.07, kc.z + ks.z * 0.05)); ekle('tac', g, [a, b]); }
    // saç bandı: kulaktan kulağa yarım halka
    { const a = mat('#b58ad6');
      const m = new THREE.Mesh(new THREE.TorusGeometry(ks.x * 0.47, ks.x * 0.035, 6, 20, Math.PI), a);
      bagla(kafaK, m, new THREE.Vector3(kc.x, kc.y + ks.y * 0.12, kc.z + ks.z * 0.12)); ekle('bant', m, [a]); }
    // kalp gözlük: gözlerin önünde iki halka ve köprü
    { const g = new THREE.Group(), a = mat('#ff5fa8'), b = mat('#3b2a3a');
      const gozler = yuz?.gozler ?? [{ x: -ks.x * 0.18, y: kc.y, gen: ks.x * 0.15, ust: 0, alt: 0 }, { x: ks.x * 0.18, y: kc.y, gen: ks.x * 0.15, ust: 0, alt: 0 }];
      const on = (yuz?.on ?? kafaKutu.max.z) + ks.z * 0.04, gy = (gozler[0].y + gozler[1].y) / 2;
      for (const goz of gozler) {
        const r = new THREE.Mesh(new THREE.TorusGeometry(goz.gen * 0.75, goz.gen * 0.14, 6, 16), a); r.position.set(goz.x, 0, 0); g.add(r);
        const c = new THREE.Mesh(new THREE.CircleGeometry(goz.gen * 0.7, 16), b); c.position.set(goz.x, 0, -0.002); (c.material as THREE.Material).transparent = true; (c.material as THREE.MeshLambertMaterial).opacity = 0.55; g.add(c);
      }
      const kopru = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(gozler[1].x - gozler[0].x) * 0.35, gozler[0].gen * 0.14, gozler[0].gen * 0.14), a); kopru.position.set((gozler[0].x + gozler[1].x) / 2, 0, 0); g.add(kopru);
      bagla(kafaK, g, new THREE.Vector3(0, gy, on)); ekle('gozluk', g, [a, b]); }
  }
  if (govdeK) {
    // inci kolye: göğüs önünde, boynun altından sarkan inci yayı
    { const g = new THREE.Group(), a = mat('#fffaf0');
      const n = 9;
      for (let i = 0; i < n; i++) { const t = (i / (n - 1)) * 2 - 1, aci = t * 1.1;
        const inci = new THREE.Mesh(new THREE.SphereGeometry(kalca.x * 0.075, 8, 6), a);
        inci.position.set(Math.sin(aci) * kalca.x * 0.45, -Math.cos(aci) * kalca.x * 0.22, 0); g.add(inci); }
      bagla(govdeK, g, new THREE.Vector3(0, kafaKutu.min.y + kalca.x * 0.02, kalca.z * 1.02)); ekle('kolye', g, [a]); }
    // el çantası: kalça yanında küçük kutu ve kulp
    { const g = new THREE.Group(), a = mat('#f48fbe'), b = mat('#f3d27a');
      const kutu = new THREE.Mesh(new THREE.BoxGeometry(kalca.x * 0.75, kalca.x * 0.6, kalca.x * 0.3), a); g.add(kutu);
      const toka = new THREE.Mesh(new THREE.BoxGeometry(kalca.x * 0.18, kalca.x * 0.12, kalca.x * 0.32), b); toka.position.y = kalca.x * 0.12; g.add(toka);
      const sap = new THREE.Mesh(new THREE.TorusGeometry(kalca.x * 0.22, kalca.x * 0.035, 5, 12, Math.PI), b); sap.position.y = kalca.x * 0.3; g.add(sap);
      bagla(govdeK, g, new THREE.Vector3(kalca.x * 1.12, 0.215, 0.0)); ekle('canta', g, [a, b]); }
  }
  // etek: kalçadan inen açık uçlu koni
  let etek: THREE.Mesh | null = null;
  const etekMat = new THREE.MeshLambertMaterial({ color: '#f48fbe', side: THREE.DoubleSide });
  const kokTers = new THREE.Matrix4();
  if (kokK) {
    etek = new THREE.Mesh(new THREE.CylinderGeometry(1, 1.22, 1, 18, 1, true), etekMat);
    bagla(kokK, etek, new THREE.Vector3(0, 0.2, 0));
    kokTers.copy(kokK.matrixWorld).invert();
  }
  return {
    uygula(k, etekParca) {
      const takilan = new Set<string>(k.aksesuar.map((a) => kiyafetBul(a)).filter(Boolean).map((a) => a!.sekil!));
      for (const [sekil, p] of parcalar) {
        p.obj.visible = takilan.has(sekil);
        const parca = k.aksesuar.map((a) => kiyafetBul(a)).find((a) => a?.sekil === sekil);
        if (parca) { p.mats[0].color.set(parca.renk); if (p.mats[1] && sekil !== 'gozluk') p.mats[1].color.set(parca.vurgu); }
      }
      if (etek) {
        etek.visible = !!etekParca;
        if (etekParca) {
          const uzun = etekParca.bicim === 'etekUzun', boy = uzun ? 0.15 : 0.085;
          etek.scale.set(kalca.x * 1.04, boy, kalca.z * 1.08);
          const y0 = 0.205 - boy / 2;
          etek.position.copy(new THREE.Vector3(0, y0, 0).applyMatrix4(kokTers));
          etekMat.color.set(etekParca.renk);
        }
      }
    },
  };
}
