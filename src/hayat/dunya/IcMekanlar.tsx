// İç mekânlar: Mavi Yurt odası, sınıf ve kampüs marketi. Her biri kampüsten uzakta kendi zemininde durur
// (src/hayat/mekan.ts); yalnızca oyuncu içindeyken çizilir. Eşyaların yeri mekan.ts'deki engel kutularıyla aynıdır.
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { IC_MEKANLAR, mekanDurumu, type IcMekanId } from '../mekan';
import { useHayat } from '../depo';
import { yaziDokusu } from './yazi';
import { Karakter } from '../../oyun/Karakter';
import { SUNUM_SLAYTLARI } from '../../icerik/barbie/sunum';
import { dersIcerigi } from '../../icerik/barbie/dersIcerikleri';
import { SUNUM_GUNU } from '../../icerik/barbie/takvim';
import { URUNLER, RAF_ADI } from '../../icerik/barbie/market';
import { YERLER, type YerId } from '../../icerik/barbie/yerler';
import { aktifGorev } from '../mantik/motor';

type V3 = [number, number, number];
/** alt yüzü y0'da duran kutu: [x, z] merkez, [g, y, d] ölçü */
function K({ p, s, renk, y0 = 0, golge = true, r = 0, children }: { p: [number, number]; s: V3; renk: string; y0?: number; golge?: boolean; r?: number; children?: ReactNode }) {
  return (
    <mesh position={[p[0], y0 + s[1] / 2, p[1]]} rotation={[0, r, 0]} castShadow={golge} receiveShadow>
      <boxGeometry args={s} />
      <meshLambertMaterial color={renk} />
      {children}
    </mesh>
  );
}
function Tabela({ p, y, r = 0, gen, yuk, metin, sec }: { p: [number, number]; y: number; r?: number; gen: number; yuk: number; metin: string; sec?: Parameters<typeof yaziDokusu>[3] }) {
  const t = useMemo(() => yaziDokusu(metin, 512, Math.round((512 * yuk) / gen), sec), [metin, gen, yuk, sec]);
  return (
    <mesh position={[p[0], y, p[1]]} rotation={[0, r, 0]}>
      <planeGeometry args={[gen, yuk]} />
      <meshBasicMaterial map={t} toneMapped={false} />
    </mesh>
  );
}

/** Oda kabuğu: zemin, tavan, içten görünen duvarlar */
function Kabuk({ m, duvar, zemin, tavan = '#fffaf6', isik = '#fff1f6' }: { m: IcMekanId; duvar: string; zemin: string; tavan?: string; isik?: string }) {
  const t = IC_MEKANLAR[m];
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[t.gen, t.der]} /><meshLambertMaterial color={zemin} /></mesh>
      <mesh position={[0, t.yuk, 0]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[t.gen, t.der]} /><meshLambertMaterial color={tavan} /></mesh>
      <mesh position={[0, t.yuk / 2, 0]}><boxGeometry args={[t.gen, t.yuk, t.der]} /><meshLambertMaterial color={duvar} side={THREE.BackSide} /></mesh>
      {/* süpürgelik */}
      <mesh position={[0, 0.06, 0]}><boxGeometry args={[t.gen - 0.01, 0.12, t.der - 0.01]} /><meshLambertMaterial color="#ffffff" side={THREE.BackSide} /></mesh>
      <pointLight position={[0, t.yuk - 0.35, 0]} intensity={14} distance={t.gen * 1.6} decay={1.4} color={isik} />
      <ambientLight intensity={0.35} />
    </>
  );
}
/** Kapı: güney duvarında (z = +der/2), içeriden görünür */
function Kapi({ m, x, renk, yazi }: { m: IcMekanId; x: number; renk: string; yazi: string }) {
  const z = IC_MEKANLAR[m].der / 2 - 0.03;
  return (
    <group position={[x, 0, z]} rotation={[0, Math.PI, 0]}>
      <mesh position={[0, 1.05, 0]}><boxGeometry args={[1.0, 2.1, 0.04]} /><meshLambertMaterial color={renk} /></mesh>
      <mesh position={[0, 1.05, -0.012]}><boxGeometry args={[1.16, 2.22, 0.02]} /><meshLambertMaterial color="#ffffff" /></mesh>
      <mesh position={[0.36, 1.0, 0.05]}><sphereGeometry args={[0.04, 8, 6]} /><meshLambertMaterial color="#f3d27a" /></mesh>
      <Tabela p={[0, 0.03]} y={2.45} gen={1.1} yuk={0.26} metin={yazi} sec={{ zemin: '#d94a92', alt: 'çıkış: E', boy: 46 }} />
    </group>
  );
}
function Isaret({ m, children }: { m: IcMekanId; children: ReactNode }) {
  const g = useRef<THREE.Group>(null);
  useFrame(() => { if (g.current) g.current.visible = mekanDurumu.mekan === m; });
  const k = IC_MEKANLAR[m].koken;
  return <group ref={g} position={k} visible={false}>{children}</group>;
}

/** Duvara asılı çerçeveli resim (öğrencinin kendi görselleri, public/ogrenci/). p: [x, z] yerel konum, r: y dönüşü
 *  (0: kuzey duvarında güneye bakar, π/2: batı duvarında doğuya, -π/2: doğu duvarında batıya, π: güney duvarında kuzeye) */
const RESIM_TABAN = import.meta.env.BASE_URL;
function DuvarResmi({ resim, p, y, r = 0, gen }: { resim: string; p: [number, number]; y: number; r?: number; gen: number }) {
  const [doku, setDoku] = useState<THREE.Texture | null>(null);
  useEffect(() => {
    let iptal = false;
    new THREE.TextureLoader().load(`${RESIM_TABAN}ogrenci/${resim}`, (t) => {
      if (iptal) { t.dispose(); return; }
      t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; setDoku(t);
    }, undefined, () => console.warn(`Duvar resmi bulunamadı: public/ogrenci/${resim}`));
    return () => { iptal = true; };
  }, [resim]);
  if (!doku) return null;
  const im = doku.image as { width: number; height: number };
  const yuk = (gen * im.height) / im.width;
  return (
    <group position={[p[0], y, p[1]]} rotation={[0, r, 0]}>
      <mesh position={[0, 0, 0.012]}><boxGeometry args={[gen + 0.14, yuk + 0.14, 0.03]} /><meshLambertMaterial color="#f06aa7" /></mesh>
      <mesh position={[0, 0, 0.03]}><planeGeometry args={[gen, yuk]} /><meshBasicMaterial map={doku} toneMapped={false} /></mesh>
    </group>
  );
}

