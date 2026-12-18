// YURT ODASI: SÜRÜKLE-BIRAK GİYDİRME VE MAKYAJ MASASI
// Solda büyük, kodla çizilmiş (SVG) bir moda bebeği durur; sağda dolap askısı ya da makyaj malzemeleri.
// Bir kıyafet kartını ya da makyaj malzemesini (ruj, allık fırçası, far paleti, eyeliner kalemi, makyaj pamuğu)
// bebeğin üstüne sürükleyip bırakınca motor işlevi çağrılır (M.kiyafetGiy, M.makyajSec...): 3B karakter de
// aynı anda değişir. Dokunmatik ekranda da çalışır (pointer olayları); tıklamak da yedek yol olarak giydirir.
// Bebek ve tüm parçalar bu dosyada kodla çizilir; hiçbir resmî Barbie/Mattel görseli kullanılmaz.
import { useState, type ReactNode, type PointerEvent as RPointerEvent } from 'react';
import { createPortal } from 'react-dom';
import * as M from '../mantik/motor';
import { useHayat, uygula, durumAl, bildir } from '../depo';
import { KIYAFETLER, HAZIR_KOMBINLER, type Kategori, type Kiyafet } from '../../icerik/barbie/kiyafetler';
import { MAKYAJ, MAKYAJ_ADI, type MakyajTur, type MakyajSecenek } from '../../icerik/barbie/makyaj';
import { kiyafetBul, makyajSecenegi, makyajDenetle, pijamaParcasi, pijamaliMi, type Giyilen, type Makyaj } from '../mantik/kombin';
import { Kabuk, GorevSarti, HazirimDugmesi } from './Paneller';

// ------------------------------------------------------------------ sürükle-bırak
type Tasinan = { tur: 'giysi'; id: string } | { tur: 'makyaj'; mtur: MakyajTur; id: string } | { tur: 'pamuk' };
interface Aktif { t: Tasinan; x: number; y: number; ikon: ReactNode }

function useSurukle(birak: (t: Tasinan, bolge: string | null) => void, tikla: (t: Tasinan) => void) {
  const [aktif, setAktif] = useState<Aktif | null>(null);
  const bas = (t: Tasinan, ikon: ReactNode) => (e: RPointerEvent) => {
    if (e.button !== 0) return;
    e.preventDefault();
    const x0 = e.clientX, y0 = e.clientY;
    let suruk = false;
    const hareket = (ev: PointerEvent) => {
      if (!suruk && Math.hypot(ev.clientX - x0, ev.clientY - y0) > 6) suruk = true;
      if (suruk) setAktif({ t, x: ev.clientX, y: ev.clientY, ikon });
    };
    const bitir = (ev: PointerEvent, iptal: boolean) => {
      window.removeEventListener('pointermove', hareket);
      window.removeEventListener('pointerup', yukari);
      window.removeEventListener('pointercancel', vazgec);
      setAktif(null);
      if (iptal) return;
      if (!suruk) { tikla(t); return; }
      const el = document.elementFromPoint(ev.clientX, ev.clientY);
      birak(t, el?.closest('[data-bolge]')?.getAttribute('data-bolge') ?? null);
    };
    const yukari = (ev: PointerEvent) => bitir(ev, false);
    const vazgec = (ev: PointerEvent) => bitir(ev, true);
    window.addEventListener('pointermove', hareket);
    window.addEventListener('pointerup', yukari);
    window.addEventListener('pointercancel', vazgec);
  };
  const hayalet = aktif ? createPortal(<div className="suruklenen" style={{ left: aktif.x, top: aktif.y }}>{aktif.ikon}</div>, document.body) : null;
  return { aktif, bas, hayalet };
}

// ------------------------------------------------------------------ bebek çizimi (viewBox 0 0 200 470)
const TEN = '#f9d9c6', TEN_GOLGE = '#efbfa8', SAC = '#f7d774', SAC_ACIK = '#fff0b0', SAC_KOYU = '#e2b24e';

