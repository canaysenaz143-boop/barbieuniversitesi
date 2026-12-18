// 101 Okey masası: 1 oyuncu + 3 bot, tek el. Taşa dokun/tıkla ile seç, sürükle-bırak ile ıstakada sırala
// ya da atma alanına bırak; düğmelerle çek, per kur, aç, işle, at. Bütün hamleler motor kurallarından geçer
// (src/hayat/mantik/okey/). Botlar yalnızca kendi ellerini ve masayı görür.
// Yeniden başlatma politikası: süren el oturum boyunca saklanır (masadan kalkıp geri gelince sürer);
// sayfa yenilenirse ya da el bitip "Masadan kalk" denirse yeni el dağıtılır.
import { useEffect, useMemo, useRef, useState } from 'react';
import * as O from '../mantik/okey/motor';
import { botTuru } from '../mantik/okey/bot';
import { enIyiPerler } from '../mantik/okey/bulucu';
import { perDegerlendir, acilisDenetle, ACILIS_ESIGI } from '../mantik/okey/kurallar';
import { tas, jokerMi, etkin, RENK_KODU, RENK_ADI, type Deger } from '../mantik/okey/taslar';
import { metinTohum } from '../mantik/rastgele';
import * as M from '../mantik/motor';
import { useHayat, uygula, bildir, panelKapat, durumAl } from '../depo';
import { Kabuk } from './Paneller';
import type { YerId } from '../../icerik/barbie/yerler';

function Tas({ id, okey, secili, bekliyor, kucuk, yeni, onClick, onDoubleClick, surukle, birak }: { id: number; okey: Deger; secili?: boolean; bekliyor?: boolean; kucuk?: boolean; yeni?: boolean; onClick?: () => void; onDoubleClick?: () => void; surukle?: boolean; birak?: (kaynak: number) => void }) {
  const t = tas(id), joker = jokerMi(id, okey);
  const ortak = {
    className: `tas ${secili ? 'secili' : ''} ${bekliyor ? 'bekliyor' : ''} ${kucuk ? 'kucuk' : ''} ${joker ? 'joker' : ''} ${yeni ? 'yeni' : ''}`,
    style: { color: t.sahte ? '#5fae7d' : RENK_KODU[t.renk] },
    title: t.sahte ? `Sahte okey (${RENK_ADI[okey.renk]} ${okey.sayi} yerine geçer)` : `${RENK_ADI[t.renk]} ${t.sayi}${joker ? ' · OKEY (her taşın yerine geçer)' : ''}`,
  };
  const ic = <>{t.sahte ? <span className="so">♣</span> : <b>{t.sayi}</b>}{joker && <i>★</i>}</>;
  // yalnızca ıstakadaki taşlar düğmedir; masadaki ve düğme içindeki taşlar düz görüntüdür (iç içe düğme olmaz)
  if (!onClick && !surukle) return <span {...ortak}>{ic}</span>;
  return (
    <button
      {...ortak}
      onClick={onClick}
      onDoubleClick={onDoubleClick}
      draggable={surukle}
      onDragStart={(e) => { e.dataTransfer.setData('text/plain', String(id)); e.dataTransfer.effectAllowed = 'move'; }}
      onDragOver={birak ? (e) => e.preventDefault() : undefined}
      onDrop={birak ? (e) => { e.preventDefault(); const k = Number(e.dataTransfer.getData('text/plain')); if (!Number.isNaN(k)) birak(k); } : undefined}
    >
      {ic}
    </button>
  );
}

/** Masadaki seriyi küçükten büyüğe dizer; okeyler temsil ettikleri yere konur */
function perSirala(taslar: number[], ok: Deger): number[] {
  const p = perDegerlendir(taslar, ok);
  if (p.tur !== 'seri' || !p.temsil) return taslar;
  const gercek = taslar.filter((id) => etkin(id, ok)), jokerler = taslar.filter((id) => !etkin(id, ok));
  const sonuc: number[] = [];
  for (const t of p.temsil) {
    const i = gercek.findIndex((id) => etkin(id, ok)!.sayi === t.sayi);
    sonuc.push(i >= 0 ? gercek.splice(i, 1)[0] : jokerler.shift()!);
  }
  return [...sonuc.filter((x) => x !== undefined), ...gercek, ...jokerler];
}