// ------------------------------------------------------------------ Mavi Yurt odası
function Dolap() {
  const sol = useRef<THREE.Group>(null), sag = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    const acik = useHayat.getState().panel?.tur === 'dolap' ? 1.6 : 0;
    for (const [r, s] of [[sol, -1], [sag, 1]] as const) if (r.current) r.current.rotation.y += (s * acik - r.current.rotation.y) * Math.min(1, dt * 6);
  });
  const askilar = ['#ff9ccf', '#fffaf0', '#b58ad6', '#8fb0e3', '#e0457b', '#f6c1da'];
  return (
    <group position={[1.8, 0, -3.17]}>
      <K p={[0, 0]} s={[2, 2.2, 0.62]} renk="#fbe3ee" />
      <K p={[0, 0]} s={[2.06, 0.08, 0.68]} y0={2.2} renk="#f2b8d4" />
      {/* iç: askıda kıyafetler */}
      <mesh position={[0, 1.95, 0.05]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.015, 0.015, 1.8, 6]} /><meshLambertMaterial color="#d9d2c8" /></mesh>
      {askilar.map((r, i) => <K key={i} p={[-0.75 + i * 0.3, 0.12]} s={[0.24, 0.8, 0.3]} y0={1.1} renk={r} golge={false} />)}
      {/* kapaklar: menteşeden döner */}
      <group ref={sol} position={[-1, 0, 0.32]}>
        <K p={[0.5, 0.02]} s={[0.98, 2.1, 0.04]} y0={0.05} renk="#f6c1da" />
        <mesh position={[0.88, 1.1, 0.06]}><sphereGeometry args={[0.035, 8, 6]} /><meshLambertMaterial color="#f3d27a" /></mesh>
        <K p={[0.5, 0.045]} s={[0.4, 0.4, 0.01]} y0={1.5} renk="#ffffff" />
      </group>
      <group ref={sag} position={[1, 0, 0.32]}>
        <K p={[-0.5, 0.02]} s={[0.98, 2.1, 0.04]} y0={0.05} renk="#f6c1da" />
        <mesh position={[-0.88, 1.1, 0.06]}><sphereGeometry args={[0.035, 8, 6]} /><meshLambertMaterial color="#f3d27a" /></mesh>
        <K p={[-0.5, 0.045]} s={[0.4, 0.4, 0.01]} y0={1.5} renk="#ffffff" />
      </group>
    </group>
  );
}
function Laptop({ x, z, r }: { x: number; z: number; r: number }) {
  const t = useMemo(() => yaziDokusu('<html>', 256, 160, { zemin: '#2b2140', renk: '#ff9ccf', alt: 'Barbie Üni ödev', altRenk: '#c9a6e8' }), []);
  return (
    <group position={[x, 0.78, z]} rotation={[0, r, 0]}>
      <K p={[0, 0]} s={[0.42, 0.02, 0.3]} renk="#f2b8d4" />
      <group position={[0, 0.01, -0.15]} rotation={[-0.25, 0, 0]}>
        <mesh position={[0, 0.14, 0]}><boxGeometry args={[0.42, 0.28, 0.015]} /><meshLambertMaterial color="#f2b8d4" /></mesh>
        <mesh position={[0, 0.14, 0.009]}><planeGeometry args={[0.38, 0.24]} /><meshBasicMaterial map={t} toneMapped={false} /></mesh>
      </group>
    </group>
  );
}
function Oda() {
  // üç kişilik: batıda ranza (iki oda arkadaşı), ortada senin çift kişilik yatağın
  const arkadaslar = useMemo(() => [
    { model: 'female-c', d: { x: 3000 - 3.2, y: 0.12, z: 3000 - 2.1, yon: Math.PI / 2, anim: 'sit', get gorunur() { return mekanDurumu.mekan === 'oda'; } } },
    { model: 'female-a', d: { x: 3000 - 3.25, y: 1.17, z: 3000 - 2.75, yon: Math.PI / 2, anim: 'sit', get gorunur() { return mekanDurumu.mekan === 'oda'; } } },
  ], []);
  return (
    <>
    <Isaret m="oda">
      <Kabuk m="oda" duvar="#bfe0f7" zemin="#e9d3bd" isik="#fff4f8" />
      {/* Mavi Yurt kimliği: mavi duvar, pembe ve lila ayrıntılar */}
      <K p={[0, -3.48]} s={[8, 0.5, 0.02]} y0={2.3} renk="#f6c1da" golge={false} />
      <mesh position={[0.6, 0.005, 0.6]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[1.35, 32]} /><meshLambertMaterial color="#f9c7de" /></mesh>
      {/* ranza: iki kat, merdivenli */}
      <group position={[-3.47, 0, -2.42]}>
        {[[-0.48, -1.0], [0.48, -1.0], [-0.48, 1.0], [0.48, 1.0]].map(([dx, dz], i) => <K key={i} p={[dx, dz]} s={[0.07, 2.0, 0.07]} renk="#f2f2f7" />)}
        <K p={[0, 0]} s={[1.0, 0.16, 2.1]} y0={0.3} renk="#fff8fb" />
        <K p={[0, 0.1]} s={[0.92, 0.1, 1.6]} y0={0.46} renk="#a9d4ef" />
        <K p={[0, -0.85]} s={[0.6, 0.1, 0.3]} y0={0.46} renk="#ffffff" />
        <K p={[0, 0]} s={[1.0, 0.16, 2.1]} y0={1.35} renk="#fff8fb" />
        <K p={[0, 0.1]} s={[0.92, 0.1, 1.6]} y0={1.51} renk="#c9a6e8" />
        <K p={[0, -0.85]} s={[0.6, 0.1, 0.3]} y0={1.51} renk="#ffffff" />
        <K p={[0.5, 0.2]} s={[0.04, 0.06, 1.6]} y0={1.85} renk="#f2f2f7" />
        {[0.5, 0.85, 1.2].map((y) => <K key={y} p={[0.5, 1.0]} s={[0.05, 0.04, 0.3]} y0={y} renk="#f48fbe" golge={false} />)}
      </group>
      <K p={[-2.65, -3.25]} s={[0.5, 0.55, 0.5]} renk="#fbe3ee" />
      <mesh position={[-2.65, 0.72, -3.25]}><cylinderGeometry args={[0.1, 0.16, 0.24, 12]} /><meshLambertMaterial color="#fff6c9" emissive="#ffe9a8" emissiveIntensity={0.6} /></mesh>
      {/* senin çift kişilik yatağın */}
      <K p={[-1.4, -2.38]} s={[1.8, 0.32, 2.25]} renk="#f2e6dc" />
      <K p={[-1.4, -2.3]} s={[1.7, 0.18, 2.05]} y0={0.32} renk="#ffffff" />
      <K p={[-1.4, -1.95]} s={[1.74, 0.1, 1.35]} y0={0.46} renk="#ff9ccf" />
      {[-1.82, -0.98].map((x) => <K key={x} p={[x, -3.15]} s={[0.7, 0.16, 0.4]} y0={0.5} renk="#fff8fb" />)}
      <K p={[-1.4, -3.47]} s={[1.85, 1.2, 0.08]} renk="#f48fbe" />
      <mesh position={[-1.4, 1.35, -3.42]}><torusGeometry args={[0.28, 0.06, 8, 24, Math.PI]} /><meshLambertMaterial color="#ffe28a" /></mesh>
      {/* yatağın üstünde arkadaşlarla Barbie fotoğrafı */}
      <DuvarResmi resim="barbie-arkadaslar.webp" p={[-1.4, -3.47]} y={2.15} gen={1.5} />
      <Dolap />
      {/* makyaj masası, ayna ve tabure */}
      <K p={[3.68, -0.75]} s={[0.65, 0.8, 1.7]} renk="#fbe3ee" />
      <K p={[3.68, -0.75]} s={[0.7, 0.04, 1.76]} y0={0.8} renk="#f2b8d4" />
      <mesh position={[3.96, 1.45, -0.75]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[1.0, 1.1]} /><meshLambertMaterial color="#dff1ff" emissive="#cfe7fb" emissiveIntensity={0.25} /></mesh>
      <mesh position={[3.97, 1.45, -0.75]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[1.14, 1.24]} /><meshLambertMaterial color="#f48fbe" /></mesh>
      {Array.from({ length: 8 }, (_, i) => { const a = (i / 7) * Math.PI; return <mesh key={i} position={[3.94, 1.45 + Math.sin(a) * 0.66, -0.75 + Math.cos(a) * 0.62]}><sphereGeometry args={[0.035, 8, 6]} /><meshBasicMaterial color="#fff6c9" /></mesh>; })}
      {[-1.1, -0.4, -0.1].map((z, i) => <mesh key={i} position={[3.55, 0.88, z]}><cylinderGeometry args={[0.03, 0.03, 0.12, 8]} /><meshLambertMaterial color={['#e0457b', '#c9a6e8', '#f3d27a'][i]} /></mesh>)}
      {/* çalışma masası, dizüstü, sandalye */}
      <K p={[-3.62, 1.45]} s={[0.75, 0.04, 1.7]} y0={0.74} renk="#f2e6dc" />
      {[[-3.9, 0.67], [-3.9, 2.23], [-3.32, 0.67], [-3.32, 2.23]].map(([x, z], i) => <K key={i} p={[x, z]} s={[0.05, 0.74, 0.05]} renk="#d9c5b2" />)}
      <Laptop x={-3.6} z={1.45} r={Math.PI / 2} />
      <K p={[-2.75, 1.45]} s={[0.46, 0.44, 0.46]} renk="#c9a6e8" />
      <K p={[-2.52, 1.45]} s={[0.06, 0.5, 0.46]} y0={0.44} renk="#c9a6e8" />
      {/* pencere ve perdeler (doğu duvarı, güneyde) */}
      <mesh position={[3.98, 1.7, 2.0]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[1.4, 1.1]} /><meshBasicMaterial color="#cfe9ff" /></mesh>
      <K p={[3.94, 1.15]} s={[0.04, 1.7, 0.4]} y0={0.9} renk="#c9a6e8" golge={false} />
      <K p={[3.94, 2.85]} s={[0.04, 1.7, 0.4]} y0={0.9} renk="#c9a6e8" golge={false} />
      {/* duvar afişi ve yıldız ışıkları */}
      <Tabela p={[2.3, 3.46]} y={1.7} r={Math.PI} gen={1.3} yuk={0.7} metin="BARBIE ÜNİ" sec={{ zemin: '#ffd1e6', renk: '#d94a92', alt: '★ Kampüste Bir Gün ★', altRenk: '#7d5ba6' }} />
      {Array.from({ length: 10 }, (_, i) => <mesh key={i} position={[-3.6 + i * 0.8, 2.75 - Math.sin((i / 9) * Math.PI) * 0.2, -3.45]}><octahedronGeometry args={[0.06]} /><meshBasicMaterial color={i % 2 ? '#ffe28a' : '#ffb3d9'} /></mesh>)}
      <Kapi m="oda" x={0.8} renk="#8fb0e3" yazi="MAVİ YURT · ODA 214" />
    </Isaret>
    {arkadaslar.map((a, i) => <Karakter key={i} model={a.model} durum={a.d} olcek={2.1} />)}
    </>
  );
}

