// MISY2213-L sunumu: kürsüde slaytlar ilerler, projeksiyon perdesi aynı slaytı gösterir, karakter
// her slaytta el hareketi yapar. Son slaytta görev olayı işlenir; kıyafet şartı sağlanmıyorsa (örn. pijama)
// sunum başlamaz ve eksik açıkça yazılır.
import { useEffect, useState } from 'react';
import * as M from '../mantik/motor';
import { useHayat, uygula, panelKapat, durumAl, degistir } from '../depo';
import { SUNUM_SLAYTLARI } from '../../icerik/barbie/sunum';
import { SUNUM_GUNU, saatYaz } from '../../icerik/barbie/takvim';
import { oyun } from '../../durum';
import { Kabuk } from './Paneller';

const HAREKETLER = ['interact-right', 'emote-yes', 'interact-left', 'idle'];
export function SunumPaneli() {
  const d = useHayat((s) => s.durum)!;
  const slayt = useHayat((s) => s.sunumSlayt);
  const [basladi, setBasladi] = useState(false);
  const g = M.aktifGorev(d);
  const kiyafetEksik = g ? M.eksikAdimlar(d, g).filter((x) => x.a.tip === 'kiyafet').map((x) => `${x.a.metin}: ${x.neden}`) : [];
  useEffect(() => () => { useHayat.setState({ sunumSlayt: 0 }); oyun.oyuncu.anim = 'idle'; }, []);
  useEffect(() => {
    if (!basladi) return;
    oyun.oyuncu.anim = HAREKETLER[slayt % HAREKETLER.length];
    const t = setTimeout(() => { if (oyun.oyuncu.anim !== 'idle') oyun.oyuncu.anim = 'idle'; }, 1400);
    return () => clearTimeout(t);
  }, [slayt, basladi]);
  const s = SUNUM_SLAYTLARI[slayt], son = slayt === SUNUM_SLAYTLARI.length - 1;
  return (
    <Kabuk ust={`${SUNUM_GUNU.dersKodu} · ${SUNUM_GUNU.dersAdi}`} baslik={basladi ? `Slayt ${slayt + 1} / ${SUNUM_SLAYTLARI.length}` : 'Sunum'} sinif="hp-serit">
      {!basladi ? (
        <>
          <p>Projeksiyonda açılış slaytı hazır: <b>{SUNUM_GUNU.proje}</b>.</p>
          {kiyafetEksik.length > 0 && <div className="hp-uyari">Sunum başlayamaz: {kiyafetEksik.join('; ')}. Mavi Yurt'taki dolaptan sunum kombinini giy.</div>}
          {g?.tur === 'sunum' && d.dakika < g.saat - 5 ? (
            <><p>Sunum saati {saatYaz(g.saat)}; şu an {saatYaz(d.dakika)}. Sınıf dolana kadar bekleyebilirsin.</p>
              <button className="bd bd-ana" onClick={() => degistir(M.bekle(durumAl(), g.saat), true)}>Sunum saatine kadar bekle</button></>
          ) : (
            <button className="bd bd-ana" disabled={!g || g.tur !== 'sunum' || kiyafetEksik.length > 0} onClick={() => { setBasladi(true); useHayat.setState({ sunumSlayt: 0 }); }}>Sunumu başlat</button>
          )}
        </>
      ) : (
        <div className="sunum-satir">
          <div key={slayt} className="slayt kucuk" style={{ background: `linear-gradient(135deg, #fff8fb, ${s.renk})` }}><h3>{s.baslik}</h3>{s.metin.map((m) => <p key={m}>{m}</p>)}</div>
          <div className="dugmeler dikey">
            {!son ? <button className="bd bd-ana" onClick={() => useHayat.setState({ sunumSlayt: slayt + 1 })}>Sonraki slayt ▶</button>
              : <button className="bd bd-ana" onClick={() => { const r = uygula(M.olay(durumAl(), 'sunumBitti', SUNUM_GUNU.sinif, `sunum:${g?.id}`)); if (r.tamam) { oyun.oyuncu.anim = 'emote-yes'; setTimeout(panelKapat, 1600); } }}>Sunumu bitir ve selamla</button>}
            <button className="bd bd-ince" disabled={slayt === 0} onClick={() => useHayat.setState({ sunumSlayt: slayt - 1 })}>◀ Önceki</button>
          </div>
        </div>
      )}
    </Kabuk>
  );
}