const YARDIM = [
  'Amaç: perlerle elini açıp taşlarını bitirmek. Bu masada tek el oynanır; eli bitirmek ya da destenin bitmesi görevi tamamlar (kazanmak gerekmez).',
  'Dağıtım: 106 taş (4 renk × 1–13 × 2 + 2 sahte okey). Gösterge açılır; okey göstergenin bir üstüdür (13 ise 1). Başlayan 22, diğerleri 21 taş alır; başlayan çekmeden atar.',
  'Sıra: sen → Elif → Zeynep → Deniz → sen. Her tur ortadaki desteden ya da solundakinin (Deniz) son attığı taştan bir taş çek, sonra bir taş at.',
  'Seri: aynı renkte ardışık en az 3 taş (1-2-3 olur, 12-13-1 olmaz). Per: aynı sayıda, farklı renklerde 3 ya da 4 taş.',
  'Okey (★) eksik taşın yerine geçer ve temsil ettiği sayı kadar sayılır. Sahte okey (♣) okeyin kendisi gibi davranır.',
  'Açılış: ilk açışta açtığın perlerin toplamı en az 101 olmalı. Elini açtıktan sonra masadaki perlere taş işleyebilirsin. Elde atacak bir taş kalmalı.',
  'Yandan aldığın taşı o tur açılışta ya da işlemede kullanmalısın; kullanamazsan "Geri koy" ile bırakıp desteden çek.',
  'Puan (bilgi için): bitiren −101, açamayan 202, açan elinde kalanların toplamı.',
  'Kolay oynamak için: "Perleri öner" elindeki en yüksek açılışı hazırlar, "Akıllı diz" perleri yan yana dizer. Taşı çift tıklayarak ya da atma alanına sürükleyerek atabilir, masadaki bir pere sürükleyerek işleyebilirsin.',
  'Bu sürümde YOK: çifte açma, katlamalı açma, okey atarak bitirme, el/turnuva puanlaması ve ceza kuralları.',
];

const BOT_HIZI = 900;