function Gozler({ m }: { m: Makyaj }) {
  const far = makyajSecenegi('far', m.far), liner = makyajSecenegi('eyeliner', m.eyeliner);
  return (
    <g>
      {[-1, 1].map((s) => {
        const cx = 100 + s * 12;
        return (
          <g key={s}>
            {far && <path d={`M${cx - 9} 74 Q${cx} 62 ${cx + 9} 74 Q${cx} 69 ${cx - 9} 74 Z`} fill={far.renk} opacity={0.85} />}
            <path d={`M${cx - 8} 75 Q${cx} 68 ${cx + 8} 75 Q${cx} 80 ${cx - 8} 75 Z`} fill="#fff" />
            <circle cx={cx} cy={74.8} r={3.7} fill="#4aa3e0" />
            <circle cx={cx} cy={74.8} r={1.7} fill="#1c2a44" />
            <circle cx={cx + 1.2} cy={73.6} r={0.9} fill="#fff" />
            <path d={`M${cx - 8.5} 75 Q${cx} 67.5 ${cx + 8.5} 75`} fill="none" stroke={liner?.renk ?? '#2b1d28'} strokeWidth={liner ? 2 : 1.3} strokeLinecap="round" />
            {liner?.stil === 'kanatli' && <path d={`M${cx + s * 8} 74.4 L${cx + s * 12.5} 70.5 L${cx + s * 7} 73`} fill={liner.renk} />}
            {/* uzun kirpikler */}
            {[0, 1, 2].map((i) => { const x = cx + s * (2 + i * 2.6), y = 70.6 + i * 0.9; return <path key={i} d={`M${x} ${y} l${s * (1.4 + i * 0.6)} ${-(3.6 - i * 0.5)}`} stroke="#2b1d28" strokeWidth={0.9} strokeLinecap="round" />; })}
            <path d={`M${cx - 7} 64.5 Q${cx} 60.5 ${cx + 7} 64`} fill="none" stroke="#c99a52" strokeWidth={1.4} strokeLinecap="round" />
          </g>
        );
      })}
    </g>
  );
}

function Yuz({ m }: { m: Makyaj }) {
  const ruj = makyajSecenegi('ruj', m.ruj), allik = makyajSecenegi('allik', m.allik);
  return (
    <g>
      {allik && [-1, 1].map((s) => <ellipse key={s} cx={100 + s * 17} cy={86} rx={7} ry={4.5} fill={allik.renk} opacity={0.5} />)}
      <Gozler m={m} />
      <path d="M100 79 Q98.5 85 100.5 86" fill="none" stroke={TEN_GOLGE} strokeWidth={1.2} strokeLinecap="round" />
      <path d="M93 93 Q96.5 90.2 100 91.4 Q103.5 90.2 107 93 Q100 98.8 93 93 Z" fill={ruj?.renk ?? '#ea7fa6'} />
      <path d="M94.5 93 Q100 94.5 105.5 93" fill="none" stroke="#00000030" strokeWidth={0.6} />
      <ellipse cx={101.5} cy={95.2} rx={2} ry={0.7} fill="#ffffff70" />
    </g>
  );
}

/** Saçın arkası: omuzların arkasından bele kadar inen dalgalı sarı saç */
const SacArka = () => (
  <path d="M64 70 Q56 130 62 190 Q60 230 74 252 Q86 238 90 250 Q100 240 110 250 Q116 236 128 252 Q142 228 138 190 Q144 130 136 70 Q120 30 100 32 Q80 30 64 70 Z" fill="url(#sacGr)" />
);
const SacOn = () => (
  <g>
    <path d="M67 74 Q64 40 92 34 Q120 28 133 58 Q136 70 133 80 Q127 56 108 50 Q96 60 80 58 Q72 64 67 74 Z" fill="url(#sacGr)" />
    <path d="M67 74 Q60 110 70 140 Q74 120 72 96 Z" fill={SAC} />
    <path d="M133 80 Q140 112 130 140 Q126 120 128 96 Z" fill={SAC} />
    <path d="M86 40 Q100 34 116 40" fill="none" stroke={SAC_ACIK} strokeWidth={2.2} strokeLinecap="round" />
  </g>
);

