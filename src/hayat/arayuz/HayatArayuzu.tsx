// Barbie Üni arayüzü: ana menü, HUD (gün, saat, bütçe, aktif görev), E istemi, bildirimler, paneller,
// dokunmatik kol ve düğmeler. Panel açıkken yürüme ve saat durur; kapanınca kamera ve denetim geri döner.
import { useEffect, useRef, useState } from 'react';
import * as M from '../mantik/motor';
import { useHayat, panelAc, panelKapat, kaydet } from '../depo';
import { yeniOyunBaslat, devamEt, demoBaslat, kayitVar, kurtar } from '../baslat';
import { useArayuz, oyun } from '../../durum';
import { sanal, fare } from '../../oyun/girdi';
import { saatYaz, gunAdi, SUNUM_GUNU } from '../../icerik/barbie/takvim';
import { YERLER } from '../../icerik/barbie/yerler';
import { urunBul } from '../../icerik/barbie/market';
import { YatakPaneli, OdevPaneli, ProvaPaneli, DersPaneli, KulupPaneli, RafPaneli, KasaPaneli, YemekPaneli, GorevlerPaneli, DuraklatPaneli } from './Paneller';
import { Okey101Paneli } from './Okey101';
import { arac, aracCagir, type AracTuru } from '../arac/arac';
import { arabaGecis } from '../../oyun/Denetim';
import { KenPaneli, PartiPaneli, TatliPaneli } from './MiniOyunlar';
import { GiydirmePaneli } from './Giydirme';
import { SunumPaneli } from './Sunum';
import { Katkilar } from '../../arayuz/Arayuz';
import './hayat.css';

