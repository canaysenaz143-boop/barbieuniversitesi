// BARBIE ÜNİ: DOLAP
// Her kıyafetin kategorisi, renkleri ve hangi tarza (stil) uyduğu. Görevler "ders kombini", "sunum kombini",
// "pijama" ya da "akşam kombini" ister; bir kombin, giyilen her parça o stili taşıyorsa uygundur.
// Renkler karakterin dokusuna anında boyanır; 'etek' ve aksesuar biçimleri kodla çizilen küçük parçalardır
// (src/hayat/gorunum/karakterGorunum.ts).

export type Stil = 'ders' | 'sunum' | 'pijama' | 'aksam' | 'gunluk';
export type Kategori = 'ust' | 'alt' | 'elbise' | 'ayakkabi' | 'aksesuar';
export type AksesuarYeri = 'bas' | 'boyun' | 'canta' | 'gozluk';

export interface Kiyafet {
  id: string;
  ad: string;
  kategori: Kategori;
  /** ana renk ve vurgu (yaka, kemer, şerit) rengi */
  renk: string;
  vurgu: string;
  stiller: Stil[];
  /** alt ve elbise için: pantolon (bacak boyanır) ya da etek (bacak ten rengi + kodla çizilen etek) */
  bicim?: 'pantolon' | 'etekKisa' | 'etekUzun' | 'sort';
  /** aksesuarlar: nereye takılır ve neye benzer */
  yer?: AksesuarYeri;
  sekil?: 'fiyonk' | 'tac' | 'bant' | 'kolye' | 'canta' | 'gozluk';
}

export const STIL_ADI: Record<Stil, string> = {
  ders: 'Ders kombini', sunum: 'Sunum kombini', pijama: 'Pijama', aksam: 'Akşam buluşması kombini', gunluk: 'Günlük kombin',
};

