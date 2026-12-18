// Gün planı: şablon seçer, yuvaları havuzlardan doldurur, sonra planı doğrular.
// Plan günün başında bir kez üretilir ve kaydedilir; görevler tamamlandıkça yeniden üretilmez.
import { rastgele, sec, karistir, metinTohum, tamsayi, type Rastgele } from './rastgele.ts';
import { DERS_HAVUZU, GUN_SABLONLARI, KULUP_HAVUZU, type GorevTur, type GunSablonu, type Yuva } from '../../icerik/barbie/gunSablonlari.ts';
import { SUNUM_GUNU, haftaSonuMu, saatYaz, UYANMA } from '../../icerik/barbie/takvim.ts';
import { YERLER, YEMEK_YERLERI, yerVarMi, type YerId } from '../../icerik/barbie/yerler.ts';
import { type Stil } from '../../icerik/barbie/kiyafetler.ts';
import { MAKYAJ_ADI, type MakyajTur } from '../../icerik/barbie/makyaj.ts';
import { URUNLER, LISTE_UST_SINIR, urunBul } from '../../icerik/barbie/market.ts';
import { EN_UCUZ_ANA_YEMEK } from '../../icerik/barbie/yemekYerleri.ts';

export type OlayTip =
  | 'uyandi' | 'hazirim' | 'vardi' | 'dersKatildi' | 'kulupTamam' | 'odevBitti' | 'dinlendi'
  | 'provaBitti' | 'sunumBitti' | 'okeyElBitti' | 'yemekYendi' | 'odemeYapildi'
  | 'kenBitti' | 'partiBitti' | 'tatliBitti';

export type Adim =
  | { id: string; metin: string; tip: 'olay'; olay: OlayTip; yerler?: YerId[] }
  | { id: string; metin: string; tip: 'kiyafet'; stil: Stil }
  | { id: string; metin: string; tip: 'makyaj'; gerekli: MakyajTur[] }
  | { id: string; metin: string; tip: 'makyajYok' }
  | { id: string; metin: string; tip: 'liste' };

export interface PlanGorevi {
  id: string;
  tur: GorevTur;
  baslik: string;
  aciklama: string;
  saat: number;
  bitis: number;
  /** haritada işaretlenen yer(ler); yemek görevinde beş noktanın hepsi */
  yerler: YerId[];
  adimlar: Adim[];
  zorunlu: true;
  odul: number;
  ders?: { kod: string; ad: string };
  kulup?: { ad: string; konu: string };
  liste?: { urun: string; adet: number }[];
  telafi: string;
}
export interface GunPlani { gun: number; sablon: string; sablonAdi: string; ozel: boolean; gorevler: PlanGorevi[] }

const ODA: YerId[] = ['maviYurt'];
const makyajMetni = (m: MakyajTur[]) => m.map((t) => MAKYAJ_ADI[t].toLocaleLowerCase('tr')).join(' + ');

/** Bir görev türünün planda kendisinden önce bulunması gereken türler (en az biri) */
export const ONCEKI: Partial<Record<GorevTur, GorevTur[][]>> = {
  hazirlan: [['uyan']],
  kombin: [['uyan']],
  ders: [['hazirlan', 'kombin']],
  kulup: [['hazirlan', 'kombin']],
  alisveris: [['hazirlan', 'kombin']],
  yemek: [['hazirlan', 'kombin']],
  odev: [['uyan']],
  dinlen: [['uyan']],
  yurdaDon: [['ders', 'kulup', 'yemek', 'alisveris']],
  aksamHazirlan: [['uyan']],
  bulusma101: [['aksamHazirlan', 'hazirlan', 'kombin']],
  prova: [['uyan']],
  sinifaGit: [['prova'], ['hazirlan']],
  sunum: [['sinifaGit'], ['kombin']],
  kenBulusma: [['hazirlan', 'aksamHazirlan', 'kombin']],
  dreamParti: [['aksamHazirlan']],
  tatliSusleme: [['hazirlan', 'kombin']],
};