// ------------------------------------------------------------------ sınıf
const SIRALAR: [number, number][] = [-1.4, 0.8, 3.0].flatMap((z) => [-3.2, 0, 3.2].map((x) => [x, z] as [number, number]));
function Perde() {
  const tuval = useMemo(() => { const c = document.createElement('canvas'); c.width = 1024; c.height = 576; return c; }, []);
  const doku = useMemo(() => { const t = new THREE.CanvasTexture(tuval); t.colorSpace = THREE.SRGBColorSpace; return t; }, [tuval]);
  const son = useRef('');
  useFrame(() => {
    if (mekanDurumu.mekan !== 'sinif') return;
    const H = useHayat.getState(), d = H.durum;
    const g = d ? aktifGorev(d) : null;
    const sunumda = H.panel?.tur === 'sunum';
    const yer = mekanDurumu.sinifYeri as YerId | null;
    let baslik: string, satirlar: string[], renk: string;
    if (sunumda || g?.tur === 'sunum' || g?.tur === 'sinifaGit') { const s = SUNUM_SLAYTLARI[Math.min(H.sunumSlayt, SUNUM_SLAYTLARI.length - 1)]; baslik = s.baslik; satirlar = s.metin; renk = s.renk; }
    else if (g?.tur === 'ders' && g.ders && yer && g.yerler.includes(yer)) {
      const ic = dersIcerigi(g.ders.kod);
      if (H.dersSlayt >= 0) { const sl = ic.slaytlar[Math.min(H.dersSlayt, ic.slaytlar.length - 1)]; baslik = sl.baslik; satirlar = sl.maddeler; renk = '#c9a6e8'; }
      else { baslik = `${g.ders.kod}`; satirlar = [g.ders.ad, ic.konu, 'Ders birazdan başlıyor']; renk = '#c9a6e8'; }
    }
    else { baslik = 'Barbie Üni'; satirlar = [yer ? `${YERLER[yer].ad} dersliği` : 'Derslik', yer === SUNUM_GUNU.sinif ? `${SUNUM_GUNU.derslik} · ${SUNUM_GUNU.dersKodu}` : 'Kampüste Bir Gün']; renk = '#a9d4ef'; }
    const k = baslik + satirlar.join('|') + renk;
    if (k === son.current) return;
    son.current = k;
    const c = tuval.getContext('2d')!;
    const gr = c.createLinearGradient(0, 0, 1024, 576); gr.addColorStop(0, '#fff8fb'); gr.addColorStop(1, renk);
    c.fillStyle = gr; c.fillRect(0, 0, 1024, 576);
    c.fillStyle = renk; c.fillRect(0, 0, 1024, 26); c.fillRect(0, 550, 1024, 26);
    c.fillStyle = '#5a2a4a'; c.textAlign = 'center'; c.textBaseline = 'middle';
    let px = 86; c.font = `800 ${px}px "Barlow Condensed", sans-serif`;
    while (c.measureText(baslik).width > 940) { px -= 4; c.font = `800 ${px}px "Barlow Condensed", sans-serif`; }
    c.fillText(baslik, 512, 200);
    c.font = '700 40px "Barlow Condensed", sans-serif'; c.fillStyle = '#6d4b7d';
    satirlar.forEach((s, i) => { let p2 = 40; while (c.measureText(s).width > 950 && p2 > 16) { p2 -= 2; c.font = `700 ${p2}px "Barlow Condensed", sans-serif`; } c.fillText(s, 512, 330 + i * 62); });
    c.font = '700 26px "Barlow Condensed", sans-serif'; c.fillStyle = '#d94a92'; c.fillText('★ BARBIE ÜNİ ★', 512, 510);
    doku.needsUpdate = true;
  });
  return (
    <group position={[0.8, 0, -4.93]}>
      <mesh position={[0, 1.85, 0]}><planeGeometry args={[5, 2.81]} /><meshBasicMaterial map={doku} toneMapped={false} /></mesh>
      <mesh position={[0, 1.85, -0.01]}><planeGeometry args={[5.2, 3.0]} /><meshLambertMaterial color="#5a4a5a" /></mesh>
      <mesh position={[0, 3.32, 0.04]}><boxGeometry args={[5.3, 0.1, 0.1]} /><meshLambertMaterial color="#e8e0e8" /></mesh>
    </group>
  );
}
const OGRENCI_MODELLERI = ['female-a', 'male-b', 'female-c', 'male-d', 'female-e', 'male-c'];
function Sinif() {
  const ogrenciler = useMemo(() => [0, 1, 3, 4, 6, 7].map((i, k) => ({ model: OGRENCI_MODELLERI[k], d: {
    x: IC_MEKANLAR.sinif.koken[0] + SIRALAR[i][0] + (k % 2 ? 0.3 : -0.3), y: 0, z: IC_MEKANLAR.sinif.koken[2] + SIRALAR[i][1] + 0.65, yon: Math.PI, anim: 'sit',
    get gorunur() { return mekanDurumu.mekan === 'sinif'; },
  } })), []);
  return (
    <>
      <Isaret m="sinif">
        <Kabuk m="sinif" duvar="#efe2fb" zemin="#d8c3b0" isik="#fffaf2" />
        <K p={[0, -4.98]} s={[12, 0.4, 0.02]} y0={0.9} renk="#f6c1da" golge={false} />
        {SIRALAR.map(([x, z], i) => (
          <group key={i}>
            <K p={[x, z]} s={[1.3, 0.05, 0.64]} y0={0.72} renk="#fbe3ee" />
            {[-0.6, 0.6].map((dx) => <K key={dx} p={[x + dx, z]} s={[0.05, 0.72, 0.5]} renk="#cbb7a5" />)}
            {[-0.3, 0.3].map((dx) => <K key={dx} p={[x + dx, z + 0.65]} s={[0.42, 0.44, 0.42]} renk={i % 2 ? '#c9a6e8' : '#a9d4ef'} />)}
          </group>
        ))}
        {/* kürsü */}
        <K p={[-2.6, -3.65]} s={[0.9, 1.15, 0.6]} renk="#f48fbe" />
        <K p={[-2.6, -3.65]} s={[1.0, 0.05, 0.7]} y0={1.15} renk="#fbe3ee" />
        <Tabela p={[-2.6, -3.34]} y={0.75} gen={0.8} yuk={0.3} metin="BARBIE ÜNİ" sec={{ zemin: '#f48fbe', boy: 52 }} />
        <Perde />
        <mesh position={[0.8, 3.2, -1.5]}><boxGeometry args={[0.45, 0.16, 0.4]} /><meshLambertMaterial color="#f2f2f2" /></mesh>
        {/* pencereler (doğu duvarı) */}
        {[-2.5, 0.5, 3].map((z) => <mesh key={z} position={[5.98, 1.8, z]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[1.6, 1.3]} /><meshBasicMaterial color="#cfe9ff" /></mesh>)}
        <DuvarResmi resim="axis-kulubu-christmas-game-night.webp" p={[-5.98, 0.5]} y={1.75} r={Math.PI / 2} gen={1.1} />
        <DuvarResmi resim="axis-kulubu-christmas-game-night.webp" p={[-2, 4.98]} y={1.75} r={Math.PI} gen={1.1} />
        <Kapi m="sinif" x={4.5} renk="#c9a6e8" yazi="SINIF · ÇIKIŞ" />
      </Isaret>
      {ogrenciler.map((o, i) => <Karakter key={i} model={o.model} durum={o.d} olcek={2.2} />)}
    </>
  );
}

