// Etkileşim panelleri: dolap, ayna, yatak, ödev, prova, ders, kulüp, market rafı, kasa, yemek, görev listesi, duraklat.
// Her düğme bir motor işlevini çağırır (src/hayat/mantik/motor.ts); hiçbir panel görevi kendisi tamamlamaz.
// Kod örnekleri yalnızca metin olarak gösterilir (React metni kaçışlar; HTML çalıştırılmaz).
import { useEffect, useState, type ReactNode } from 'react';
import * as M from '../mantik/motor';
import { useHayat, uygula, degistir, panelKapat, bildir, kaydet, durumAl } from '../depo';
import { URUNLER, RAF_ADI, urunBul, type Urun } from '../../icerik/barbie/market';
import { yemekYeriBul } from '../../icerik/barbie/yemekYerleri';
import { ODEV_SORULARI } from '../../icerik/barbie/odevSorulari';
import { KULUP_HAVUZU } from '../../icerik/barbie/gunSablonlari';
import { SUNUM_SLAYTLARI } from '../../icerik/barbie/sunum';
import { dersIcerigi } from '../../icerik/barbie/dersIcerikleri';
import { YERLER, YEMEK_YERLERI, type YerId } from '../../icerik/barbie/yerler';
import { saatYaz, gunAdi, SUNUM_GUNU } from '../../icerik/barbie/takvim';
import { eksikParcalar, kombinTamam } from '../mantik/kombin';
import type { PlanGorevi } from '../mantik/plan';
import { yatagaOtur } from '../baslat';
import { TEZGAHLAR, YEMEK_KONUMU, tezgahMasasi, tezgahYonu } from '../dunya/noktalar';
import { IC_MEKANLAR } from '../mekan';
import { icNokta, pozla } from '../sahne';
import { oyun, useArayuz } from '../../durum';
import { yuk } from '../../arazi';
import { mekanDurumu } from '../mekan';

export function Kabuk({ baslik, ust, sinif = '', children, alt }: { baslik: string; ust?: string; sinif?: string; children: ReactNode; alt?: ReactNode }) {
  return (
    <div className={`hp ${sinif}`} onPointerDown={(e) => e.stopPropagation()}>
      <div className="hp-bas">
        <div>{ust && <div className="hp-ust">{ust}</div>}<h2>{baslik}</h2></div>
        <button className="hp-kapat" onClick={panelKapat} aria-label="Kapat (Esc)">✕</button>
      </div>
      <div className="hp-govde">{children}</div>
      {alt && <div className="hp-alt">{alt}</div>}
    </div>
  );
}
const useDurum = () => useHayat((s) => s.durum)!;
const aktifTur = (d: M.OyunDurumu, ...t: PlanGorevi['tur'][]) => { const g = M.aktifGorev(d); return g && t.includes(g.tur) ? g : null; };

/** Aktif görevin kıyafet ve makyaj şartı: sağlanıyor mu, eksik ne */
export function GorevSarti({ d }: { d: M.OyunDurumu }) {
  const g = M.aktifGorev(d);
  if (!g) return null;
  const satirlar = g.adimlar.filter((a) => a.tip === 'kiyafet' || a.tip === 'makyaj' || a.tip === 'makyajYok').map((a) => ({ a, ...M.adimDurumu(d, g, a) }));
  if (!satirlar.length) return <div className="hp-not">Aktif görevin ({g.baslik}) kıyafet ya da makyaj şartı yok; istediğini giyebilirsin.</div>;
  return (
    <div className="sart">
      <b>{g.baslik}</b>
      {satirlar.map(({ a, tamam, neden }) => <div key={a.id} className={tamam ? 'ok' : 'yok'}>{tamam ? '✓' : '✗'} {a.metin}{!tamam && neden ? ` — ${neden}` : ''}</div>)}
    </div>
  );
}
export function HazirimDugmesi({ d }: { d: M.OyunDurumu }) {
  const tamam = kombinTamam(d.kiyafet);
  const eksik = eksikParcalar(d.kiyafet);
  return (
    <div className="hazirim">
      {!tamam && <span className="hp-uyari">Eksik: {eksik.join(', ')}</span>}
      <button className="bd bd-ana" disabled={!tamam} title={tamam ? '' : `Önce giy: ${eksik.join(', ')}`} onClick={() => { const s = uygula(M.hazirim(durumAl())); if (s.tamam) panelKapat(); }}>Hazırım</button>
    </div>
  );
}

