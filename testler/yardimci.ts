// Testler için: aktif görevi kurallara uygun hamlelerle tamamlayan yardımcı
import * as M from '../src/hayat/mantik/motor.ts';
import { HAZIR_KOMBINLER } from '../src/icerik/barbie/kiyafetler.ts';
import { ODEV_SORULARI } from '../src/icerik/barbie/odevSorulari.ts';
import type { PlanGorevi } from '../src/hayat/mantik/plan.ts';

export function aktifiTamamla(d0: M.OyunDurumu): M.OyunDurumu {
  let d = d0;
  const g = M.aktifGorev(d) as PlanGorevi;
  const kombin = (stil: string) => { d = M.hazirKombin(d, HAZIR_KOMBINLER.find((k) => k.stil === stil)!.id).durum; };
  for (const a of g.adimlar) {
    if (a.tip === 'kiyafet') kombin(a.stil);
    if (a.tip === 'makyaj') for (const t of a.gerekli) d = M.makyajSec(d, t, { ruj: 'ruj-seker', allik: 'allik-pembe', far: 'far-lila', eyeliner: 'liner-kanatli' }[t]).durum;
    if (a.tip === 'makyajYok') d = M.makyajCikar(d).durum;
  }
  for (const a of g.adimlar) {
    if (M.aktifGorev(d)?.id !== g.id) break;
    if (a.tip === 'olay') {
      const yer = a.yerler?.[0];
      if (a.olay === 'hazirim') d = M.hazirim(d).durum;
      else if (a.olay === 'odemeYapildi' && g.tur === 'alisveris') {
        for (const l of g.liste!) d = M.sepeteEkle(d, l.urun, l.adet).durum;
        if (M.destekGerekli(d) > 0) d = M.destekAl(d).durum;
        d = M.odemeYap(d, `test-${g.id}`).durum;
      } else if (a.olay === 'odemeYapildi' && g.tur === 'yemek') d = M.siparisVer(d, 'yemekhane', ['yh-tabldot'], `sip-${g.id}`).durum;
      else if (a.olay === 'yemekYendi') d = M.yemekYe(d).durum;
      else if (a.olay === 'odevBitti') {
        d = M.odevBaslat(d).durum;
        for (const id of d.odev!.sorular) d = M.odevCevapla(d, id, ODEV_SORULARI.find((s) => s.id === id)!.dogru).durum;
      } else d = M.olay(d, a.olay, yer).durum;
    }
  }
  return d;
}

export function gunuOyna(d0: M.OyunDurumu): M.OyunDurumu {
  let d = d0;
  for (let i = 0; i < 20 && M.aktifGorev(d); i++) {
    const once = M.aktifGorev(d)!.id;
    d = aktifiTamamla(d);
    if (M.aktifGorev(d)?.id === once) throw new Error(`Görev tamamlanamadı: ${once} ${JSON.stringify(M.gorevEksikleri(d))}`);
  }
  return d;
}
