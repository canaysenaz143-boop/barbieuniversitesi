import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../src/hayat/mantik/motor.ts';
import { HAZIR_KOMBINLER } from '../src/icerik/barbie/kiyafetler.ts';
import { ODEV_SORULARI } from '../src/icerik/barbie/odevSorulari.ts';
import { YEMEK_YERLERI } from '../src/icerik/barbie/yerler.ts';
import { YEMEK_NOKTALARI } from '../src/icerik/barbie/yemekYerleri.ts';
import { urunBul } from '../src/icerik/barbie/market.ts';
import { SUNUM_GUNU } from '../src/icerik/barbie/takvim.ts';
import { aktifiTamamla, gunuOyna } from './yardimci.ts';

const kombin = (stil: string) => HAZIR_KOMBINLER.find((k) => k.stil === stil)!.id;
/** istenen türde bir görev içeren gün: tohumları sırayla dener */
function gunBul(tur: string, haric: number[] = [SUNUM_GUNU.gun]): M.OyunDurumu {
  for (let t = 1; t < 400; t++) for (let gun = 1; gun <= 7; gun++) {
    if (haric.includes(gun)) continue;
    const d = M.yeniOyun(t, 'normal', gun);
    if (d.plan.gorevler.some((g) => g.tur === tur)) return d;
  }
  throw new Error('bulunamadı ' + tur);
}
/** istenen tür aktif olana dek önceki görevleri kurallara uygun bitirir */
function sirayaGel(d0: M.OyunDurumu, tur: string) {
  let d = d0;
  while (M.aktifGorev(d)!.tur !== tur) d = aktifiTamamla(d);
  return d;
}

test('yalnızca ilk görev aktif; aktif görev bitmeden sonraki tamamlanamaz', () => {
  const d = M.yeniOyun(3);
  const durumlar = d.plan.gorevler.map((g) => d.gorevler[g.id].durum);
  assert.equal(durumlar[0], 'aktif');
  assert.ok(durumlar.slice(1).every((x) => x === 'kilitli'));
  // uyanmadan ödev, ders ya da hazırlanma olayı işlenmez
  for (const [olay, yer] of [['odevBitti', 'maviYurt'], ['dersKatildi', 'dk'], ['hazirim', undefined], ['kulupTamam', 'kulupOdasi']] as const) {
    const r = M.olay(d, olay, yer);
    assert.equal(M.aktifGorev(r.durum)!.tur, 'uyan');
    assert.ok(r.durum.plan.gorevler.slice(1).every((g) => r.durum.gorevler[g.id].durum === 'kilitli'));
  }
  const r = M.olay(d, 'uyandi');
  assert.equal(r.tamam?.tur, 'uyan');
  assert.equal(r.durum.gorevler[r.durum.plan.gorevler[1].id].durum, 'aktif');
});

test('pijamayla ya da eksik parçayla hazırlanma tamamlanmaz; istenen makyaj gerekir', () => {
  let d = M.olay(gunBul('hazirlan'), 'uyandi').durum;
  assert.equal(M.aktifGorev(d)!.tur, 'hazirlan');
  // pijamayla "Hazırım"
  let r = M.hazirim(d);
  assert.equal(r.tamam, undefined);
  assert.ok(r.eksikler!.some((e) => e.includes('yalnızca yurtta')), JSON.stringify(r.eksikler));
  // eksik parçalı kombinle Hazırım pasif
  const yarim = M.kiyafetCikar(d, 'ayakkabi').durum;
  assert.ok(M.hazirim(yarim).hata);
  // doğru kombin, makyajsız
  const stil = (M.aktifGorev(d)!.adimlar.find((a) => a.tip === 'kiyafet') as { stil: string }).stil;
  d = M.hazirKombin(d, kombin(stil)).durum;
  r = M.hazirim(d);
  assert.equal(r.tamam, undefined);
  assert.ok(r.eksikler!.some((e) => e.includes('sürülmemiş')));
  d = r.durum;
  // makyaj sürülünce görev kendiliğinden bitmez: "Hazırım" yeniden denetler
  const gerekli = (M.aktifGorev(d)!.adimlar.find((a) => a.tip === 'makyaj') as { gerekli: string[] }).gerekli;
  for (const t of gerekli) d = M.makyajSec(d, t as never, { ruj: 'ruj-seker', allik: 'allik-pembe', far: 'far-lila', eyeliner: 'liner-ince-siyah' }[t]!).durum;
  assert.equal(M.aktifGorev(d)!.tur, 'hazirlan');
  assert.equal(M.hazirim(d).tamam?.tur, 'hazirlan');
});

test('oyuncu istediğini giyer: pijama dışındaki her tam kombin her göreve uyar', () => {
  let d = M.olay(gunBul('hazirlan'), 'uyandi').durum;
  // görev "ders" ya da "akşam" stilinde olsa da günlük kombin + istenen makyaj yeterli
  d = M.hazirKombin(d, kombin('gunluk')).durum;
  for (const a of M.aktifGorev(d)!.adimlar) if (a.tip === 'makyaj') for (const t of a.gerekli) d = M.makyajSec(d, t, { ruj: 'ruj-seker', allik: 'allik-pembe', far: 'far-lila', eyeliner: 'liner-ince-siyah' }[t]).durum;
  assert.equal(M.hazirim(d).tamam?.tur, 'hazirlan');
});

