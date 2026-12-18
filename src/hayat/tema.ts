// BARBIE ÜNİ TEMASI: binaların pastel renkleri ve oyuncunun gördüğü adlar.
// Binaların yerleşimi, biçimi, cephe düzeni (pencere, kapı, tuğla, cam) OpenStreetMap verisinden geldiği gibi kalır;
// burada yalnızca duvar ve çatı renkleri (cephe dokusuyla çarpılan köşe rengi) ve tabelalardaki adlar değişir.
// Cam, ahşap ve metal parçalar kendi renklerini korur; her yüzey düz pembeye boyanmaz.
import type { Gorunum } from '../veri';

export const RENK = {
  pembe: '#f06aa7', fusya: '#e0438f', pudra: '#f6c9d4', lila: '#c9a6e8', krem: '#fff4e3', pastelMavi: '#a9d4ef', altin: '#f3d27a', koyu: '#3b2140',
};
/** Kapı ve bina tabelalarının zemin rengi (eskiden lacivert) */
export const TABELA_RENGI = '#d94a92';
/** Nizamiyedeki büyük kabartma yazı */
export const GIRIS_YAZISI = 'B A R B I E   Ü N İ';

/** binalar.json "gorunumler" adına göre: duvar (cephe dokusunu boyar) ve kiremit çatı rengi */
export const TEMA_GORUNUM: Record<string, { duvar: string; cati: string }> = {
  akademik: { duvar: '#fbd5e3', cati: '#d9789f' },
  dk: { duvar: '#ead5f8', cati: '#a98ad8' },
  turuncu: { duvar: '#ffe0d0', cati: '#e78aa8' },
  mavi: { duvar: '#b9dbf6', cati: '#8fb0e3' },
  bordo: { duvar: '#f2cce0', cati: '#c27aa8' },
  yurt: { duvar: '#fde3ee', cati: '#df8fb2' },
  lojman: { duvar: '#ffe9e2', cati: '#e6a0bb' },
  sosyal: { duvar: '#fdd9ec', cati: '#d98cc0' },
  kafe: { duvar: '#fffaf6', cati: '#ee8ab4' },
  spor: { duvar: '#e2d4f8', cati: '#a58fd9' },
  diger: { duvar: '#f9dfea', cati: '#d99ab8' },
};

/** Oyuncunun gördüğü bina adları (OSM kimliğine göre). Konumlar ve etiketler değişmez; yalnızca ad. */
export const TEMA_ADLAR: Record<number, { ad: string; etiket?: string }> = {
  691358238: { ad: 'Mavi Yurt' }, 691358239: { ad: 'Mavi Yurt' }, 691358240: { ad: 'Mavi Yurt' },
  691358241: { ad: 'Mavi Yurt' }, 691358242: { ad: 'Mavi Yurt' }, 691358243: { ad: 'Mavi Yurt' },
  1004670958: { ad: 'Yemek Salonu', etiket: '' },
  1004670927: { ad: 'Kahve Dünyası', etiket: 'KAHVE DÜNYASI' },
  1004670934: { ad: 'Kafeterya', etiket: 'KAFE' },
  690750303: { ad: 'Kırtasiye', etiket: 'KIRTASİYE' },
  1004670893: { ad: 'Sosyal Merkez', etiket: 'SOSYAL MERKEZ' },
  1004670922: { ad: 'Bordo Yurt A (Ken)', etiket: 'BORDO YURT A' },
};

/** Bir binanın görünüşüne temayı uygular (veri.ts içinden çağrılır) */
export function temaGorunum(g: Gorunum, gorunumAdi: string | undefined): Gorunum {
  const t = TEMA_GORUNUM[gorunumAdi ?? 'diger'] ?? TEMA_GORUNUM.diger;
  const yeni: Gorunum = { ...g, duvar: t.duvar, cati: { ...(g.cati ?? {}), renk: t.cati } };
  // Mavi Yurt: zemin kattaki koyu tuğla kaplama yerine üst katlarla aynı açık cephe; tuğla yalnızca pencere altı bandında kalır
  if (gorunumAdi === 'mavi' && g.cephe && typeof g.cephe === 'object') yeni.cephe = { ...g.cephe, alt: 'yurt' };
  return yeni;
}