// Dolap ve ayna: sürükle-bırak giydirme ekranı (Giydirme.tsx)

// ------------------------------------------------------------------ yatak
export function YatakPaneli() {
  const d = useDurum();
  const zorunlu = d.plan.gorevler.length, biten = d.plan.gorevler.filter((g) => d.gorevler[g.id].durum === 'tamamlandi').length;
  const dinlenGorevi = aktifTur(d, 'dinlen');
  return (
    <Kabuk ust="MAVİ YURT · YATAK" baslik={`${d.gun}. gün · ${saatYaz(d.dakika)}`}>
      <p>Bugünün zorunlu görevleri: <b>{biten}/{zorunlu}</b></p>
      <div className="dugmeler">
        <button className="bd" onClick={() => {
          let x = M.zamanIlerle(durumAl(), 60);
          degistir(x, true);
          if (dinlenGorevi) { uygula(M.olay(x, 'dinlendi', 'maviYurt', `dinlen:${dinlenGorevi.id}`)); x = durumAl(); }
          else bildir('Bir saat dinlendin. (Dinlenme görevi şu an aktif değil.)');
          panelKapat();
        }}>Dinlen (1 saat)</button>
        <button className="bd bd-ana" disabled={!M.tumZorunlularBitti(d)} title={M.tumZorunlularBitti(d) ? '' : 'Önce zorunlu görevleri bitir'} onClick={() => {
          const s = uygula(M.gunuBitir(durumAl()), true);
          if (s.hata) { bildir(s.hata, 'hata', s.eksikler); return; }
          panelKapat();
          yatagaOtur();
          useArayuz.getState().ayarla({ gece: false });
          useArayuz.getState().afisGoster({ tur: 'basla', ust: 'YENİ GÜN', baslik: `${s.durum.gun}. gün · ${gunAdi(s.durum.gun)}`, alt: `${s.durum.plan.sablonAdi} · harçlık yattı` }, 4500);
          kaydet();
        }}>Günü bitir ve uyu</button>
      </div>
      {!M.tumZorunlularBitti(d) && <div className="hp-not">Günü bitirmek için önce kalan zorunlu görevleri tamamla. Geç kalınan görevlerin telafisi her zaman açık.</div>}
    </Kabuk>
  );
}

