import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../src/hayat/mantik/motor.ts';
import * as K from '../src/hayat/mantik/kayit.ts';
import { SUNUM_GUNU } from '../src/icerik/barbie/takvim.ts';
import { aktifiTamamla } from './yardimci.ts';

test('kayıt yaz/oku: sürümlü, aynı durum geri gelir', () => {
  const depo = K.bellekDeposu();
  const d = aktifiTamamla(M.yeniOyun(4));
  K.yaz(depo, d);
  const y = K.oku(depo, K.KAYIT_ANAHTARI);
  assert.equal(y.tur, 'tamam');
  assert.deepEqual((y as { durum: M.OyunDurumu }).durum, d);
  assert.equal(JSON.parse(depo.getItem(K.KAYIT_ANAHTARI)!).surum, M.KAYIT_SURUMU);
});

test('bozuk kayıt sessizce silinmez: neden ve yedek sunulur', () => {
  const depo = K.bellekDeposu();
  const d1 = M.yeniOyun(4);
  K.yaz(depo, d1);
  K.yaz(depo, aktifiTamamla(d1)); // ilk kayıt yedeğe geçer
  depo.setItem(K.KAYIT_ANAHTARI, '{"surum":1,"durum":{"gun":"bozuk"');
  const y = K.oku(depo, K.KAYIT_ANAHTARI);
  assert.equal(y.tur, 'bozuk');
  assert.ok((y as { yedek: unknown }).yedek, 'yedek var');
  depo.setItem(K.KAYIT_ANAHTARI, JSON.stringify({ surum: 1, durum: { ...d1, para: -5 } }));
  const z = K.oku(depo, K.KAYIT_ANAHTARI);
  assert.equal(z.tur, 'bozuk');
  assert.match((z as { neden: string }).neden, /Bütçe/);
  assert.equal(K.kayitDenetle({ ...d1, surum: 99 }).some((x) => x.includes('daha yeni')), true);
});

test('yenileme: ödeme ve görev tekrar işlenmez, görünüm ve para tutarlı kalır', () => {
  const depo = K.bellekDeposu();
  let d = M.yeniOyun(4);
  d = M.olay(d, 'uyandi').durum;
  d = M.hazirKombin(d, 'kombin-ders').durum;
  d = M.makyajSec(d, 'ruj', 'ruj-kiraz').durum;
  d = M.sepeteEkle(d, 'su', 2).durum;
  d = M.odemeYap(d, 'fis-a').durum;
  K.yaz(depo, d);
  const geri = (K.oku(depo, K.KAYIT_ANAHTARI) as { durum: M.OyunDurumu }).durum;
  assert.deepEqual(geri.kiyafet, d.kiyafet);
  assert.equal(geri.makyaj.ruj, 'ruj-kiraz');
  assert.equal(geri.envanter.su, 2);
  // aynı fiş yenilemeden sonra yeniden gönderilse de para bir kez düşer
  const tekrar = M.odemeYap({ ...geri, sepet: { su: 2 } }, 'fis-a');
  assert.equal(tekrar.durum.para, geri.para);
  // uyan görevi yeniden işlenmez, puan artmaz
  const p = geri.puan;
  assert.equal(M.olay(geri, 'uyandi').durum.puan, p);
});

test('Sunum Günü demosu ayrı anahtara yazar, normal kaydı değiştirmez', () => {
  const depo = K.bellekDeposu();
  const normal = M.yeniOyun(8);
  K.yaz(depo, normal);
  const once = depo.getItem(K.KAYIT_ANAHTARI);
  let demo = M.yeniOyun(2213, 'demo', SUNUM_GUNU.gun);
  assert.equal(demo.plan.ozel, true);
  demo = aktifiTamamla(demo);
  K.yaz(depo, demo);
  assert.equal(depo.getItem(K.KAYIT_ANAHTARI), once);
  assert.equal(K.oku(depo, K.DEMO_ANAHTARI).tur, 'tamam');
  assert.equal(depo.getItem(K.YEDEK_ANAHTARI), null, 'demo yedek de yazmaz');
});