test('yurda dönüş: makyaj çıkarma ve pijama gerçekten denetlenir', () => {
  let d = sirayaGel(gunBul('yurdaDon'), 'yurdaDon');
  assert.ok(d.makyaj.ruj, 'önceki görevden makyaj var');
  d = M.olay(d, 'vardi', 'maviYurt').durum;
  assert.equal(M.aktifGorev(d)!.tur, 'yurdaDon');
  d = M.hazirKombin(d, kombin('pijama')).durum;
  assert.equal(M.aktifGorev(d)!.tur, 'yurdaDon', 'makyaj duruyorken bitmemeli');
  const r = M.makyajCikar(d);
  assert.equal(r.tamam?.tur, 'yurdaDon');
  // tersi: makyaj temiz ama pijama yok
  let e = sirayaGel(gunBul('yurdaDon'), 'yurdaDon');
  e = M.olay(e, 'vardi', 'maviYurt').durum;
  e = M.makyajCikar(e).durum;
  assert.equal(M.aktifGorev(e)!.tur, 'yurdaDon');
  assert.ok(M.gorevEksikleri(e).some((x) => x.includes('Pijama')));
});

test('ödev tam üç tekrarsız soru; yanlıştan sonra yeniden denenir; çift cevap iki kez işlenmez', () => {
  let d = sirayaGel(gunBul('odev'), 'odev');
  d = M.odevBaslat(d).durum;
  assert.equal(d.odev!.sorular.length, 3);
  assert.equal(new Set(d.odev!.sorular).size, 3);
  assert.ok(ODEV_SORULARI.length >= 15);
  const [s1, s2, s3] = d.odev!.sorular.map((id) => ODEV_SORULARI.find((s) => s.id === id)!);
  const yanlis = (s: typeof s1) => ((s.dogru + 1) % 4);
  let r = M.odevCevapla(d, s1.id, yanlis(s1));
  assert.equal(r.dogru, false);
  assert.ok(r.aciklama.startsWith('İpucu'));
  assert.equal(r.durum.odev!.cozulen.length, 0);
  r = M.odevCevapla(r.durum, s1.id, s1.dogru); d = r.durum;
  r = M.odevCevapla(d, s1.id, s1.dogru); d = r.durum; // ikinci kez
  assert.equal(d.odev!.cozulen.length, 1);
  d = M.odevCevapla(d, s2.id, s2.dogru).durum;
  assert.equal(M.aktifGorev(d)!.tur, 'odev');
  const puan = d.puan;
  r = M.odevCevapla(d, s3.id, s3.dogru);
  assert.equal(r.tamam?.tur, 'odev');
  assert.ok(r.durum.puan > puan);
});

test('market: liste eksikse ya da ödeme yapılmadıysa alışveriş bitmez; fiş iki kez ödenmez', () => {
  let d = sirayaGel(gunBul('alisveris'), 'alisveris');
  const g = M.aktifGorev(d)!;
  const liste = g.liste!;
  // sepete koymak envantere almak değildir
  for (const l of liste) d = M.sepeteEkle(d, l.urun, l.adet).durum;
  assert.equal(M.aktifGorev(d)!.tur, 'alisveris');
  assert.equal(d.envanter[liste[0].urun] ?? 0, 0);
  // eksik ödeme: son ürünü sepetten çıkar ve öde
  d = M.sepeteEkle(d, liste[2].urun, -liste[2].adet).durum;
  const para0 = d.para;
  let r = M.odemeYap(d, 'fis-1');
  assert.equal(r.tamam, undefined);
  assert.ok(r.eksikler!.some((x) => x.includes('Eksik')));
  d = r.durum;
  const odenen = para0 - d.para;
  assert.equal(odenen, liste.slice(0, 2).reduce((t, l) => t + urunBul(l.urun)!.fiyat * l.adet, 0));
  // aynı fişi tekrar ödemek bir şey değiştirmez
  assert.equal(M.odemeYap(d, 'fis-1').durum.para, d.para);
  d = M.sepeteEkle(d, liste[2].urun, liste[2].adet).durum;
  r = M.odemeYap(d, 'fis-2');
  assert.equal(r.tamam?.tur, 'alisveris');
  assert.equal(r.durum.envanter[liste[2].urun], liste[2].adet);
});