interface Kurucu { gun: number; r: Rastgele; para: number; kullanilanDers: Set<string> }

function gorevKur(tur: GorevTur, y: Yuva, k: Kurucu, sira: number): PlanGorevi {
  const id = `g${k.gun}-${sira}-${tur}`;
  const temel = { id, tur, saat: y.saat, bitis: y.bitis, zorunlu: true as const, odul: 10 };
  const stil = y.stil ?? 'ders', makyaj = y.makyaj ?? ['ruj'];
  switch (tur) {
    case 'uyan':
      return { ...temel, baslik: 'Uyan', aciklama: 'Mavi Yurt\'taki odanda güne başla.', yerler: ODA, odul: 5,
        adimlar: [{ id: 'uyan', metin: 'Yataktan kalk (E)', tip: 'olay', olay: 'uyandi' }], telafi: 'Uyanmak için yatağın yanında E.' };
    case 'hazirlan':
    case 'aksamHazirlan': {
      const aksam = tur === 'aksamHazirlan';
      return { ...temel, baslik: aksam ? 'Akşam buluşmasına hazırlan' : 'Hazırlan', yerler: ODA,
        aciklama: `Dolaptan istediğin kombini giy (pijama yalnızca yurtta), aynanın önünde ${makyajMetni(makyaj)} sür, sonra "Hazırım" de.`,
        adimlar: [
          { id: 'kiyafet', metin: 'Pijamayı çıkar, istediğini giy (dolap)', tip: 'kiyafet', stil },
          { id: 'makyaj', metin: `Makyaj: ${makyajMetni(makyaj)} (ayna)`, tip: 'makyaj', gerekli: makyaj },
          { id: 'hazirim', metin: '"Hazırım" düğmesine bas', tip: 'olay', olay: 'hazirim' },
        ], telafi: 'Geç kalsan da hazırlanabilirsin; sonraki etkinliğe geç katılım hakkın var.' };
    }
    case 'kombin':
      return { ...temel, baslik: 'Sunum için giyin', yerler: ODA, odul: 10,
        aciklama: 'Dolabı aç, sunumda giymek istediğin kombini seç ve "Hazırım" de. Pijamayla dışarı çıkılmaz.',
        adimlar: [
          { id: 'kiyafet', metin: 'Pijamayı çıkar, istediğini giy (dolap)', tip: 'kiyafet', stil: 'sunum' },
          { id: 'hazirim', metin: '"Hazırım" düğmesine bas', tip: 'olay', olay: 'hazirim' },
        ], telafi: 'İstediğin an giyinebilirsin.' };
    case 'ders': {
      const adaylar = DERS_HAVUZU.filter((d) => !k.kullanilanDers.has(d.kod) && !(d.kod === SUNUM_GUNU.dersKodu && k.gun === SUNUM_GUNU.gun));
      const d = sec(k.r, adaylar);
      k.kullanilanDers.add(d.kod);
      return { ...temel, baslik: `${d.kod} dersi`, ders: { kod: d.kod, ad: d.ad }, yerler: [d.yer], odul: 20,
        aciklama: `${d.ad} dersi ${saatYaz(y.saat)}–${saatYaz(y.bitis)} arası ${YERLER[d.yer].ad}'nda. Sınıfa gir ve sıranda derse katıl.`,
        adimlar: [
          { id: 'var', metin: `${YERLER[d.yer].kisa} sınıfına gir`, tip: 'olay', olay: 'vardi', yerler: [d.yer] },
          { id: 'katil', metin: 'Sıraya otur ve derse katıl (E)', tip: 'olay', olay: 'dersKatildi', yerler: [d.yer] },
        ], telafi: 'Geç kaldıysan sınıfa yine gir: "Geç katıl" ile dersi telafi edersin (ödül yarıya iner).' };
    }
    case 'kulup': {
      const c = sec(k.r, KULUP_HAVUZU);
      return { ...temel, baslik: 'Kulüp toplantısı', kulup: { ad: c.ad, konu: c.konu }, yerler: ['kulupOdasi'], odul: 15,
        aciklama: `${c.ad}: "${c.konu}" toplantısı Kahve Dünyası'nda (eski Bado binası), içerideki büyük masada.`,
        adimlar: [
          { id: 'var', metin: 'Kahve Dünyası\'na gir', tip: 'olay', olay: 'vardi', yerler: ['kulupOdasi'] },
          { id: 'toplanti', metin: 'Toplantıya katıl ve oylamaları yap (E)', tip: 'olay', olay: 'kulupTamam', yerler: ['kulupOdasi'] },
        ], telafi: 'Toplantıyı kaçırdıysan Kahve Dünyası\'nda notları okuyup oylamaya yine katılabilirsin.' };
    }
    case 'alisveris': {
      const liste = listeUret(k.r, Math.min(LISTE_UST_SINIR, Math.max(0, k.para - EN_UCUZ_ANA_YEMEK)));
      return { ...temel, baslik: 'Market alışverişi', liste, yerler: ['market'], odul: 15,
        aciklama: `Kampüs marketinden listedekileri al: ${liste.map((l) => `${l.adet} × ${urunBul(l.urun)!.ad}`).join(', ')}.`,
        adimlar: [
          { id: 'liste', metin: 'Listedeki ürünleri sepete ekle ve öde', tip: 'liste' },
          { id: 'odeme', metin: 'Kasada öde', tip: 'olay', olay: 'odemeYapildi', yerler: ['market'] },
        ], telafi: 'Paran yetmezse kasadaki "Öğrenci desteği" ya da iade ile görevi tamamlayabilirsin.' };
    }
    case 'yemek':
      return { ...temel, baslik: 'Yemek ye', yerler: [...YEMEK_YERLERI],
        aciklama: 'Bado, O Pilavcı, Yemekhane, The Favorite ya da Ondi: istediğin yere git, sipariş ver ve ye.',
        adimlar: [
          { id: 'siparis', metin: 'Bir noktada ana yemek sipariş et ve öde', tip: 'olay', olay: 'odemeYapildi', yerler: [...YEMEK_YERLERI] },
          { id: 'ye', metin: 'Masaya otur ve ye (E)', tip: 'olay', olay: 'yemekYendi', yerler: [...YEMEK_YERLERI] },
        ], telafi: 'Yemek saatini kaçırsan da beş noktadan biri her zaman açık.' };
    case 'odev':
      return { ...temel, baslik: 'HTML ödevi', yerler: ODA, odul: 20,
        aciklama: 'Odandaki çalışma masasına otur ve dizüstünde üç HTML sorusunu doğru cevapla.',
        adimlar: [{ id: 'odev', metin: 'Çalışma masasında 3 soruyu doğru çöz', tip: 'olay', olay: 'odevBitti', yerler: ODA }],
        telafi: 'Yanlış cevapta ipucu alıp yeniden denersin; ödev kilitlenmez.' };
    case 'dinlen':
      return { ...temel, baslik: 'Dinlen', yerler: ODA, odul: 5,
        aciklama: 'Odanda yatağına uzan ve bir saat dinlen.',
        adimlar: [{ id: 'dinlen', metin: 'Yatakta dinlen (E)', tip: 'olay', olay: 'dinlendi', yerler: ODA }], telafi: 'Dinlenmek her saat mümkün.' };
    case 'yurdaDon':
      return { ...temel, baslik: 'Yurda dön ve rahatla', yerler: ODA, odul: 10,
        aciklama: 'Mavi Yurt\'taki odana dön, aynada makyajını çıkar ve pijamalarını giy.',
        adimlar: [
          { id: 'var', metin: 'Odana dön', tip: 'olay', olay: 'vardi', yerler: ODA },
          { id: 'temiz', metin: 'Makyajı çıkar (ayna)', tip: 'makyajYok' },
          { id: 'pijama', metin: 'Pijama giy (dolap)', tip: 'kiyafet', stil: 'pijama' },
        ], telafi: 'Ne zaman dönersen dön, odada tamamlanır.' };
    case 'bulusma101':
      return { ...temel, baslik: '101\'e git', yerler: ['sosyalMerkez'], odul: 20,
        aciklama: 'Sosyal Merkez\'e git, giriş katındaki okey kafede masaya otur ve bir el 101 oyna.',
        adimlar: [
          { id: 'kiyafet', metin: 'Pijamayla değil, giyinik ol', tip: 'kiyafet', stil: 'aksam' },
          { id: 'var', metin: 'Sosyal Merkez\'e gir', tip: 'olay', olay: 'vardi', yerler: ['sosyalMerkez', 'okeyKafe'] },
          { id: 'el', metin: 'Masaya otur ve bir eli bitir', tip: 'olay', olay: 'okeyElBitti', yerler: ['okeyKafe'] },
        ], telafi: 'Okey kafe gece boyunca açık; geç gelsen de bir el oynayabilirsin.' };
    case 'kenBulusma':
      return { ...temel, baslik: 'Ken\'le buluşma', yerler: ['kenOdasi'], odul: 20,
        aciklama: 'Bordo Yurt A\'daki Ken\'in odasına git; masada birlikte bir şeyler yiyip için ve sohbet edin.',
        adimlar: [
          { id: 'var', metin: 'Ken\'in odasına gir (Bordo Yurt A)', tip: 'olay', olay: 'vardi', yerler: ['kenOdasi'] },
          { id: 'ken', metin: 'Masaya otur: birlikte ye, iç, sohbet et (E)', tip: 'olay', olay: 'kenBitti', yerler: ['kenOdasi'] },
        ], telafi: 'Ken akşam boyunca odasında; geç gelsen de buluşma olur.' };
    case 'dreamParti':
      return { ...temel, baslik: 'Dream House partisi', yerler: ['ikiKola'], odul: 25,
        aciklama: 'Kafes\'in yanındaki İki Kola Kafası\'nda Dream House partisine git ve dans pistinde ritmi tuttur.',
        adimlar: [
          { id: 'kiyafet', metin: 'Pijamayla değil, giyinik ol', tip: 'kiyafet', stil: 'aksam' },
          { id: 'var', metin: 'İki Kola Kafası\'na gir', tip: 'olay', olay: 'vardi', yerler: ['ikiKola'] },
          { id: 'dans', metin: 'Dans pistinde bir şarkı dans et (E)', tip: 'olay', olay: 'partiBitti', yerler: ['ikiKola'] },
        ], telafi: 'Parti gece yarısına kadar sürüyor; geç kalsan da piste çıkabilirsin.' };
    case 'tatliSusleme':
      return { ...temel, baslik: 'Cupcake süsle', yerler: ['tatlici'], odul: 15,
        aciklama: 'Kafes\'in yanındaki tatlıcıda siparişteki cupcake\'i krema ve süslerle hazırla.',
        adimlar: [
          { id: 'susle', metin: 'Tatlıcıda siparişteki cupcake\'i süsle (E)', tip: 'olay', olay: 'tatliBitti', yerler: ['tatlici'] },
        ], telafi: 'Tatlıcı akşama kadar açık.' };
    case 'prova':
      return { ...temel, baslik: 'Sunumu prova et', yerler: ODA, odul: 15,
        aciklama: 'Çalışma masasına otur ve sunum slaytlarını baştan sona prova et.',
        adimlar: [{ id: 'prova', metin: 'Çalışma masasında provayı bitir', tip: 'olay', olay: 'provaBitti', yerler: ODA }],
        telafi: 'Prova her an yapılabilir.' };
    case 'sinifaGit':
      return { ...temel, baslik: 'Sınıfa git', yerler: [SUNUM_GUNU.sinif], odul: 10,
        aciklama: `${SUNUM_GUNU.dersKodu} sunumu ${saatYaz(SUNUM_GUNU.saat)}'de ${YERLER[SUNUM_GUNU.sinif].ad}'nda. Sınıfa gir.`,
        adimlar: [
          { id: 'kiyafet', metin: 'Pijamayla değil, giyinik ol', tip: 'kiyafet', stil: 'sunum' },
          { id: 'var', metin: `${YERLER[SUNUM_GUNU.sinif].kisa} sınıfına gir`, tip: 'olay', olay: 'vardi', yerler: [SUNUM_GUNU.sinif] },
        ], telafi: 'Geç kalırsan hocadan ek süre istenmiş sayılır; sınıfa gir, sunum yine başlar.' };
    case 'sunum':
      return { ...temel, baslik: `${SUNUM_GUNU.dersKodu} sunumu`, ders: { kod: SUNUM_GUNU.dersKodu, ad: SUNUM_GUNU.dersAdi }, yerler: [SUNUM_GUNU.sinif], odul: 40,
        aciklama: `Kürsüye geç ve "${SUNUM_GUNU.proje}" sunumunu başlat.`,
        adimlar: [
          { id: 'kiyafet', metin: 'Pijamayla değil, giyinik ol', tip: 'kiyafet', stil: 'sunum' },
          { id: 'sunum', metin: 'Kürsüde sunumu başlat ve bitir (E)', tip: 'olay', olay: 'sunumBitti', yerler: [SUNUM_GUNU.sinif] },
        ], telafi: 'Sunum saati geçse de sınıfta başlatabilirsin.' };
  }
}

