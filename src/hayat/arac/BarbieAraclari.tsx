// Kodla çizilen pembe üstü açık Barbie arabası ve sepetli pembe bisiklet (özgün oyunun sedan modelinin yerine).
// Konum, yön ve tekerlek dönüşü oyun.araba'dan okunur; oyuncu araçtayken koltukta oturur (Denetim.tsx).
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { oyun, useArayuz } from '../../durum';
import { arac } from './arac';

const PEMBE = '#ff5fa8', ACIK = '#ffb3d9', BEYAZ = '#fff8fb', KROM = '#e8e8f0', KOYU = '#2b2140';
function M({ renk, parlak = 0 }: { renk: string; parlak?: number }) {
  return parlak ? <meshLambertMaterial color={renk} emissive={renk} emissiveIntensity={parlak} /> : <meshLambertMaterial color={renk} />;
}
function Teker({ x, z, r = 0.42, g = 0.3, beyazYan = true, tref }: { x: number; z: number; r?: number; g?: number; beyazYan?: boolean; tref: (o: THREE.Object3D | null) => void }) {
  return (
    <group position={[x, r, z]} ref={tref}>
      <group rotation={[0, 0, Math.PI / 2]}>
        <mesh castShadow><cylinderGeometry args={[r, r, g, 18]} /><M renk={KOYU} /></mesh>
        {beyazYan && <mesh><cylinderGeometry args={[r * 0.72, r * 0.72, g + 0.02, 18]} /><M renk={BEYAZ} /></mesh>}
        <mesh><cylinderGeometry args={[r * 0.4, r * 0.4, g + 0.04, 12]} /><M renk={PEMBE} /></mesh>
      </group>
    </group>
  );
}

function BarbieArabasi({ tekerler }: { tekerler: THREE.Object3D[] }) {
  const ekle = (i: number) => (o: THREE.Object3D | null) => { if (o) tekerler[i] = o; };
  const gece = useArayuz((s) => s.gece);
  return (
    <group>
      {/* gövde: alt şasi, yan paneller, kaput ve bagaj */}
      <mesh position={[0, 0.62, 0]} castShadow><boxGeometry args={[1.9, 0.5, 4.2]} /><M renk={PEMBE} /></mesh>
      <mesh position={[0, 0.95, 1.25]} castShadow><boxGeometry args={[1.86, 0.22, 1.6]} /><M renk={PEMBE} /></mesh>
      <mesh position={[0, 0.95, -1.45]} castShadow><boxGeometry args={[1.86, 0.22, 1.2]} /><M renk={PEMBE} /></mesh>
      {[-0.94, 0.94].map((x) => <mesh key={x} position={[x, 0.98, -0.1]}><boxGeometry args={[0.08, 0.3, 1.6]} /><M renk={PEMBE} /></mesh>)}
      {/* beyaz şerit ve krom tampon */}
      {[-0.96, 0.96].map((x) => <mesh key={x} position={[x, 0.66, 0]}><boxGeometry args={[0.02, 0.08, 4.0]} /><M renk={BEYAZ} /></mesh>)}
      <mesh position={[0, 0.48, 2.13]}><boxGeometry args={[1.95, 0.16, 0.12]} /><M renk={KROM} /></mesh>
      <mesh position={[0, 0.48, -2.13]}><boxGeometry args={[1.95, 0.16, 0.12]} /><M renk={KROM} /></mesh>
      {/* çamurluk kavisleri */}
      {[[-0.96, 1.35], [0.96, 1.35], [-0.96, -1.35], [0.96, -1.35]].map(([x, z], i) => <mesh key={i} position={[x * 0.98, 0.78, z]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.52, 0.52, 0.1, 16, 1, true, 0, Math.PI]} /><M renk={ACIK} /></mesh>)}
      {/* iç: beyaz koltuklar */}
      {[-0.42, 0.42].map((x) => <group key={x}>
        <mesh position={[x, 0.95, -0.15]}><boxGeometry args={[0.7, 0.18, 0.7]} /><M renk={BEYAZ} /></mesh>
        <mesh position={[x, 1.3, -0.55]} rotation={[-0.15, 0, 0]}><boxGeometry args={[0.7, 0.7, 0.16]} /><M renk={BEYAZ} /></mesh>
      </group>)}
      <mesh position={[0, 1.05, -1.0]}><boxGeometry args={[1.6, 0.2, 0.5]} /><M renk={BEYAZ} /></mesh>
      {/* direksiyon */}
      <mesh position={[0.42, 1.25, 0.45]} rotation={[1.1, 0, 0]}><torusGeometry args={[0.18, 0.03, 8, 18]} /><M renk={BEYAZ} /></mesh>
      {/* ön cam */}
      <mesh position={[0, 1.3, 0.65]} rotation={[-0.45, 0, 0]}><boxGeometry args={[1.7, 0.55, 0.04]} /><meshLambertMaterial color="#cfe9ff" transparent opacity={0.55} /></mesh>
      <mesh position={[0, 1.56, 0.53]} rotation={[-0.45, 0, 0]}><boxGeometry args={[1.74, 0.05, 0.06]} /><M renk={KROM} /></mesh>
      {/* farlar, kalp logo */}
      {[-0.65, 0.65].map((x) => <mesh key={x} position={[x, 0.8, 2.11]}><sphereGeometry args={[0.14, 12, 8]} /><M renk="#fff6c9" parlak={gece ? 1.2 : 0.3} /></mesh>)}
      {[-0.7, 0.7].map((x) => <mesh key={x} position={[x, 0.8, -2.11]}><boxGeometry args={[0.3, 0.12, 0.04]} /><M renk="#ff2d6f" parlak={0.5} /></mesh>)}
      <mesh position={[0, 1.07, 2.06]} rotation={[0, 0, Math.PI / 4]}><boxGeometry args={[0.16, 0.16, 0.04]} /><M renk={BEYAZ} /></mesh>
      <Teker x={-0.98} z={1.35} tref={ekle(0)} />
      <Teker x={0.98} z={1.35} tref={ekle(1)} />
      <Teker x={-0.98} z={-1.35} tref={ekle(2)} />
      <Teker x={0.98} z={-1.35} tref={ekle(3)} />
    </group>
  );
}