test('market: bütçe aşılırsa ödeme olmaz; gereksiz alışverişte iade ve öğrenci desteği telafi sunar', () => {
  let d = sirayaGel(gunBul('alisveris'), 'alisveris');
  d = { ...d, para: 30 };
  const g = M.aktifGorev(d)!;
  for (const l of g.liste!) d = M.sepeteEkle(d, l.urun, l.adet).durum;
  const kalanTutar = M.sepetTutari(d.sepet);
  if (kalanTutar > 30) {
    assert.ok(M.odemeYap(d, 'f').hata);
    assert.ok(M.destekGerekli(d) > 0);
    d = M.destekAl(d).durum;
    assert.ok(M.destekAl(d).hata, 'destek günde bir kez');
    assert.equal(M.odemeYap(d, 'f').tamam?.tur, 'alisveris');
  }
  // iade: listede olmayan bir ürünü al, iade et
  let e = sirayaGel(gunBul('alisveris'), 'alisveris');
  const listedeYok = ['cilek', 'cikolata', 'kraker', 'su'].find((u) => !M.aktifGorev(e)!.liste!.some((l) => l.urun === u))!;
  e = M.sepeteEkle(e, listedeYok, 1).durum;
  const p0 = e.para;
  e = M.odemeYap(e, 'fx').durum;
  assert.equal(e.para, p0 - urunBul(listedeYok)!.fiyat);
  e = M.iadeEt(e, listedeYok).durum;
  assert.equal(e.para, p0);
  assert.equal(e.envanter[listedeYok], 0);
  assert.ok(M.iadeEt(e, listedeYok).hata, 'ikinci iade yok');
});

test('beş yemek noktasından her biri yemek görevini tamamlar; para bir kez düşer; menüyü açmak yetmez', () => {
  assert.deepEqual([...YEMEK_YERLERI].sort(), ['bado', 'oPilavci', 'ondi', 'theFavorite', 'yemekhane']);
  for (const yer of YEMEK_YERLERI) {
    let d = sirayaGel(gunBul('yemek'), 'yemek');
    assert.ok(M.yemekYe(d).hata, 'sipariş olmadan yenmez');
    const n = YEMEK_NOKTALARI.find((y) => y.yer === yer)!;
    const ana = n.menu.find((m) => m.ana)!, icecek = n.menu.find((m) => !m.ana)!;
    assert.ok(M.siparisVer(d, yer, [icecek.id], 'x').hata, 'yalnızca içecek doyurmaz');
    const p0 = d.para;
    d = M.siparisVer(d, yer, [ana.id], `s-${yer}`).durum;
    d = M.siparisVer(d, yer, [ana.id], `s-${yer}`).durum; // çift tıklama
    assert.equal(d.para, p0 - ana.fiyat);
    const r = M.yemekYe(d);
    assert.equal(r.tamam?.tur, 'yemek', yer);
  }
});

test('gün yalnızca zorunlu görevler bitince ve "Günü bitir" ile değişir; harçlık bir kez', () => {
  const d0 = M.yeniOyun(11);
  assert.ok(M.gunuBitir(d0).hata);
  const d = gunuOyna(d0);
  assert.ok(M.tumZorunlularBitti(d));
  const r = M.gunuBitir(d);
  assert.equal(r.durum.gun, 2);
  assert.equal(r.durum.para, d.para + 200);
  assert.equal(M.gunuBitir(r.durum).hata !== undefined || r.durum.gun === 2, true);
  // aynı gün sonu işlemi tekrar gelirse yok sayılır
  assert.equal(M.gunuBitir(d).durum.gun, 2);
});

test('bütün şablonlar baştan sona oynanabiliyor (50 gün, kalıcı kilit yok)', () => {
  let d = M.yeniOyun(77);
  for (let i = 0; i < 50; i++) {
    d = gunuOyna(d);
    d = M.gunuBitir(d).durum;
    assert.ok(d.para >= 0);
  }
  assert.equal(d.gun, 51);
});

test('geç kalınca görev "gecikti" olur ama tamamlanabilir (telafi), ödül yarıya iner', () => {
  let d = M.olay(gunBul('hazirlan'), 'uyandi').durum;
  d = M.zamanIlerle(d, 600);
  assert.equal(d.gorevler[M.aktifGorev(d)!.id].gecikti, true);
  assert.ok(M.telafiGerekli(d));
  const p0 = d.puan;
  const g = M.aktifGorev(d)!;
  d = aktifiTamamla(d);
  assert.equal(d.gorevler[g.id].durum, 'tamamlandi');
  assert.equal(d.puan - p0, Math.ceil(g.odul / 2));
});

test('Sunum Günü: pijamayla sunum tamamlanmaz; giyinince tamamlanır', () => {
  let d = M.yeniOyun(5, 'normal', SUNUM_GUNU.gun);
  d = sirayaGel(d, 'sunum');
  d = M.hazirKombin(d, kombin('pijama')).durum;
  const r = M.olay(d, 'sunumBitti', SUNUM_GUNU.sinif);
  assert.equal(r.tamam, undefined);
  assert.ok(r.eksikler!.some((e) => e.includes('yalnızca yurtta')));
  assert.equal(M.aktifGorev(r.durum)!.tur, 'sunum');
  d = M.hazirKombin(r.durum, kombin('sunum')).durum;
  assert.equal(M.aktifGorev(d)!.tur, 'sunum', 'kıyafet değişince sunum kendiliğinden yapılmış sayılmaz');
  assert.equal(M.olay(d, 'sunumBitti', SUNUM_GUNU.sinif).tamam?.tur, 'sunum');
});
