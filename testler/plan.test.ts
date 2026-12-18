import { test } from 'node:test';
import assert from 'node:assert/strict';
import { planUret, planDogrula } from '../src/hayat/mantik/plan.ts';
import { SUNUM_GUNU } from '../src/icerik/barbie/takvim.ts';
import { GUN_SABLONLARI } from '../src/icerik/barbie/gunSablonlari.ts';
import { YERLER } from '../src/icerik/barbie/yerler.ts';

test('en az beş günlük plan şablonu var', () => {
  assert.ok(GUN_SABLONLARI.length >= 5);
});

test('her gün en az üç ana görev; saatler çakışmıyor, sıra ve bağımlılıklar geçerli', () => {
  const kullanilan = new Set<string>();
  for (const tohum of [1, 7, 42, 2213, 99999]) {
    let onceki: string | undefined;
    for (let gun = 1; gun <= 40; gun++) {
      const p = planUret(tohum, gun, 300, onceki);
      onceki = p.sablon;
      kullanilan.add(p.sablon);
      assert.deepEqual(planDogrula(p), [], `tohum ${tohum} gün ${gun}`);
      assert.ok(p.gorevler.filter((g) => g.tur !== 'uyan').length >= 3);
      assert.equal(p.gorevler[0].tur, 'uyan');
      for (let i = 1; i < p.gorevler.length; i++) assert.ok(p.gorevler[i - 1].bitis <= p.gorevler[i].saat);
      for (const g of p.gorevler) for (const y of g.yerler) assert.ok(y in YERLER, `haritada olmayan yer ${y}`);
      // aynı saate iki zorunlu etkinlik yok
      assert.equal(new Set(p.gorevler.map((g) => g.saat)).size, p.gorevler.length);
    }
  }
  assert.ok(kullanilan.size >= 5, `kullanılan şablonlar: ${[...kullanilan]}`);
});

test('plan aynı tohum ve günde aynıdır (görev bitince yeniden üretilmez)', () => {
  assert.deepEqual(planUret(5, 4, 400), planUret(5, 4, 400));
});

test('Sunum Günü doğru ders adıyla ve bütün özel görevleriyle açılır', () => {
  for (const tohum of [1, 2, 3, 4, 5]) {
    const p = planUret(tohum, SUNUM_GUNU.gun, 500);
    assert.equal(p.ozel, true);
    const turler = p.gorevler.map((g) => g.tur);
    assert.deepEqual(turler, ['uyan', 'kombin', 'hazirlan', 'prova', 'sinifaGit', 'sunum', 'yemek', 'alisveris', 'odev', 'bulusma101']);
    const s = p.gorevler.find((g) => g.tur === 'sunum')!;
    assert.equal(s.ders?.kod, 'MISY2213-L');
    assert.equal(s.saat, SUNUM_GUNU.saat);
    assert.ok(s.yerler.includes(SUNUM_GUNU.sinif));
  }
});

test('geçersiz plan reddedilir: çakışma, haritada olmayan yer, yalnızca yere varmakla biten görev', () => {
  const p = planUret(1, 1, 500);
  const bozuk = structuredClone(p);
  bozuk.gorevler[2].saat = bozuk.gorevler[1].saat;
  bozuk.gorevler[3].yerler = ['ay' as never];
  bozuk.gorevler[1].adimlar = [{ id: 'x', metin: 'x', tip: 'olay', olay: 'vardi' }];
  const h = planDogrula(bozuk);
  assert.ok(h.some((x) => x.includes('çakışıyor')));
  assert.ok(h.some((x) => x.includes('haritada olmayan')));
  assert.ok(h.some((x) => x.includes('yalnızca yere varmakla')));
});