function Bisiklet({ tekerler }: { tekerler: THREE.Object3D[] }) {
  const ekle = (i: number) => (o: THREE.Object3D | null) => { if (o) tekerler[i] = o; };
  const boru = (a: [number, number, number], b: [number, number, number], r = 0.035, renk = PEMBE) => {
    const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b), orta = va.clone().add(vb).multiplyScalar(0.5);
    const L = va.distanceTo(vb), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
    return <mesh position={orta} quaternion={q}><cylinderGeometry args={[r, r, L, 8]} /><M renk={renk} /></mesh>;
  };
  return (
    <group>
      {[[0, 0.82, 0], [0, 0.82, -1.0]].map(([, , z], i) => (
        <group key={i} position={[0, 0.36, z === 0 ? 0.55 : -0.55]} ref={ekle(i)}>
          <mesh rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.34, 0.04, 8, 24]} /><M renk={KOYU} /></mesh>
          <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.3, 0.3, 0.02, 14]} /><meshLambertMaterial color={BEYAZ} transparent opacity={0.5} /></mesh>
        </group>
      ))}
      {boru([0, 0.36, -0.55], [0, 0.72, -0.1])}
      {boru([0, 0.72, -0.1], [0, 0.82, 0.38])}
      {boru([0, 0.36, -0.55], [0, 0.42, 0.05])}
      {boru([0, 0.42, 0.05], [0, 0.72, -0.1])}
      {boru([0, 0.42, 0.05], [0, 0.82, 0.38])}
      {boru([0, 0.36, 0.55], [0, 0.95, 0.42])}
      {boru([-0.28, 1.0, 0.4], [0.28, 1.0, 0.4], 0.03, BEYAZ)}
      {boru([0, 0.95, 0.42], [0, 1.0, 0.4], 0.03)}
      <mesh position={[0, 0.8, -0.12]}><boxGeometry args={[0.18, 0.06, 0.3]} /><M renk={BEYAZ} /></mesh>
      {/* sepet ve çiçekler */}
      <mesh position={[0, 0.98, 0.65]}><boxGeometry args={[0.34, 0.22, 0.26]} /><M renk="#f3d27a" /></mesh>
      {[[-0.08, 0.05], [0.08, -0.04], [0, 0.07]].map(([x, z], i) => <mesh key={i} position={[x, 1.14, 0.65 + z]}><icosahedronGeometry args={[0.06, 0]} /><M renk={['#ff7eb6', '#fff3a8', '#c9a6e8'][i]} /></mesh>)}
      {[-0.29, 0.29].map((x) => <mesh key={x} position={[x, 1.0, 0.4]}><sphereGeometry args={[0.04, 8, 6]} /><M renk={ACIK} /></mesh>)}
    </group>
  );
}

export function BarbieAraclari() {
  const grup = useRef<THREE.Group>(null), govde = useRef<THREE.Group>(null);
  const arabaG = useRef<THREE.Group>(null), bisikletG = useRef<THREE.Group>(null), parilti = useRef<THREE.Mesh>(null);
  const arabaTeker = useMemo<THREE.Object3D[]>(() => [], []), bisikletTeker = useMemo<THREE.Object3D[]>(() => [], []);
  const donus = useRef(0);
  useFrame((_, dt) => {
    const a = oyun.araba, g = grup.current;
    if (!g) return;
    g.position.set(a.x, a.y, a.z);
    g.rotation.set(a.egim, a.yon, a.yatis, 'YXZ');
    const bis = arac.tur === 'bisiklet';
    if (arabaG.current) arabaG.current.visible = !bis;
    if (bisikletG.current) bisikletG.current.visible = bis;
    donus.current += (a.hiz * dt) / (bis ? 0.34 : 0.42);
    for (const t of bis ? bisikletTeker : arabaTeker) if (t) t.rotation.x = donus.current;
    const on = bis ? [bisikletTeker[0]] : [arabaTeker[0], arabaTeker[1]];
    for (const t of on) if (t) t.rotation.y = a.direksiyon * 0.7;
    if (govde.current) govde.current.rotation.z = THREE.MathUtils.lerp(govde.current.rotation.z, a.direksiyon * Math.min(1, Math.abs(a.hiz) / 10) * (bis ? -0.25 : 0.06), Math.min(1, dt * 6));
    // çağrılınca kısa bir pırıltı halkası
    if (parilti.current) {
      const t = (performance.now() - arac.cagrildi) / 1000;
      parilti.current.visible = t < 1.2;
      if (t < 1.2) { parilti.current.scale.setScalar(1 + t * 3); (parilti.current.material as THREE.MeshBasicMaterial).opacity = 0.8 * (1 - t / 1.2); }
    }
  });
  return (
    <group ref={grup}>
      <group ref={govde}>
        <group ref={arabaG}><BarbieArabasi tekerler={arabaTeker} /></group>
        <group ref={bisikletG} visible={false}><Bisiklet tekerler={bisikletTeker} /></group>
      </group>
      <mesh ref={parilti} position={[0, 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]} visible={false}><ringGeometry args={[1.2, 1.5, 32]} /><meshBasicMaterial color="#ff9ccf" transparent opacity={0.8} depthWrite={false} /></mesh>
    </group>
  );
}