// ------------------------------------------------------------------ HTML ödevi (dizüstü)
export function OdevPaneli() {
  const d = useDurum();
  const [cevap, setCevap] = useState<null | { soru: string; secim: number; dogru: boolean; aciklama: string }>(null);
  const o = d.odev;
  if (!o) {
    // son doğru cevap görevi bitirir: açıklama yine gösterilir
    return (
      <Kabuk ust="DİZÜSTÜ · HTML ÖDEVİ" baslik={cevap?.dogru ? 'Ödev tamam!' : 'HTML ödevi'} sinif="hp-laptop">
        {cevap?.dogru ? <div className="geri-bildirim dogru">✓ Doğru! {cevap.aciklama}</div> : <p>Ödev tamamlandı ya da şu an aktif değil.</p>}
        <button className="bd bd-ana" onClick={panelKapat}>{cevap?.dogru ? 'Bitir' : 'Kapat'}</button>
      </Kabuk>
    );
  }
  const siradaki = o.sorular.find((id) => !o.cozulen.includes(id));
  const soruId = cevap && !cevap.dogru ? cevap.soru : cevap?.dogru ? cevap.soru : siradaki;
  const s = ODEV_SORULARI.find((x) => x.id === soruId);
  return (
    <Kabuk ust="DİZÜSTÜ · HTML ÖDEVİ" baslik={`Soru ${Math.min(3, o.cozulen.length + (cevap?.dogru ? 0 : 1))} / 3`} sinif="hp-laptop">
      {!s ? <p>Bütün sorular çözüldü.</p> : (
        <>
          <div className="konu">{s.konu}</div>
          <p className="soru">{s.soru}</p>
          {s.kod && <pre className="kod">{s.kod}</pre>}
          <div className="secim-listesi">
            {s.secenekler.map((sec, i) => {
              const bu = cevap?.soru === s.id && cevap.secim === i;
              return <button key={i} className={`secim ${bu ? (cevap!.dogru ? 'dogru' : 'yanlis') : ''}`} disabled={!!cevap?.dogru} onClick={() => {
                const r = M.odevCevapla(durumAl(), s.id, i);
                uygula(r, true);
                setCevap({ soru: s.id, secim: i, dogru: r.dogru, aciklama: r.aciklama });
              }}><span>{'ABCD'[i]}</span><code>{sec}</code></button>;
            })}
          </div>
          {cevap && <div className={`geri-bildirim ${cevap.dogru ? 'dogru' : 'yanlis'}`}>{cevap.dogru ? '✓ Doğru! ' : '✗ Yanlış. '}{cevap.aciklama}{!cevap.dogru && ' Yeniden dene.'}</div>}
          {cevap?.dogru && <button className="bd bd-ana" onClick={() => { setCevap(null); if (!durumAl().odev) panelKapat(); }}>{durumAl().odev ? 'Sonraki soru' : 'Bitir'}</button>}
        </>
      )}
    </Kabuk>
  );
}

// ------------------------------------------------------------------ prova
export function ProvaPaneli() {
  const [i, setI] = useState(0);
  const g = aktifTur(useDurum(), 'prova');
  const s = SUNUM_SLAYTLARI[i], son = i === SUNUM_SLAYTLARI.length - 1;
  return (
    <Kabuk ust="DİZÜSTÜ · SUNUM PROVASI" baslik={`Slayt ${i + 1} / ${SUNUM_SLAYTLARI.length}`} sinif="hp-laptop">
      <div key={i} className="slayt" style={{ background: `linear-gradient(135deg, #fff8fb, ${s.renk})` }}><h3>{s.baslik}</h3>{s.metin.map((m) => <p key={m}>{m}</p>)}</div>
      <div className="dugmeler">
        <button className="bd" disabled={i === 0} onClick={() => setI(i - 1)}>Önceki</button>
        {!son ? <button className="bd bd-ana" onClick={() => setI(i + 1)}>Sonraki slayt</button>
          : <button className="bd bd-ana" disabled={!g} onClick={() => { const r = uygula(M.olay(durumAl(), 'provaBitti', 'maviYurt', `prova:${g!.id}`)); if (!r.hata) panelKapat(); }}>Provayı bitir</button>}
      </div>
    </Kabuk>
  );
}