function Ust({ k }: { k?: Kiyafet }) {
  if (!k) return <path d="M74 128 Q100 122 126 128 L124 205 Q100 210 76 205 Z" fill="#fbf6f1" stroke="#e7ddd6" strokeWidth={1} />; // atlet
  const uzunKol = /blazer|kazak|gomlek|pijama/.test(k.id);
  return (
    <g>
      {uzunKol && [-1, 1].map((s) => <path key={s} d={`M${100 + s * 36} 130 L${100 + s * 47} 232`} stroke={k.renk} strokeWidth={15} strokeLinecap="round" />)}
      {uzunKol && [-1, 1].map((s) => <path key={s} d={`M${100 + s * 45.5} 226 L${100 + s * 47.5} 236`} stroke={k.vurgu} strokeWidth={15} />)}
      <path d="M62 126 Q100 114 138 126 L144 152 L131 156 L126 205 Q100 211 74 205 L69 156 L56 152 Z" fill={k.renk} />
      <path d="M90 121 L100 138 L110 121" fill="none" stroke={k.vurgu} strokeWidth={3.2} strokeLinejoin="round" />
      {/blazer/.test(k.id) && <><path d="M92 123 L100 160 L88 150 L84 128 Z" fill={k.vurgu} opacity={0.9} /><path d="M108 123 L100 160 L112 150 L116 128 Z" fill={k.vurgu} opacity={0.9} /><circle cx={100} cy={176} r={2.2} fill="#f3d27a" /></>}
      {/gomlek/.test(k.id) && [146, 162, 178, 194].map((y) => <circle key={y} cx={100} cy={y} r={1.6} fill={k.vurgu} />)}
      {/kazak/.test(k.id) && <path d="M75 200 L125 200" stroke={k.vurgu} strokeWidth={4} strokeDasharray="2 2" />}
      {/parilti/.test(k.id) && [[86, 150], [112, 162], [94, 182], [118, 190], [80, 172], [104, 144]].map(([x, y], i) => <path key={i} d={`M${x} ${y - 3} L${x + 1} ${y} L${x} ${y + 3} L${x - 1} ${y} Z M${x - 3} ${y} L${x + 3} ${y}`} stroke="#fff" strokeWidth={0.8} fill="#fff" />)}
      {/bluz/.test(k.id) && <path d="M80 140 Q90 170 84 200" stroke="#ffffff60" strokeWidth={4} fill="none" />}
      {/pijama/.test(k.id) && [[86, 150], [114, 168], [92, 188]].map(([x, y], i) => <path key={i} d={`M${x} ${y} c-3 -4 -8 0 0 6 c8 -6 3 -10 0 -6`} fill={k.vurgu} />)}
    </g>
  );
}

function Alt({ k }: { k?: Kiyafet }) {
  if (!k) return <path d="M74 200 L126 200 L128 238 L102 240 L100 226 L98 240 L72 238 Z" fill="#e3dde8" />; // şort
  if (k.bicim === 'pantolon') return (
    <g>
      <path d="M73 198 L127 198 L126 222 L120 414 L103 414 L100 236 L97 414 L80 414 L74 222 Z" fill={k.renk} />
      <path d="M73 198 L127 198 L127 206 L73 206 Z" fill={k.vurgu} />
      <path d="M100 206 L100 232" stroke={k.vurgu} strokeWidth={1} />
    </g>
  );
  if (k.bicim === 'sort') return <path d="M73 198 L127 198 L130 250 L102 252 L100 232 L98 252 L70 250 Z" fill={k.renk} />;
  return <Etek k={k} y0={198} />;
}

function Etek({ k, y0 }: { k: Kiyafet; y0: number }) {
  const uzun = k.bicim === 'etekUzun', y1 = uzun ? 392 : 280, gen = uzun ? 42 : 48;
  return (
    <g>
      <path d={`M74 ${y0} L126 ${y0} L${100 + gen} ${y1} Q100 ${y1 + 12} ${100 - gen} ${y1} Z`} fill={k.renk} />
      {[-30, -15, 0, 15, 30].map((dx) => <path key={dx} d={`M${100 + dx * 0.45} ${y0 + 8} L${100 + dx * 1.3} ${y1 + 2}`} stroke="#00000018" strokeWidth={1.2} />)}
      <path d={`M${100 - gen} ${y1} Q100 ${y1 + 12} ${100 + gen} ${y1}`} fill="none" stroke={k.vurgu} strokeWidth={2.4} />
    </g>
  );
}

