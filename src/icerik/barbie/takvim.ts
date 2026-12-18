// BARBIE ÜNİ: TAKVİM
// Oyun kendi saatini ve takvimini kullanır; bilgisayarın saatine bağlı değildir.
// Özel "Sunum Günü" buradan ayarlanır: hangi gün, hangi ders, hangi sınıf, saat kaçta.
import type { YerId } from './yerler';

export const GUN_ADLARI = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];
/** 1. gün hangi haftanın günü (0 = Pazartesi) */
export const ILK_GUN_HAFTA_GUNU = 0;
/** Gün bu saatte uyanarak başlar (dakika) */
export const UYANMA = 7 * 60;
/** Oyun saati bu saatte durur; görevler yine yapılabilir, gün yatakta bitirilir */
export const GECE_SINIRI = 23 * 60 + 59;
/** Gerçek 1 saniyede geçen oyun dakikası (menü, mini oyun ve duraklatmada saat durur) */
export const DAKIKA_HIZI = 1;

export const SUNUM_GUNU = {
  gun: 1,
  dersKodu: 'MISY2213-L',
  dersAdi: 'Web Tasarımı ve Programlama',
  sinif: 'amf' as YerId,
  /** sınıfın kapı tabelasında yazan derslik */
  derslik: 'AMF · Zemin kat · Z-04',
  saat: 11 * 60,
  proje: 'Barbie Üni — Kampüste Bir Gün',
};

export const haftaGunu = (gun: number) => (ILK_GUN_HAFTA_GUNU + gun - 1) % 7;
export const gunAdi = (gun: number) => GUN_ADLARI[haftaGunu(gun)];
export const haftaSonuMu = (gun: number) => haftaGunu(gun) >= 5;
export const saatYaz = (dk: number) => `${String(Math.floor(dk / 60) % 24).padStart(2, '0')}.${String(Math.floor(dk % 60)).padStart(2, '0')}`;
