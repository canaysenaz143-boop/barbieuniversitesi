// 101 botları. Bot yalnızca kendi elini, masadaki açık perleri, atılan taşları ve diğerlerinin taş SAYISINI görür;
// insan oyuncunun gizli eline erişimi yoktur (botGorunumu bunu garanti eder).
import { etkin, jokerMi, type Deger } from './taslar.ts';
import { ACILIS_ESIGI, perDegerlendir } from './kurallar.ts';
import { enIyiPerler } from './bulucu.ts';
import { solundaki, type MasaPeri, type OkeyDurum, ac, at, cek, isle, type Tepki } from './motor.ts';

export interface BotGorunumu {
  ben: number;
  el: number[];
  acti: boolean;
  okey: Deger;
  masa: MasaPeri[];
  yanTasi: number | null;
  desteSayisi: number;
  digerleri: { ad: string; elSayisi: number; acti: boolean; atilanlar: number[] }[];
}

export function botGorunumu(d: OkeyDurum, ben: number): BotGorunumu {
  const o = d.oyuncular[ben];
  const sol = d.oyuncular[solundaki(ben)].atilanlar;
  return {
    ben, el: [...o.el], acti: o.acti, okey: { ...d.okey }, masa: structuredClone(d.masa),
    yanTasi: sol.length ? sol[sol.length - 1] : null, desteSayisi: d.deste.length,
    digerleri: d.oyuncular.map((x, i) => ({ ad: x.ad, elSayisi: i === ben ? x.el.length : x.el.length, acti: x.acti, atilanlar: [...x.atilanlar] })),
  };
}

const isleyebilir = (g: BotGorunumu, id: number) => g.masa.some((p) => perDegerlendir([...p.taslar, id], g.okey).gecerli);

/** Çekme kararı: yandaki taş işe yarıyorsa (açtıysa işlenebiliyor ya da yeni per kuruyorsa; açmadıysa 101 açılışı sağlıyorsa) */
export function botCekKarari(g: BotGorunumu): 'deste' | 'yan' {
  const y = g.yanTasi;
  if (y == null) return 'deste';
  if (g.acti) {
    if (isleyebilir(g, y)) return 'yan';
    const once = enIyiPerler(g.el, g.okey, 6000).toplam, sonra = enIyiPerler([...g.el, y], g.okey, 6000);
    return sonra.toplam > once && sonra.gruplar.some((x) => x.includes(y)) ? 'yan' : 'deste';
  }
  const s = enIyiPerler([...g.el, y], g.okey, 8000);
  return s.toplam >= ACILIS_ESIGI && s.gruplar.some((x) => x.includes(y)) && g.el.length + 1 - s.gruplar.flat().length >= 1 ? 'yan' : (g.desteSayisi > 0 ? 'deste' : 'deste');
}

/** Atılacak taş: perlere ve yakın taşlara en az bağlı olan; okey atılmaz */
export function botAtilacak(el: number[], okey: Deger): number {
  const puan = (id: number) => {
    const e = etkin(id, okey);
    if (!e) return 1000;
    let p = 0;
    for (const b of el) {
      if (b === id) continue;
      const f = etkin(b, okey);
      if (!f) continue;
      if (f.renk === e.renk && f.sayi !== e.sayi && Math.abs(f.sayi - e.sayi) <= 2) p += 3 - Math.abs(f.sayi - e.sayi);
      if (f.sayi === e.sayi && f.renk !== e.renk) p += 1.5;
    }
    return p * 100 - e.sayi; // eşitlikte büyük sayıyı at (ceza puanı düşsün)
  };
  return [...el].sort((a, b) => puan(a) - puan(b))[0];
}

/** Botun bütün turu: çek, (gerekirse) aç, işle, at. Her adım motorun kurallarından geçer. */
export function botTuru(d: OkeyDurum): OkeyDurum {
  if (d.bitti) return d;
  if (d.faz === 'at') return turunKalani(d); // eli başlatan 22 taşla çekmeden atar
  const karar = botCekKarari(botGorunumu(d, d.sira));
  if (karar === 'yan') {
    const t = cek(d, 'yan');
    if (t.tamam) {
      const s = turunKalani(t.durum);
      if (s.yandanAlinan == null) return s; // yandan alınan taş kullanıldı
    }
  }
  const t = cek(d, 'deste');
  return t.tamam ? turunKalani(t.durum) : d;
}

/** Çekmiş botun açma, işleme ve atma adımları. Yandan alınan taş kullanılamadıysa atmadan döner. */
function turunKalani(s0: OkeyDurum): OkeyDurum {
  let s = s0;
  const ben = s.sira;
  const g = botGorunumu(s, ben);
  let gruplar = enIyiPerler(g.el, g.okey, 12000).gruplar;
  while (gruplar.length && g.el.length - gruplar.flat().length < 1) gruplar = gruplar.slice(0, -1);
  const toplam = gruplar.reduce((a, x) => a + perDegerlendir(x, g.okey).deger, 0);
  if (gruplar.length && (g.acti || toplam >= ACILIS_ESIGI)) { const r = ac(s, gruplar); if (r.tamam) s = r.durum; }
  if (s.oyuncular[ben].acti) {
    let degisti = true;
    while (degisti) {
      degisti = false;
      const sirali = [...s.oyuncular[ben].el].sort((a, b) => (jokerMi(a, s.okey) ? 1 : 0) - (jokerMi(b, s.okey) ? 1 : 0));
      for (const id of sirali) {
        if (s.oyuncular[ben].el.length <= 1) break;
        const p = s.masa.find((x) => perDegerlendir([...x.taslar, id], s.okey).gecerli);
        if (p) { const r = isle(s, [id], p.id); if (r.tamam) { s = r.durum; degisti = true; break; } }
      }
    }
  }
  if (s.yandanAlinan != null) return s;
  const r = at(s, botAtilacak(s.oyuncular[ben].el, s.okey));
  return r.tamam ? r.durum : s;
}
