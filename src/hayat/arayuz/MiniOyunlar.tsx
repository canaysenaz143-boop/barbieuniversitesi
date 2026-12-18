// Mini oyunlar: Ken'le buluşma (birlikte ye, iç, sohbet et), Dream House partisi (ritim/dans),
// tatlıcıda cupcake süsleme (sürükle-bırak). Görev aktifse bitişte merkezi motora olay gönderilir
// (islemId ile bir kez); görev aktif değilse oyun yine oynanır ama göreve sayılmaz.
import { useEffect, useMemo, useRef, useState } from 'react';
import * as M from '../mantik/motor';
import { useHayat, uygula, degistir, panelKapat, durumAl, bildir } from '../depo';
import { Kabuk } from './Paneller';
import { oyun } from '../../durum';

const useDurum = () => useHayat((s) => s.durum)!;
const aktif = (d: M.OyunDurumu, tur: string) => { const g = M.aktifGorev(d); return g?.tur === tur ? g : null; };

// ------------------------------------------------------------------ Ken'le buluşma
const KEN_YIYECEK = [
  { id: 'pizza', ad: 'Margarita pizza dilimi', emoji: '🍕' },
  { id: 'meyve', ad: 'Çilekli meyve tabağı', emoji: '🍓' },
  { id: 'kurabiye', ad: 'Kalpli kurabiye', emoji: '🍪' },
  { id: 'sushi', ad: 'Sebzeli suşi', emoji: '🍣' },
];
const KEN_ICECEK = [
  { id: 'limonata', ad: 'Pembe limonata', emoji: '🍹' },
  { id: 'milkshake', ad: 'Çilekli milkshake', emoji: '🥤' },
  { id: 'cay', ad: 'Bitki çayı', emoji: '🍵' },
  { id: 'soda', ad: 'Limonlu soda', emoji: '🫧' },
];
const KEN_SOHBET = [
  { soru: 'Ken: "Bugün kampüste en çok neyi sevdin?"', cevaplar: [
    { metin: 'Sosyal Merkez\'deki waffle!', tepki: 'Ken güldü: "Ondi\'nin waffle\'ı efsane, haklısın."', puan: 2 },
    { metin: 'Derste sunum yapmak.', tepki: 'Ken: "Sahneye çıkmak sana çok yakışıyor."', puan: 3 },
    { metin: 'Seni görmek.', tepki: 'Ken biraz kızardı ve gülümsedi.', puan: 3 },
  ] },
  { soru: 'Ken: "Hafta sonu ne yapalım?"', cevaplar: [
    { metin: 'Şile sahilinde yürüyüş.', tepki: 'Ken: "Sörf tahtamı da getiririm!"', puan: 3 },
    { metin: 'Kafes\'te 101 turnuvası.', tepki: 'Ken: "Bu sefer okeyi ben çekeceğim."', puan: 2 },
    { metin: 'Dream House partisine hazırlanmak.', tepki: 'Ken: "Pembe gömleğimi ütüleyeyim o zaman."', puan: 3 },
  ] },
  { soru: 'Ken: "Bir dilek hakkın olsa?"', cevaplar: [
    { metin: 'Bütün arkadaşlarım hep mutlu olsun.', tepki: 'Ken: "Tam senlik bir dilek."', puan: 3 },
    { metin: 'Kendi moda markamı kurmak.', tepki: 'Ken: "İlk müşterin ben olurum."', puan: 3 },
    { metin: 'Sınavlar hiç bitmesin… şaka!', tepki: 'İkiniz de kahkaha attınız.', puan: 2 },
  ] },
];