export const KIYAFETLER: Kiyafet[] = [
  // ÜST
  { id: 'ust-krem-gomlek', ad: 'Krem gömlek', kategori: 'ust', renk: '#fff3df', vurgu: '#f6b9c9', stiller: ['ders', 'sunum', 'gunluk'] },
  { id: 'ust-pembe-kazak', ad: 'Pembe triko kazak', kategori: 'ust', renk: '#f7a1c4', vurgu: '#fff3df', stiller: ['ders', 'gunluk'] },
  { id: 'ust-mavi-tisort', ad: 'Pastel mavi tişört', kategori: 'ust', renk: '#a9d4ef', vurgu: '#ffffff', stiller: ['ders', 'gunluk'] },
  { id: 'ust-pudra-blazer', ad: 'Pudra blazer ceket', kategori: 'ust', renk: '#f2c4cc', vurgu: '#fff8ef', stiller: ['sunum'] },
  { id: 'ust-lila-bluz', ad: 'Lila saten bluz', kategori: 'ust', renk: '#c9a6e8', vurgu: '#f4e6ff', stiller: ['ders', 'aksam'] },
  { id: 'ust-fusya-parilti', ad: 'Parıltılı fuşya bluz', kategori: 'ust', renk: '#e8479b', vurgu: '#ffd1ea', stiller: ['aksam'] },
  { id: 'ust-pijama', ad: 'Kalpli pijama üstü', kategori: 'ust', renk: '#ffd6e7', vurgu: '#ff8fbf', stiller: ['pijama'] },
  // ALT
  { id: 'alt-kot', ad: 'Açık mavi kot pantolon', kategori: 'alt', renk: '#8fb7e3', vurgu: '#6a93c4', stiller: ['ders', 'gunluk'], bicim: 'pantolon' },
  { id: 'alt-krem-kumas', ad: 'Krem kumaş pantolon', kategori: 'alt', renk: '#f3e6cf', vurgu: '#d9c3a3', stiller: ['sunum', 'ders'], bicim: 'pantolon' },
  { id: 'alt-pembe-pileli', ad: 'Pembe pileli etek', kategori: 'alt', renk: '#f48fbe', vurgu: '#ffffff', stiller: ['ders', 'aksam', 'gunluk'], bicim: 'etekKisa' },
  { id: 'alt-lila-mini', ad: 'Lila mini etek', kategori: 'alt', renk: '#b98ee0', vurgu: '#f4e6ff', stiller: ['aksam'], bicim: 'etekKisa' },
  { id: 'alt-pijama', ad: 'Pijama altı', kategori: 'alt', renk: '#ffe3ee', vurgu: '#ff8fbf', stiller: ['pijama'], bicim: 'pantolon' },
  // ELBİSE
  { id: 'elb-pudra-kalem', ad: 'Pudra kalem elbise', kategori: 'elbise', renk: '#efb8c6', vurgu: '#fff3df', stiller: ['sunum'], bicim: 'etekUzun' },
  { id: 'elb-fusya-kokteyl', ad: 'Fuşya kokteyl elbisesi', kategori: 'elbise', renk: '#e0408f', vurgu: '#ffc4e1', stiller: ['aksam'], bicim: 'etekKisa' },
  { id: 'elb-mavi-cicekli', ad: 'Çiçekli mavi elbise', kategori: 'elbise', renk: '#9fcbea', vurgu: '#fff3df', stiller: ['ders', 'gunluk'], bicim: 'etekKisa' },
  { id: 'elb-lila-gecelik', ad: 'Lila gecelik', kategori: 'elbise', renk: '#d9c2f0', vurgu: '#ffffff', stiller: ['pijama'], bicim: 'etekUzun' },
  // AYAKKABI
  { id: 'ayk-pembe-babet', ad: 'Pembe babet', kategori: 'ayakkabi', renk: '#f06aa7', vurgu: '#ffd1e6', stiller: ['ders', 'gunluk', 'aksam'] },
  { id: 'ayk-krem-topuklu', ad: 'Krem topuklu', kategori: 'ayakkabi', renk: '#f7ead6', vurgu: '#d9b98f', stiller: ['sunum', 'aksam'] },
  { id: 'ayk-beyaz-spor', ad: 'Beyaz spor ayakkabı', kategori: 'ayakkabi', renk: '#ffffff', vurgu: '#f3a6c8', stiller: ['ders', 'gunluk'] },
  { id: 'ayk-ponpon-terlik', ad: 'Ponponlu terlik', kategori: 'ayakkabi', renk: '#ffc2dc', vurgu: '#ffffff', stiller: ['pijama'] },
  // AKSESUAR (isteğe bağlı; her yere bir tane)
  { id: 'aks-pembe-fiyonk', ad: 'Pembe fiyonk', kategori: 'aksesuar', renk: '#ff5fa8', vurgu: '#ffd1e6', stiller: ['ders', 'gunluk', 'aksam'], yer: 'bas', sekil: 'fiyonk' },
  { id: 'aks-tac', ad: 'Işıltılı taç', kategori: 'aksesuar', renk: '#f3d27a', vurgu: '#ff9ccf', stiller: ['aksam'], yer: 'bas', sekil: 'tac' },
  { id: 'aks-lila-bant', ad: 'Lila saç bandı', kategori: 'aksesuar', renk: '#b58ad6', vurgu: '#ffffff', stiller: ['ders', 'sunum', 'gunluk', 'pijama'], yer: 'bas', sekil: 'bant' },
  { id: 'aks-inci-kolye', ad: 'İnci kolye', kategori: 'aksesuar', renk: '#fffaf0', vurgu: '#f0d9e2', stiller: ['sunum', 'aksam'], yer: 'boyun', sekil: 'kolye' },
  { id: 'aks-pembe-canta', ad: 'Pembe omuz çantası', kategori: 'aksesuar', renk: '#f48fbe', vurgu: '#f3d27a', stiller: ['ders', 'sunum', 'aksam', 'gunluk'], yer: 'canta', sekil: 'canta' },
  { id: 'aks-kalp-gozluk', ad: 'Kalp gözlük', kategori: 'aksesuar', renk: '#ff5fa8', vurgu: '#3b2a3a', stiller: ['gunluk', 'aksam'], yer: 'gozluk', sekil: 'gozluk' },
];

/** Dolaptaki hazır kombinler: bir tıkla giyilir, sonra parça parça değiştirilebilir */
export const HAZIR_KOMBINLER: { id: string; ad: string; stil: Stil; parcalar: string[] }[] = [
  { id: 'kombin-ders', ad: 'Ders kombini', stil: 'ders', parcalar: ['ust-krem-gomlek', 'alt-kot', 'ayk-pembe-babet', 'aks-pembe-fiyonk', 'aks-pembe-canta'] },
  { id: 'kombin-sunum', ad: 'Sunum kombini', stil: 'sunum', parcalar: ['ust-pudra-blazer', 'alt-krem-kumas', 'ayk-krem-topuklu', 'aks-inci-kolye'] },
  { id: 'kombin-pijama', ad: 'Pijama', stil: 'pijama', parcalar: ['ust-pijama', 'alt-pijama', 'ayk-ponpon-terlik'] },
  { id: 'kombin-aksam', ad: 'Akşam buluşması kombini', stil: 'aksam', parcalar: ['elb-fusya-kokteyl', 'ayk-krem-topuklu', 'aks-tac', 'aks-pembe-canta'] },
  { id: 'kombin-gunluk', ad: 'Günlük kombin', stil: 'gunluk', parcalar: ['elb-mavi-cicekli', 'ayk-beyaz-spor', 'aks-kalp-gozluk'] },
];