// ------------------------------------------------------------------ ders
export function DersPaneli({ yer }: { yer: YerId }) {
  const d = useDurum();
  const g = aktifTur(d, 'ders');
  const [slayt, setSlayt] = useState(0);
  const [faz, setFaz] = useState<'dinle' | 'not' | 'soru' | 'bitti'>('dinle');
  const [harf, setHarf] = useState(0);
  const [secim, setSecim] = useState<number[]>([]);
  const [ipucu, setIpucu] = useState<string | null>(null);
  const [defter, setDefter] = useState<string[]>([]);
  const [soruCevap, setSoruCevap] = useState<number | null>(null);
  const ic = g?.ders ? dersIcerigi(g.ders.kod) : null;
  const sl = ic?.slaytlar[Math.min(slayt, (ic?.slaytlar.length ?? 1) - 1)];
  useEffect(() => { useHayat.setState({ dersSlayt: slayt }); return () => useHayat.setState({ dersSlayt: -1 }); }, [slayt]);
  useEffect(() => {
    if (faz !== 'dinle' || !sl) return;
    setHarf(0);
    const t = setInterval(() => setHarf((h) => { if (h >= sl.hoca.length) { clearInterval(t); return h; } return h + 2; }), 28);
    return () => clearInterval(t);
  }, [faz, slayt]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!g || !g.ders || !ic || !sl) return <Kabuk baslik="Ders"><p>Şu an bu sınıfta dersin yok.</p></Kabuk>;
  const erken = d.dakika < g.saat - 5, gec = d.gorevler[g.id].gecikti;
  const adimDk = gec ? 5 : Math.max(5, Math.round((g.bitis - g.saat) / (ic.slaytlar.length + 1)));
  const notYaz = () => {
    const dogrular = sl.notlar.map((n, i) => (n.dogru ? i : -1)).filter((i) => i >= 0);
    const tamam = secim.length === 2 && secim.every((i) => dogrular.includes(i));
    if (!tamam) { setIpucu(secim.length !== 2 ? 'İki not seç.' : `İpucu: ${sl.ipucu}`); return; }
    setDefter((x) => [...x, `${sl.baslik}: ${secim.map((i) => sl.notlar[i].metin).join(' · ')}`]);
    setIpucu(null); setSecim([]);
    degistir(M.zamanIlerle(durumAl(), adimDk));
    if (slayt + 1 < ic.slaytlar.length) { setSlayt(slayt + 1); setFaz('dinle'); } else setFaz('soru');
  };
  return (
    <Kabuk ust={`${YERLER[yer].ad}${g.ders.kod === SUNUM_GUNU.dersKodu ? ` · ${SUNUM_GUNU.derslik}` : ''} · ${g.ders.kod}`} baslik={g.ders.ad} sinif="hp-genis">
      {erken ? (
        <><p>Ders {saatYaz(g.saat)}'de başlıyor; şu an {saatYaz(d.dakika)}. Sırada bekleyebilirsin.</p>
          <button className="bd bd-ana" onClick={() => degistir(M.bekle(durumAl(), g.saat), true)}>Ders saatine kadar bekle</button></>
      ) : (
        <div className="ders">
          <div className="ders-sol">
            {gec && <div className="hp-uyari">Geç kaldın: {g.telafi}</div>}
            <div className="ders-ust">Konu: <b>{ic.konu}</b> · Slayt {Math.min(slayt + 1, ic.slaytlar.length)}/{ic.slaytlar.length}</div>
            {faz !== 'soru' && faz !== 'bitti' && (
              <div className="ders-slayt">
                <h3>{sl.baslik}</h3>
                <ul>{sl.maddeler.map((m) => <li key={m}>{m}</li>)}</ul>
              </div>
            )}
            {faz === 'dinle' && (
              <>
                <div className="ders-hoca"><b>Hoca:</b> “{sl.hoca.slice(0, harf)}{harf < sl.hoca.length ? '▍' : ''}”</div>
                <button className="bd bd-ana" disabled={harf < sl.hoca.length} onClick={() => { setFaz('not'); setSecim([]); setIpucu(null); }}>{harf < sl.hoca.length ? 'Dinliyorsun…' : 'Not almaya geç'}</button>
              </>
            )}
            {faz === 'not' && (
              <>
                <p><b>Defterine yazmaya değer iki notu seç:</b></p>
                <div className="ders-notlar">{sl.notlar.map((n, i) => (
                  <button key={i} className={`bd bd-ince ${secim.includes(i) ? 'secili' : ''}`} onClick={() => setSecim((x) => (x.includes(i) ? x.filter((y) => y !== i) : x.length >= 2 ? [x[1], i] : [...x, i]))}>{n.metin}</button>
                ))}</div>
                {ipucu && <div className="hp-uyari">{ipucu}</div>}
                <div className="dugmeler">
                  <button className="bd bd-ana" disabled={secim.length !== 2} onClick={notYaz}>Defterime yaz</button>
                  <button className="bd bd-ince" onClick={() => setFaz('dinle')}>Hocayı tekrar dinle</button>
                </div>
              </>
            )}
            {faz === 'soru' && (
              <>
                <p><b>Ders sonu sorusu:</b> {ic.soru.metin}</p>
                <div className="dugmeler">{ic.soru.secenekler.map((sc, i) => <button key={i} className={`bd ${soruCevap === i ? (i === ic.soru.dogru ? 'secili' : '') : ''}`} onClick={() => { setSoruCevap(i); if (i === ic.soru.dogru) setFaz('bitti'); }}>{sc}</button>)}</div>
                {soruCevap !== null && soruCevap !== ic.soru.dogru && <div className="hp-uyari">Olmadı. Defterine bak ve yeniden dene.</div>}
              </>
            )}
            {faz === 'bitti' && (
              <>
                <p className="ok">✓ Doğru! {ic.soru.aciklama}</p>
                <button className="bd bd-ana" onClick={() => { degistir(M.zamanIlerle(durumAl(), 5)); const r = uygula(M.olay(durumAl(), 'dersKatildi', yer, `ders:${g.id}`)); if (!r.hata) panelKapat(); }}>Dersi bitir</button>
              </>
            )}
          </div>
          <div className="ders-defter">
            <b>📓 Defterim</b>
            {defter.length ? <ol>{defter.map((n) => <li key={n}>{n}</li>)}</ol> : <small>Henüz not yok. Hocayı dinle, sonra önemli iki noktayı yaz.</small>}
          </div>
        </div>
      )}
    </Kabuk>
  );
}