function Elbise({ k }: { k: Kiyafet }) {
  return (
    <g>
      <Etek k={k} y0={196} />
      <path d="M76 132 Q88 140 100 132 Q112 140 124 132 L126 205 Q100 211 74 205 Z" fill={k.renk} />
      {[-1, 1].map((s) => <path key={s} d={`M${100 + s * 18} 133 L${100 + s * 26} 122`} stroke={k.renk} strokeWidth={3} />)}
      <path d="M74 200 Q100 207 126 200" stroke={k.vurgu} strokeWidth={3} fill="none" />
      {/cicekli/.test(k.id) && [[86, 230], [112, 250], [96, 266], [120, 222], [78, 258], [104, 166]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r={3} fill="#fff" /><circle cx={x} cy={y} r={1.2} fill="#f3d27a" /></g>)}
      {/kokteyl/.test(k.id) && [[84, 170], [114, 186], [96, 240], [120, 258], [76, 262]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={1.3} fill="#fff" />)}
    </g>
  );
}

function Ayakkabi({ k }: { k?: Kiyafet }) {
  return (
    <g>
      {[-1, 1].map((s) => {
        const cx = 100 + s * 12;
        if (!k) return <ellipse key={s} cx={cx} cy={424} rx={7} ry={5} fill={TEN} />;
        const topuklu = /topuklu/.test(k.id), spor = /spor/.test(k.id), terlik = /terlik/.test(k.id);
        return (
          <g key={s}>
            {topuklu && <path d={`M${cx - s * 6} 424 L${cx - s * 6} 436`} stroke={k.vurgu} strokeWidth={2.6} />}
            <path d={`M${cx - 8} 426 Q${cx} ${spor ? 412 : 416} ${cx + 8} 426 Q${cx + s * 4 + 6} 432 ${cx} 432 Q${cx - 8} 432 ${cx - 8} 426 Z`} fill={k.renk} stroke={spor ? '#e9dfe6' : 'none'} />
            {spor && <path d={`M${cx - 6} 426 L${cx + 6} 424`} stroke={k.vurgu} strokeWidth={2} />}
            {terlik && <circle cx={cx} cy={420} r={4.6} fill={k.vurgu} />}
            {/babet/.test(k.id) && <circle cx={cx} cy={421} r={2} fill={k.vurgu} />}
          </g>
        );
      })}
    </g>
  );
}

function Aksesuar({ k }: { k: Kiyafet }) {
  switch (k.sekil) {
    case 'fiyonk': return <g transform="translate(124 42) rotate(20)"><path d="M0 0 L-13 -8 L-13 8 Z M0 0 L13 -8 L13 8 Z" fill={k.renk} /><circle r={3.4} fill={k.vurgu} /></g>;
    case 'tac': return <g><path d="M80 38 L84 22 L92 32 L100 16 L108 32 L116 22 L120 38 Z" fill={k.renk} stroke="#d9a93c" strokeWidth={0.8} /><circle cx={100} cy={30} r={2.6} fill={k.vurgu} /></g>;
    case 'bant': return <path d="M68 62 Q100 22 132 62" fill="none" stroke={k.renk} strokeWidth={5} strokeLinecap="round" />;
    case 'kolye': return <g>{Array.from({ length: 11 }, (_, i) => { const a = (i / 10 - 0.5) * 2.2; return <circle key={i} cx={100 + Math.sin(a) * 16} cy={120 + Math.cos(a) * 12} r={2.1} fill={k.renk} stroke={k.vurgu} strokeWidth={0.5} />; })}</g>;
    case 'canta': return <g><path d="M126 130 L150 222" stroke={k.vurgu} strokeWidth={2} /><rect x={140} y={220} width={26} height={20} rx={5} fill={k.renk} /><rect x={150} y={220} width={6} height={6} rx={1} fill={k.vurgu} /></g>;
    case 'gozluk': return <g>{[-1, 1].map((s) => <path key={s} transform={`translate(${100 + s * 12} 72)`} d="M0 6 C-12 -2 -7 -9 0 -3 C7 -9 12 -2 0 6 Z" fill="#3b2a3a90" stroke={k.renk} strokeWidth={1.8} />)}<path d="M97 72 L103 72" stroke={k.renk} strokeWidth={1.6} /></g>;
    default: return null;
  }
}

function Tanimlar() {
  return (
    <defs>
      <linearGradient id="sacGr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={SAC_ACIK} /><stop offset="0.45" stopColor={SAC} /><stop offset="1" stopColor={SAC_KOYU} /></linearGradient>
      <radialGradient id="sahneGr" cx="0.5" cy="0.35" r="0.7"><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#ffd3e8" /></radialGradient>
    </defs>
  );
}

