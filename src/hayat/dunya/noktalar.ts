// Görev yerlerinin kampüsteki konumları (metre, x doğu, z güney). Kapılar binaların OpenStreetMap
// çokgenindeki bir kenarın üstünden, tezgâhlar boş kaldırım kenarlarından seçildi.
// Yerleşim özo'nun tarifine göre: Bado DMF girişinde, O Pilavcı SFL yanında, Ondi ile The Favorite Sosyal Merkez
// girişinde yan yana, market onların karşısında, yemekhane Sosyal Merkez'in alt katında, okey kafe yemekhanenin
// üstünde; Kahve Dünyası eski Bado binasında; Kafes, tatlıcı ve İki Kola Kafası okulun hemen dışında
// (src/icerik/yeniBinalar.ts); Ken'in odası Bordo Yurt A'da. Gerçek konum iddiası yoktur.
import type { YerId } from '../../icerik/barbie/yerler';
import type { IcMekanId } from '../mekan';

export interface Kapi { yer: YerId; kapi: [number, number]; normal: [number, number]; ic: IcMekanId; tabela: string; renk?: string }
export interface Tezgah { yer: YerId; nokta: [number, number]; tabela: string; renk: string; yon?: number; masaYok?: boolean }

/** Binalara açılan kapılar: dış etkileşim noktası kapının önündedir */
export const KAPILAR: Kapi[] = [
  { yer: 'maviYurt', kapi: [100.94, -128.41], normal: [0.892, -0.453], ic: 'oda', tabela: 'MAVİ YURT', renk: '#6f9fd8' },
  { yer: 'dk', kapi: [74.51, -15.26], normal: [-0.009, -1], ic: 'sinif', tabela: 'DK SINIFLAR' },
  { yer: 'lmf', kapi: [27.8, 61.61], normal: [0.046, -0.999], ic: 'sinif', tabela: 'LMF SINIFLAR' },
  { yer: 'dmf', kapi: [-48.15, 49.43], normal: [0.355, -0.935], ic: 'sinif', tabela: 'DMF SINIFLAR' },
  { yer: 'amf', kapi: [103.31, 64.13], normal: [-0.038, -0.999], ic: 'sinif', tabela: 'AMF · ZEMİN KAT' },
  { yer: 'sfl', kapi: [152.85, 164.04], normal: [0.092, 0.996], ic: 'sinif', tabela: 'SFL SINIFLAR' },
  { yer: 'sosyalMerkez', kapi: [262.44, 32.16], normal: [0.609, -0.793], ic: 'smGiris', tabela: 'SOSYAL MERKEZ', renk: '#b58ad6' },
  { yer: 'kulupOdasi', kapi: [160.85, 45.7], normal: [-0.658, 0.753], ic: 'kahve', tabela: 'KAHVE DÜNYASI', renk: '#8a5a3c' },
  { yer: 'okeyMasasi', kapi: [-210.0, 77.4], normal: [0.399, -0.917], ic: 'kafes', tabela: 'KAFES', renk: '#5fae7d' },
  { yer: 'ikiKola', kapi: [-234.2, 67.87], normal: [0.399, -0.917], ic: 'kola', tabela: 'İKİ KOLA KAFASI', renk: '#e0457b' },
  { yer: 'kenOdasi', kapi: [-181.4, 29.2], normal: [-0.424, 0.905], ic: 'kenOda', tabela: 'BORDO YURT A · KEN', renk: '#4a7fc1' },
];
export const kapiDisi = (k: Kapi, u = 2.2): [number, number] => [k.kapi[0] + k.normal[0] * u, k.kapi[1] + k.normal[1] * u];

/** Açık hava tezgâhları (sipariş + yanında oturup yemek için masa) */
export const TEZGAHLAR: Tezgah[] = [
  // Bado: masa ve tabure yok (araba yoluna taşıyordu); yemek tezgâhın önünde ayakta yenir
  { yer: 'bado', nokta: [-42.2, 47.9], tabela: 'BADO', renk: '#f48fbe', masaYok: true },
  { yer: 'oPilavci', nokta: [159.1, 166.5], tabela: 'O PİLAVCI', renk: '#f3d27a' },
  { yer: 'tatlici', nokta: [-196.0, 76.0], tabela: 'TATLICI', renk: '#ffb3d9' },
];

/** İç mekândan çıkış: kampüste bir binanın kapısına ya da başka bir iç mekânın çapasına */
export type Cikis = { tur: 'kapi'; yer: YerId } | { tur: 'ic'; mekan: IcMekanId; capa: string } | { tur: 'sinif' } | { tur: 'yok' };
export const CIKISLAR: Record<IcMekanId, Cikis> = {
  oda: { tur: 'kapi', yer: 'maviYurt' },
  sinif: { tur: 'sinif' },
  market: { tur: 'ic', mekan: 'smGiris', capa: 'market' },
  smGiris: { tur: 'kapi', yer: 'sosyalMerkez' },
  smAlt: { tur: 'yok' },
  kahve: { tur: 'kapi', yer: 'kulupOdasi' },
  kafes: { tur: 'kapi', yer: 'okeyMasasi' },
  kola: { tur: 'kapi', yer: 'ikiKola' },
  kenOda: { tur: 'kapi', yer: 'kenOdasi' },
};
/** Bir iç mekânın bulunduğu binanın kampüsteki kapısı (harita ve radar için) */
export const MEKAN_BINASI: Record<IcMekanId, YerId | null> = {
  oda: 'maviYurt', sinif: null, market: 'sosyalMerkez', smGiris: 'sosyalMerkez', smAlt: 'sosyalMerkez',
  kahve: 'kulupOdasi', kafes: 'okeyMasasi', kola: 'ikiKola', kenOda: 'kenOdasi',
};

/** Yemek ve ikram yerlerinin sipariş noktası ve oturup yenen masa: kampüste tezgâh, içeride çapa */
export const YEMEK_KONUMU: Partial<Record<YerId, { mekan: IcMekanId; tezgah: string; masa: string }>> = {
  ondi: { mekan: 'smGiris', tezgah: 'ondi', masa: 'ondiMasa' },
  theFavorite: { mekan: 'smGiris', tezgah: 'favorite', masa: 'favoriteMasa' },
  okeyKafe: { mekan: 'smGiris', tezgah: 'cayOcagi', masa: 'okey' },
  yemekhane: { mekan: 'smAlt', tezgah: 'yemekhane', masa: 'yemekhaneMasa' },
  kulupOdasi: { mekan: 'kahve', tezgah: 'tezgah', masa: 'kahveMasa' },
  okeyMasasi: { mekan: 'kafes', tezgah: 'tezgah', masa: 'okey' },
  ikiKola: { mekan: 'kola', tezgah: 'tezgah', masa: 'tezgah' },
};

/** Tezgâhın ön yüzü kampüs ortasına bakar; yanındaki masa tezgâhın 2,6 m yanındadır */
export const tezgahYonu = (t: Tezgah) => t.yon ?? Math.atan2(80 - t.nokta[0], 60 - t.nokta[1]);
export function tezgahMasasi(t: Tezgah): [number, number] {
  const y = tezgahYonu(t), fx = Math.sin(y), fz = Math.cos(y);
  return [t.nokta[0] + fz * 2.6, t.nokta[1] - fx * 2.6];
}
