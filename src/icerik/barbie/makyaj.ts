// BARBIE ÜNİ: MAKYAJ MASASI
// Her makyaj türünün seçenekleri. Renkler yüzün doğru bölgesine boyanır: ruj modelin ağız parçasına,
// far göz kapağı parçasına, allık ve eyeliner yüze hizalanmış bir katmana (src/hayat/gorunum/yuzKatmani.ts).

export type MakyajTur = 'ruj' | 'allik' | 'far' | 'eyeliner';
export interface MakyajSecenek { id: string; ad: string; renk: string; stil?: 'ince' | 'kanatli' }

export const MAKYAJ_ADI: Record<MakyajTur, string> = { ruj: 'Ruj', allik: 'Allık', far: 'Far', eyeliner: 'Eyeliner' };

export const MAKYAJ: Record<MakyajTur, MakyajSecenek[]> = {
  ruj: [
    { id: 'ruj-seker', ad: 'Şeker pembe', renk: '#e8559a' },
    { id: 'ruj-nude', ad: 'Nude gül', renk: '#c47a74' },
    { id: 'ruj-kiraz', ad: 'Kiraz kırmızı', renk: '#c21f3a' },
    { id: 'ruj-mercan', ad: 'Mercan', renk: '#f0705a' },
  ],
  allik: [
    { id: 'allik-pembe', ad: 'Pembe', renk: '#f58bb0' },
    { id: 'allik-seftali', ad: 'Şeftali', renk: '#f7a079' },
    { id: 'allik-gul', ad: 'Gül kurusu', renk: '#d7848f' },
  ],
  far: [
    { id: 'far-lila', ad: 'Lila', renk: '#b07fdc' },
    { id: 'far-pembe-simli', ad: 'Pembe simli', renk: '#f29ac4' },
    { id: 'far-mavi', ad: 'Pastel mavi', renk: '#86bfe8' },
    { id: 'far-altin', ad: 'Altın', renk: '#e3bf5f' },
  ],
  eyeliner: [
    { id: 'liner-ince-siyah', ad: 'İnce siyah', renk: '#1d1720', stil: 'ince' },
    { id: 'liner-kanatli', ad: 'Kanatlı siyah', renk: '#1d1720', stil: 'kanatli' },
    { id: 'liner-kahve', ad: 'İnce kahverengi', renk: '#5b3a2c', stil: 'ince' },
  ],
};
