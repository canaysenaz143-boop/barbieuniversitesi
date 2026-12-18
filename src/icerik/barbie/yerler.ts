// BARBIE ÜNİ: GÖREV YERLERİ
// Görevlerin geçtiği yerlerin kimlikleri ve oyuncunun gördüğü adları. Kampüsteki konumları
// src/hayat/dunya/noktalar.ts dosyasında bu kimliklerle eşlenir. Haritada olmayan bir yer üretmeyin:
// gün planı doğrulaması (src/hayat/mantik/plan.ts) bilinmeyen bir yer görürse planı reddeder.

export type YerId =
  | 'maviYurt' | 'dk' | 'lmf' | 'dmf' | 'amf' | 'sfl' | 'kulupOdasi' | 'market'
  | 'bado' | 'oPilavci' | 'yemekhane' | 'theFavorite' | 'ondi' | 'okeyMasasi'
  | 'sosyalMerkez' | 'okeyKafe' | 'tatlici' | 'ikiKola' | 'kenOdasi';

export interface YerBilgi { ad: string; kisa: string; aciklama: string }

export const YERLER: Record<YerId, YerBilgi> = {
  maviYurt: { ad: 'Mavi Yurt', kisa: 'MAVİ YURT', aciklama: 'Üç kişilik odan: ranza, çift kişilik yatak, dolap, makyaj masası ve çalışma masası.' },
  dk: { ad: 'DK Derslik Binası', kisa: 'DK', aciklama: 'Derslik ve konferans binası.' },
  lmf: { ad: 'LMF Laboratuvar Binası', kisa: 'LMF', aciklama: 'Laboratuvar dersleri.' },
  dmf: { ad: 'DMF Derslik Binası', kisa: 'DMF', aciklama: 'Derslikler; girişinde Bado.' },
  amf: { ad: 'AMF Binası', kisa: 'AMF', aciklama: 'Derslikler; MISY2213-L zemin katta.' },
  sfl: { ad: 'Yabancı Diller Okulu (SFL)', kisa: 'SFL', aciklama: 'Dil dersleri; yanında O Pilavcı.' },
  kulupOdasi: { ad: 'Kahve Dünyası', kisa: 'KAHVE DÜNYASI', aciklama: 'Eski Bado binası; kulüp toplantıları içerideki büyük masada.' },
  market: { ad: 'Kampüs Marketi', kisa: 'MARKET', aciklama: 'Sosyal Merkez giriş katında, Ondi ve The Favorite\'ın karşısında.' },
  bado: { ad: 'Bado', kisa: 'BADO', aciklama: 'DMF binasının girişinde.' },
  oPilavci: { ad: 'O Pilavcı', kisa: 'PİLAV', aciklama: 'SFL binasının yanında.' },
  yemekhane: { ad: 'Yemekhane', kisa: 'YEMEKHANE', aciklama: 'Sosyal Merkez\'in en alt katında.' },
  theFavorite: { ad: 'The Favorite', kisa: 'FAVORITE', aciklama: 'Sosyal Merkez girişinde, Ondi\'nin yanında.' },
  ondi: { ad: 'Ondi', kisa: 'ONDİ', aciklama: 'Sosyal Merkez girişinde, The Favorite\'ın yanında.' },
  okeyMasasi: { ad: 'Kafes', kisa: 'KAFES', aciklama: 'Okulun hemen dışında, nizamiyenin aşağısındaki kafe; akşamları 101 burada.' },
  sosyalMerkez: { ad: 'Sosyal Merkez', kisa: 'SOSYAL', aciklama: 'Giriş katında Ondi, The Favorite, market ve okey kafe; alt katta yemekhane.' },
  okeyKafe: { ad: 'Okey Kafe (Sosyal Merkez)', kisa: 'OKEY KAFE', aciklama: 'Sosyal Merkez giriş katında, yemekhanenin üstünde.' },
  tatlici: { ad: 'Tatlıcı', kisa: 'TATLICI', aciklama: 'Kafes\'in hemen yanında.' },
  ikiKola: { ad: 'İki Kola Kafası', kisa: 'İKİ KOLA', aciklama: 'Kafes\'in yanında; Dream House partisi burada.' },
  kenOdasi: { ad: 'Ken\'in odası (Bordo Yurt A)', kisa: 'KEN', aciklama: 'Bordo Yurt A\'da Ken\'in odası.' },
};

export const YEMEK_YERLERI: YerId[] = ['bado', 'oPilavci', 'yemekhane', 'theFavorite', 'ondi'];
/** Yemek görevi dışında sipariş verilebilen yerler (tatlı, kahve, içecek) */
export const IKRAM_YERLERI: YerId[] = ['tatlici', 'kulupOdasi', 'okeyMasasi', 'ikiKola', 'okeyKafe'];
export const DERSLIKLER: YerId[] = ['dk', 'lmf', 'dmf', 'amf', 'sfl'];
export const yerVarMi = (y: string): y is YerId => y in YERLER;
