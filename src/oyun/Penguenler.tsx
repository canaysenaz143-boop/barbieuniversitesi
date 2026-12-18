// Toplanabilir penguenler (dersin maskotu): kodla kurulan düşük poligonlu model. Yerleri: src/icerik/penguenler.ts
import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { oyun, useArayuz } from '../durum';
import { penguenNoktalari } from '../veri';
import { hepsiBulununcaOdul, penguenAfisi } from '../icerik/penguenler';
import { yuk } from '../arazi';
import { basariSesi, toplamaSesi } from './ses';

function boyali(g: THREE.BufferGeometry, hex: string) {
  const g2 = g.index ? g.toNonIndexed() : g;
  const n = g2.getAttribute('position').count, c = new THREE.Color(hex), a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  g2.setAttribute('color', new THREE.BufferAttribute(a, 3));
  g2.deleteAttribute('uv');
  return g2;
}
export function penguenGeometrisi() {
  // Penguenlerin yerini alan pembe peluş ayıcık (Barbie Üni): aynı boyut, aynı toplama mantığı.
  const PE = '#f59ac6', A = '#fbd3e6', K = '#2a1a24', F = '#e0218a';
  const P = [
    boyali(new THREE.SphereGeometry(0.33, 12, 9).scale(1, 1.1, 0.9).translate(0, 0.42, 0), PE), // gövde
    boyali(new THREE.SphereGeometry(0.21, 10, 8).scale(1, 1.1, 0.55).translate(0, 0.42, 0.2), A), // karın
    boyali(new THREE.SphereGeometry(0.27, 12, 9).translate(0, 0.93, 0), PE), // baş
    boyali(new THREE.SphereGeometry(0.1, 8, 6).scale(1, 1, 0.55).translate(0.2, 1.15, 0), PE), // kulak
    boyali(new THREE.SphereGeometry(0.1, 8, 6).scale(1, 1, 0.55).translate(-0.2, 1.15, 0), PE),
    boyali(new THREE.SphereGeometry(0.058, 6, 5).scale(1, 1, 0.5).translate(0.2, 1.15, 0.04), A), // iç kulak
    boyali(new THREE.SphereGeometry(0.058, 6, 5).scale(1, 1, 0.5).translate(-0.2, 1.15, 0.04), A),
    boyali(new THREE.SphereGeometry(0.11, 8, 6).scale(1.2, 0.85, 0.7).translate(0, 0.87, 0.22), A), // ağız
    boyali(new THREE.SphereGeometry(0.035, 6, 5).scale(1.3, 1, 1).translate(0, 0.91, 0.3), K), // burun
    boyali(new THREE.SphereGeometry(0.032, 6, 5).translate(0.1, 0.99, 0.23), K), // göz
    boyali(new THREE.SphereGeometry(0.032, 6, 5).translate(-0.1, 0.99, 0.23), K),
    boyali(new THREE.SphereGeometry(0.11, 8, 6).scale(0.8, 1.4, 0.8).rotateZ(0.5).translate(0.32, 0.5, 0.06), PE), // kol
    boyali(new THREE.SphereGeometry(0.11, 8, 6).scale(0.8, 1.4, 0.8).rotateZ(-0.5).translate(-0.32, 0.5, 0.06), PE),
    boyali(new THREE.SphereGeometry(0.13, 8, 6).scale(1, 0.75, 1.3).translate(0.15, 0.09, 0.08), PE), // ayak
    boyali(new THREE.SphereGeometry(0.13, 8, 6).scale(1, 0.75, 1.3).translate(-0.15, 0.09, 0.08), PE),
    boyali(new THREE.SphereGeometry(0.07, 6, 5).scale(1, 1, 0.3).translate(0.15, 0.09, 0.25), A), // pati
    boyali(new THREE.SphereGeometry(0.07, 6, 5).scale(1, 1, 0.3).translate(-0.15, 0.09, 0.25), A),
    boyali(new THREE.SphereGeometry(0.075, 7, 5).scale(1.3, 0.8, 0.6).translate(0.1, 0.7, 0.2), F), // fiyonk
    boyali(new THREE.SphereGeometry(0.075, 7, 5).scale(1.3, 0.8, 0.6).translate(-0.1, 0.7, 0.2), F),
    boyali(new THREE.SphereGeometry(0.04, 6, 5).translate(0, 0.7, 0.25), F),
  ];
  return mergeGeometries(P)!;
}

export function Penguenler() {
  const geo = useMemo(() => penguenGeometrisi(), []);
  const [toplanan, setToplanan] = useState<boolean[]>(() => penguenNoktalari.map(() => false));
  const durum = useRef(penguenNoktalari.map(() => false));
  const gruplar = useRef<(THREE.Group | null)[]>([]);
  const faz = useArayuz((s) => s.faz);
  useFrame((s) => {
    const t = s.clock.elapsedTime;
    const A = useArayuz.getState();
    const o = oyun.arabada ? oyun.araba : oyun.oyuncu;
    penguenNoktalari.forEach(([x, z], i) => {
      const g = gruplar.current[i];
      if (!g || durum.current[i]) return;
      g.position.y = 0.12 + Math.abs(Math.sin(t * 2.2 + i)) * 0.22;
      g.rotation.y = t * 1.2 + i;
      if (A.faz === 'oyun' && Math.hypot(o.x - x, o.z - z) < (oyun.arabada ? 3.2 : 1.9)) {
        durum.current[i] = true;
        setToplanan(durum.current.slice());
        const n = durum.current.filter(Boolean).length, hepsi = n === penguenNoktalari.length;
        A.ayarla({ penguen: n, akts: A.akts + (hepsi ? hepsiBulununcaOdul : 0) });
        if (hepsi) basariSesi(); else toplamaSesi();
        A.afisGoster(
          hepsi ? { tur: 'tamam', ust: 'KOLEKSİYON', baslik: 'TÜM AYICIKLAR BULUNDU', alt: `+${hepsiBulununcaOdul} AKTS` }
            : { tur: 'bilgi', ust: 'AYICIK', baslik: `${n} / ${penguenNoktalari.length}`, alt: penguenAfisi },
          hepsi ? 5200 : 2200,
        );
      }
    });
  });
  if (faz === 'baslik') return null;
  return (
    <>
      {penguenNoktalari.map(([x, z], i) => toplanan[i] ? null : (
        <group key={i} position={[x, yuk(x, z), z]}>
          <group ref={(g) => { gruplar.current[i] = g; }} scale={1.25}>
            <mesh geometry={geo} castShadow>
              <meshLambertMaterial vertexColors />
            </mesh>
          </group>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.14, 0]}>
            <ringGeometry args={[0.75, 0.92, 20]} />
            <meshBasicMaterial color="#ff9fd2" transparent opacity={0.75} toneMapped={false} depthWrite={false} />
          </mesh>
        </group>
      ))}
    </>
  );
}
