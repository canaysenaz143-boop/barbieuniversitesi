# Barbie Üni — Kampüste Bir Gün

Hocanın "Şile Hikâyeleri" 3D kampüs simülasyonu üzerine kurulmuş pastel üniversite yaşamı oyunu.
Kampüs, yürüyüş, kamera ve three.js sahnesi korunur; üstüne Mavi Yurt odası, dolap/ayna, günlük görev takvimi,
ders/sunum, HTML ödevi, market, beş yemek noktası ve oynanabilir 101 Okey eklendi. 2. turda: pembe Barbie dünyası
dokuları, sürükle-bırak giydirme ve makyaj malzemeleri, Sosyal Merkez (Ondi, Favorite, market, okey kafe, yemekhane),
Kahve Dünyası, Kafes, tatlıcı, İki Kola Kafası, Ken'in odası, mini oyunlar ve Barbie arabası/bisikleti.

## Hızlı başlangıç

```
npm ci              # bağımlılıklar (Node 22+)
npm run dev         # http://localhost:5173
npm test            # mantık testleri (görev motoru, kayıt, plan, 101)
npm run build       # tsc --noEmit + üretim derlemesi (dist/)
```

**Tuşlar:** WASD/oklar yürü, Shift koş, fare kamera, **E** etkileşim (yalnızca yakındaki ve önündeki nesne),
**J** günlük plan, **M** harita, **C** Barbie arabasını / **B** bisikleti çağır, **F** bin/in, **Esc** panel kapat / mola. Dokunmatikte (veya adrese `?mobil` ekleyince) sol altta
joystick, sağ altta E / Koş / Plan / Harita / II düğmeleri çıkar.

**Ana menü:** Devam et, Yeni oyun, **Sunum Günü Demosu** (MISY2213-L; ayrı kayıt anahtarına yazar, normal kaydı bozmaz),
Nasıl oynanır?, Katkılar.

**Kod nerede:** `src/hayat/` (oyun döngüsü, etkileşimler, paneller, iç mekanlar, görünüm), `src/hayat/mantik/`
(saf TypeScript: görev motoru, kayıt, 101 kuralları ve botlar), `src/icerik/barbie/` (kıyafet, makyaj, market,
yemek menüleri, ödev soruları, gün şablonları, sunum slaytları). Değişiklik özeti: `DEGISIKLIKLER.md`.

---

# Şile Hikâyeleri

Işık Üniversitesi Şile kampüsünün tarayıcıda oynanan açık dünya demosu.
Harita OpenStreetMap verisinden, arazi (yükseklik) Mapzen Terrain Tiles karolarından üretilir; modeller CC0.

## Çalıştırma

```
npm run oyna        # geliştirme sunucusu + tarayıcıyı açar (http://localhost:5173)
npm run build       # üretim derlemesi (dist/, göreli yollarla: her depo adında çalışır)
npm run preview     # derlemeyi yerelde sunar
npm run build:kampus  # ders sitesi için /kampus/ taban yoluyla derleme
```


## Veriyi yenileme

```
npm run osm         # Overpass'tan indir -> data/osm-raw.json
npm run dunya       # src/veri/kampus.json üret, binalar.json'u güncelle (elle düzeltmeler korunur), sonra araziyi yeniden üret
npm run arazi       # yalnızca arazi: data/terrarium-*.png + kampus.json + meydanlar.json -> src/veri/arazi.json
npm run plan        # hata ayıklama planı: test-ciktilari/plan.png (yollar türüne göre renkli)
npm run harita      # harita.png çiz
```

## Elle düzeltilecek dosyalar

- `ayarlar.json`: nizamiye kapısının numarası (`harita.png` üzerindeki numara), başlangıç noktası, görev süresi.
- `binalar.json`: binaların görünüşü. `gorunumler` ortak görünüşleri tutar (duvar ve çatı rengi, çatı biçimi, aks genişliği, kat kat cephe stili); her bina satırı `ad`, `etiket`, `kat` (yokuşun üst tarafından görünen), `gorunum`, `giris` (kenar no, konum, tabela), `kenarlar` (kenara özel cephe), `ayrinti` (kule, balkon, cam kutu, revak...) ve `taninma` (uzaktan neyle tanınır) ile bunları ezer. `renk` yalnızca harita ve radar rengidir. Kenar numaraları için: `node scripts/hata-ayiklama-harita.mjs <x0,z0,x1,z1> <ölçek> k <ad>`. Cephe stillerinin adları `src/dunya/cephe.ts` içindedir.
- `meydanlar.json`: haritada olmayan kaplamalı meydanlar (fotoğraflardan); değiştirince `npm run arazi`.
- `kendi-fotograflar/`: kendi çektiğiniz `nizamiye.jpg`, `lmf.jpg`, `dmf.jpg`, `amf.jpg`, `dk.jpg`, `sfl.jpg`, `kafe.jpg`, `genel.jpg` (isteğe bağlı; oyunda polaroid kart olur; klasör yoksa kart da yoktur). `fotograflar/` yalnızca bakmak içindir, oyuna girmez.
- `modeller/nizamiye.glb`: varsa kodla kurulan kapının yerine kullanılır (isteğe bağlı).

## Genişletmek

Görevler, penguenler, konuşan öğrenciler, afişler ve yeni binalar `src/icerik/` klasöründeki listelerdedir.
Ayrıntılar `AGENTS.md` (ajan ve geliştirici için) ve `OKU-BENI.md` (öğrenci için) dosyalarında.
`npm run build` göreli yollarla derler; `dist/` hangi klasörün altında açılırsa açılsın çalışır.

Lisanslar: kod MIT (`LICENSE`), varlıklar ve veri `CREDITS.md`'de.