/** Bebeğin tamamı (kıyafet ve makyaj oyun durumundan) */
export function Bebek({ k, m, viewBox = '0 0 200 470', children }: { k: Giyilen; m: Makyaj; viewBox?: string; children?: ReactNode }) {
  const ust = kiyafetBul(k.ust), alt = kiyafetBul(k.alt), elb = kiyafetBul(k.elbise), ayk = kiyafetBul(k.ayakkabi);
  const aks = k.aksesuar.map(kiyafetBul).filter((a): a is Kiyafet => !!a);
  const canta = aks.find((a) => a.sekil === 'canta');
  return (
    <svg className="bebek" viewBox={viewBox} aria-label="Moda bebeği">
      <Tanimlar />
      <SacArka />
      {[-1, 1].map((s) => <path key={s} d={`M${100 + s * 36} 132 L${100 + s * 47} 240`} stroke={TEN} strokeWidth={11} strokeLinecap="round" />)}
      {[-1, 1].map((s) => <circle key={s} cx={100 + s * 47.5} cy={244} r={6} fill={TEN} />)}
      <path d="M78 222 L98 222 L95 420 L84 420 Z M102 222 L122 222 L116 420 L105 420 Z" fill={TEN} />
      <rect x={93} y={98} width={14} height={28} rx={6} fill={TEN} />
      <path d="M66 128 Q100 118 134 128 L124 205 Q100 211 76 205 Z" fill={TEN} />
      {elb ? <Elbise k={elb} /> : <><Alt k={alt} /><Ust k={ust} /></>}
      <Ayakkabi k={ayk} />
      <ellipse cx={100} cy={72} rx={30} ry={35} fill={TEN} />
      <ellipse cx={70} cy={78} rx={4} ry={7} fill={TEN_GOLGE} />
      <ellipse cx={130} cy={78} rx={4} ry={7} fill={TEN_GOLGE} />
      <Yuz m={m} />
      <SacOn />
      {aks.filter((a) => a !== canta).map((a) => <Aksesuar key={a.id} k={a} />)}
      {canta && <Aksesuar k={canta} />}
      {children}
    </svg>
  );
}

/** Kartlardaki küçük kıyafet resmi: parça bebeğin kendi koordinatlarında çizilir, görünüm kutusu ona göre kesilir */
function ParcaResmi({ k }: { k: Kiyafet }) {
  const kutu: Record<string, string> = {
    ust: '48 112 104 132', alt: '50 192 100 236', elbise: '46 116 108 290', ayakkabi: '82 410 36 30',
    bas: '62 10 76 64', boyun: '78 104 44 34', canta: '122 124 50 122', gozluk: '82 60 36 26',
  };
  const vb = k.kategori === 'aksesuar' ? kutu[k.yer ?? 'bas'] : kutu[k.kategori];
  return (
    <svg className="parca-resmi" viewBox={vb} aria-hidden>
      {k.kategori === 'ust' && <Ust k={k} />}
      {k.kategori === 'alt' && <Alt k={k} />}
      {k.kategori === 'elbise' && <Elbise k={k} />}
      {k.kategori === 'ayakkabi' && <g transform="translate(-12 0)"><Ayakkabi k={k} /></g>}
      {k.kategori === 'aksesuar' && <Aksesuar k={k} />}
    </svg>
  );
}