/** Alışveriş listesi: 3 farklı ürün, en az iki farklı raftan, toplamı üst sınırı aşmaz */
export function listeUret(r: Rastgele, ustSinir: number): { urun: string; adet: number }[] {
  for (let deneme = 0; deneme < 40; deneme++) {
    const secilen = karistir(r, URUNLER).slice(0, 3);
    if (new Set(secilen.map((u) => u.raf)).size < 2) continue;
    const liste = secilen.map((u) => ({ urun: u.id, adet: u.fiyat <= 12 ? tamsayi(r, 1, 3) : tamsayi(r, 1, 2) }));
    while (listeTutari(liste) > ustSinir && liste.some((l) => l.adet > 1)) liste.find((l) => l.adet > 1)!.adet--;
    if (listeTutari(liste) <= ustSinir) return liste;
  }
  // bütçe çok düşükse en ucuz iki ürün (kasadaki öğrenci desteği eksik kalanı karşılar)
  return [...URUNLER].sort((a, b) => a.fiyat - b.fiyat).slice(0, 2).map((u) => ({ urun: u.id, adet: 1 }));
}
export const listeTutari = (l: { urun: string; adet: number }[]) => l.reduce((t, x) => t + (urunBul(x.urun)?.fiyat ?? 0) * x.adet, 0);

