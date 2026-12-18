// BARBIE ÜNİ: MISY2213-L SUNUM SLAYTLARI
// Sınıftaki projeksiyon perdesinde ve sunum ekranında aynı sırayla gösterilir; prova da bu slaytlarla yapılır.
// Yazıları değiştirmek için yalnızca bu listeyi düzenleyin (ilk slayt açılıştır).
export interface Slayt { baslik: string; metin: string[]; renk: string }

export const SUNUM_SLAYTLARI: Slayt[] = [
  { baslik: 'Barbie Üni — Kampüste Bir Gün', metin: ['MISY2213-L · Web Tasarımı ve Programlama', 'Dönem projesi sunumu'], renk: '#f48fbe' },
  { baslik: 'Fikir', metin: ['Kampüs simülasyonunu bir günlük yaşam oyununa dönüştürdük', 'Uyan, hazırlan, derse git, alışveriş yap, akşam arkadaşlarınla 101'], renk: '#c9a6e8' },
  { baslik: 'Görev motoru', metin: ['Her gün şablon + görev havuzlarından üretilen plan', 'Kilitli → aktif → tamamlandı; geç kalınca telafi yolu'], renk: '#a9d4ef' },
  { baslik: 'Dolap ve ayna', metin: ['Üst, alt / elbise, ayakkabı, aksesuar; dört hazır kombin', 'Ruj, allık, far, eyeliner yüzün doğru bölgesinde'], renk: '#f7c59f' },
  { baslik: 'Kampüs görevleri', metin: ['Market: raf → sepet → kasa, bütçe ve iade', 'Beş yemek noktası, HTML ödevi, kulüp toplantısı'], renk: '#b8e0c2' },
  { baslik: '101 Okey', metin: ['1 oyuncu + 3 bot, gösterge, okey ve sahte okey', 'Seri ve per açma, 101 açılış eşiği'], renk: '#f3d27a' },
  { baslik: 'Teşekkürler!', metin: ['Sorular?', 'Barbie Üni · Kampüste Bir Gün'], renk: '#f48fbe' },
];