// ------------------------------------------------------------------ makyaj malzemeleri (SVG)
function Malzeme({ tur, s }: { tur: MakyajTur | 'pamuk'; s?: MakyajSecenek }) {
  const r = s?.renk ?? '#fff';
  switch (tur) {
    case 'ruj': return <svg viewBox="0 0 30 60" className="malzeme"><rect x={8} y={30} width={14} height={26} rx={2} fill="#f3d27a" stroke="#c9a24a" /><rect x={9.5} y={20} width={11} height={12} fill="#e9c35f" /><path d={`M10 20 L10 8 Q15 2 20 6 L20 20 Z`} fill={r} /></svg>;
    case 'allik': return <svg viewBox="0 0 60 60" className="malzeme"><circle cx={24} cy={34} r={20} fill="#f6d6e6" stroke="#e8a9c7" strokeWidth={2} /><circle cx={24} cy={34} r={14} fill={r} /><path d="M40 6 L52 18" stroke="#8a5a3c" strokeWidth={4} strokeLinecap="round" /><ellipse cx={37} cy={3} rx={6} ry={4} transform="rotate(45 37 3)" fill="#f3e1c8" /></svg>;
    case 'far': return <svg viewBox="0 0 60 44" className="malzeme"><rect x={2} y={4} width={56} height={36} rx={6} fill="#3b2140" /><rect x={8} y={10} width={20} height={24} rx={4} fill={r} /><rect x={32} y={10} width={20} height={24} rx={4} fill={r} opacity={0.6} /><circle cx={14} cy={15} r={2} fill="#ffffff90" /></svg>;
    case 'eyeliner': return <svg viewBox="0 0 70 20" className="malzeme"><rect x={10} y={6} width={50} height={8} rx={2} fill="#2d2330" /><rect x={50} y={6} width={10} height={8} fill="#f3d27a" /><path d="M10 6 L2 10 L10 14 Z" fill={r} />{s?.stil === 'kanatli' && <path d="M24 10 h20" stroke="#ff8fc4" strokeWidth={1.4} />}</svg>;
    case 'pamuk': return <svg viewBox="0 0 50 40" className="malzeme"><circle cx={16} cy={22} r={12} fill="#fff" stroke="#f0d3e2" /><circle cx={30} cy={18} r={13} fill="#fff" stroke="#f0d3e2" /><circle cx={34} cy={27} r={10} fill="#fff" stroke="#f0d3e2" /></svg>;
  }
}
const BOLGE_ADI: Record<string, string> = { dudak: 'dudaklara', yanak: 'elmacık kemiklerine', goz: 'göz kapaklarına' };
const MAKYAJ_BOLGESI: Record<MakyajTur, string> = { ruj: 'dudak', allik: 'yanak', far: 'goz', eyeliner: 'goz' };
const MAKYAJ_FIILI: Record<MakyajTur, string> = { ruj: 'Ruj sürüldü', allik: 'Allık sürüldü', far: 'Far sürüldü', eyeliner: 'Eyeliner çekildi' };

// ------------------------------------------------------------------ panel
const ASKILAR: { id: Kategori | 'hazir'; ad: string; ikon: string }[] = [
  { id: 'hazir', ad: 'Kombin', ikon: '✨' }, { id: 'ust', ad: 'Üst', ikon: '👚' }, { id: 'alt', ad: 'Alt', ikon: '👖' }, { id: 'elbise', ad: 'Elbise', ikon: '👗' },
  { id: 'ayakkabi', ad: 'Ayakkabı', ikon: '👠' }, { id: 'aksesuar', ad: 'Aksesuar', ikon: '🎀' },
];