export function KenPaneli() {
  const d = useDurum();
  const g = aktif(d, 'kenBulusma');
  const [yiyecek, setYiyecek] = useState<string | null>(null);
  const [icecek, setIcecek] = useState<string | null>(null);
  const [ikram, setIkram] = useState(0); // 0: seçim, 1: yiyorlar (ilerleme), 2: bitti
  const [cevaplar, setCevaplar] = useState<number[]>([]);
  useEffect(() => {
    if (ikram !== 1) return;
    oyun.oyuncu.anim = 'interact-right';
    const t = setTimeout(() => { setIkram(2); oyun.oyuncu.anim = 'sit'; }, 1800);
    return () => clearTimeout(t);
  }, [ikram]);
  const soruNo = cevaplar.length;
  const gul = cevaplar.reduce((t, c, i) => t + KEN_SOHBET[i].cevaplar[c].puan, 0);
  const bitti = ikram === 2 && soruNo === KEN_SOHBET.length;
  return (
    <Kabuk ust="BORDO YURT A · KEN'İN ODASI" baslik="Ken'le buluşma" sinif="hp-sag">
      {!g && <div className="hp-not">"Ken'le buluşma" görevi şu an aktif değil; buluşma yine güzel geçer ama göreve sayılmaz.</div>}
      {ikram < 2 ? (
        <>
          <p>Ken masayı hazırlamış. Birlikte ne yiyip içelim?</p>
          <b>Yiyecek</b>
          <div className="secim-izgara">{KEN_YIYECEK.map((y) => <button key={y.id} className={`bd bd-ince kart ${yiyecek === y.id ? 'secili' : ''}`} disabled={ikram === 1} onClick={() => setYiyecek(y.id)}><span className="emoji">{y.emoji}</span>{y.ad}</button>)}</div>
          <b>İçecek</b>
          <div className="secim-izgara">{KEN_ICECEK.map((y) => <button key={y.id} className={`bd bd-ince kart ${icecek === y.id ? 'secili' : ''}`} disabled={ikram === 1} onClick={() => setIcecek(y.id)}><span className="emoji">{y.emoji}</span>{y.ad}</button>)}</div>
          {ikram === 1 ? <div className="ilerleme"><div className="dolu yeme" /></div> : (
            <button className="bd bd-ana" disabled={!yiyecek || !icecek} title={!yiyecek || !icecek ? 'Önce bir yiyecek ve bir içecek seç' : ''} onClick={() => { setIkram(1); degistir(M.zamanIlerle(durumAl(), 20)); }}>Birlikte ye ve iç</button>
          )}
        </>
      ) : (
        <>
          <p className="ok">✓ {KEN_YIYECEK.find((y) => y.id === yiyecek)?.emoji} {KEN_ICECEK.find((y) => y.id === icecek)?.emoji} Afiyet oldu! Şimdi sohbet zamanı.</p>
          {cevaplar.map((c, i) => <div key={i} className="sohbet"><small>{KEN_SOHBET[i].soru}</small><div>Sen: {KEN_SOHBET[i].cevaplar[c].metin}</div><i>{KEN_SOHBET[i].cevaplar[c].tepki}</i></div>)}
          {!bitti ? (
            <div className="oylama"><b>{KEN_SOHBET[soruNo].soru}</b>
              <div className="dugmeler">{KEN_SOHBET[soruNo].cevaplar.map((c, j) => <button key={j} className="bd bd-ince" onClick={() => setCevaplar((x) => [...x, j])}>{c.metin}</button>)}</div>
            </div>
          ) : (
            <>
              <p>Ken'in gülümseme ölçeri: <b>{'💗'.repeat(Math.max(1, Math.round(gul / 3)))}</b> ({gul}/9)</p>
              <button className="bd bd-ana" onClick={() => {
                degistir(M.zamanIlerle(durumAl(), 25));
                const gg = aktif(durumAl(), 'kenBulusma');
                if (gg) { const r = uygula(M.olay(durumAl(), 'kenBitti', 'kenOdasi', `ken:${gg.id}`)); if (r.hata) return; }
                else bildir('Güzel bir buluşmaydı (göreve sayılmadı).');
                oyun.oyuncu.anim = 'emote-yes';
                panelKapat();
              }}>Buluşmayı bitir</button>
            </>
          )}
        </>
      )}
    </Kabuk>
  );
}