export function Okey101Paneli({ yer }: { yer: YerId }) {
  const durum = useHayat((s) => s.durum)!;
  const okey = useHayat((s) => s.okey);
  const okeyGorev = useHayat((s) => s.okeyGorev);
  const [secili, setSecili] = useState<number[]>([]);
  const [bekleyen, setBekleyen] = useState<number[][]>([]);
  const [sira, setSira] = useState<number[]>([]);
  const [yardim, setYardim] = useState(false);
  const [yeniTas, setYeniTas] = useState<number | null>(null);
  const oncekiEl = useRef<number[]>([]);
  const g = M.aktifGorev(durum);
  const gorevAktif = g?.tur === 'bulusma101';
  const kiyafetEksik = gorevAktif ? M.eksikAdimlar(durum, g!).filter((x) => x.a.tip === 'kiyafet').map((x) => `${x.a.metin}: ${x.neden}`) : [];
  const varmadi = gorevAktif && M.eksikAdimlar(durum, g!).some((x) => x.a.tip === 'olay' && x.a.olay === 'vardi');
  const gorevMasasi = yer === 'okeyKafe';
  const gorevEliOlur = gorevAktif && gorevMasasi && !kiyafetEksik.length && !varmadi;

  const ayarla = (d: O.OkeyDurum) => useHayat.setState({ okey: d });

  // ıstaka sırası: eldeki taşlar, yeni gelenler sona (yeni gelen taş vurgulanır)
  const el = okey?.oyuncular[0].el ?? [];
  useEffect(() => {
    const gelen = el.filter((id) => !oncekiEl.current.includes(id));
    if (oncekiEl.current.length && gelen.length === 1) setYeniTas(gelen[0]);
    oncekiEl.current = el;
    setSira((s) => [...s.filter((id) => el.includes(id)), ...el.filter((id) => !s.includes(id))]);
    setSecili((s) => s.filter((id) => el.includes(id)));
    setBekleyen((b) => b.filter((gr) => gr.every((id) => el.includes(id))));
  }, [el.join(',')]); // eslint-disable-line react-hooks/exhaustive-deps

  // botların sırası (panel açıkken oynarlar; kapalıyken el bekler)
  useEffect(() => {
    if (!okey || okey.bitti || okey.sira === 0) return;
    const t = setTimeout(() => { const s = useHayat.getState().okey; if (s && !s.bitti && s.sira !== 0) ayarla(botTuru(s)); }, BOT_HIZI);
    return () => clearTimeout(t);
  }, [okey]);

  // el bitince görev olayı (bir kez; islemId ile)
  useEffect(() => {
    if (!okey?.bitti || !okeyGorev) return;
    const gg = M.aktifGorev(durumAl());
    if (gg?.tur === 'bulusma101') uygula(M.olay(durumAl(), 'okeyElBitti', 'okeyKafe', `okey:${gg.id}`));
  }, [okey?.bitti, okeyGorev]);

  const tepki = (t: O.Tepki) => { if (t.tamam) { ayarla(t.durum); return true; } bildir(t.hata, 'hata'); return false; };
  const benim = !!okey && !okey.bitti && okey.sira === 0;
  const bekleyenTas = useMemo(() => new Set(bekleyen.flat()), [bekleyen]);
  const dagit = (gorev: boolean) => {
    setSecili([]); setBekleyen([]); setSira([]); setYeniTas(null); oncekiEl.current = [];
    useHayat.setState({ okeyGorev: gorev, okey: O.yeniEl(metinTohum(`${durum.tohum}:${durum.gun}:101:${Date.now()}`), 0) });
  };
  const kalk = () => { useHayat.setState({ okey: null, okeyGorev: false }); panelKapat(); };

  if (!okey) {
    return (
      <Kabuk ust={yer === 'okeyMasasi' ? 'KAFES · ARKADAŞ MASASI' : 'SOSYAL MERKEZ · OKEY KAFE'} baslik="101 Okey" sinif="hp-okey">
        <p>Elif, Zeynep ve Deniz seni bekliyor. 1 sen + 3 arkadaş, tek el. Eli sonuna kadar oynamak yeter, kazanmak gerekmez.</p>
        {gorevAktif && !gorevMasasi ? <div className="hp-not">101 görevi Kafes'teki arkadaş masasında; burada oynadığın el serbest eldir.</div> : gorevAktif ? (
          kiyafetEksik.length ? <div className="hp-uyari">Görev eli için önce: {kiyafetEksik.join('; ')}. Bu arada serbest el oynayabilirsin.</div>
            : varmadi ? <div className="hp-uyari">Görev masasına henüz varmadın; burada serbest el oynayabilirsin.</div> : null
        ) : <div className="hp-not">"101" görevi şu an aktif değil{g ? ` (aktif görev: ${g.baslik})` : ''}; oynadığın el serbest eldir, göreve sayılmaz.</div>}
        <div className="dugmeler">
          {gorevEliOlur
            ? <button className="bd bd-ana" onClick={() => dagit(true)}>Görev elini dağıt</button>
            : <button className="bd bd-ana" onClick={() => dagit(false)}>Serbest el dağıt</button>}
          <button className="bd" onClick={() => { setSecili([]); setBekleyen([]); setSira([]); oncekiEl.current = []; useHayat.setState({ okeyGorev: false }); ayarla(O.demoEli()); }}>Kısa demo eli</button>
          <button className="bd bd-ince" onClick={() => setYardim(!yardim)}>Kurallar</button>
        </div>
        {yardim && <ul className="okey-yardim">{YARDIM.map((y) => <li key={y}>{y}</li>)}</ul>}
      </Kabuk>
    );
  }

  const ok = okey.okey;
  const yan = O.yanTasi(okey);
  const acti = okey.oyuncular[0].acti;
  const sec = (id: number) => { if (bekleyenTas.has(id)) return; setSecili((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id])); };
  const yerDegistir = (kaynak: number, hedef: number) => setSira((s) => { if (kaynak === hedef) return s; const a = s.filter((x) => x !== kaynak); a.splice(a.indexOf(hedef), 0, kaynak); return a; });
  const sirala = (tur: 'renk' | 'sayi') => setSira((s) => [...s].sort((a, b) => { const A = tas(a), B = tas(b); const ja = jokerMi(a, ok) || A.sahte ? 1 : 0, jb = jokerMi(b, ok) || B.sahte ? 1 : 0; if (ja !== jb) return ja - jb; return tur === 'renk' ? A.renk - B.renk || A.sayi - B.sayi : A.sayi - B.sayi || A.renk - B.renk; }));
  const akilliDiz = () => {
    const { gruplar } = enIyiPerler(el, ok, 20000);
    const kullanilan = new Set(gruplar.flat());
    const kalan = el.filter((id) => !kullanilan.has(id)).sort((a, b) => tas(a).renk - tas(b).renk || tas(a).sayi - tas(b).sayi);
    setSira([...gruplar.flatMap((gr) => perSirala(gr, ok)), ...kalan]);
  };
  const perOner = () => {
    if (!benim || okey.faz !== 'at') { bildir('Önce taş çek; öneri atma aşamasında hazırlanır.', 'eksik'); return; }
    let { gruplar, toplam } = enIyiPerler(el, ok, 20000);
    while (gruplar.length && el.length - gruplar.flat().length < 1) { gruplar = gruplar.slice(0, -1); toplam = gruplar.reduce((t, gr) => t + perDegerlendir(gr, ok).deger, 0); }
    if (!gruplar.length) { bildir('Elinde şu an kurulabilecek per yok.', 'eksik'); return; }
    setBekleyen(gruplar); setSecili([]); akilliDiz();
    bildir(!acti && toplam < ACILIS_ESIGI ? `En iyi açılış ${toplam}: 101'e ${ACILIS_ESIGI - toplam} eksik. Taş toplamaya devam.` : `Hazır: ${toplam}. "Aç" ile masaya koy.`, !acti && toplam < ACILIS_ESIGI ? 'eksik' : 'bilgi');
  };
  const hepsiniIsle = () => {
    let d = okey, n = 0, degisti = true;
    while (degisti) {
      degisti = false;
      for (const id of d.oyuncular[0].el) {
        if (d.oyuncular[0].el.length <= 1) break;
        const per = d.masa.find((x) => perDegerlendir([...x.taslar, id], ok).gecerli);
        if (per) { const r = O.isle(d, [id], per.id); if (r.tamam) { d = r.durum; n++; degisti = true; break; } }
      }
    }
    if (n) { ayarla(d); bildir(`${n} taş masadaki perlere işlendi.`); } else bildir('Masadaki perlere işlenebilecek taşın yok.', 'eksik');
  };
  const perEkle = () => {
    const p = perDegerlendir(secili, ok);
    if (!p.gecerli) { bildir(`Geçersiz: ${p.hata}`, 'hata'); return; }
    setBekleyen([...bekleyen, secili]); setSecili([]);
  };
  const tasAt = (id: number) => { if (!benim) return; if (okey.faz !== 'at') { bildir('Önce desteden ya da yandan bir taş çek.', 'eksik'); return; } if (tepki(O.at(okey, id))) { setSecili([]); setBekleyen([]); setYeniTas(null); } };
  const acilis = bekleyen.length ? acilisDenetle(bekleyen, ok, !acti) : null;
  const sonuc = okey.bitti;
  const adim = !benim ? `${okey.oyuncular[okey.sira].ad} oynuyor…`
    : okey.faz === 'cek' ? '1) Taş çek: ortadaki desteye ya da yandaki taşa tıkla.'
    : acti ? '2) İstersen masadaki perlere taş işle (taşı pere sürükle). 3) Bir taş at (çift tıkla ya da atma alanına sürükle).'
    : '2) "Perleri öner" ile 101 açılışını dene. 3) Bir taş at (çift tıkla ya da atma alanına sürükle).';

  return (
    <Kabuk ust={`ARKADAŞ MASASI · ${okeyGorev ? 'GÖREV ELİ' : okey.demo ? 'KISA DEMO ELİ (göreve sayılmaz)' : 'SERBEST EL (göreve sayılmaz)'}`} baslik="101 Okey" sinif="hp-okey">
      <div className="okey-ust">
        {okey.oyuncular.slice(1).map((o, i) => (
          <div key={o.ad} className={`rakip ${okey.sira === i + 1 ? 'sirada' : ''}`}>
            <b>{o.ad}{okey.sira === i + 1 ? ' ●' : ''}</b><small>{o.el.length} taş{o.acti ? ' · açtı' : ''}</small>
            <div className="atilan"><small>attı:</small>{o.atilanlar.slice(-1).map((id) => <Tas key={id} id={id} okey={ok} kucuk />)}</div>
          </div>
        ))}
        <div className="gosterge"><small>Gösterge</small><Tas id={okey.gosterge} okey={ok} kucuk /><small>Okey: <b style={{ color: RENK_KODU[ok.renk] }}>{RENK_ADI[ok.renk]} {ok.sayi}</b></small></div>
        <button className={`deste ${benim && okey.faz === 'cek' ? 'cekilebilir' : ''}`} disabled={!benim || okey.faz !== 'cek'} onClick={() => tepki(O.cek(okey, 'deste'))} title="Desteden çek"><small>Deste</small><b>{okey.deste.length}</b><small>çek</small></button>
        <button className={`deste yan ${benim && okey.faz === 'cek' && yan != null ? 'cekilebilir' : ''}`} disabled={!benim || okey.faz !== 'cek' || yan == null} onClick={() => tepki(O.cek(okey, 'yan'))} title="Deniz'in attığı taşı al"><small>Yandan al</small>{yan != null ? <Tas id={yan} okey={ok} kucuk /> : <b>–</b>}</button>
      </div>
      <div className="masa">
        {!okey.masa.length && <small>Masada açılmış per yok.</small>}
        {okey.masa.map((p) => (
          <button key={p.id} className="per" title="Seçili taşları bu pere işle (ya da taşı buraya sürükle)"
            onClick={() => { if (!benim || !secili.length) return; if (tepki(O.isle(okey, secili, p.id))) setSecili([]); }}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); const id = Number(e.dataTransfer.getData('text/plain')); if (benim && !Number.isNaN(id)) tepki(O.isle(okey, [id], p.id)); }}>
            <small>{okey.oyuncular[p.sahip].ad} · {p.tur} · {p.deger}</small>
            <span>{perSirala(p.taslar, ok).map((id) => <Tas key={id} id={id} okey={ok} kucuk />)}</span>
          </button>
        ))}
      </div>
      {sonuc ? (
        <div className="okey-sonuc">
          <b>{sonuc.neden === 'bitirdi' ? `${okey.oyuncular[sonuc.kazanan!].ad} eli bitirdi!` : 'Deste bitti, el sona erdi.'}</b>
          <div>{okey.oyuncular.map((o, i) => <span key={o.ad}>{o.ad}: {sonuc.puanlar[i]}</span>)}</div>
          <small>{okeyGorev ? 'El tamamlandı: görev işlendi.' : 'Bu el göreve sayılmadı.'}</small>
          <div className="dugmeler">
            <button className="bd" onClick={() => dagit(gorevEliOlur && !okeyGorev)}>Yeni el</button>
            <button className="bd bd-ana" onClick={kalk}>Masadan kalk</button>
          </div>
        </div>
      ) : (
        <>
          <div className={`okey-durum ${benim ? 'sende' : ''}`}>
            {adim}
            {bekleyen.length > 0 && acilis && <span className={acilis.gecerli ? 'ok' : ''}> · Hazırlanan: {bekleyen.reduce((t, gr) => t + perDegerlendir(gr, ok).deger, 0)}{!acti ? ` / ${ACILIS_ESIGI}` : ''}</span>}
          </div>
          <div className="istaka" onDragOver={(e) => e.preventDefault()}>
            {sira.map((id) => <Tas key={id} id={id} okey={ok} secili={secili.includes(id)} bekliyor={bekleyenTas.has(id)} yeni={id === yeniTas} onClick={() => sec(id)} onDoubleClick={() => tasAt(id)} surukle birak={(k) => yerDegistir(k, id)} />)}
          </div>
          <div className="okey-dugmeler">
            <button className="bd" disabled={!benim || okey.faz !== 'at'} onClick={perOner}>Perleri öner</button>
            {acti && <button className="bd" disabled={!benim || okey.faz !== 'at' || !okey.masa.length} onClick={hepsiniIsle}>İşlenebilenleri işle</button>}
            <button className="bd" disabled={!benim || okey.faz !== 'at' || secili.length < 3} onClick={perEkle}>Seçilenlerden per kur</button>
            <button className="bd bd-ana" disabled={!benim || okey.faz !== 'at' || !bekleyen.length} onClick={() => { if (tepki(O.ac(okey, bekleyen))) setBekleyen([]); }}>Aç</button>
            {bekleyen.length > 0 && <button className="bd bd-ince" onClick={() => setBekleyen([])}>Perleri boz</button>}
            {okey.yandanAlinan != null && benim && <button className="bd bd-ince" onClick={() => tepki(O.geriKoy(okey))}>Yandan alınanı geri koy</button>}
            <div className={`atma ${benim && okey.faz === 'at' ? 'hazir' : ''}`} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); const id = Number(e.dataTransfer.getData('text/plain')); if (!Number.isNaN(id)) tasAt(id); }}>
              <button className="bd bd-ana" disabled={!benim || okey.faz !== 'at' || secili.length !== 1} onClick={() => tasAt(secili[0])}>Seçili taşı at</button>
              <small>ya da taşı buraya sürükle / çift tıkla</small>
            </div>
            <button className="bd bd-ince" onClick={akilliDiz}>Akıllı diz</button>
            <button className="bd bd-ince" onClick={() => sirala('renk')}>Renge göre</button>
            <button className="bd bd-ince" onClick={() => sirala('sayi')}>Sayıya göre</button>
            <button className="bd bd-ince" onClick={() => setYardim(!yardim)}>Kurallar</button>
          </div>
          {yardim && <ul className="okey-yardim">{YARDIM.map((y) => <li key={y}>{y}</li>)}</ul>}
          <div className="okey-gunluk">{okey.gunluk.slice(-4).join(' · ')}</div>
          <small className="hp-not">Masadan kalkarsan el bekler; geri oturunca kaldığın yerden sürer.</small>
        </>
      )}
    </Kabuk>
  );
}