// ------------------------------------------------------------------ market
const RAF_YERI: Record<string, { p: [number, number]; s: V3 }> = {
  icecek: { p: [-2.8, -3.65], s: [2.8, 1.8, 0.7] },
  sut: { p: [2.8, -3.65], s: [2.8, 1.8, 0.7] },
  meyve: { p: [-2.05, -0.35], s: [2.7, 1.0, 0.7] },
  atistirmalik: { p: [2.05, -0.35], s: [2.7, 1.4, 0.7] },
};
function Market() {
  const kasiyer = useMemo(() => ({ x: IC_MEKANLAR.market.koken[0] + 3.0, y: 0, z: IC_MEKANLAR.market.koken[2] + 3.35, yon: Math.PI, anim: 'idle', get gorunur() { return mekanDurumu.mekan === 'market'; } }), []);
  return (
    <>
      <Isaret m="market">
        <Kabuk m="market" duvar="#fff3e8" zemin="#f1e4ea" isik="#ffffff" />
        <K p={[0, -3.98]} s={[10, 0.5, 0.02]} y0={2.4} renk="#f48fbe" golge={false} />
        <Tabela p={[0, -3.96]} y={2.65} gen={4} yuk={0.5} metin="BARBIE ÜNİ MARKET" sec={{ zemin: '#f48fbe', boy: 70 }} />
        {Object.entries(RAF_YERI).map(([raf, r]) => {
          const urunler = URUNLER.filter((u) => u.raf === raf);
          const renkler = ['#ff9ccf', '#a9d4ef', '#f3d27a', '#b8e0c2', '#c9a6e8'];
          const katlar = r.s[1] > 1.2 ? [0.35, 0.85, 1.35] : [0.55];
          const on = r.p[1] < -2 ? 1 : 1;
          return (
            <group key={raf}>
              <K p={r.p} s={r.s} renk="#fbe3ee" />
              {katlar.flatMap((y, ki) => Array.from({ length: 6 }, (_, j) => (
                <K key={`${ki}-${j}`} p={[r.p[0] - r.s[0] / 2 + 0.3 + j * ((r.s[0] - 0.6) / 5), r.p[1] + on * (r.s[2] / 2 + 0.06)]} s={[0.22, 0.3, 0.12]} y0={y} renk={renkler[(j + ki + urunler.length) % renkler.length]} golge={false} />
              )))}
              <Tabela p={[r.p[0], r.p[1] + r.s[2] / 2 + 0.14]} y={r.s[1] + 0.25} gen={1.6} yuk={0.32} metin={RAF_ADI[raf as keyof typeof RAF_ADI]} sec={{ zemin: '#c9a6e8', boy: 48 }} />
            </group>
          );
        })}
        {/* kasa */}
        <K p={[3.0, 2.4]} s={[2.4, 1.0, 0.8]} renk="#f48fbe" />
        <K p={[3.0, 2.4]} s={[2.5, 0.05, 0.9]} y0={1.0} renk="#fff8fb" />
        <K p={[2.4, 2.4]} s={[0.4, 0.25, 0.3]} y0={1.05} renk="#5a4a5a" />
        <Tabela p={[3.0, 1.98]} y={0.6} gen={1.2} yuk={0.3} metin="KASA" sec={{ zemin: '#d94a92', boy: 56 }} />
        <Kapi m="market" x={-3.5} renk="#f6c1da" yazi="MARKET · ÇIKIŞ" />
      </Isaret>
      <Karakter model="female-b" durum={kasiyer} olcek={2.25} />
    </>
  );
}