// ------------------------------------------------------------------ Dream House partisi: ritim oyunu
const YONLER = ['←', '↓', '↑', '→'] as const;
const TUS: Record<string, number> = { ArrowLeft: 0, ArrowDown: 1, ArrowUp: 2, ArrowRight: 3, KeyA: 0, KeyS: 1, KeyW: 2, KeyD: 3 };
const SURE = 32; // saniye
const DUSME = 1.6; // notanın çizgiye inme süresi (s)
const PENCERE = 0.22; // vuruş penceresi (s)
interface Nota { t: number; serit: number; durum: 'bekliyor' | 'vurdu' | 'kacti' }
function notalarUret(): Nota[] {
  const n: Nota[] = [];
  let t = 2, tohum = 7;
  const r = () => { tohum = (tohum * 16807) % 2147483647; return tohum / 2147483647; };
  while (t < SURE - 1.5) { n.push({ t, serit: Math.floor(r() * 4), durum: 'bekliyor' }); t += r() < 0.25 ? 0.38 : 0.72; }
  return n;
}
const DANS = ['interact-right', 'interact-left', 'emote-yes', 'walk', 'sprint'];
export function PartiPaneli() {
  const d = useDurum();
  const g = aktif(d, 'dreamParti');
  const kiyafetEksik = g ? M.eksikAdimlar(d, g).filter((x) => x.a.tip === 'kiyafet') : [];
  const [faz, setFaz] = useState<'giris' | 'oyun' | 'sonuc'>('giris');
  const [zaman, setZaman] = useState(0);
  const notalar = useRef<Nota[]>([]);
  const basla = useRef(0);
  const [, setSay] = useState(0);
  const [son, setSon] = useState<{ metin: string; n: number } | null>(null);
  const vur = (serit: number) => {
    if (faz !== 'oyun') return;
    const t = (performance.now() - basla.current) / 1000;
    const aday = notalar.current.filter((x) => x.durum === 'bekliyor' && x.serit === serit && Math.abs(x.t - t) <= PENCERE).sort((a, b) => Math.abs(a.t - t) - Math.abs(b.t - t))[0];
    if (aday) { aday.durum = 'vurdu'; setSon({ metin: Math.abs(aday.t - t) < 0.09 ? 'MÜKEMMEL!' : 'GÜZEL', n: Date.now() }); oyun.oyuncu.anim = DANS[Math.floor(Math.random() * DANS.length)]; }
    else setSon({ metin: 'ıska', n: Date.now() });
    setSay((x) => x + 1);
  };
  useEffect(() => {
    if (faz !== 'oyun') return;
    let id = 0;
    const dongu = () => {
      const t = (performance.now() - basla.current) / 1000;
      for (const x of notalar.current) if (x.durum === 'bekliyor' && t - x.t > PENCERE) x.durum = 'kacti';
      setZaman(t);
      if (t >= SURE) { setFaz('sonuc'); oyun.oyuncu.anim = 'emote-yes'; return; }
      id = requestAnimationFrame(dongu);
    };
    id = requestAnimationFrame(dongu);
    const tus = (e: KeyboardEvent) => { const s = TUS[e.code]; if (s !== undefined) { e.preventDefault(); e.stopPropagation(); vur(s); } };
    window.addEventListener('keydown', tus, true);
    return () => { cancelAnimationFrame(id); window.removeEventListener('keydown', tus, true); };
  }, [faz]); // eslint-disable-line react-hooks/exhaustive-deps
  const toplam = notalar.current.length, vurulan = notalar.current.filter((x) => x.durum === 'vurdu').length;
  const oran = toplam ? vurulan / toplam : 0;
  const BASARI = 0.5;
  return (
    <Kabuk ust="İKİ KOLA KAFASI" baslik="Dream House partisi" sinif="hp-parti">
      {faz === 'giris' && (
        <>
          {!g && <div className="hp-not">"Dream House partisi" görevi şu an aktif değil; dans edebilirsin ama göreve sayılmaz.</div>}
          {kiyafetEksik.length > 0 && <div className="hp-uyari">Görev için önce: {kiyafetEksik.map((x) => `${x.a.metin} (${x.neden})`).join('; ')}. Yine de dans edebilirsin.</div>}
          <p>Oklar yukarıdan iner; pembe çizgiye geldiğinde aynı oka bas: klavyede <kbd>←</kbd><kbd>↓</kbd><kbd>↑</kbd><kbd>→</kbd> (ya da A S W D), dokunmatikte alttaki düğmeler. {SURE} saniyelik bir şarkı; notaların en az yarısını yakala.</p>
          <button className="bd bd-ana" onClick={() => { notalar.current = notalarUret(); basla.current = performance.now(); setZaman(0); setFaz('oyun'); }}>Piste çık!</button>
        </>
      )}
      {faz === 'oyun' && (
        <>
          <div className="ritim">
            {YONLER.map((y, s) => (
              <div key={s} className="serit">
                {notalar.current.filter((x) => x.serit === s && x.durum === 'bekliyor' && x.t - zaman < DUSME && x.t - zaman > -PENCERE).map((x) => (
                  <div key={x.t} className="nota" style={{ top: `${(1 - (x.t - zaman) / DUSME) * 82}%` }}>{y}</div>
                ))}
                <div className="cizgi" />
              </div>
            ))}
            {son && <div key={son.n} className={`ritim-yazi ${son.metin === 'ıska' ? 'iska' : ''}`}>{son.metin}</div>}
          </div>
          <div className="ritim-dugmeler">{YONLER.map((y, s) => <button key={s} className="bd" onPointerDown={(e) => { e.preventDefault(); vur(s); }}>{y}</button>)}</div>
          <div className="ilerleme"><div className="dolu" style={{ width: `${Math.min(100, (zaman / SURE) * 100)}%` }} /></div>
          <small>Yakalanan: {vurulan} / {toplam}</small>
        </>
      )}
      {faz === 'sonuc' && (
        <>
          <p>Şarkı bitti! Yakaladığın nota: <b>{vurulan} / {toplam}</b> ({Math.round(oran * 100)}%) {oran >= 0.8 ? '· Pistin yıldızı! ★★★' : oran >= BASARI ? '· Harika dans! ★★' : '· Biraz daha prova ★'}</p>
          <div className="dugmeler">
            <button className="bd" onClick={() => { notalar.current = notalarUret(); basla.current = performance.now(); setZaman(0); setFaz('oyun'); }}>Bir şarkı daha</button>
            <button className="bd bd-ana" disabled={oran < BASARI} title={oran < BASARI ? 'Notaların en az yarısını yakala' : ''} onClick={() => {
              degistir(M.zamanIlerle(durumAl(), 40));
              const gg = aktif(durumAl(), 'dreamParti');
              if (gg) { const r = uygula(M.olay(durumAl(), 'partiBitti', 'ikiKola', `parti:${gg.id}`)); if (r.hata) return; }
              else bildir('Muhteşem dans! (göreve sayılmadı)');
              panelKapat();
            }}>Partiyi bitir</button>
          </div>
          {oran < BASARI && <div className="hp-not">Görev için notaların en az yarısını yakalaman gerekiyor; "Bir şarkı daha" ile yeniden dene.</div>}
        </>
      )}
    </Kabuk>
  );
}