// ------------------------------------------------------------------ kulüp
export function KulupPaneli() {
  const d = useDurum();
  const g = aktifTur(d, 'kulup');
  const [oylar, setOylar] = useState<Record<number, number>>({});
  const c = KULUP_HAVUZU.find((k) => k.ad === g?.kulup?.ad);
  if (!g || !c) return <Kabuk baslik="Kulüp masası"><p>Şu an toplantı yok.</p></Kabuk>;
  const hepsi = c.sorular.every((_, i) => oylar[i] !== undefined);
  return (
    <Kabuk ust="KAHVE DÜNYASI · KULÜP MASASI" baslik={c.ad}>
      <p>Gündem: <b>{c.konu}</b>{d.gorevler[g.id].gecikti ? ' (toplantıyı kaçırdın; notları okuyup oyunu yine verebilirsin)' : ''}</p>
      {c.sorular.map((s, i) => (
        <div key={i} className="oylama"><b>{s.soru}</b>
          <div className="dugmeler">{s.secenekler.map((sec, j) => <button key={j} className={`bd bd-ince ${oylar[i] === j ? 'secili' : ''}`} onClick={() => setOylar((o) => ({ ...o, [i]: j }))}>{sec}</button>)}</div>
        </div>
      ))}
      <button className="bd bd-ana" disabled={!hepsi} title={hepsi ? '' : 'Önce iki oylamayı da yap'} onClick={() => {
        degistir(M.zamanIlerle(durumAl(), 30));
        const r = uygula(M.olay(durumAl(), 'kulupTamam', 'kulupOdasi', `kulup:${g.id}`));
        if (!r.hata) panelKapat();
      }}>Oylarımı ver, toplantıyı bitir</button>
    </Kabuk>
  );
}