// ------------------------------------------------------------------ ortak parçalar
/** iç mekân NPC'si: yerel konumla, yalnızca o mekândayken görünür */
function npc(m: IcMekanId, model: string, x: number, z: number, yon: number, anim = 'idle', y = 0) {
  const k = IC_MEKANLAR[m].koken;
  return { model, d: { x: k[0] + x, y, z: k[2] + z, yon, anim, get gorunur() { return mekanDurumu.mekan === m; } } };
}
function Npcler({ liste }: { liste: ReturnType<typeof npc>[] }) {
  return <>{liste.map((n, i) => <Karakter key={i} model={n.model} durum={n.d} olcek={2.15} />)}</>;
}
/** yeşil çuhalı okey masası, dört tabure, ıstakalar ve ortada taşlar */
function OkeyMasa({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, 0, z]}>
      <K p={[0, 0]} s={[1.3, 0.06, 1.3]} y0={0.7} renk="#5fae7d" />
      <mesh position={[0, 0.35, 0]}><cylinderGeometry args={[0.08, 0.14, 0.7, 8]} /><meshLambertMaterial color="#fff8fb" /></mesh>
      {[[0, -0.55, 0], [0.55, 0, 1], [-0.55, 0, 1], [0, 0.55, 0]].map(([dx, dz, r], i) => <K key={i} p={[dx, dz]} s={[0.7, 0.07, 0.1]} y0={0.76} r={r * Math.PI / 2} renk="#e9c79a" golge={false} />)}
      {Array.from({ length: 7 }, (_, i) => <K key={i} p={[-0.18 + (i % 4) * 0.12, -0.08 + Math.floor(i / 4) * 0.16]} s={[0.09, 0.03, 0.12]} y0={0.76} renk="#fffaf0" golge={false} />)}
      {[[0, -1.05], [1.05, 0], [-1.05, 0], [0, 1.05]].map(([dx, dz], i) => <mesh key={i} position={[dx, 0.22, dz]}><cylinderGeometry args={[0.22, 0.22, 0.44, 12]} /><meshLambertMaterial color="#f48fbe" /></mesh>)}
    </group>
  );
}
/** üç arkadaş masanın kuzey, doğu ve batısında oturur; güney sandalyesi oyuncunun */
const okeyArkadaslari = (m: IcMekanId, x: number, z: number, modeller: string[]) =>
  ([[0, -1.05, 0], [1.05, 0, -Math.PI / 2], [-1.05, 0, Math.PI / 2]] as const).map(([dx, dz, r], i) => npc(m, modeller[i], x + dx, z + dz, r, 'sit'));
/** tezgâh: gövde, üst tabla, ön panel rengi ve tabela */
function Banko({ p, s, renk, yazi, r = 0, alt }: { p: [number, number]; s: V3; renk: string; yazi: string; r?: number; alt?: string }) {
  return (
    <group position={[p[0], 0, p[1]]} rotation={[0, r, 0]}>
      <K p={[0, 0]} s={s} renk="#fff8fb" />
      <K p={[0, s[2] / 2 + 0.011]} s={[s[0] - 0.1, s[1] - 0.15, 0.02]} y0={0.05} renk={renk} golge={false} />
      <K p={[0, 0]} s={[s[0] + 0.1, 0.05, s[2] + 0.1]} y0={s[1]} renk="#fbe3ee" />
      <Tabela p={[0, -s[2] / 2 + 0.05]} y={2.35} gen={Math.min(3, s[0])} yuk={0.5} metin={yazi} sec={{ zemin: renk, boy: 60, alt }} />
      <K p={[0, -s[2] / 2 + 0.03]} s={[0.06, 1.3, 0.06]} y0={1.1} renk="#fff8fb" golge={false} />
    </group>
  );
}
function YuvarlakMasa({ x, z, renk = '#fff8fb', sandalye = '#c9a6e8', iki = true }: { x: number; z: number; renk?: string; sandalye?: string; iki?: boolean }) {
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 0.72, 0]} castShadow><cylinderGeometry args={[0.45, 0.45, 0.04, 16]} /><meshLambertMaterial color={renk} /></mesh>
      <mesh position={[0, 0.36, 0]}><cylinderGeometry args={[0.05, 0.08, 0.72, 8]} /><meshLambertMaterial color="#d9c5b2" /></mesh>
      {(iki ? [-0.85, 0.85] : [0.85]).map((dz) => <mesh key={dz} position={[0, 0.22, dz]}><cylinderGeometry args={[0.2, 0.2, 0.44, 12]} /><meshLambertMaterial color={sandalye} /></mesh>)}
    </group>
  );
}
/** aşağı inen merdiven (giriş katında) ya da yukarı çıkan (alt katta), korkuluklu */
function Merdiven({ x, z, asagi, r = 0 }: { x: number; z: number; asagi: boolean; r?: number }) {
  return (
    <group position={[x, 0, z]} rotation={[0, r, 0]}>
      {asagi
        ? <>{Array.from({ length: 6 }, (_, i) => <K key={i} p={[0, -0.25 + i * 0.28]} s={[2.4, 0.02, 0.28]} y0={-0.02 - i * 0.18} renk={i % 2 ? '#fbe3ee' : '#f6c1da'} golge={false} />)}
            <mesh position={[0, -0.6, 0.5]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[2.6, 1.8]} /><meshBasicMaterial color="#6d4b7d" /></mesh></>
        : Array.from({ length: 6 }, (_, i) => <K key={i} p={[0, 0.25 - i * 0.22]} s={[2.4, 0.18 + i * 0.18, 0.22]} renk={i % 2 ? '#fbe3ee' : '#f6c1da'} />)}
      {[-1.25, 1.25].map((dx) => <K key={dx} p={[dx, 0]} s={[0.06, 1.0, 1.8]} renk="#ffffff" golge={false} />)}
      <Tabela p={[0, 1.05]} y={2.2} r={Math.PI} gen={1.6} yuk={0.36} metin={asagi ? '↓ YEMEKHANE' : '↑ GİRİŞ KATI'} sec={{ zemin: '#b58ad6', boy: 54, alt: 'E: merdiven' }} />
    </group>
  );
}
/** duvar boyunca sarkan yıldız ışıkları */
function YildizIsiklari({ x0, x1, z, y = 2.7 }: { x0: number; x1: number; z: number; y?: number }) {
  const n = Math.max(3, Math.round((x1 - x0) / 0.8));
  return <>{Array.from({ length: n }, (_, i) => <mesh key={i} position={[x0 + ((x1 - x0) * i) / (n - 1), y - Math.sin((i / (n - 1)) * Math.PI) * 0.2, z]}><octahedronGeometry args={[0.07]} /><meshBasicMaterial color={i % 2 ? '#ffe28a' : '#ffb3d9'} /></mesh>)}</>;
}

