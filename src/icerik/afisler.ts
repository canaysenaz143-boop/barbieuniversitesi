// AFİŞ PANOLARI
// Kendi ürettiğiniz görselleri kampüse afiş olarak koyun. Görseli public/ogrenci/ klasörüne kopyalayın,
// sonra buraya bir satır yazın. Alanların anlamı src/icerik/tipler.ts dosyasında, "Afis" başlığının altında yazar.
// Dosya bulunamazsa o pano çizilmez ve tarayıcının konsolunda bir uyarı çıkar; oyun çalışmaya devam eder.
import type { Afis } from './tipler';

export const afisler: Afis[] = [
  // Okul girişi (nizamiyeden girerken sağda): öğrencinin kendi afişleri
  { resim: 'barbie-uni-ayricalik.webp', yer: [-138.1, 75.4], yon: 294, genislik: 2.6 },
    { resim: 'barbie-gorevleri-tamamla.webp', yer: [-139.9, 79.5], yon: 294, genislik: 2.6 },
  // Axis Kulübü "Christmas and Game Night" afişi: kampüste kapıların yanında (iç mekânlardaki kopyaları IcMekanlar.tsx'te)
  { resim: 'axis-kulubu-christmas-game-night.webp', yer: [262.0, 27.4], yon: 38, genislik: 1.6 },
  { resim: 'axis-kulubu-christmas-game-night.webp', yer: [156.1, 46.2], yon: 221, genislik: 1.6 },
  { resim: 'axis-kulubu-christmas-game-night.webp', yer: [77.7, -18.8], yon: 359, genislik: 1.6 },
  { resim: 'axis-kulubu-christmas-game-night.webp', yer: [106.4, 60.5], yon: 358, genislik: 1.6 },
];