// ------------------------------------------------------------------ market
function AlisverisListesi({ d }: { d: M.OyunDurumu }) {
  const g = d.plan.gorevler.find((x) => x.tur === 'alisveris');
  if (!g?.liste) return <div className="hp-not">Bugün alışveriş listen yok; istersen yine alışveriş yapabilirsin.</div>;
  const alinan = d.gorevAlimlari[g.id] ?? {};
  const durum = d.gorevler[g.id].durum;
  return (
    <div className="liste">
      <b>Alışveriş listesi {durum === 'kilitli' ? '(görev henüz kilitli: bu ödeme göreve sayılmaz)' : durum === 'tamamlandi' ? '(tamamlandı)' : ''}</b>
      {g.liste.map((l) => { const u = urunBul(l.urun)!; const odendi = alinan[l.urun] ?? 0, sepette = d.sepet[l.urun] ?? 0; return (
        <div key={l.urun} className={odendi >= l.adet ? 'ok' : ''}>{odendi >= l.adet ? '✓' : '○'} {l.adet} × {u.ad} <small>({u.fiyat} TL · sepette {sepette}, ödenen {odendi})</small></div>
      ); })}
    </div>
  );
}
export function RafPaneli({ raf }: { raf: Urun['raf'] }) {
  const d = useDurum();
  return (
    <Kabuk ust="BARBIE ÜNİ MARKET" baslik={RAF_ADI[raf]}>
      <div className="urunler">
        {URUNLER.filter((u) => u.raf === raf).map((u) => (
          <div key={u.id} className="urun">
            <b>{u.ad}</b><small>{u.birim} · {u.fiyat} TL</small>
            <div className="adet"><button className="bd bd-ince" disabled={!d.sepet[u.id]} onClick={() => uygula(M.sepeteEkle(durumAl(), u.id, -1))}>−</button><span>{d.sepet[u.id] ?? 0}</span><button className="bd bd-ince" onClick={() => uygula(M.sepeteEkle(durumAl(), u.id, 1))}>+</button></div>
          </div>
        ))}
      </div>
      <p>Sepet: <b>{M.sepetTutari(d.sepet)} TL</b> · Bütçe: <b>{d.para} TL</b> <small>(Sepetteki ürünler kasada ödenene kadar senin değil.)</small></p>
      <AlisverisListesi d={d} />
      <div className="hp-not">Fiyatlar oyun içi örnektir.</div>
    </Kabuk>
  );
}
export function KasaPaneli() {
  const d = useDurum();
  const [bekle, setBekle] = useState(false);
  const tutar = M.sepetTutari(d.sepet), destek = M.destekGerekli(d);
  const g = d.plan.gorevler.find((x) => x.tur === 'alisveris');
  const iadeEdilebilir = d.sonFis ? Object.entries(d.sonFis.urunler).filter(([u, a]) => a > 0 && (d.envanter[u] ?? 0) > 0 && !(g?.liste?.some((l) => l.urun === u) && (d.gorevAlimlari[g.id]?.[u] ?? 0) <= (g.liste.find((l) => l.urun === u)?.adet ?? 0))) : [];
  return (
    <Kabuk ust="BARBIE ÜNİ MARKET" baslik="Kasa">
      {Object.keys(d.sepet).length ? (
        <table className="fis"><tbody>
          {Object.entries(d.sepet).map(([u, a]) => <tr key={u}><td>{urunBul(u)!.ad}</td><td>{a} ×</td><td>{urunBul(u)!.fiyat * a} TL</td><td><button className="bd bd-ince" onClick={() => uygula(M.sepeteEkle(durumAl(), u, -1))}>−</button></td></tr>)}
          <tr className="toplam"><td>Toplam</td><td /><td>{tutar} TL</td><td /></tr>
        </tbody></table>
      ) : <p>Sepetin boş. Raflardan ürün seç.</p>}
      <p>Bütçe: <b>{d.para} TL</b>{tutar > d.para && <span className="hp-uyari"> Sepet bütçeyi aşıyor.</span>}</p>
      <div className="dugmeler">
        <button className="bd bd-ana" disabled={!tutar || bekle} onClick={() => { setBekle(true); uygula(M.odemeYap(durumAl(), `${d.gun}-${Date.now()}`)); setTimeout(() => setBekle(false), 400); }}>Öde</button>
        {destek > 0 && <button className="bd" disabled={d.destekGunu === d.gun} onClick={() => uygula(M.destekAl(durumAl()))}>Öğrenci desteği al (+{destek} TL)</button>}
      </div>
      {!!iadeEdilebilir.length && <div className="liste"><b>Son fişten iade (listede olmayan fazlalar)</b>{iadeEdilebilir.map(([u]) => <div key={u}>{urunBul(u)!.ad} <button className="bd bd-ince" onClick={() => uygula(M.iadeEt(durumAl(), u))}>İade et (+{urunBul(u)!.fiyat} TL)</button></div>)}</div>}
      <AlisverisListesi d={d} />
      {!!Object.keys(d.envanter).length && <div className="hp-not">Çantanda: {Object.entries(d.envanter).filter(([, a]) => a > 0).map(([u, a]) => `${a} × ${urunBul(u)?.ad}`).join(', ')}</div>}
    </Kabuk>
  );
}