// ------------------------------------------------------------------ Sosyal Merkez giriş katı
function SosyalGiris() {
  const m = 'smGiris' as const;
  const npcler = useMemo(() => [
    ...okeyArkadaslari(m, 2, -3.8, ['female-d', 'male-b', 'female-e']),
    npc(m, 'male-d', -8.55, 2.6, Math.PI / 2), npc(m, 'female-b', -8.55, -1.6, Math.PI / 2),
    npc(m, 'female-a', -5, 1.75, 0, 'sit'), npc(m, 'male-c', 6.4, -5.65, 0),
  ], []);
  return (
    <>
      <Isaret m={m}>
        <Kabuk m={m} duvar="#fdeaf3" zemin="#f3e3ee" isik="#fff6fb" />
        <K p={[0, -5.98]} s={[18, 0.5, 0.02]} y0={2.6} renk="#c9a6e8" golge={false} />
        <Tabela p={[-3.5, -5.95]} y={2.85} gen={4.4} yuk={0.5} metin="SOSYAL MERKEZ" sec={{ zemin: '#b58ad6', boy: 64, alt: 'giriş katı' }} />
        {/* yan yana Ondi ve The Favorite */}
        <Banko p={[-8.55, 2.6]} s={[3.2, 1.1, 0.9]} r={Math.PI / 2} renk="#f7c59f" yazi="ONDİ" alt="waffle · kahve · E: menü" />
        <Banko p={[-8.55, -1.6]} s={[3.2, 1.1, 0.9]} r={Math.PI / 2} renk="#c9a6e8" yazi="THE FAVORITE" alt="makarna · tatlı · E: menü" />
        <YuvarlakMasa x={-5} z={2.6} sandalye="#f7c59f" />
        <YuvarlakMasa x={-5} z={-1.6} />
        {/* karşılarında market vitrini ve kapısı */}
        <group>
          <K p={[8.7, -2.3]} s={[0.6, 3.0, 4.4]} renk="#fff8fb" />
          <K p={[8.7, 3.55]} s={[0.6, 3.0, 2.9]} renk="#fff8fb" />
          <mesh position={[8.38, 1.5, -2.3]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[4.0, 2.2]} /><meshLambertMaterial color="#cfe9ff" transparent opacity={0.85} /></mesh>
          {Array.from({ length: 10 }, (_, i) => <K key={i} p={[8.5, -4.1 + (i % 5) * 0.9]} s={[0.25, 0.3, 0.22]} y0={0.6 + Math.floor(i / 5) * 0.7} renk={['#ff9ccf', '#a9d4ef', '#f3d27a', '#b8e0c2', '#c9a6e8'][i % 5]} golge={false} />)}
          <mesh position={[8.97, 1.05, 1.0]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[1.6, 2.1]} /><meshLambertMaterial color="#f6c1da" /></mesh>
          <Tabela p={[8.36, 1.0]} y={2.6} r={-Math.PI / 2} gen={2.6} yuk={0.5} metin="MARKET" sec={{ zemin: '#f48fbe', boy: 66, alt: 'E: gir' }} />
        </group>
        {/* okey kafe (yemekhanenin üstü) */}
        <mesh position={[3.5, 0.006, -4]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[8, 3.8]} /><meshLambertMaterial color="#e3f3e8" /></mesh>
        <OkeyMasa x={2} z={-3.8} />
        <Banko p={[6.4, -5.65]} s={[2.4, 1.0, 0.7]} renk="#5fae7d" yazi="OKEY KAFE" alt="çay ocağı · E" />
        <Merdiven x={-4} z={-5.1} asagi />
        <YildizIsiklari x0={-8.5} x1={8.5} z={5.95} y={3.1} />
        {[[-2.5, 4.6], [2.5, 4.6]].map(([x, z], i) => <group key={i} position={[x, 0, z]}><mesh position={[0, 0.3, 0]}><cylinderGeometry args={[0.3, 0.24, 0.6, 12]} /><meshLambertMaterial color="#fff8fb" /></mesh><mesh position={[0, 0.85, 0]}><icosahedronGeometry args={[0.45, 0]} /><meshLambertMaterial color="#ff9ccf" /></mesh></group>)}
        <DuvarResmi resim="axis-kulubu-christmas-game-night.webp" p={[-4.5, 5.98]} y={1.7} r={Math.PI} gen={1.1} />
        <DuvarResmi resim="barbie-101-oyun-alani.webp" p={[2, -5.97]} y={1.75} gen={1.25} />
        <Kapi m={m} x={0} renk="#c9a6e8" yazi="SOSYAL MERKEZ · ÇIKIŞ" />
      </Isaret>
      <Npcler liste={npcler} />
    </>
  );
}

// ------------------------------------------------------------------ yemekhane (alt kat)
function Yemekhane() {
  const m = 'smAlt' as const;
  const npcler = useMemo(() => [
    npc(m, 'female-e', -4.5, 0.25, Math.PI, 'sit'), npc(m, 'male-a', -3.9, -1.25, 0, 'sit'),
    npc(m, 'female-c', 4.5, 3.55, Math.PI, 'sit'), npc(m, 'male-e', 5.1, 2.05, 0, 'sit'),
    npc(m, 'female-b', -2, -5.1, 0), npc(m, 'male-f', 1, -3.3, Math.PI),
  ], []);
  return (
    <>
      <Isaret m={m}>
        <Kabuk m={m} duvar="#e6f2fb" zemin="#efe6dc" isik="#ffffff" />
        <K p={[0, -5.48]} s={[16, 0.5, 0.02]} y0={2.3} renk="#a9d4ef" golge={false} />
        <Banko p={[-2, -5.05]} s={[8, 1.0, 0.9]} renk="#a9d4ef" yazi="YEMEKHANE" alt="günün tabldotu · E: al" />
        {Array.from({ length: 6 }, (_, i) => <mesh key={i} position={[-5.3 + i * 1.3, 1.05, -5.05]}><cylinderGeometry args={[0.32, 0.32, 0.1, 16]} /><meshLambertMaterial color={['#f3d27a', '#ffb38a', '#b8e0c2'][i % 3]} /></mesh>)}
        {[-4.5, 0, 4.5].flatMap((x) => [-0.5, 2.8].map((z) => (
          <group key={`${x},${z}`}>
            <K p={[x, z]} s={[2.4, 0.05, 0.9]} y0={0.72} renk="#fff8fb" />
            {[-1.0, 1.0].map((dx) => <K key={dx} p={[x + dx, z]} s={[0.06, 0.72, 0.7]} renk="#d9c5b2" />)}
            {[-0.6, 0.6].flatMap((dx) => [-0.75, 0.75].map((dz) => <mesh key={`${dx},${dz}`} position={[x + dx, 0.22, z + dz]}><cylinderGeometry args={[0.19, 0.19, 0.44, 10]} /><meshLambertMaterial color="#a9d4ef" /></mesh>))}
          </group>
        )))}
        <Merdiven x={6.6} z={5.0} asagi={false} />
        <Tabela p={[-7.95, 0]} y={1.8} r={Math.PI / 2} gen={3} yuk={0.6} metin="AFİYET OLSUN" sec={{ zemin: '#f48fbe', boy: 64, alt: 'Sosyal Merkez · alt kat' }} />
      </Isaret>
      <Npcler liste={npcler} />
    </>
  );
}

