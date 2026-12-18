// BARBIE ÜNİ: GÜNLÜK PLAN ŞABLONLARI VE GÖREV HAVUZLARI
// Her yeni günün başında bir şablon seçilir ve yuvalar havuzlardan rastgele doldurulur; plan o an kaydedilir
// ve gün boyunca değişmez. Şablonlar saat çakışması ve görev sırası bakımından src/hayat/mantik/plan.ts
// içinde doğrulanır (testler: npm test). Saatler dakika cinsindendir: 8 * 60 + 30 = 08.30.
import type { YerId } from './yerler';
import type { Stil } from './kiyafetler';
import type { MakyajTur } from './makyaj';

export type GorevTur =
  | 'uyan' | 'hazirlan' | 'kombin' | 'ders' | 'kulup' | 'alisveris' | 'yemek' | 'odev' | 'dinlen'
  | 'yurdaDon' | 'aksamHazirlan' | 'bulusma101' | 'prova' | 'sinifaGit' | 'sunum'
  | 'kenBulusma' | 'dreamParti' | 'tatliSusleme';

export interface Yuva {
  /** bu yuvaya konabilecek görev türleri; birden çoksa biri rastgele seçilir */
  havuz: GorevTur[];
  saat: number;
  bitis: number;
  /** hazırlanma yuvaları için: istenen kombin ve makyaj */
  stil?: Stil;
  makyaj?: MakyajTur[];
}
export interface GunSablonu { id: string; ad: string; haftaIci: boolean; haftaSonu: boolean; yuvalar: Yuva[] }

const s = (saat: number, dakika = 0) => saat * 60 + dakika;

export const GUN_SABLONLARI: GunSablonu[] = [
  { id: 'yogun', ad: 'Yoğun ders günü', haftaIci: true, haftaSonu: false, yuvalar: [
    { havuz: ['uyan'], saat: s(7), bitis: s(7, 10) },
    { havuz: ['hazirlan'], saat: s(7, 10), bitis: s(8), stil: 'ders', makyaj: ['ruj', 'allik'] },
    { havuz: ['ders'], saat: s(8, 30), bitis: s(11, 20) },
    { havuz: ['kulup'], saat: s(12), bitis: s(12, 45) },
    { havuz: ['yurdaDon'], saat: s(14), bitis: s(14, 40) },
    { havuz: ['odev'], saat: s(15), bitis: s(16) },
    { havuz: ['aksamHazirlan'], saat: s(18), bitis: s(18, 40), stil: 'aksam', makyaj: ['ruj', 'far'] },
    { havuz: ['bulusma101'], saat: s(19), bitis: s(21) },
  ] },
  { id: 'dersAlisveris', ad: 'Ders ve alışveriş günü', haftaIci: true, haftaSonu: false, yuvalar: [
    { havuz: ['uyan'], saat: s(7), bitis: s(7, 10) },
    { havuz: ['hazirlan'], saat: s(7, 10), bitis: s(8, 30), stil: 'ders', makyaj: ['ruj', 'far'] },
    { havuz: ['ders'], saat: s(9, 30), bitis: s(11, 20) },
    { havuz: ['yemek'], saat: s(12), bitis: s(13) },
    { havuz: ['alisveris'], saat: s(13, 30), bitis: s(14, 15) },
    { havuz: ['odev', 'dinlen'], saat: s(16), bitis: s(17) },
  ] },
  { id: 'kulup', ad: 'Kulüp günü', haftaIci: true, haftaSonu: true, yuvalar: [
    { havuz: ['uyan'], saat: s(7), bitis: s(7, 10) },
    { havuz: ['hazirlan'], saat: s(7, 10), bitis: s(9, 30), stil: 'gunluk', makyaj: ['ruj', 'allik'] },
    { havuz: ['kulup'], saat: s(10, 30), bitis: s(11, 15) },
    { havuz: ['yemek', 'alisveris'], saat: s(12, 30), bitis: s(13, 30) },
    { havuz: ['dinlen', 'odev'], saat: s(15), bitis: s(16) },
  ] },
  { id: 'sakin', ad: 'Sakin gün', haftaIci: false, haftaSonu: true, yuvalar: [
    { havuz: ['uyan'], saat: s(7), bitis: s(7, 10) },
    { havuz: ['hazirlan'], saat: s(7, 10), bitis: s(10), stil: 'gunluk', makyaj: ['ruj'] },
    { havuz: ['alisveris'], saat: s(10, 30), bitis: s(11, 15) },
    { havuz: ['yemek', 'tatliSusleme'], saat: s(12, 30), bitis: s(13, 30) },
    { havuz: ['kenBulusma', 'odev', 'dinlen'], saat: s(15), bitis: s(16) },
  ] },
  { id: 'arkadas', ad: 'Arkadaş günü', haftaIci: true, haftaSonu: true, yuvalar: [
    { havuz: ['uyan'], saat: s(7), bitis: s(7, 10) },
    { havuz: ['hazirlan'], saat: s(7, 10), bitis: s(10), stil: 'gunluk', makyaj: ['ruj', 'allik'] },
    { havuz: ['yemek'], saat: s(12), bitis: s(13) },
    { havuz: ['aksamHazirlan'], saat: s(18), bitis: s(18, 40), stil: 'aksam', makyaj: ['ruj', 'far'] },
    { havuz: ['bulusma101', 'dreamParti'], saat: s(19), bitis: s(21) },
  ] },
  { id: 'barbieAksami', ad: 'Ken ve parti günü', haftaIci: true, haftaSonu: true, yuvalar: [
    { havuz: ['uyan'], saat: s(7), bitis: s(7, 10) },
    { havuz: ['hazirlan'], saat: s(7, 10), bitis: s(10), stil: 'gunluk', makyaj: ['ruj', 'allik'] },
    { havuz: ['tatliSusleme', 'yemek'], saat: s(12), bitis: s(13, 30) },
    { havuz: ['kenBulusma'], saat: s(15), bitis: s(16, 30) },
    { havuz: ['aksamHazirlan'], saat: s(18), bitis: s(18, 40), stil: 'aksam', makyaj: ['ruj', 'far', 'eyeliner'] },
    { havuz: ['dreamParti'], saat: s(19), bitis: s(22) },
  ] },
  { id: 'dersOdev', ad: 'Ders ve ödev günü', haftaIci: true, haftaSonu: false, yuvalar: [
    { havuz: ['uyan'], saat: s(7), bitis: s(7, 10) },
    { havuz: ['hazirlan'], saat: s(7, 10), bitis: s(9), stil: 'ders', makyaj: ['ruj', 'allik'] },
    { havuz: ['ders'], saat: s(10), bitis: s(11, 50) },
    { havuz: ['yemek'], saat: s(12, 30), bitis: s(13, 30) },
    { havuz: ['odev'], saat: s(15), bitis: s(16) },
  ] },
];

