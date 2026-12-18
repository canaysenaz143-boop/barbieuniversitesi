// 2. tur: Ken buluşması, Dream House partisi, cupcake süsleme ve ikram noktaları
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../src/hayat/mantik/motor.ts';
import { HAZIR_KOMBINLER } from '../src/icerik/barbie/kiyafetler.ts';
import { yemekYeriBul } from '../src/icerik/barbie/yemekYerleri.ts';
import { IKRAM_YERLERI } from '../src/icerik/barbie/yerler.ts';
import { SUNUM_GUNU } from '../src/icerik/barbie/takvim.ts';
import { aktifiTamamla, gunuOyna } from './yardimci.ts';

function gunBul(tur: string): M.OyunDurumu {
  for (let t = 1; t < 600; t++) for (let gun = 1; gun <= 7; gun++) {
    if (gun === SUNUM_GUNU.gun) continue;
    const d = M.yeniOyun(t, 'normal', gun);
    if (d.plan.gorevler.some((g) => g.tur === tur)) return d;
  }
  throw new Error('bulunamadı ' + tur);
}
function sirayaGel(d0: M.OyunDurumu, tur: string) {
  let d = d0;
  while (M.aktifGorev(d)!.tur !== tur) d = aktifiTamamla(d);
  return d;
}

for (const tur of ['kenBulusma', 'dreamParti', 'tatliSusleme'] as const) {
  test(`${tur}: günlük planlarda çıkıyor ve kurallara uygun hamlelerle tamamlanıyor`, () => {
    const d = sirayaGel(gunBul(tur), tur);
    const g = M.aktifGorev(d)!;
    const son = aktifiTamamla(d);
    assert.equal(son.gorevler[g.id].durum, 'tamamlandi');
    // bütün gün de bitirilebiliyor
    const gun = gunuOyna(gunBul(tur));
    assert.equal(M.aktifGorev(gun), null);
  });
}

test('Ken buluşması: odaya varmadan "kenBitti" tamamlamaz; başka yerde olmaz', () => {
  let d = sirayaGel(gunBul('kenBulusma'), 'kenBulusma');
  const g = M.aktifGorev(d)!;
  d = M.olay(d, 'kenBitti', 'kenOdasi').durum;
  assert.notEqual(d.gorevler[g.id].durum, 'tamamlandi');
  d = M.olay(d, 'vardi', 'maviYurt').durum;
  d = M.olay(d, 'kenBitti', 'maviYurt').durum;
  assert.notEqual(d.gorevler[g.id].durum, 'tamamlandi');
  d = M.olay(d, 'vardi', 'kenOdasi').durum;
  d = M.olay(d, 'kenBitti', 'kenOdasi').durum;
  assert.equal(d.gorevler[g.id].durum, 'tamamlandi');
});

test('Dream House partisi: pijamayla dans tamamlamaz, istediği kombinle tamamlanır', () => {
  let d = sirayaGel(gunBul('dreamParti'), 'dreamParti');
  const g = M.aktifGorev(d)!;
  d = M.hazirKombin(d, HAZIR_KOMBINLER.find((k) => k.stil === 'pijama')!.id).durum;
  d = M.olay(d, 'vardi', 'ikiKola').durum;
  d = M.olay(d, 'partiBitti', 'ikiKola').durum;
  assert.notEqual(d.gorevler[g.id].durum, 'tamamlandi');
  d = M.hazirKombin(d, HAZIR_KOMBINLER.find((k) => k.stil === 'ders')!.id).durum;
  d = M.olay(d, 'partiBitti', 'ikiKola').durum;
  assert.equal(d.gorevler[g.id].durum, 'tamamlandi');
});

test('ikram noktaları: ana yemek şartı yok, yemek görevini tamamlamaz', () => {
  const d0 = M.olay(M.yeniOyun(5), 'uyandi').durum;
  for (const yer of IKRAM_YERLERI) {
    const y = yemekYeriBul(yer)!;
    assert.ok(y, yer);
    assert.ok(y.menu.every((m) => !m.ana), `${yer} menüsünde ana yemek olmamalı`);
    const r = M.siparisVer(d0, yer, [y.menu[0].id], `t-${yer}`);
    assert.equal(r.hata, undefined, `${yer}: ${r.hata}`);
    assert.equal(r.durum.para, d0.para - y.menu[0].fiyat);
    assert.equal(r.durum.siparis?.gorevId, null);
    // aynı sipariş iki kez ödenmez
    assert.equal(M.siparisVer(r.durum, yer, [y.menu[0].id], `t-${yer}`).durum.para, r.durum.para);
  }
});

test('Sunum Günü: sunumdan sonra yemek, market, ödev ve 101 ile gün baştan sona oynanır', () => {
  for (const tohum of [1, 5, 9]) {
    const d = gunuOyna(M.yeniOyun(tohum, 'normal', SUNUM_GUNU.gun));
    assert.equal(M.aktifGorev(d), null, `tohum ${tohum}`);
  }
});