// ------------------------------------------------------------------ Kahve Dünyası
function KahveDunyasi() {
  const m = 'kahve' as const;
  const npcler = useMemo(() => [
    npc(m, 'female-d', -3.3, -2.25, 0, 'sit'), npc(m, 'male-b', -1.7, -2.25, 0, 'sit'), npc(m, 'female-e', -4.85, -1.0, Math.PI / 2, 'sit'),
    npc(m, 'male-c', 3.7, -4.55, 0), npc(m, 'female-a', 5.2, 3.45, Math.PI, 'sit'),
  ], []);
  return (
    <>
      <Isaret m={m}>
        <Kabuk m={m} duvar="#f7e7da" zemin="#b88a66" isik="#ffe9d2" />
        <K p={[0, -4.48]} s={[13, 0.6, 0.02]} y0={2.4} renk="#8a5a3c" golge={false} />
        <Tabela p={[-2.5, -4.46]} y={2.7} gen={4.8} yuk={0.55} metin="KAHVE DÜNYASI" sec={{ zemin: '#6b3f26', renk: '#ffe9d2', boy: 64, alt: 'kulüp toplantıları burada' }} />
        <Banko p={[3.75, -4.05]} s={[5.5, 1.1, 0.9]} renk="#8a5a3c" yazi="BAR" alt="E: menü" />
        {[2.2, 3.4].map((x) => <K key={x} p={[x, -4.25]} s={[0.5, 0.5, 0.4]} y0={1.15} renk="#5a4a5a" golge={false} />)}
        {/* kulüp masası */}
        <K p={[-2.5, -1.0]} s={[3.2, 0.06, 1.4]} y0={0.72} renk="#fbe3ee" />
        {[[-3.9, -1.5], [-1.1, -1.5], [-3.9, -0.5], [-1.1, -0.5]].map(([x, z], i) => <K key={i} p={[x, z]} s={[0.07, 0.72, 0.07]} renk="#8a5a3c" />)}
        {[-3.3, -1.7].map((x) => <mesh key={x} position={[x, 0.22, -1.85]}><cylinderGeometry args={[0.2, 0.2, 0.44, 12]} /><meshLambertMaterial color="#c9a6e8" /></mesh>)}
        <mesh position={[-2.5, 0.22, -0.15]}><cylinderGeometry args={[0.2, 0.2, 0.44, 12]} /><meshLambertMaterial color="#ff9ccf" /></mesh>
        <mesh position={[-4.45, 0.22, -1.0]}><cylinderGeometry args={[0.2, 0.2, 0.44, 12]} /><meshLambertMaterial color="#c9a6e8" /></mesh>
        <K p={[-2.5, -1.0]} s={[0.8, 0.02, 0.5]} y0={0.78} renk="#ffffff" golge={false} />
        <Tabela p={[-6.45, -1]} y={1.7} r={Math.PI / 2} gen={2.4} yuk={0.9} metin="KULÜP MASASI" sec={{ zemin: '#b58ad6', boy: 52, alt: 'gündem · oylama' }} />
        <YuvarlakMasa x={3.5} z={1.2} sandalye="#8a5a3c" />
        <YuvarlakMasa x={5.2} z={2.6} sandalye="#8a5a3c" />
        <YildizIsiklari x0={-6} x1={6} z={4.45} y={3.0} />
        <DuvarResmi resim="axis-kulubu-christmas-game-night.webp" p={[6.48, -1.4]} y={1.7} r={-Math.PI / 2} gen={1.1} />
        <Kapi m={m} x={-4} renk="#8a5a3c" yazi="KAHVE DÜNYASI · ÇIKIŞ" />
      </Isaret>
      <Npcler liste={npcler} />
    </>
  );
}

// ------------------------------------------------------------------ Kafes
function Kafes() {
  const m = 'kafes' as const;
  const npcler = useMemo(() => [
    ...okeyArkadaslari(m, -3, -2, ['female-c', 'female-e', 'male-a']),
    ...okeyArkadaslari(m, 3.5, -2, ['male-d', 'female-b', 'male-f']),
    npc(m, 'male-e', 3.5, -0.95, Math.PI, 'sit'), npc(m, 'female-d', 6.6, 1.75, -Math.PI / 2),
  ], []);
  return (
    <>
      <Isaret m={m}>
        <Kabuk m={m} duvar="#e6f4ea" zemin="#d9c2a8" isik="#fff7ea" />
        <K p={[0, -4.98]} s={[14, 0.5, 0.02]} y0={2.2} renk="#5fae7d" golge={false} />
        <Tabela p={[0, -4.96]} y={2.55} gen={3.6} yuk={0.55} metin="KAFES" sec={{ zemin: '#5fae7d', boy: 70, alt: 'çay · tost · 101' }} />
        <OkeyMasa x={-3} z={-2} />
        <OkeyMasa x={3.5} z={-2} />
        <Banko p={[6.6, 1.75]} s={[3.5, 1.1, 0.8]} r={-Math.PI / 2} renk="#5fae7d" yazi="ÇAY OCAĞI" alt="E: menü" />
        {/* adına yakışır kuş kafesi lambaları */}
        {[[-3, -2], [3.5, -2], [0, 1.5]].map(([x, z], i) => (
          <group key={i} position={[x, 2.4, z]}>
            {Array.from({ length: 8 }, (_, j) => { const a = (j / 8) * Math.PI * 2; return <K key={j} p={[Math.cos(a) * 0.28, Math.sin(a) * 0.28]} s={[0.02, 0.5, 0.02]} renk="#f3d27a" golge={false} />; })}
            <mesh position={[0, 0.5, 0]}><coneGeometry args={[0.32, 0.25, 12]} /><meshLambertMaterial color="#f3d27a" /></mesh>
            <mesh position={[0, 0.2, 0]}><sphereGeometry args={[0.12, 10, 8]} /><meshLambertMaterial color="#fff6c9" emissive="#ffe9a8" emissiveIntensity={0.9} /></mesh>
          </group>
        ))}
        <YildizIsiklari x0={-6.5} x1={6.5} z={4.95} y={2.9} />
        <DuvarResmi resim="barbie-101-oyun-alani.webp" p={[-5.4, -4.97]} y={1.5} gen={1.2} />
        <DuvarResmi resim="barbie-101-oyun-alani.webp" p={[-6.98, 0.6]} y={1.6} r={Math.PI / 2} gen={1.3} />
        <Kapi m={m} x={0} renk="#5fae7d" yazi="KAFES · ÇIKIŞ" />
      </Isaret>
      <Npcler liste={npcler} />
    </>
  );
}