export function sunumSablonu(): GunSablonu {
  const t = SUNUM_GUNU.saat;
  return { id: 'sunumGunu', ad: `${SUNUM_GUNU.dersKodu} Sunum Günü`, haftaIci: true, haftaSonu: true, yuvalar: [
    { havuz: ['uyan'], saat: UYANMA, bitis: UYANMA + 10 },
    { havuz: ['kombin'], saat: UYANMA + 10, bitis: UYANMA + 60 },
    { havuz: ['hazirlan'], saat: UYANMA + 60, bitis: UYANMA + 100, stil: 'sunum', makyaj: ['ruj', 'far', 'eyeliner'] },
    { havuz: ['prova'], saat: UYANMA + 105, bitis: t - 90 },
    { havuz: ['sinifaGit'], saat: t - 75, bitis: t - 10 },
    { havuz: ['sunum'], saat: t, bitis: t + 40 },
    // sunumdan sonra: yemek, market, ödev ve akşam 101
    { havuz: ['yemek'], saat: t + 50, bitis: t + 120 },
    { havuz: ['alisveris'], saat: t + 135, bitis: t + 200 },
    { havuz: ['odev'], saat: t + 215, bitis: t + 300 },
    { havuz: ['bulusma101'], saat: t + 420, bitis: t + 540 },
  ] };
}

