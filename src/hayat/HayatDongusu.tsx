// Barbie Üni kare döngüsü (Canvas içinde): oyun saati, varış olayları, etkileşim seçimi (E), görev hedefleri.
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { oyun, useArayuz } from '../durum';
import { basildi, sanal } from '../oyun/girdi';
import * as M from './mantik/motor';
import { DAKIKA_HIZI } from '../icerik/barbie/takvim';
import { YERLER } from '../icerik/barbie/yerler';
import { useHayat, uygula, degistir, kaydet, bildir } from './depo';
import { ETKILESIMLER, bulunulanYer, hedefNoktalari } from './etkilesimler';
import { mekanDurumu } from './mekan';
import { hedefler, oyuncuOlcu } from './sahne';

const v = new THREE.Vector3();
export function HayatDongusu() {
  const r = useRef({ birikim: 0, sonKayit: 0, sonYer: null as string | null, sonGorev: '', hedefT: 0, sonYakin: '' });
  useFrame((_, dtHam) => {
    const dt = Math.min(dtHam, 0.1);
    const A = useArayuz.getState(), H = useHayat.getState();
    const d = H.durum, R = r.current;
    if (A.faz !== 'oyun' || !d) { basildi('KeyE'); return; }
    // kafa yüksekliği (ayna yakın çekimi için), yalnızca ayaktayken
    if (oyuncuOlcu.kemik && oyun.oyuncu.anim === 'idle') { oyuncuOlcu.kemik.getWorldPosition(v); const k = v.y - (oyun.oyuncu.zy + oyun.oyuncu.y); if (k > 0.6 && k < 2.2) oyuncuOlcu.kafaYuk = k; }
    const durdu = H.panel !== null || A.buyukHarita;
    // ---- oyun saati: panel, mini oyun ve duraklatmada akmaz
    if (!durdu) {
      R.birikim += dt * DAKIKA_HIZI;
      if (R.birikim >= 1) {
        const n = Math.floor(R.birikim); R.birikim -= n;
        const yeni = M.zamanIlerle(d, n);
        if (yeni !== d) {
          const g = M.aktifGorev(yeni);
          const gecikti = g && yeni.gorevler[g.id].gecikti && !d.gorevler[g.id].gecikti;
          degistir(yeni, yeni.dakika - R.sonKayit >= 10 || !!gecikti);
          if (yeni.dakika - R.sonKayit >= 10) R.sonKayit = yeni.dakika;
          if (gecikti) bildir(M.telafiGerekli(yeni) ?? 'Geç kaldın', 'eksik');
          // akşam olunca gece kendiliğinden gelir
          if (yeni.dakika >= 19 * 60 + 30 && d.dakika < 19 * 60 + 30 && !A.gece) A.ayarla({ gece: true });
        }
      }
    }
    const d2 = useHayat.getState().durum!;
    const g = M.aktifGorev(d2);
    // ---- varış: bir yere girince aktif görevin "vardı" adımı (görev değişince yeniden denenir)
    const yer = bulunulanYer();
    const gid = g?.id ?? '';
    if (yer !== R.sonYer || gid !== R.sonGorev) {
      R.sonYer = yer; R.sonGorev = gid;
      if (yer && g && g.adimlar.some((a) => a.tip === 'olay' && a.olay === 'vardi' && (!a.yerler || a.yerler.includes(yer)))) {
        const k = d2.gorevler[g.id];
        if (!k.olaylar.includes(g.adimlar.find((a) => a.tip === 'olay' && a.olay === 'vardi')!.id)) {
          const s = uygula(M.olay(d2, 'vardi', yer), true);
          if (!s.tamam) {
            const g2 = M.aktifGorev(s.durum);
            const kalan = g2 ? M.eksikAdimlar(s.durum, g2) : [];
            if (s.eksikler?.length && s.durum === d2) bildir(`${YERLER[yer].ad}: görev için önce şunlar gerekli`, 'eksik', s.eksikler);
            else if (kalan.length) bildir(`${YERLER[yer].ad} · sıradaki: ${kalan[0].a.metin}`);
          }
        }
      }
    }
    // ---- hedefler (4 karede bir)
    if ((R.hedefT += dt) > 0.25) {
      R.hedefT = 0;
      const h = hedefNoktalari(useHayat.getState().durum!);
      hedefler.length = 0; hedefler.push(...h);
      const kampus = h.filter((x) => !x.ic);
      if (mekanDurumu.mekan === 'kampus' && kampus.length) {
        const o = oyun.oyuncu;
        const en = kampus.reduce((a, b) => (Math.hypot(a.x - o.x, a.z - o.z) < Math.hypot(b.x - o.x, b.z - o.z) ? a : b));
        oyun.hedef = { x: en.x, z: en.z };
      } else oyun.hedef = null;
    }
    // ---- etkileşim: aynı mekânda, yarıçap içinde, yüzü dönük en yakın nesne
    const eBasildi = basildi('KeyE') || sanal.e;
    sanal.e = false;
    if (durdu || oyun.arabada) { if (H.yakin) useHayat.setState({ yakin: null }); R.sonYakin = ''; return; }
    const o = oyun.oyuncu, fx = Math.sin(o.yon), fz = Math.cos(o.yon);
    let en: (typeof ETKILESIMLER)[number] | null = null, enU = Infinity;
    for (const e of ETKILESIMLER) {
      if (e.mekan !== mekanDurumu.mekan) continue;
      const dx = e.x - o.x, dz = e.z - o.z, u = Math.hypot(dx, dz);
      if (u > e.r || u >= enU) continue;
      if (u > 0.7 && (dx * fx + dz * fz) / u < 0.15) continue; // arkasını dönmüş
      en = e; enU = u;
    }
    const kilit = en?.kilit?.(d2);
    const anahtar = en ? `${en.id}|${en.etiket(d2)}|${kilit ?? ''}` : '';
    if (anahtar !== R.sonYakin) { R.sonYakin = anahtar; useHayat.setState({ yakin: en ? { id: en.id, etiket: en.etiket(d2), kilit } : null }); }
    if (eBasildi && en) {
      if (kilit) bildir(kilit, 'hata');
      else { en.eylem(); R.sonYakin = '#'; }
    }
    void kaydet;
  });
  return null;
}
