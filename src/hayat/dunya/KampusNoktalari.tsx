// Kampüsteki görev noktaları: bina giriş tabelaları, açık hava tezgâhları (Bado, O Pilavcı, tatlıcı; masalarıyla),
// çiçekler ve dekoratif yıldızlar, görev hedefi işaretleri.
// Hepsi kodla çizilir; yalnızca oyuncu kampüsteyken görünür.
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { yuk } from '../../arazi';
import { mekanDurumu } from '../mekan';
import { hedefler } from '../sahne';
import { useHayat } from '../depo';
import { KAPILAR, TEZGAHLAR, kapiDisi, tezgahYonu, tezgahMasasi } from './noktalar';
import { yaziDokusu, cizgiDokusu } from './yazi';
import { Karakter } from '../../oyun/Karakter';

const kampusta = () => mekanDurumu.mekan === 'kampus';

function Levha({ x, z, y, yon, gen, yuk: h, metin, alt, zemin = '#d94a92' }: { x: number; z: number; y: number; yon: number; gen: number; yuk: number; metin: string; alt?: string; zemin?: string }) {
  const t = useMemo(() => yaziDokusu(metin, 512, Math.round((512 * h) / gen), { zemin, alt, kenar: '#fff8fb' }), [metin, alt, gen, h, zemin]);
  return (
    <group position={[x, y, z]} rotation={[0, yon, 0]}>
      <mesh position={[0, 0, 0.03]}><planeGeometry args={[gen, h]} /><meshBasicMaterial map={t} toneMapped={false} /></mesh>
      <mesh><boxGeometry args={[gen + 0.08, h + 0.08, 0.05]} /><meshLambertMaterial color="#fff8fb" /></mesh>
    </group>
  );
}

/** Bina girişi: kapının yanında direkli tabela ve yıldız */
function GirisTabelasi({ i }: { i: number }) {
  const k = KAPILAR[i];
  const yon = Math.atan2(k.normal[0], k.normal[1]);
  const sx = k.normal[1], sz = -k.normal[0];
  const [px, pz] = kapiDisi(k, 0.9);
  const x = px + sx * 2.1, z = pz + sz * 2.1, y0 = yuk(x, z);
  return (
    <group>
      <mesh position={[x, y0 + 1.1, z]} castShadow><cylinderGeometry args={[0.05, 0.06, 2.2, 8]} /><meshLambertMaterial color="#fff8fb" /></mesh>
      <Levha x={x} z={z} y={y0 + 2.35} yon={yon} gen={1.9} yuk={0.55} metin={k.tabela} alt="E: gir" zemin={k.renk ?? '#d94a92'} />
      <mesh position={[x, y0 + 2.85, z]}><octahedronGeometry args={[0.16]} /><meshBasicMaterial color="#ffe28a" /></mesh>
    </group>
  );
}

/** Yemek tezgâhı: tezgâh, çizgili tente, tabela, menü panosu, yanında masa ve iki tabure */
function Tezgah({ i }: { i: number }) {
  const t = TEZGAHLAR[i];
  const [x, z] = t.nokta;
  // ön yüz kampüs ortasına baksın
  const yon = tezgahYonu(t);
  const fx = Math.sin(yon), fz = Math.cos(yon);
  const bx = x - fx * 1.1, bz = z - fz * 1.1, y0 = yuk(bx, bz);
  const tente = useMemo(() => cizgiDokusu(t.renk, '#fff8fb'), [t.renk]);
  const [mx, mz] = tezgahMasasi(t), my = yuk(mx, mz);
  return (
    <group>
      <group position={[bx, y0, bz]} rotation={[0, yon, 0]}>
        <mesh position={[0, 0.55, 0]} castShadow receiveShadow><boxGeometry args={[2.4, 1.1, 0.9]} /><meshLambertMaterial color="#fff8fb" /></mesh>
        <mesh position={[0, 0.55, 0.46]}><boxGeometry args={[2.3, 0.9, 0.02]} /><meshLambertMaterial color={t.renk} /></mesh>
        {[-1.1, 1.1].map((dx) => <mesh key={dx} position={[dx, 1.45, -0.3]}><cylinderGeometry args={[0.04, 0.04, 1.8, 6]} /><meshLambertMaterial color="#fff8fb" /></mesh>)}
        <mesh position={[0, 2.38, 0.1]} rotation={[0.35, 0, 0]} castShadow><boxGeometry args={[2.7, 0.05, 1.5]} /><meshLambertMaterial map={tente} /></mesh>
        <Levha x={0} z={0.75} y={2.75} yon={0} gen={2.2} yuk={0.5} metin={t.tabela} alt="E: menü" zemin={t.renk} />
      </group>
      {!t.masaYok && <group position={[mx, my, mz]}>
        <mesh position={[0, 0.72, 0]} castShadow><cylinderGeometry args={[0.45, 0.45, 0.04, 16]} /><meshLambertMaterial color="#fff8fb" /></mesh>
        <mesh position={[0, 0.36, 0]}><cylinderGeometry args={[0.05, 0.08, 0.72, 8]} /><meshLambertMaterial color={t.renk} /></mesh>
        {[-0.75, 0.75].map((dx) => <mesh key={dx} position={[dx, 0.22, 0]}><cylinderGeometry args={[0.2, 0.2, 0.44, 12]} /><meshLambertMaterial color={t.renk} /></mesh>)}
      </group>}
    </group>
  );
}