/** Günün planını üretir. Aynı (tohum, gün) her zaman aynı planı verir. */
export function planUret(tohum: number, gun: number, para: number, oncekiSablon?: string): GunPlani {
  const r = rastgele(metinTohum(`${tohum}:${gun}`));
  const ozel = gun === SUNUM_GUNU.gun;
  let sablon: GunSablonu;
  if (ozel) sablon = sunumSablonu();
  else {
    const hs = haftaSonuMu(gun);
    const uygun = GUN_SABLONLARI.filter((s) => (hs ? s.haftaSonu : s.haftaIci));
    const farkli = uygun.filter((s) => s.id !== oncekiSablon);
    sablon = sec(r, farkli.length ? farkli : uygun);
  }
  const k: Kurucu = { gun, r, para, kullanilanDers: new Set() };
  const kullanilanTur = new Set<GorevTur>();
  const gorevler = sablon.yuvalar.map((y, i) => {
    const adaylar = y.havuz.filter((t) => !kullanilanTur.has(t));
    const tur = sec(r, adaylar.length ? adaylar : y.havuz);
    kullanilanTur.add(tur);
    // hazırlanma yuvası "kombin" türüyle doluysa stil yine yuvadan gelir
    return gorevKur(tur, y, k, i + 1);
  });
  const plan: GunPlani = { gun, sablon: sablon.id, sablonAdi: sablon.ad, ozel, gorevler };
  const hata = planDogrula(plan);
  if (hata.length) throw new Error(`Gün planı geçersiz (${sablon.id}): ${hata.join('; ')}`);
  return plan;
}

