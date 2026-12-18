import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as O from '../src/hayat/mantik/okey/motor.ts';
import { kimlik, okeyHesapla, etkin, jokerMi, tas } from '../src/hayat/mantik/okey/taslar.ts';
import { perDegerlendir, acilisDenetle } from '../src/hayat/mantik/okey/kurallar.ts';
import { botGorunumu, botTuru } from '../src/hayat/mantik/okey/bot.ts';
import { enIyiPerler } from '../src/hayat/mantik/okey/bulucu.ts';

const k = kimlik;

test('taş seti: 106 taş, gösterge → okey, sahte okey okeyin değeri', () => {
  const hepsi = Array.from({ length: 106 }, (_, i) => tas(i));
  assert.equal(hepsi.filter((t) => t.sahte).length, 2);
  for (let r = 0; r < 4; r++) for (let s = 1; s <= 13; s++) assert.equal(hepsi.filter((t) => !t.sahte && t.renk === r && t.sayi === s).length, 2);
  assert.deepEqual(okeyHesapla(k(1, 7)), { renk: 1, sayi: 8 });
  assert.deepEqual(okeyHesapla(k(3, 13)), { renk: 3, sayi: 1 });
  const okey = okeyHesapla(k(2, 4));
  assert.ok(jokerMi(k(2, 5), okey) && jokerMi(k(2, 5, 1), okey));
  assert.equal(etkin(k(2, 5), okey), null);
  assert.deepEqual(etkin(104, okey), { renk: 2, sayi: 5 });
  assert.equal(jokerMi(104, okey), false);
});

test('başlangıç dağıtımı: başlayan 22, diğerleri 21, deste 20; başlayan çekmeden atar', () => {
  for (let t = 1; t <= 30; t++) {
    const b = t % 4;
    const d = O.yeniEl(t, b);
    assert.deepEqual(d.oyuncular.map((o) => o.el.length), [0, 1, 2, 3].map((i) => (i === b ? 22 : 21)));
    assert.equal(d.deste.length, 20);
    assert.equal(d.sira, b);
    assert.equal(d.faz, 'at');
    assert.deepEqual(O.tasSayimi(d), { toplam: 106, tekrar: false });
    assert.ok(O.cek(d, 'deste').tamam === false, 'başlayan çekemez');
    assert.equal(tas(d.gosterge).sahte, false);
  }
});

test('per doğrulama: aynı renkte ardışık seri, farklı renkte aynı sayı grubu, okeyler', () => {
  const okey = okeyHesapla(k(2, 4)); // okey siyah 5
  assert.equal(perDegerlendir([k(3, 4), k(3, 5), k(3, 6)], okey).gecerli, true);
  assert.equal(perDegerlendir([k(3, 4), k(3, 5), k(3, 6)], okey).deger, 15);
  assert.equal(perDegerlendir([k(3, 4), k(0, 5), k(3, 6)], okey).gecerli, false, 'renk karışık seri');
  assert.equal(perDegerlendir([k(3, 4), k(3, 6), k(3, 7)], okey).gecerli, false, 'boşluklu seri');
  assert.equal(perDegerlendir([k(3, 12), k(3, 13), k(3, 1)], okey).gecerli, false, '13-1 geçişi yok');
  assert.equal(perDegerlendir([k(0, 9), k(1, 9), k(3, 9)], okey).deger, 27);
  assert.equal(perDegerlendir([k(0, 9), k(0, 9, 1), k(3, 9)], okey).gecerli, false, 'grupta aynı renk iki kez');
  assert.equal(perDegerlendir([k(0, 9), k(1, 9), k(3, 9), k(2, 9), k(2, 9, 1)], okey).gecerli, false, 'grup en çok 4');
  // okey boşluğu doldurur, değeri temsil ettiği sayıdır
  const r = perDegerlendir([k(3, 4), k(2, 5), k(3, 6)], okey);
  assert.equal(r.gecerli, true); assert.equal(r.deger, 15);
  const g = perDegerlendir([k(0, 11), k(1, 11), k(2, 5, 1)], okey);
  assert.equal(g.tur, 'grup'); assert.equal(g.deger, 33);
  // sahte okey okeyin değerini (siyah 5) taşır: siyah 4-5-6 serisi
  assert.equal(perDegerlendir([k(2, 4, 1), 104, k(2, 6)], okey).gecerli, true);
  assert.equal(perDegerlendir([k(1, 4), 104, k(1, 6)], okey).gecerli, false, 'sahte okey joker değildir');
});

test('açılış eşiği 101; bir taş iki perde kullanılamaz', () => {
  const okey = okeyHesapla(k(2, 4));
  const a = [k(3, 9), k(3, 10), k(3, 11), k(3, 12), k(3, 13)], b = [k(1, 10), k(1, 11), k(1, 12), k(1, 13)];
  assert.equal(acilisDenetle([a, b], okey, true).gecerli, true); // 55 + 46 = 101
  assert.equal(acilisDenetle([a, b.slice(1)], okey, true).gecerli, false); // 55 + 36
  assert.match(acilisDenetle([a, [k(3, 13), k(1, 13), k(0, 13)]], okey, true).hata!, /iki perde/);
  assert.equal(acilisDenetle([b.slice(1)], okey, false).gecerli, true, 'açtıktan sonra eşik yok');
});