function Menu() {
  const katkilar = useArayuz((s) => s.katkilar);
  const kurtarma = useHayat((s) => s.kurtarma);
  const [nasil, setNasil] = useState(false);
  const var_ = kayitVar();
  return (
    <div className="bu-menu" onPointerDown={(e) => e.stopPropagation()}>
      <div className="bu-menu-blok">
        <div className="bu-menu-ust">★ ŞİLE KAMPÜSÜ · PASTEL SÜRÜM ★</div>
        <h1>BARBIE ÜNİ</h1>
        <div className="bu-menu-alt">Kampüste Bir Gün</div>
        <div className="bu-menu-dugmeler">
          {var_ && <button className="bd bd-ana" onClick={() => devamEt()}>Devam et</button>}
          <button className={`bd ${var_ ? '' : 'bd-ana'}`} onClick={() => yeniOyunBaslat()}>{var_ ? 'Yeni oyun (kaydın üstüne)' : 'Yeni oyun'}</button>
          <button className="bd" onClick={() => demoBaslat()}>Sunum Günü Demosu <small>({SUNUM_GUNU.dersKodu}, kaydı bozmaz)</small></button>
          <button className="bd bd-ince" onClick={() => setNasil(true)}>Nasıl oynanır?</button>
          <button className="bd bd-ince" onClick={() => useArayuz.getState().ayarla({ katkilar: true })}>Katkılar</button>
        </div>
      </div>
      {nasil && (
        <div className="bu-perde-kart" onClick={() => setNasil(false)}>
          <div className="hp">
            <h2>Nasıl oynanır?</h2>
            <ul>
              <li>Gün Mavi Yurt'taki odanda başlar: yatağın yanında <kbd>E</kbd> ile uyan. Görevler sırayla açılır; <kbd>J</kbd> günün planını gösterir.</li>
              <li><kbd>W A S D</kbd> yürü, <kbd>Shift</kbd> koş, fare ile kamera (ekrana tıkla). Nesnelere yaklaşıp <kbd>E</kbd>: dolap, ayna, masa, kapı, raf, kasa, tezgâh, masa.</li>
              <li>Pembe elmas ve ışık sütunu hedefi gösterir; <kbd>M</kbd> büyük harita. Oyun saati panel açıkken ve molada durur.</li>
              <li>Geç kalırsan görev kilitlenmez: telafi yolu yazar, ödül yarıya iner. Zorunlu görevler bitince yatakta "Günü bitir".</li>
              <li>Telefonda: soldaki kol ile yürü, sağda sürükleyerek bak, büyük düğmelerle etkileş.</li>
            </ul>
            <span>Kapatmak için tıkla</span>
          </div>
        </div>
      )}
      {katkilar && <Katkilar />}
      {kurtarma && (
        <div className="bu-perde-kart">
          <div className="hp">
            <h2>Kayıt okunamadı</h2>
            <p>Kayıt dosyası bozuk görünüyor ({kurtarma.neden}). Bozuk kayıt silinmeden ayrı bir yere saklanacak.</p>
            <div className="dugmeler">
              {kurtarma.yedek && <button className="bd bd-ana" onClick={() => kurtar('yedek')}>Yedekten devam et ({kurtarma.yedek.gun}. gün)</button>}
              <button className="bd" onClick={() => kurtar('yeni')}>Yeni oyun başlat</button>
              <button className="bd bd-ince" onClick={() => useHayat.setState({ kurtarma: null })}>Vazgeç</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Hud() {
  const d = useHayat((s) => s.durum)!;
  const g = M.aktifGorev(d);
  const k = g ? d.gorevler[g.id] : null;
  return (
    <>
      <div className="bu-hud">
        <div className="bu-logo">BARBIE ÜNİ</div>
        <div className="bu-saat">{saatYaz(d.dakika)}</div>
        <div className="bu-gun">{d.gun}. gün · {gunAdi(d.gun)}{d.mod === 'demo' ? ' · DEMO' : ''}</div>
        <div className="bu-para"><span>₺ {d.para}</span><span>★ {d.puan}</span></div>
      </div>
      <div className="bu-gorev">
        {g && k ? (
          <>
            <div className="bu-gorev-ust">{saatYaz(g.saat)}–{saatYaz(g.bitis)} · {g.yerler.length > 1 ? 'Beş yemek noktasından biri' : YERLER[g.yerler[0]].kisa}{k.gecikti ? ' · GEÇ' : ''}</div>
            <div className="bu-gorev-baslik">{g.baslik}</div>
            <ul>{g.adimlar.map((a) => { const s = M.adimDurumu(d, g, a); return <li key={a.id} className={s.tamam ? 'ok' : ''}>{s.tamam ? '✓' : '○'} {a.metin}</li>; })}</ul>
            {g.liste && <div className="bu-liste">Liste: {g.liste.map((l) => `${l.adet} × ${urunBul(l.urun)?.ad ?? l.urun}`).join(', ')}</div>}
            {k.gecikti && <div className="bu-telafi">Telafi: {g.telafi}</div>}
          </>
        ) : (
          <>
            <div className="bu-gorev-ust">GÜN TAMAM</div>
            <div className="bu-gorev-baslik">Bütün görevler bitti</div>
            <ul><li>Odana dön, yatakta "Günü bitir"</li></ul>
          </>
        )}
        <div className="bu-gorev-ipucu"><kbd>J</kbd> plan · <kbd>Esc</kbd> mola</div>
      </div>
    </>
  );
}

function Istem() {
  const yakin = useHayat((s) => s.yakin);
  const mobil = useHayat((s) => s.mobil);
  if (!yakin) return null;
  return (
    <div className={`bu-istem ${yakin.kilit ? 'kilitli' : ''}`}>
      {yakin.kilit ? <>🔒 {yakin.etiket}<small>{yakin.kilit}</small></> : <>{!mobil && <kbd>E</kbd>}{yakin.etiket}</>}
    </div>
  );
}

function Bildirimler() {
  const b = useHayat((s) => s.bildirimler);
  return (
    <div className="bu-bildirimler">
      {b.map((x) => <div key={x.n} className={`bu-bildirim ${x.tur}`}>{x.metin}{x.satirlar && <ul>{x.satirlar.map((s) => <li key={s}>{s}</li>)}</ul>}</div>)}
    </div>
  );
}

function PanelYonlendirici() {
  const p = useHayat((s) => s.panel);
  if (!p) return null;
  switch (p.tur) {
    case 'dolap': return <GiydirmePaneli baslangic="giysi" />;
    case 'ayna': return <GiydirmePaneli baslangic="makyaj" />;
    case 'yatak': return <YatakPaneli />;
    case 'odev': return <OdevPaneli />;
    case 'prova': return <ProvaPaneli />;
    case 'ders': return <DersPaneli yer={p.yer} />;
    case 'kulup': return <KulupPaneli />;
    case 'raf': return <RafPaneli raf={p.raf} />;
    case 'kasa': return <KasaPaneli />;
    case 'yemek': return <YemekPaneli yer={p.yer} />;
    case 'gorevler': return <GorevlerPaneli />;
    case 'duraklat': return <DuraklatPaneli />;
    case 'sunum': return <SunumPaneli />;
    case 'okey': return <Okey101Paneli yer={p.yer} />;
    case 'ken': return <KenPaneli />;
    case 'parti': return <PartiPaneli />;
    case 'tatli': return <TatliPaneli />;
    case 'arac': return null;
  }
}

/** Dokunmatik: sol altta sanal kol, sağda kamera sürükleme, büyük E / J / koş düğmeleri */
function Dokunmatik() {
  const kol = useRef<HTMLDivElement>(null), top = useRef<HTMLDivElement>(null);
  const panel = useHayat((s) => s.panel);
  useEffect(() => {
    let kolId: number | null = null, bakId: number | null = null, bx = 0, by = 0;
    const merkez = () => { const r = kol.current!.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.width / 2] as const; };
    const bas = (e: TouchEvent) => {
      for (const t of Array.from(e.changedTouches)) {
        const el = t.target as HTMLElement;
        if (el.closest('.hp, .bu-dk-dugmeler')) continue;
        if (kol.current?.contains(el) && kolId === null) kolId = t.identifier;
        else if (bakId === null && t.clientX > window.innerWidth * 0.4) { bakId = t.identifier; bx = t.clientX; by = t.clientY; }
      }
    };
    const kay = (e: TouchEvent) => {
      for (const t of Array.from(e.changedTouches)) {
        if (t.identifier === kolId) {
          const [cx, cy, r] = merkez();
          let dx = (t.clientX - cx) / r, dy = (t.clientY - cy) / r; const u = Math.hypot(dx, dy); if (u > 1) { dx /= u; dy /= u; }
          sanal.x = dx; sanal.y = -dy;
          if (top.current) top.current.style.transform = `translate(${dx * r * 0.6}px, ${dy * r * 0.6}px)`;
        } else if (t.identifier === bakId) { fare.dx += (t.clientX - bx) * 1.6; fare.dy += (t.clientY - by) * 1.6; bx = t.clientX; by = t.clientY; fare.sonHareket = performance.now() / 1000; }
      }
    };
    const birak = (e: TouchEvent) => {
      for (const t of Array.from(e.changedTouches)) {
        if (t.identifier === kolId) { kolId = null; sanal.x = sanal.y = 0; if (top.current) top.current.style.transform = ''; }
        if (t.identifier === bakId) bakId = null;
      }
    };
    window.addEventListener('touchstart', bas, { passive: true });
    window.addEventListener('touchmove', kay, { passive: true });
    window.addEventListener('touchend', birak); window.addEventListener('touchcancel', birak);
    return () => { window.removeEventListener('touchstart', bas); window.removeEventListener('touchmove', kay); window.removeEventListener('touchend', birak); window.removeEventListener('touchcancel', birak); sanal.x = sanal.y = 0; };
  }, []);
  if (panel) return null;
  return (
    <>
      <div ref={kol} className="bu-kol"><div ref={top} className="bu-kol-top" /></div>
      <div className="bu-dk-dugmeler">
        <button className="bu-dk e" onTouchStart={(e) => { e.preventDefault(); sanal.e = true; }} onClick={() => (sanal.e = true)}>E</button>
        <button className="bu-dk" onTouchStart={(e) => { e.preventDefault(); sanal.kos = !sanal.kos; }} onClick={() => (sanal.kos = !sanal.kos)}>Koş</button>
        <button className="bu-dk" onTouchStart={(e) => { e.preventDefault(); panelAc({ tur: 'gorevler' }); }} onClick={() => panelAc({ tur: 'gorevler' })}>Plan</button>
        <button className="bu-dk" onTouchStart={(e) => { e.preventDefault(); useArayuz.getState().ayarla({ buyukHarita: !useArayuz.getState().buyukHarita }); }}>Harita</button>
        <button className="bu-dk" onTouchStart={(e) => { e.preventDefault(); aracDugmesi('araba'); }} onClick={() => aracDugmesi('araba')}>🚗</button>
        <button className="bu-dk" onTouchStart={(e) => { e.preventDefault(); aracDugmesi('bisiklet'); }} onClick={() => aracDugmesi('bisiklet')}>🚲</button>
        <button className="bu-dk" onTouchStart={(e) => { e.preventDefault(); panelAc({ tur: 'duraklat' }); }} onClick={() => panelAc({ tur: 'duraklat' })}>II</button>
      </div>
    </>
  );
}

/** Dokunmatik araç düğmesi: o tür araç yakındaysa bin/in, değilse çağır */
function aracDugmesi(tur: AracTuru) {
  const o = oyun.oyuncu, a = oyun.araba;
  if (oyun.arabada || (arac.tur === tur && Math.hypot(o.x - a.x, o.z - a.z) < 4.6)) { arabaGecis(); return; }
  aracCagir(tur);
}

function Tuslar() {
  useEffect(() => {
    const bas = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      const A = useArayuz.getState(), H = useHayat.getState();
      if (A.faz !== 'oyun' || !H.durum) return;
      if (e.code === 'Escape') {
        if (A.buyukHarita || A.foto) return;
        if (H.panel) panelKapat(); else panelAc({ tur: 'duraklat' });
      } else if (e.code === 'KeyJ') {
        if (H.panel?.tur === 'gorevler') panelKapat(); else if (!H.panel) panelAc({ tur: 'gorevler' });
      } else if ((e.code === 'KeyC' || e.code === 'KeyB') && !H.panel && !A.buyukHarita) {
        aracCagir(e.code === 'KeyC' ? 'araba' : 'bisiklet');
      }
    };
    window.addEventListener('keydown', bas);
    return () => window.removeEventListener('keydown', bas);
  }, []);
  return null;
}

function Perde() {
  const n = useHayat((s) => s.perde);
  if (!n) return null;
  return <div key={n} className="bu-gecis-perdesi" />;
}

export function HayatArayuzu() {
  const faz = useArayuz((s) => s.faz);
  const foto = useArayuz((s) => s.foto);
  const durum = useHayat((s) => s.durum);
  const mobil = useHayat((s) => s.mobil);
  useEffect(() => { document.body.classList.toggle('mobil', mobil); }, [mobil]);
  // konum da kayda girsin: sayfa kapanırken ve oyun sürerken birkaç saniyede bir
  useEffect(() => {
    const yaz = () => { if (useHayat.getState().durum && useArayuz.getState().faz === 'oyun') kaydet(); };
    const id = setInterval(yaz, 5000);
    window.addEventListener('pagehide', yaz);
    return () => { clearInterval(id); window.removeEventListener('pagehide', yaz); };
  }, []);
  return (
    <div className="bu-arayuz">
      <Tuslar />
      {faz === 'baslik' && <Menu />}
      {faz === 'oyun' && durum && !foto && (
        <>
          <Hud />
          <Istem />
          <PanelYonlendirici />
          {mobil && <Dokunmatik />}
        </>
      )}
      {faz !== 'baslik' && <Bildirimler />}
      <Perde />
    </div>
  );
}
