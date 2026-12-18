// BARBIE ÜNİ: KAMPÜS MARKETİ
// Fiyatlar OYUN İÇİN ÖRNEKTİR; gerçek kampüs fiyatları değildir. Para birimi oyun içi TL'dir.

export interface Urun { id: string; ad: string; fiyat: number; raf: 'icecek' | 'sut' | 'meyve' | 'atistirmalik'; birim: string }

export const URUNLER: Urun[] = [
  { id: 'su', ad: 'Su (0,5 L)', fiyat: 10, raf: 'icecek', birim: 'şişe' },
  { id: 'ayran', ad: 'Ayran', fiyat: 18, raf: 'icecek', birim: 'kutu' },
  { id: 'meyve-suyu', ad: 'Şeftali suyu', fiyat: 25, raf: 'icecek', birim: 'kutu' },
  { id: 'sut', ad: 'Süt (1 L)', fiyat: 38, raf: 'sut', birim: 'kutu' },
  { id: 'yogurt', ad: 'Çilekli yoğurt', fiyat: 22, raf: 'sut', birim: 'kap' },
  { id: 'elma', ad: 'Elma', fiyat: 8, raf: 'meyve', birim: 'adet' },
  { id: 'muz', ad: 'Muz', fiyat: 12, raf: 'meyve', birim: 'adet' },
  { id: 'cilek', ad: 'Çilek kutusu', fiyat: 45, raf: 'meyve', birim: 'kutu' },
  { id: 'kraker', ad: 'Kraker', fiyat: 20, raf: 'atistirmalik', birim: 'paket' },
  { id: 'cikolata', ad: 'Çikolata', fiyat: 26, raf: 'atistirmalik', birim: 'adet' },
  { id: 'granola', ad: 'Granola bar', fiyat: 18, raf: 'atistirmalik', birim: 'adet' },
];

export const RAF_ADI: Record<Urun['raf'], string> = { icecek: 'İçecekler', sut: 'Süt ürünleri', meyve: 'Meyve', atistirmalik: 'Atıştırmalık' };
export const urunBul = (id: string) => URUNLER.find((u) => u.id === id);

/** Oyunun başındaki bütçe ve her yeni günün harçlığı (oyun içi TL) */
export const BASLANGIC_PARASI = 600;
export const GUNLUK_HARCLIK = 200;
/** Zorunlu alışveriş listesinin en çok tutabileceği toplam: bütçeyi asla aşmasın diye */
export const LISTE_UST_SINIR = 130;