export interface DersSecenegi { kod: string; ad: string; yer: YerId }
/** MISY2213-L dışındaki ders kodları oyun için uydurulmuş örneklerdir. */
export const DERS_HAVUZU: DersSecenegi[] = [
  { kod: 'MISY2213-L', ad: 'Web Tasarımı ve Programlama', yer: 'amf' },
  { kod: 'MATH1101', ad: 'Matematik I', yer: 'dmf' },
  { kod: 'ISE2101', ad: 'Veri Tabanı Sistemleri', yer: 'lmf' },
  { kod: 'ENG1102', ad: 'Akademik İngilizce', yer: 'sfl' },
  { kod: 'ECON1001', ad: 'İktisada Giriş', yer: 'amf' },
  { kod: 'STAT2001', ad: 'İstatistik', yer: 'amf' },
];

export interface KulupSecenegi { ad: string; konu: string; sorular: { soru: string; secenekler: string[] }[] }
export const KULUP_HAVUZU: KulupSecenegi[] = [
  { ad: 'Moda ve Tasarım Kulübü', konu: 'Bahar defilesi', sorular: [
    { soru: 'Defilenin ana rengi ne olsun?', secenekler: ['Pudra pembe', 'Lila', 'Pastel mavi'] },
    { soru: 'Podyum nereye kurulsun?', secenekler: ['DK önü meydan', 'Sosyal Merkez', 'İki Kola Kafası'] },
  ] },
  { ad: 'Dans Kulübü', konu: 'Gösteri provası', sorular: [
    { soru: 'Hangi dans türüyle açılış yapalım?', secenekler: ['Modern dans', 'Halk dansı', 'Latin'] },
    { soru: 'Prova günü hangisi olsun?', secenekler: ['Salı akşamı', 'Perşembe öğlen', 'Cumartesi sabahı'] },
  ] },
  { ad: 'Bilişim Kulübü', konu: 'HTML atölyesi', sorular: [
    { soru: 'Atölyenin ilk konusu ne olsun?', secenekler: ['Başlıklar ve paragraflar', 'Formlar', 'Semantik etiketler'] },
    { soru: 'Kaç kişilik bir sınıf açalım?', secenekler: ['15', '25', '40'] },
  ] },
  { ad: 'Fotoğrafçılık Kulübü', konu: 'Kampüs yürüyüşü', sorular: [
    { soru: 'Yürüyüş nereden başlasın?', secenekler: ['Nizamiye', 'Mavi Yurt', 'Sahil yolu'] },
    { soru: 'Sergi teması ne olsun?', secenekler: ['Pastel binalar', 'Gün batımı', 'Kampüs çiçekleri'] },
  ] },
  { ad: 'Gönüllülük Kulübü', konu: 'Sahil temizliği', sorular: [
    { soru: 'Temizlik günü hangisi olsun?', secenekler: ['Cumartesi', 'Pazar', 'Cuma öğleden sonra'] },
    { soru: 'Kaç gönüllü toplayalım?', secenekler: ['10', '20', '30'] },
  ] },
];