export function GiydirmePaneli({ baslangic }: { baslangic: 'giysi' | 'makyaj' }) {
  const d = useHayat((s) => s.durum)!;
  const [mod, setMod] = useState(baslangic);
  const [ask, setAsk] = useState<Kategori | 'hazir'>('ust');
  const [parilti, setParilti] = useState(0);
  const giydir = (id: string) => {
    const k = kiyafetBul(id);
    const sonuc = uygula(M.kiyafetGiy(durumAl(), id));
    if (!sonuc.hata) { setParilti((n) => n + 1); if (k) bildir(`${k.ad} ${k.kategori === 'aksesuar' ? 'takıldı' : 'giyildi'} ✨`); }
  };
  const makyajYap = (tur: MakyajTur, id: string) => { uygula(M.makyajSec(durumAl(), tur, id)); setParilti((n) => n + 1); bildir(`${MAKYAJ_FIILI[tur]}: ${makyajSecenegi(tur, id)?.ad}`); };
  const sil = (bolge: string) => {
    const turler = (Object.keys(MAKYAJ_BOLGESI) as MakyajTur[]).filter((t) => MAKYAJ_BOLGESI[t] === bolge);
    let s = durumAl();
    for (const t of turler) s = M.makyajSec(s, t, null).durum;
    uygula({ durum: s });
    bildir(`Makyaj pamuğuyla ${BOLGE_ADI[bolge] ?? ''} temizlendi`);
  };
  const { aktif, bas, hayalet } = useSurukle(
    (t, bolge) => {
      if (!bolge) { bildir(mod === 'giysi' ? 'Kıyafeti bebeğin üstüne bırak' : 'Malzemeyi yüzün doğru yerine bırak', 'eksik'); return; }
      if (t.tur === 'giysi') { if (bolge === 'bebek' || bolge in BOLGE_ADI) giydir(t.id); return; }
      if (t.tur === 'pamuk') { if (bolge in BOLGE_ADI) sil(bolge); else uygula(M.makyajCikar(durumAl())); return; }
      const dogru = MAKYAJ_BOLGESI[t.mtur];
      if (bolge === dogru) makyajYap(t.mtur, t.id);
      else bildir(`${MAKYAJ_ADI[t.mtur]} ${BOLGE_ADI[dogru]} sürülür 💄`, 'eksik');
    },
    (t) => {
      if (t.tur === 'giysi') giydir(t.id);
      else if (t.tur === 'makyaj') makyajYap(t.mtur, t.id);
      else uygula(M.makyajCikar(durumAl()));
    },
  );
  const giyili = (id: string) => [d.kiyafet.ust, d.kiyafet.alt, d.kiyafet.elbise, d.kiyafet.ayakkabi, ...d.kiyafet.aksesuar].includes(id);
  const g = M.aktifGorev(d);
  const gerekli = g?.adimlar.find((a) => a.tip === 'makyaj');
  const md = gerekli && gerekli.tip === 'makyaj' ? makyajDenetle(d.makyaj, gerekli.gerekli) : null;
  const hedefTur = aktif?.t.tur === 'makyaj' ? MAKYAJ_BOLGESI[aktif.t.mtur] : aktif?.t.tur === 'pamuk' ? 'hepsi' : null;
  const giyilenler = ([['ust', d.kiyafet.ust], ['alt', d.kiyafet.alt], ['elbise', d.kiyafet.elbise], ['ayakkabi', d.kiyafet.ayakkabi]] as [Kategori, string | null][]).filter(([, id]) => id);

  return (
    <Kabuk ust="MAVİ YURT · GİYİNME KÖŞESİ" baslik={mod === 'giysi' ? 'Bebeği giydir' : 'Makyaj masası'} sinif="hp-giydirme"
      alt={<>{mod === 'makyaj' && <button className="bd" onClick={() => uygula(M.makyajCikar(durumAl()))}>Tüm makyajı sil</button>}<HazirimDugmesi d={d} /></>}>
      <div className="gd-mod">
        <button className={mod === 'giysi' ? 'secili' : ''} onClick={() => setMod('giysi')}>👗 Dolap</button>
        <button className={mod === 'makyaj' ? 'secili' : ''} onClick={() => setMod('makyaj')}>💄 Makyaj</button>
      </div>
      <div className="gd-izgara">
        <div className={`gd-sahne ${aktif ? 'suruk' : ''} ${mod}`}>
          <div key={parilti} className="gd-parilti" aria-hidden>{parilti > 0 && '✨'}</div>
          {mod === 'giysi' ? (
            <div data-bolge="bebek" className={`gd-bebek ${aktif?.t.tur === 'giysi' ? 'hedef' : ''}`}>
              <Bebek k={d.kiyafet} m={d.makyaj} />
              {aktif?.t.tur === 'giysi' && <div className="gd-ipucu">Bebeğin üstüne bırak</div>}
            </div>
          ) : (
            <div className="gd-bebek yakin">
              <Bebek k={d.kiyafet} m={d.makyaj} viewBox="58 20 84 92">
                <g className={`bolgeler ${hedefTur ?? ''}`}>
                  <ellipse data-bolge="dudak" className="bolge dudak" cx={100} cy={93.5} rx={11} ry={6.5} />
                  {[-1, 1].map((s) => <ellipse key={s} data-bolge="yanak" className="bolge yanak" cx={100 + s * 17} cy={86} rx={8} ry={6} />)}
                  {[-1, 1].map((s) => <ellipse key={s} data-bolge="goz" className="bolge goz" cx={100 + s * 12} cy={72} rx={10} ry={6.5} />)}
                </g>
              </Bebek>
              {aktif && <div className="gd-ipucu">{aktif.t.tur === 'pamuk' ? 'Silmek istediğin yere bırak' : aktif.t.tur === 'makyaj' ? `${MAKYAJ_ADI[aktif.t.mtur]}: ${BOLGE_ADI[MAKYAJ_BOLGESI[aktif.t.mtur]]} bırak` : ''}</div>}
            </div>
          )}
          {mod === 'giysi' && (
            <div className="gd-giyilen">
              {giyilenler.map(([kat, id]) => <button key={kat} className="cip" title="Çıkar" onClick={() => uygula(M.kiyafetCikar(durumAl(), kat))}>{kiyafetBul(id)?.ad} ✕</button>)}
              {d.kiyafet.aksesuar.map((id) => <button key={id} className="cip" title="Çıkar" onClick={() => uygula(M.kiyafetGiy(durumAl(), id))}>{kiyafetBul(id)?.ad} ✕</button>)}
            </div>
          )}
        </div>
        <div className="gd-raf">
          {mod === 'giysi' ? (
            <>
              <div className="sekmeler">{ASKILAR.map((a) => <button key={a.id} className={ask === a.id ? 'secili' : ''} onClick={() => setAsk(a.id)}>{a.ikon} {a.ad}</button>)}</div>
              {ask === 'hazir' ? (
                <div className="izgara">
                  {HAZIR_KOMBINLER.map((k) => (
                    <button key={k.id} className="kart" onClick={() => { uygula(M.hazirKombin(durumAl(), k.id)); setParilti((n) => n + 1); }}>
                      <span className="renkler">{k.parcalar.map((p) => <i key={p} style={{ background: kiyafetBul(p)?.renk }} />)}</span>
                      <b>{k.ad}</b>{k.stil === 'pijama' && <small>🌙 Yalnızca yurtta</small>}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="aski izgara">
                  {KIYAFETLER.filter((k) => k.kategori === ask).map((k) => (
                    <div key={k.id} role="button" tabIndex={0} className={`kart giysi ${giyili(k.id) ? 'giyili' : ''}`} data-giysi={k.id}
                      onPointerDown={bas({ tur: 'giysi', id: k.id }, <ParcaResmi k={k} />)}
                      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') giydir(k.id); }}>
                      <ParcaResmi k={k} />
                      <b>{k.ad}</b>{pijamaParcasi(k) && <small>🌙 Yalnızca yurtta</small>}
                    </div>
                  ))}
                </div>
              )}
              <div className="hp-not">Kartı tutup bebeğin üstüne sürükle (ya da dokun). Giyileni çıkarmak için bebeğin altındaki etikete bas.</div>
              {pijamaliMi(d.kiyafet) && <div className="hp-not">🌙 Pijama yalnızca yurtta giyilir: dışarı çıkmadan önce üstünü değiştir.</div>}
            </>
          ) : (
            <>
              {(Object.keys(MAKYAJ) as MakyajTur[]).map((tur) => (
                <div key={tur} className="malzeme-sira">
                  <b>{MAKYAJ_ADI[tur]} <small>→ {BOLGE_ADI[MAKYAJ_BOLGESI[tur]]}</small></b>
                  <div className="malzemeler">
                    {MAKYAJ[tur].map((s) => (
                      <div key={s.id} role="button" tabIndex={0} title={s.ad} data-malzeme={s.id} className={`malzeme-kutu ${d.makyaj[tur] === s.id ? 'secili' : ''}`}
                        onPointerDown={bas({ tur: 'makyaj', mtur: tur, id: s.id }, <Malzeme tur={tur} s={s} />)}
                        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') makyajYap(tur, s.id); }}>
                        <Malzeme tur={tur} s={s} /><small>{s.ad}</small>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
              <div className="malzeme-sira">
                <b>Makyaj pamuğu <small>→ silmek istediğin yere</small></b>
                <div className="malzemeler"><div role="button" tabIndex={0} data-malzeme="pamuk" className="malzeme-kutu" onPointerDown={bas({ tur: 'pamuk' }, <Malzeme tur="pamuk" />)}><Malzeme tur="pamuk" /><small>Pamuk</small></div></div>
              </div>
              {md && <div className={`hp-not ${md.uygun ? 'ok' : ''}`}>{md.uygun ? '✓ Görevin makyajı tamam.' : `Görev için eksik: ${md.eksikler.join(', ')}`}</div>}
            </>
          )}
          <GorevSarti d={d} />
        </div>
      </div>
      {hayalet}
    </Kabuk>
  );
}