// ------------------------------------------------------------------ İki Kola Kafası: Dream House partisi
function DiskoIsiklari() {
  const g = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!g.current || mekanDurumu.mekan !== 'kola') return;
    g.current.children.forEach((c, i) => {
      const mm = (c as THREE.Mesh).material as THREE.MeshBasicMaterial;
      const t = clock.elapsedTime * 2 + i * 0.7;
      mm.opacity = 0.35 + 0.35 * Math.max(0, Math.sin(t));
    });
  });
  const renkler = ['#ff5fa8', '#c9a6e8', '#7cc7ef', '#ffe28a'];
  return (
    <group ref={g}>
      {Array.from({ length: 16 }, (_, i) => (
        <mesh key={i} position={[-2.4 + (i % 4) * 1.6, 0.012, -2.9 + Math.floor(i / 4) * 1.6]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.55, 1.55]} />
          <meshBasicMaterial color={renkler[(i + Math.floor(i / 4)) % 4]} transparent opacity={0.5} />
        </mesh>
      ))}
    </group>
  );
}
function DiskoTopu() {
  const r = useRef<THREE.Mesh>(null);
  useFrame((_, dt) => { if (r.current) r.current.rotation.y += dt * 0.8; });
  return <mesh ref={r} position={[0, 3.2, -0.5]}><icosahedronGeometry args={[0.35, 1]} /><meshLambertMaterial color="#f2f2f7" emissive="#c9a6e8" emissiveIntensity={0.4} flatShading /></mesh>;
}
function IkiKola() {
  const m = 'kola' as const;
  const npcler = useMemo(() => [
    npc(m, 'male-b', 0, -5.3, 0), npc(m, 'female-c', -2.6, -2.2, 0.6, 'walk'), npc(m, 'female-e', 2.6, -2.0, -0.6, 'walk'),
    npc(m, 'male-d', -2.2, 1.4, 2.4, 'interact-right'), npc(m, 'female-a', 2.3, 1.5, -2.4, 'interact-left'), npc(m, 'male-c', 7.0, 0.25, -Math.PI / 2),
  ], []);
  return (
    <>
      <Isaret m={m}>
        <Kabuk m={m} duvar="#3b2140" zemin="#5a2a4a" tavan="#2b1830" isik="#ff9ccf" />
        <K p={[0, -5.48]} s={[15, 0.9, 0.02]} y0={2.6} renk="#ff5fa8" golge={false} />
        <Tabela p={[0, -5.46]} y={3.05} gen={7} yuk={0.75} metin="BARBIE DREAM HOUSE PARTİSİ" sec={{ zemin: '#ff5fa8', boy: 64, alt: 'İki Kola Kafası · bu gece', altRenk: '#fff1f8' }} />
        <DiskoIsiklari />
        <DiskoTopu />
        <Banko p={[0, -5.05]} s={[3.0, 1.1, 0.9]} renk="#c9a6e8" yazi="DJ" alt="♪ ♫ ♪" />
        <Banko p={[6.95, 0.25]} s={[4.5, 1.1, 1.1]} r={-Math.PI / 2} renk="#e0457b" yazi="BAR" alt="kola · mocktail · E" />
        {/* pembe ev cephesi dekoru: kalp pencere, çatı üçgeni */}
        <group position={[-6.9, 0, -2]} rotation={[0, Math.PI / 2, 0]}>
          <K p={[0, 0]} s={[3.6, 2.4, 0.1]} renk="#ff9ccf" />
          <mesh position={[0, 2.9, 0]} rotation={[0, 0, Math.PI / 4]}><boxGeometry args={[2.6, 2.6, 0.1]} /><meshLambertMaterial color="#e0457b" /></mesh>
          <K p={[0, 0.06]} s={[1.0, 1.6, 0.04]} renk="#fff8fb" />
          {[-1.2, 1.2].map((dx) => <K key={dx} p={[dx, 0.06]} s={[0.7, 0.7, 0.04]} y0={1.3} renk="#a9d4ef" />)}
        </group>
        <YildizIsiklari x0={-7} x1={7} z={5.45} y={3.4} />
        <pointLight position={[0, 2.8, -0.5]} intensity={10} distance={9} color="#c9a6e8" />
        <Kapi m={m} x={-5} renk="#ff5fa8" yazi="PARTİ · ÇIKIŞ" />
      </Isaret>
      <Npcler liste={npcler} />
    </>
  );
}

// ------------------------------------------------------------------ Ken'in odası
function KenOdasi() {
  const m = 'kenOda' as const;
  const npcler = useMemo(() => [npc(m, 'male-a', 1, -2.05, 0, 'sit')], []);
  return (
    <>
      <Isaret m={m}>
        <Kabuk m={m} duvar="#d6ecfb" zemin="#d9c2a8" isik="#f3fbff" />
        <K p={[0, -2.98]} s={[7, 0.4, 0.02]} y0={2.2} renk="#4a7fc1" golge={false} />
        <K p={[-2.55, -1.85]} s={[1.9, 0.32, 2.3]} renk="#f2e6dc" />
        <K p={[-2.55, -1.75]} s={[1.8, 0.18, 2.1]} y0={0.32} renk="#ffffff" />
        <K p={[-2.55, -1.4]} s={[1.84, 0.1, 1.4]} y0={0.46} renk="#4a7fc1" />
        <K p={[-2.55, -2.98]} s={[1.9, 1.0, 0.08]} renk="#2f5f9c" />
        {/* masa: pizza, meyve, iki içecek */}
        <mesh position={[1, 0.72, -1.2]} castShadow><cylinderGeometry args={[0.52, 0.52, 0.04, 18]} /><meshLambertMaterial color="#fff8fb" /></mesh>
        <mesh position={[1, 0.36, -1.2]}><cylinderGeometry args={[0.05, 0.08, 0.72, 8]} /><meshLambertMaterial color="#d9c5b2" /></mesh>
        <mesh position={[0.85, 0.76, -1.25]}><cylinderGeometry args={[0.22, 0.22, 0.02, 16]} /><meshLambertMaterial color="#f3d27a" /></mesh>
        <mesh position={[1.25, 0.77, -1.05]}><sphereGeometry args={[0.07, 8, 6]} /><meshLambertMaterial color="#e0457b" /></mesh>
        {[[1.25, -1.4], [0.75, -0.95]].map(([x, z], i) => <mesh key={i} position={[x, 0.82, z]}><cylinderGeometry args={[0.05, 0.04, 0.16, 10]} /><meshLambertMaterial color={i ? '#ff9ccf' : '#a9d4ef'} /></mesh>)}
        {[-2.05, -0.4].map((z) => <mesh key={z} position={[1, 0.22, z]}><cylinderGeometry args={[0.2, 0.2, 0.44, 12]} /><meshLambertMaterial color="#4a7fc1" /></mesh>)}
        <K p={[3.15, -2.65]} s={[0.7, 0.9, 0.7]} renk="#f2f2f7" />
        <Tabela p={[0.6, -2.96]} y={1.65} gen={1.4} yuk={0.75} metin="KEN" sec={{ zemin: '#7cc7ef', renk: '#1f3f6b', boy: 70, alt: 'sörf · gitar · arkadaşlık', altRenk: '#2f5f9c' }} />
        <mesh position={[3.45, 1.3, 0.5]} rotation={[0, -Math.PI / 2, 0.4]}><boxGeometry args={[0.25, 1.5, 0.05]} /><meshLambertMaterial color="#f3d27a" /></mesh>
        <Kapi m={m} x={1.5} renk="#4a7fc1" yazi="KEN'İN ODASI · ÇIKIŞ" />
      </Isaret>
      <Npcler liste={npcler} />
    </>
  );
}

export function IcMekanlar() {
  return (
    <>
      <Oda />
      <Sinif />
      <Market />
      <SosyalGiris />
      <Yemekhane />
      <KahveDunyasi />
      <Kafes />
      <IkiKola />
      <KenOdasi />
    </>
  );
}