test('tur sırası ve hamle kuralları: geçersiz per, 101 altı açılış, çekmeden atma reddedilir', () => {
  let d = O.demoEli();
  const insan = d.oyuncular[0];
  assert.equal(insan.el.length, 22);
  assert.ok(!O.ac(d, [[k(3, 9), k(3, 10), k(3, 11)]]).tamam, '30 ile açılmaz');
  assert.ok(!O.ac(d, [[k(3, 9), k(1, 10), k(3, 11)]]).tamam, 'geçersiz per');
  assert.ok(!O.isle(d, [k(2, 7)], 1).tamam, 'açmadan işlenmez');
  const r = O.at(d, k(2, 10));
  assert.ok(r.tamam);
  d = r.durum;
  assert.equal(d.sira, 1);
  assert.ok(!O.at(d, d.oyuncular[1].el[0]).tamam, 'çekmeden atılmaz');
  assert.ok(!O.ac(d, [[k(3, 9), k(3, 10), k(3, 11)]]).tamam, 'sırası olmayan oynayamaz');
});

test('demo eli: insan ilk turda 101+ açar, ikinci turda sarı 7 ile bitirir', () => {
  let d = O.demoEli();
  assert.deepEqual(O.tasSayimi(d), { toplam: 106, tekrar: false });
  const gruplar = [
    [k(3, 9), k(3, 10), k(3, 11), k(3, 12), k(3, 13)], [k(1, 10), k(1, 11), k(1, 12), k(1, 13)],
    [k(0, 3), k(0, 4), k(0, 5), k(0, 6)], [k(0, 8), k(1, 8), k(2, 8), k(3, 8)], [k(1, 1), k(1, 2), k(1, 3)],
  ];
  let r = O.ac(d, gruplar); assert.ok(r.tamam, (r as { hata?: string }).hata); d = r.durum;
  assert.equal(d.oyuncular[0].acti, true);
  r = O.at(d, k(2, 10)); d = r.durum;
  for (let i = 0; i < 3; i++) { d = botTuru(d); assert.equal(d.bitti, null); }
  assert.equal(d.sira, 0);
  r = O.cek(d, 'deste'); d = r.durum;
  assert.ok(d.oyuncular[0].el.includes(k(0, 7)), 'demo destesinde sarı 7 sırada');
  const sariSeri = d.masa.find((p) => p.taslar.includes(k(0, 3)))!;
  r = O.isle(d, [k(0, 7)], sariSeri.id); assert.ok(r.tamam); d = r.durum;
  r = O.at(d, k(2, 7)); d = r.durum;
  assert.equal(d.bitti?.neden, 'bitirdi');
  assert.equal(d.bitti?.kazanan, 0);
  assert.equal(d.bitti?.puanlar[0], -101);
  assert.deepEqual(O.tasSayimi(d), { toplam: 106, tekrar: false });
});

test('yandan alınan taş: açmamış oyuncu onunla açmalı ya da geri koymalı', () => {
  let d = O.yeniEl(3, 0);
  d = O.at(d, d.oyuncular[0].el[0]).durum;
  const al = O.cek(d, 'yan');
  assert.ok(al.tamam);
  const s = al.durum;
  assert.ok(!O.at(s, s.oyuncular[1].el[0]).tamam, 'kullanmadan atamaz');
  const g = O.geriKoy(s);
  assert.ok(g.tamam);
  assert.equal(g.durum.faz, 'cek');
  assert.deepEqual(g.durum.oyuncular[1].el, d.oyuncular[1].el);
});

test('dört botla 200 el: taş sayısı her hamlede tutarlı, el mutlaka sonuçlanır, botlar geçerli oynar', () => {
  let biten = 0, deste = 0;
  for (let t = 1; t <= 200; t++) {
    let d = O.yeniEl(t * 7919, t % 4);
    d.oyuncular.forEach((o) => (o.insan = false));
    let adim = 0;
    while (!d.bitti && adim < 200) {
      const once = d.sira;
      const n = botTuru(d);
      assert.notEqual(n, d, `bot oynayamadı (tohum ${t})`);
      d = n;
      const say = O.tasSayimi(d);
      assert.equal(say.toplam, 106); assert.equal(say.tekrar, false);
      if (!d.bitti) { assert.equal(d.sira, (once + 1) % 4); assert.equal(d.faz, 'cek'); for (const o of d.oyuncular) assert.ok(o.el.length >= 1); }
      for (const p of d.masa) assert.ok(perDegerlendir(p.taslar, d.okey).gecerli, 'masadaki per geçersiz');
      adim++;
    }
    assert.ok(d.bitti, `el bitmedi (tohum ${t})`);
    if (d.bitti!.neden === 'bitirdi') biten++; else deste++;
  }
  assert.ok(biten + deste === 200);
});

test('bot görünümü insanın elini içermez', () => {
  const d = O.yeniEl(9, 1);
  const g = botGorunumu(d, 1);
  const metin = JSON.stringify(g);
  assert.ok(!('oyuncular' in g));
  for (const o of g.digerleri) assert.deepEqual(Object.keys(o).sort(), ['acti', 'ad', 'atilanlar', 'elSayisi']);
  // insanın elindeki ve botun elinde olmayan taşlar görünümde el olarak geçmez
  assert.deepEqual(g.el, d.oyuncular[1].el);
  assert.ok(metin.length > 0);
});

test('en iyi per bulucu ayrık perler döndürür', () => {
  const okey = okeyHesapla(k(2, 4));
  const el = [k(3, 9), k(3, 10), k(3, 11), k(0, 11), k(1, 11), k(2, 5)];
  const s = enIyiPerler(el, okey);
  const hepsi = s.gruplar.flat();
  assert.equal(new Set(hepsi).size, hepsi.length);
  for (const g of s.gruplar) assert.ok(perDegerlendir(g, okey).gecerli);
  assert.ok(s.toplam >= 30);
});