// ------------------------------------------------------------------ yemek
export function YemekPaneli({ yer }: { yer: YerId }) {
  const d = useDurum();
  const y = yemekYeriBul(yer)!;
  const [secili, setSecili] = useState<string[]>([]);
  const tutar = secili.reduce((t, id) => t + (y.menu.find((m) => m.id === id)?.fiyat ?? 0), 0);
  const s = d.siparis;
  const buradaSiparis = s && s.yer === yer && s.odendi && !s.yendi;
  const g = aktifTur(d, 'yemek');
  return (
    <Kabuk ust={`${y.ad} · ${YERLER[yer].aciklama}`} baslik={y.slogan}>
      {buradaSiparis ? (
        <>
          <p>Siparişin hazır: <b>{s!.kalemler.map((k) => y.menu.find((m) => m.id === k)?.ad).join(', ')}</b> ({s!.tutar} TL ödendi).</p>
          <button className="bd bd-ana" onClick={() => {
            const t = TEZGAHLAR.find((x) => x.yer === yer), ik = YEMEK_KONUMU[yer];
            if (t?.masaYok) {
              // masasız tezgâh (Bado): tezgâhın önünde ayakta ye
              const yon = tezgahYonu(t);
              pozla(t.nokta[0] + Math.sin(yon) * 0.6, t.nokta[1] + Math.cos(yon) * 0.6, yon + Math.PI, 'idle');
              oyun.oyuncu.zy = yuk(oyun.oyuncu.x, oyun.oyuncu.z);
            } else if (t) {
              const [mx, mz] = tezgahMasasi(t), yon = tezgahYonu(t);
              const sx = Math.cos(yon), sz = -Math.sin(yon);
              pozla(mx - sx * 0.75, mz - sz * 0.75, Math.atan2(sx, sz), 'sit');
              oyun.oyuncu.zy = yuk(oyun.oyuncu.x, oyun.oyuncu.z);
            } else if (ik && mekanDurumu.mekan === ik.mekan) {
              const c = IC_MEKANLAR[ik.mekan].capalar[ik.masa]; const [x, z] = icNokta(ik.mekan, c);
              pozla(x, z, c.yon, ik.masa === 'tezgah' ? 'idle' : 'sit');
            }
            const r = uygula(M.yemekYe(durumAl()));
            if (!r.hata) { panelKapat(); setTimeout(() => { if (oyun.oyuncu.anim === 'sit') oyun.oyuncu.anim = 'idle'; }, 2500); }
          }}>{TEZGAHLAR.find((x) => x.yer === yer)?.masaYok ? 'Tezgâhta ayakta ye' : 'Masaya otur ve ye'}</button>
        </>
      ) : (
        <>
          <div className="menu">
            {y.menu.map((m) => (
              <label key={m.id} className={secili.includes(m.id) ? 'secili' : ''}>
                <input type="checkbox" checked={secili.includes(m.id)} onChange={() => setSecili(secili.includes(m.id) ? secili.filter((x) => x !== m.id) : [...secili, m.id])} />
                <span>{m.ad}{m.ana ? ' ★' : ''}</span><b>{m.fiyat} TL</b>
              </label>
            ))}
          </div>
          <p>Toplam: <b>{tutar} TL</b> · Bütçe: <b>{d.para} TL</b> {YEMEK_YERLERI.includes(yer) ? <small>★ ana yemek: doymak için en az bir tane.</small> : <small>İkram noktası: yemek görevine sayılmaz.</small>}</p>
          {s && s.odendi && !s.yendi && s.yer !== yer && <div className="hp-uyari">{yemekYeriBul(s.yer)?.ad}'da ödenmiş siparişin bekliyor.</div>}
          {!g && YEMEK_YERLERI.includes(yer) && <div className="hp-not">Yemek görevi şu an aktif değil; yine de yiyebilirsin ama göreve sayılmaz.</div>}
          <div className="dugmeler">
            <button className="bd bd-ana" disabled={!secili.length} onClick={() => { const r = uygula(M.siparisVer(durumAl(), yer, secili, `${d.gun}-${yer}-${Date.now()}`)); if (!r.hata) setSecili([]); }}>Sipariş ver ve öde</button>
            {M.destekGerekli(d) > 0 && <button className="bd" disabled={d.destekGunu === d.gun} onClick={() => uygula(M.destekAl(durumAl()))}>Öğrenci desteği (+{M.destekGerekli(d)} TL)</button>}
          </div>
          <div className="hp-not">Menü ve fiyatlar oyun için örnektir; işletmenin gerçek menüsü ya da konumu değildir.</div>
        </>
      )}
    </Kabuk>
  );
}

// ------------------------------------------------------------------ görev listesi ve takvim (J)
const DURUM_ADI = { kilitli: 'kilitli', aktif: 'aktif', tamamlandi: 'tamamlandı' } as const;
export function GorevlerPaneli() {
  const d = useDurum();
  return (
    <Kabuk ust={`${d.gun}. GÜN · ${gunAdi(d.gun).toLocaleUpperCase('tr')} · ${d.plan.sablonAdi.toLocaleUpperCase('tr')}`} baslik="Bugünün planı" sinif="hp-genis">
      <div className="takvim">{Array.from({ length: 7 }, (_, i) => d.gun - (d.gun - 1) % 7 + i).map((g) => <div key={g} className={`${g === d.gun ? 'bugun' : ''} ${g < d.gun ? 'gecti' : ''}`}><small>{gunAdi(g).slice(0, 3)}</small><b>{g}</b>{g === SUNUM_GUNU.gun && <i>Sunum</i>}</div>)}</div>
      <div className="plan">
        {d.plan.gorevler.map((g) => {
          const k = d.gorevler[g.id];
          return (
            <div key={g.id} className={`plan-gorev ${k.durum}`}>
              <div className="pg-ust"><span className="saat">{saatYaz(g.saat)}–{saatYaz(g.bitis)}</span><b>{g.baslik}</b><span className={`cip-d ${k.durum}`}>{DURUM_ADI[k.durum]}{k.gecikti ? ' · geç' : ''}</span></div>
              <div className="pg-yer">{M.gorevOzeti(d, g)} · {g.aciklama}</div>
              <ul>{g.adimlar.map((a) => { const s = M.adimDurumu(d, g, a); return <li key={a.id} className={s.tamam ? 'ok' : ''}>{s.tamam ? '✓' : '○'} {a.metin}</li>; })}</ul>
              {k.durum === 'aktif' && k.gecikti && <div className="hp-uyari">Telafi: {g.telafi}</div>}
            </div>
          );
        })}
      </div>
      <div className="hp-not">Bütçe {d.para} TL · puan {d.puan} · Son hareketler: {d.hareketler.slice(-4).reverse().map((h) => `${h.aciklama} ${h.tutar > 0 ? '+' : ''}${h.tutar}`).join(' · ')}</div>
    </Kabuk>
  );
}

export function DuraklatPaneli() {
  return (
    <Kabuk ust="DURAKLATILDI" baslik="Mola">
      <p>Saat durdu. Oyun her değişiklikte kendiliğinden kaydedilir.</p>
      <div className="dugmeler dikey">
        <button className="bd bd-ana" onClick={panelKapat}>Devam et</button>
        <button className="bd" onClick={() => useArayuz.getState().ayarla({ yardim: true })}>Tuşları göster</button>
        <button className="bd" onClick={() => { kaydet(); panelKapat(); mekanDurumu.mekan = 'kampus'; useHayat.setState({ durum: null }); useArayuz.getState().ayarla({ faz: 'baslik', gece: false }); }}>Kaydet ve ana menüye dön</button>
      </div>
    </Kabuk>
  );
}