/** Planın kurallara uygunluğu: boş dizi = geçerli */
export function planDogrula(p: GunPlani): string[] {
  const h: string[] = [];
  const g = p.gorevler;
  if (!g.length || g[0].tur !== 'uyan') h.push('Gün uyanarak başlamalı');
  if (g.filter((x) => x.tur !== 'uyan').length < 3) h.push('Günde en az üç ana görev olmalı');
  const turler = g.map((x) => x.tur);
  if (new Set(turler).size !== turler.length) h.push('Aynı görev türü bir günde iki kez var');
  if (new Set(g.map((x) => x.id)).size !== g.length) h.push('Görev kimlikleri tekrar ediyor');
  g.forEach((x, i) => {
    if (x.bitis <= x.saat) h.push(`${x.baslik}: bitiş başlangıçtan önce`);
    for (const y of x.yerler) if (!yerVarMi(y)) h.push(`${x.baslik}: haritada olmayan yer ${y}`);
    if (!x.adimlar.length) h.push(`${x.baslik}: adımı yok`);
    if (x.adimlar.every((a) => a.tip === 'olay' && a.olay === 'vardi')) h.push(`${x.baslik}: yalnızca yere varmakla bitiyor`);
    if (i > 0) {
      const o = g[i - 1];
      if (o.bitis > x.saat) h.push(`${o.baslik} ile ${x.baslik} çakışıyor`);
      const farkliYer = !o.yerler.some((y) => x.yerler.includes(y));
      if (farkliYer && x.saat - o.bitis < 10) h.push(`${o.baslik} → ${x.baslik}: yol için süre yok`);
    }
    for (const grup of ONCEKI[x.tur] ?? []) if (!g.slice(0, i).some((o) => grup.includes(o.tur))) h.push(`${x.baslik}: önce ${grup.join(' ya da ')} gelmeli`);
    if (x.tur === 'alisveris' && (!x.liste?.length || x.liste.some((l) => !urunBul(l.urun) || l.adet < 1))) h.push('Alışveriş listesi geçersiz');
  });
  if (p.ozel) {
    for (const t of ['uyan', 'kombin', 'hazirlan', 'prova', 'sinifaGit', 'sunum', 'yemek', 'alisveris', 'odev', 'bulusma101'] as GorevTur[]) if (!turler.includes(t)) h.push(`Sunum gününde ${t} görevi eksik`);
    const s = g.find((x) => x.tur === 'sunum');
    if (s && (s.ders?.kod !== SUNUM_GUNU.dersKodu || !s.yerler.includes(SUNUM_GUNU.sinif))) h.push('Sunum görevi yanlış ders ya da sınıf');
  }
  return h;
}