/** Çiçek ve yıldız dekorları: kapılar, tezgâhlar ve nizamiye çevresinde örnekli çizim */
function Dekor() {
  const { cicek, sap, yildiz } = useMemo(() => {
    const noktalar: [number, number][] = [];
    const halka = (x: number, z: number, r: number, n: number) => { for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + i; noktalar.push([x + Math.cos(a) * (r + (i % 3) * 0.4), z + Math.sin(a) * (r + (i % 3) * 0.4)]); } };
    for (const k of KAPILAR) { const [x, z] = kapiDisi(k, 1.2); const sx = k.normal[1], sz = -k.normal[0]; for (const s of [-1, 1]) for (let i = 0; i < 6; i++) noktalar.push([x + sx * s * (3 + i * 0.35) + k.normal[0] * (i % 2) * 0.4, z + sz * s * (3 + i * 0.35) + k.normal[1] * (i % 2) * 0.4]); }
    for (const t of TEZGAHLAR) halka(t.nokta[0], t.nokta[1], 4.2, 10);
    halka(-146, 64, 7, 18); // nizamiye içi
    const renkler = ['#ff7eb6', '#ffd1e6', '#c9a6e8', '#fff3a8', '#8fc8f2'].map((c) => new THREE.Color(c));
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(1, 1, 1);
    const cicek = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.16, 0), new THREE.MeshLambertMaterial(), noktalar.length);
    const sap = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.02, 0.02, 0.4, 4), new THREE.MeshLambertMaterial({ color: '#6fae6a' }), noktalar.length);
    noktalar.forEach(([x, z], i) => {
      const y = yuk(x, z);
      m.compose(new THREE.Vector3(x, y + 0.42, z), q, s); cicek.setMatrixAt(i, m); cicek.setColorAt(i, renkler[i % renkler.length]);
      m.compose(new THREE.Vector3(x, y + 0.2, z), q, s); sap.setMatrixAt(i, m);
    });
    // yıldızlar: tezgâh ve masaların üstünde süzülen beş köşeli yıldızlar
    const sekil = new THREE.Shape();
    for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.12 : 0.3, a = (i / 10) * Math.PI * 2 + Math.PI / 2; const px = Math.cos(a) * r, py = Math.sin(a) * r; if (i) sekil.lineTo(px, py); else sekil.moveTo(px, py); }
    const yNok: [number, number, number][] = [...TEZGAHLAR.map((t) => [t.nokta[0], t.nokta[1], 4.2] as [number, number, number]), ...KAPILAR.map((k) => { const [x, z] = kapiDisi(k, 2); return [x, z, 4.6] as [number, number, number]; }), [-146, 64, 6]];
    const yildiz = new THREE.InstancedMesh(new THREE.ExtrudeGeometry(sekil, { depth: 0.06, bevelEnabled: false }), new THREE.MeshBasicMaterial({ color: '#ffe28a' }), yNok.length);
    yNok.forEach(([x, z, h], i) => { m.compose(new THREE.Vector3(x, yuk(x, z) + h, z), q, s); yildiz.setMatrixAt(i, m); });
    yildiz.userData.noktalar = yNok;
    return { cicek, sap, yildiz };
  }, []);
  useFrame(({ clock }) => {
    const nok = yildiz.userData.noktalar as [number, number, number][];
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(1, 1, 1);
    nok.forEach(([x, z, h], i) => { q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), clock.elapsedTime * 0.8 + i); m.compose(new THREE.Vector3(x, yuk(x, z) + h + Math.sin(clock.elapsedTime * 1.5 + i) * 0.12, z), q, s); yildiz.setMatrixAt(i, m); });
    yildiz.instanceMatrix.needsUpdate = true;
  });
  return (<><primitive object={cicek} /><primitive object={sap} /><primitive object={yildiz} /></>);
}

/** Görev hedefi işaretleri: kampüste ışık sütunu ve elmas, iç mekânda nesnenin üstünde küçük elmas */
export function HedefIsaretleri() {
  const grup = useRef<THREE.Group>(null);
  const parcalar = useMemo(() => Array.from({ length: 6 }, () => {
    const g = new THREE.Group();
    const elmas = new THREE.Mesh(new THREE.OctahedronGeometry(0.28), new THREE.MeshBasicMaterial({ color: '#ff5fa8' }));
    const sutun = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 40, 12, 1, true), new THREE.MeshBasicMaterial({ color: '#ff9ccf', transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide }));
    sutun.position.y = 20;
    g.add(elmas, sutun); g.visible = false; g.userData = { elmas, sutun };
    return g;
  }), []);
  useFrame(({ clock }) => {
    const ic = mekanDurumu.mekan !== 'kampus';
    const panelAcik = useHayat.getState().panel !== null;
    parcalar.forEach((g, i) => {
      const h = hedefler[i];
      g.visible = !!h && h.ic === ic && !panelAcik;
      if (!g.visible) return;
      const y0 = ic ? 0 : yuk(h.x, h.z);
      g.position.set(h.x, y0, h.z);
      const { elmas, sutun } = g.userData as { elmas: THREE.Mesh; sutun: THREE.Mesh };
      elmas.position.y = (ic ? 2.5 : 3.4) + Math.sin(clock.elapsedTime * 2.4) * 0.12;
      elmas.rotation.y = clock.elapsedTime * 1.8;
      elmas.scale.setScalar(ic ? 0.32 : 1);
      sutun.visible = !ic;
    });
  });
  return <group ref={grup}>{parcalar.map((p, i) => <primitive key={i} object={p} />)}</group>;
}

export function KampusNoktalari() {
  const g = useRef<THREE.Group>(null);
  useFrame(() => { if (g.current) g.current.visible = kampusta(); });
  return (
    <>
      <group ref={g}>
        {KAPILAR.map((_, i) => <GirisTabelasi key={i} i={i} />)}
        {TEZGAHLAR.map((_, i) => <Tezgah key={i} i={i} />)}
        <Dekor />
      </group>
    </>
  );
}