// ------------------------------------------------------------------ Tatlıcı: cupcake süsleme
const KREMALAR = [
  { id: 'pembe', ad: 'Pembe krema', renk: '#ff9ccf' },
  { id: 'lila', ad: 'Lila krema', renk: '#c9a6e8' },
  { id: 'vanilya', ad: 'Vanilya krema', renk: '#fff3c9' },
  { id: 'mavi', ad: 'Pastel mavi krema', renk: '#a9d4ef' },
];
const SUSLER = [
  { id: 'kalp', ad: 'Kalp şeker', emoji: '💗' },
  { id: 'yildiz', ad: 'Yıldız şeker', emoji: '⭐' },
  { id: 'cilek', ad: 'Çilek', emoji: '🍓' },
  { id: 'kiraz', ad: 'Kiraz', emoji: '🍒' },
  { id: 'simli', ad: 'Simli şeker', emoji: '✨' },
];
interface Siparis { krema: string; susler: Record<string, number> }
function siparisUret(tohum: number): Siparis {
  let t = tohum || 1; const r = () => { t = (t * 16807) % 2147483647; return t / 2147483647; };
  const krema = KREMALAR[Math.floor(r() * KREMALAR.length)].id;
  const secilen = [...SUSLER].sort(() => r() - 0.5).slice(0, 2);
  return { krema, susler: Object.fromEntries(secilen.map((s) => [s.id, 1 + Math.floor(r() * 3)])) };
}
export function TatliPaneli() {
  const d = useDurum();
  const g = aktif(d, 'tatliSusleme');
  const siparis = useMemo(() => siparisUret((d.tohum % 100000) + d.gun * 31), [d.tohum, d.gun]);
  const [krema, setKrema] = useState<string | null>(null);
  const [susler, setSusler] = useState<{ id: string; x: number; y: number }[]>([]);
  const [tutulan, setTutulan] = useState<string | null>(null);
  const kutu = useRef<HTMLDivElement>(null);
  const ekle = (id: string, x = 0.3 + Math.random() * 0.4, y = 0.15 + Math.random() * 0.25) => {
    if (!krema) { bildir('Önce kremayı sür: bir krema torbasını kekin üstüne sürükle.', 'eksik'); return; }
    if (susler.length >= 12) { bildir('Kekin üstünde yer kalmadı.', 'eksik'); return; }
    setSusler((s) => [...s, { id, x, y }]);
  };
  const birak = (e: React.DragEvent) => {
    e.preventDefault();
    const v = e.dataTransfer.getData('text/plain'), r = kutu.current!.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    if (v.startsWith('krema:')) setKrema(v.slice(6));
    else if (v.startsWith('sus:')) { if (y > 0.62) { bildir('Süsü kremanın üstüne bırak.', 'eksik'); return; } ekle(v.slice(4), Math.min(0.85, Math.max(0.15, x)), Math.min(0.55, Math.max(0.08, y))); }
  };
  const say = (id: string) => susler.filter((s) => s.id === id).length;
  const eksikler = [
    ...(krema !== siparis.krema ? [`${KREMALAR.find((k) => k.id === siparis.krema)!.ad}`] : []),
    ...Object.entries(siparis.susler).filter(([id, n]) => say(id) !== n).map(([id, n]) => `${n} × ${SUSLER.find((s) => s.id === id)!.ad} (şu an ${say(id)})`),
  ];
  const fazla = susler.filter((s) => !(s.id in siparis.susler)).length;
  const kremaRengi = KREMALAR.find((k) => k.id === krema)?.renk;
  return (
    <Kabuk ust="TATLICI · KAFES'İN YANINDA" baslik="Cupcake süsle" sinif="hp-genis">
      {!g && <div className="hp-not">"Cupcake süsle" görevi şu an aktif değil; süsleyebilirsin ama göreve sayılmaz.</div>}
      <div className="tatli">
        <div className="tatli-siparis">
          <b>Sipariş fişi</b>
          <div>🧁 {KREMALAR.find((k) => k.id === siparis.krema)!.ad}</div>
          {Object.entries(siparis.susler).map(([id, n]) => <div key={id}>{SUSLER.find((s) => s.id === id)!.emoji} {n} × {SUSLER.find((s) => s.id === id)!.ad}</div>)}
          <small>Malzemeleri kekin üstüne sürükle ya da dokun.</small>
        </div>
        <div ref={kutu} className={`tatli-kek ${tutulan ? 'hedef' : ''}`} onDragOver={(e) => e.preventDefault()} onDrop={birak}>
          <svg viewBox="0 0 200 220" width="100%" height="100%">
            {kremaRengi && <path d="M30 110 Q20 70 60 62 Q70 22 100 30 Q130 22 140 62 Q180 70 170 110 Z" fill={kremaRengi} stroke="#fff" strokeWidth="3" />}
            {!kremaRengi && <ellipse cx="100" cy="108" rx="70" ry="14" fill="#c98b5e" />}
            <path d="M35 110 L55 200 L145 200 L165 110 Z" fill="#ffb3d9" stroke="#e0559b" strokeWidth="3" />
            {[60, 80, 100, 120, 140].map((x) => <line key={x} x1={x} y1="112" x2={x - (x - 100) * 0.2} y2="198" stroke="#e0559b" strokeWidth="2" />)}
          </svg>
          {susler.map((s, i) => <span key={i} className="sus" style={{ left: `${s.x * 100}%`, top: `${s.y * 100}%` }} onClick={() => setSusler((x) => x.filter((_, j) => j !== i))} title="Kaldırmak için dokun">{SUSLER.find((z) => z.id === s.id)!.emoji}</span>)}
        </div>
        <div className="tatli-malzeme">
          <b>Krema torbaları</b>
          <div className="secim-izgara">{KREMALAR.map((k) => <button key={k.id} draggable onDragStart={(e) => { e.dataTransfer.setData('text/plain', `krema:${k.id}`); setTutulan('krema'); }} onDragEnd={() => setTutulan(null)} className={`bd bd-ince kart ${krema === k.id ? 'secili' : ''}`} onClick={() => setKrema(k.id)}><span className="emoji" style={{ color: k.renk }}>◆</span>{k.ad}</button>)}</div>
          <b>Süsler</b>
          <div className="secim-izgara">{SUSLER.map((z) => <button key={z.id} draggable onDragStart={(e) => { e.dataTransfer.setData('text/plain', `sus:${z.id}`); setTutulan('sus'); }} onDragEnd={() => setTutulan(null)} className="bd bd-ince kart" onClick={() => ekle(z.id)}><span className="emoji">{z.emoji}</span>{z.ad}</button>)}</div>
          <button className="bd bd-ince" onClick={() => { setKrema(null); setSusler([]); }}>Baştan başla</button>
        </div>
      </div>
      {eksikler.length > 0 || fazla > 0
        ? <div className="hp-uyari">Siparişe uymuyor: {[...eksikler, ...(fazla ? [`${fazla} fazla süs (dokunup kaldır)`] : [])].join('; ')}</div>
        : <div className="hp-not ok">✓ Sipariş fişiyle birebir aynı!</div>}
      <button className="bd bd-ana" disabled={eksikler.length > 0 || fazla > 0} onClick={() => {
        degistir(M.zamanIlerle(durumAl(), 15));
        const gg = aktif(durumAl(), 'tatliSusleme');
        if (gg) { const r = uygula(M.olay(durumAl(), 'tatliBitti', 'tatlici', `tatli:${gg.id}`)); if (r.hata) return; }
        else bildir('Nefis görünüyor! (göreve sayılmadı)');
        panelKapat();
      }}>Cupcake'i teslim et</button>
    </Kabuk>
  );
}
