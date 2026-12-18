# Barbie Üni dönüşümü: değişiklik özeti

Başlangıç durumu git'te korunur: `ec9e7a4` hocanın kaynağıdır, sonraki commit'ler bu dönüşümdür
(`git diff ec9e7a4 --stat` hepsini gösterir).

## Sunum Günü 1. günde (18 Aralık)

- Yeni oyunun ilk günü Sunum Günü (`src/icerik/barbie/takvim.ts`, `SUNUM_GUNU.gun = 1`).

## 101'e git, giriş panoları, Bado (18 Aralık, gece)

- **101'e git:** Kafes görevinin adı "101'e git". (Bir ara eklenen, oyuncuyu takip eden oda arkadaşları kullanıcının isteğiyle
  geri alındı; oda arkadaşları yalnızca ranzada oturur.)
- **Giriş panoları:** Yeşil 101 afişi ve bahar şenliği (defile) afişi kaldırıldı; girişte iki pano kaldı
  ("Üniversiteli olmak ayrıcalıktır" ve "Görevleri tamamla"). (`src/icerik/afisler.ts`)
- **Bado:** Yola taşan masa ve tabureler kaldırıldı; Bado'da yemek tezgâhın önünde ayakta yeniyor.
  (`noktalar.ts`, `KampusNoktalari.tsx`, `Paneller.tsx`)

## Afişler ve duvar resimleri (18 Aralık)

| Görsel | Nerede |
| --- | --- |
| Axis Kulübü "Christmas and Game Night" | Sınıfın batı ve güney duvarı, Kahve Dünyası, Sosyal Merkez girişi; kampüste Sosyal Merkez, Kahve Dünyası, DK ve AMF kapılarının yanında pano |
| Barbie arkadaşlar fotoğrafı | Mavi Yurt odasında yatağın üstü |
| "Barbie üniversiteli olmak ayrıcalıktır" | Okul girişindeki panolar (eski örnek afişin yerinde) |
| "101 Oyun Alanı" | Kafes'in iki duvarı ve Sosyal Merkez'deki okey kafe |
| "Görevleri tamamla, oyunu bitir" | Okul girişindeki panolar (HTML afişinin yerinde) |

Liste `src/icerik/afisler.ts` (kampüs panoları) ve `src/hayat/dunya/IcMekanlar.tsx` (`DuvarResmi`).

## 3. tur (18 Aralık, gece)

- **Kombin serbest:** Görevler artık belirli bir stil istemez; tam bir kombin (üst + alt ya da elbise, ayakkabı) her
  göreve uyar. Tek kural: pijama yalnızca yurtta giyilir. Pijamayla odadan çıkılmaz (kapı kilitlenir ve uyarır),
  pijamayla sunum, ders ya da parti tamamlanmaz. "Bu kombin uygun" yazıları kaldırıldı. (`mantik/kombin.ts`, `plan.ts`,
  `etkilesimler.ts`, `arayuz/Giydirme.tsx`)
- **Sunum Günü:** Sunumdan sonra yemek, market alışverişi, HTML ödevi ve akşam Kafes'te 101 görevleri var. (`plan.ts`)
- **İç içe geçen animasyonlar:** Karakterde aynı anda ikiden fazla animasyon karışmaz; oturma ve ışınlanmada yumuşak
  geçiş yerine doğrudan poza geçilir (`src/oyun/Karakter.tsx`). Aynı bildirim üst üste yığılmaz, en çok iki bildirim
  görünür (`depo.ts`). Görev afişi saat kartının altından başlar ve bir panel açıkken çıkmaz (`Arayuz.tsx`, `hayat.css`).
  3B saç ayrı çubuklar yerine tek parça yumuşak bir perde oldu (`gorunum/aksesuarlar.ts`).
- Testler: 38/38 (Sunum Günü'nün tamamı, serbest kombin). `npm run build` hatasız.

## 2. tur (18 Aralık)

| Konu | Ne değişti | Nerede |
| --- | --- | --- |
| Barbie dünyası | Pembe asfalt, kaldırım ve meydanlar; çiçek benekli canlı çim; pembe çiçekli ağaç taçları; lila camlar; pembe ufuk | `src/dunya/araziGeo.ts`, `Agaclar.tsx`, `Gok.tsx`, `cephe.ts` |
| Sosyal Merkez | İçine girilir: girişte Ondi ve The Favorite yan yana, karşılarında market, yanında okey kafe; merdivenle en alt kattaki yemekhaneye inilir | `src/hayat/mekan.ts`, `dunya/IcMekanlar.tsx`, `dunya/noktalar.ts`, `etkilesimler.ts` |
| Bado, O Pilavcı | Bado DMF girişinde, O Pilavcı SFL'nin yanında tezgâh | `dunya/noktalar.ts` |
| Kahve Dünyası | Eski Bado binası; içine girilir, kulüp toplantısı burada | aynı dosyalar, `plan.ts` |
| Kafes, tatlıcı, İki Kola Kafası | Okulun hemen altında yeni binalar: Kafes'te 101 masası, yanında tatlıcı tezgâhı, yanında İki Kola Kafası (Dream House partisi) | `src/icerik/yeniBinalar.ts` + yukarıdakiler |
| Ken'in odası | Bordo Yurt A'da; masada birlikte yiyip içilir, sohbet edilir | `IcMekanlar.tsx`, `arayuz/MiniOyunlar.tsx` |
| Mini oyunlar | Ken buluşması (yiyecek + içecek + 3 sohbet seçimi), Dream House partisi (4 şeritli ritim oyunu, klavye ve dokunmatik), cupcake süsleme (siparişe göre krema ve süs sürükle) | `arayuz/MiniOyunlar.tsx`, yeni görevler `plan.ts`, `gunSablonlari.ts` |
| Giydirme | Dolap ve ayna tek ekran: büyük SVG moda bebeği; kıyafet kartları bebeğe sürüklenip bırakılır (dokunmak da olur); giyilen etiketten çıkarılır | `arayuz/Giydirme.tsx` |
| Makyaj | Malzeme olarak: ruj dudağa, allık fırçası elmacık kemiklerine, far paleti ve eyeliner kalemi göz kapağına sürüklenir; yanlış yere bırakınca uyarır; pamuk sürüldüğü bölgeyi temizler | `arayuz/Giydirme.tsx` |
| 3B bebek | Uzun dalgalı sarı saç (sırta iner), her zaman görünen kirpikler | `gorunum/aksesuarlar.ts`, `gorunum/yuzKatmani.ts` |
| Mavi Yurt odası | 3 kişilik: ranza (iki oda arkadaşı) + çift kişilik pembe yatak | `mekan.ts`, `IcMekanlar.tsx` |
| Ders | MISY2213-L AMF zemin katta (Z-04). Her derste 3 slayt: hoca metni yazılarak okunur (dinle), 4 nottan doğru 2'si seçilip deftere yazılır, sonda bir soru | `arayuz/Paneller.tsx`, `icerik/barbie/dersIcerikleri.ts` |
| 101 | Her zaman açılabilen serbest el; tıklanabilir deste ve yan taş; "Perleri öner", "Akıllı diz", çift tıkla at, pere sürükleyip işle; panel kapanınca el kaybolmaz | `arayuz/Okey101.tsx` |
| Araçlar | Pembe üstü açık Barbie arabası ve sepetli bisiklet; C / B ile yanına çağrılır, F ile binilir, oyuncu koltukta görünür | `src/hayat/arac/`, `src/oyun/Denetim.tsx` |
| Toplananlar | Penguenler pembe peluş ayıcık oldu (sayaç "AYICIK") | `src/oyun/Penguenler.tsx`, `src/icerik/penguenler.ts` |
| Testler | 6 yeni test (yeni görevler, ikram noktaları): toplam 36 | `testler/yeniGorevler.test.ts` |

Yorumlar: "iki kola kafası" bir mekân adı olarak okundu (İki Kola Kafası). "Gerçek Barbie gibi / tam o doku" isteği,
resmî Mattel dokusu kullanılmadan özgün bir moda bebeği çizimiyle karşılandı (bkz. `CREDITS.md`).

## 1. tur: yeni dosyalar

| Yer | Ne yapar |
| --- | --- |
| `src/icerik/barbie/` | Yerler, kıyafetler ve kombinler (ders, sunum, pijama, akşam, günlük), makyaj renkleri, market ürünleri ve fiyatları, 5 yemek noktasının menüsü, takvim ve Sunum Günü, 18 HTML sorusu, 6 gün şablonu, sunum slaytları |
| `src/hayat/mantik/` | Saf TypeScript: tohumlu rastgele, kombin denetimi, gün planı, merkezi görev motoru (idempotent `islemId`), sürümlü kayıt ve bozuk kayıt kurtarma, 101 Okey (taşlar, kurallar, per bulucu, motor, bot) |
| `src/hayat/depo.ts` | Tek zustand deposu: oyun durumu, açık panel, bildirimler, kaydetme |
| `src/hayat/HayatDongusu.tsx` | Kare başı döngü: oyun saati (panelde durur), geç kalma uyarısı, varış olayları, hedef işaretleri, yakınlık ve bakış yönüne göre E etkileşimi |
| `src/hayat/etkilesimler.ts` | Bütün etkileşim noktaları, kilit gerekçeleri, kapıdan girip çıkma |
| `src/hayat/sahne.ts`, `mekan.ts`, `baslat.ts` | Yakın plan kameralar (ayna, dolap, masa, okey), iç mekân çarpışma ve sınırları, yeni oyun / devam / demo / kurtarma |
| `src/hayat/gorunum/` | Karakterin kıyafet dokuları, aksesuarlar ve yüz makyaj katmanı (yürürken ve aynada aynı görünüm) |
| `src/hayat/dunya/` | Mavi Yurt odası, sınıf (projeksiyon perdesi), market; kampüste tabelalar, yemek tezgâhları, kulüp çadırı, okey masası, çiçek/yıldız süsleri, hedef işaretleri |
| `src/hayat/arayuz/` | Ana menü, HUD, dolap, ayna, yatak, ödev, prova, ders, kulüp, raf, kasa, yemek, plan, mola, sunum ve 101 panelleri; dokunmatik kontroller; pastel CSS |
| `testler/` | 30 mantık testi (`npm test`) |
| `public/ogrenci/barbie-uni-afis-*.webp` | Kampüs afişleri (kodla çizildi) |

## Değiştirilen özgün dosyalar

- `src/App.tsx`: eski görev kutusu yerine Barbie Üni katmanları; kampüs parçaları iç mekândayken gizlenir.
- `src/oyun/Denetim.tsx`, `girdi.ts`: joystick girdisi; panel açıkken hareket kilidi; iç mekân çarpışması ve kamera sınırı; yakın plan kamera.
- `src/oyun/Karakter.tsx`: model yüklenince görünüm kuran isteğe bağlı `hazirla` kancası.
- `src/veri.ts`, `src/dunya/cephe.ts`, `binaYap.ts`, `Binalar.tsx`, `Nizamiye.tsx`, `Gok.tsx`, `src/arayuz/haritaCiz.ts`: pastel duvar ve çatı renkleri, okul adı yerine "BARBIE ÜNİ" (nizamiye ve tabelalar), Mavi Yurt adı, gök rengi. Binaların konumu ve biçimi değişmedi.
- `src/arayuz/Arayuz.tsx`, `Radar.tsx`, `BuyukHarita.tsx`, `src/stil.css`, `index.html`: pastel arayüz, hedefler radar ve haritada, başlık.
- `src/icerik/afisler.ts`, `src/dunya/Afisler.tsx`: üç yeni afiş.
- `package.json` (`npm test` betiği), `tsconfig.json` (mantık dosyalarının `.ts` uzantılı importları ve `testler/`), `.gitignore` (`gecici/`).
- `README.md`, `CREDITS.md`: çalıştırma ve varlık listesi.

## Varlıklar

Yeni indirilmiş dosya yok. Kullanılanlar: projede zaten bulunan Kenney "Mini Characters" ve "Car Kit" (CC0),
Barlow Condensed yazı tipi (OFL) ve kodla üretilen her şey (ayrıntı `CREDITS.md`).

## 101 Okey: kapsam

Var: 106 taş, gösterge, okey ve sahte okey; 21+1 dağıtım; çekme, yandan alma, atma; seri ve küt perler;
ilk açılışta en az 101; açtıktan sonra yere işleme; 3 bot (yalnızca kendi ellerini ve masayı görür, yasal hamle yapar);
sürükle-bırak, dokun-seç ve düğmeler.

Yok: çifte açma, katlamalı açma, okey atarak bitirme, el/turnuva puanlaması ve ceza kuralları. Oyun içi "Kurallar"
düğmesi de bunu söyler.

Yeniden başlatma: el, deste bitince ya da biri elini bitirince sonuçlanır. Görev eli bittiğinde görev tamamlanır
(kazanmak gerekmez). 2. turdan beri panel kapatılınca el saklanır; "Masadan kalk" eli bırakır. Serbest el ve
"Kısa demo eli" göreve sayılmaz.

## Doğrulananlar

- 2. tur: `npm test` 36/36, `npm run build` hatasız. Başsız Chrome'da gerçek fare sürüklemesiyle giydirme (6 parça,
  boşa bırakınca giymeme, elbise) ve makyaj (yanlış bölgeye ruj reddi, 4 malzeme, pamukla bölge silme); Ken buluşması,
  parti (43/43 nota, otomatik vuruşla), cupcake teslimi; MISY2213-L dersinin 3 slaytı ve sorusuyla görevin tamamlanması;
  yeni mekânların içi ve kapıları; araba ve bisiklet çağırma/binme.
- 1. tur: `npm test`: 30/30 geçti. `npm run build`: hatasız. `npx tsc --noEmit`: hatasız.
- Başsız Chrome'da (yazılım çizimi, SwiftShader) uçtan uca oynandı: uyanma, dolap, ayna, ders, kulüp, yurda dönüş,
  ödev, akşam hazırlığı, 101 görev eli; başka bir tohumla Bado'da sipariş ve yeme, market (eksik ürünle bitmeme, iade);
  Sunum Günü demosu (pijamayla sınıfa girişin engellenmesi, prova, projeksiyon, sunum) ve normal kaydın değişmemesi;
  sayfa yenileyince kıyafet, makyaj ve konumun geri gelmesi; bozuk kayıttan kurtarma; 800×420 dokunmatik yerleşim.

## Doğrulanmayanlar ve kalan bağımlılıklar

- 2. tur mini oyunları görev aktifken uçtan uca yalnızca mantık testlerinde tamamlandı; tarayıcıda Ken, parti ve
  cupcake panelleri görev dışı modda (göreve sayılmadan) denendi.
- Gerçek ekran kartında FPS ölçülmedi (yazılım çizimde 3 FPS civarı, gösterge değil).
- Gerçek dokunmatik cihazda denenmedi; yalnızca `?mobil` ile masaüstü tarayıcıda.
- Gerçek 3D kıyafet modeli yok: kıyafetler mevcut karakter modelinin doku yuvalarına çizilir, etek ve aksesuarlar
  basit kodla kurulmuş geometridir. Daha iyi görünüm için CC0 kıyafetli karakter modelleri gerekir.
- Yemek noktaları temsilî konumlardadır; menüler ve fiyatlar örnektir. İç mekânlar (oda, sınıf, market) gerçek
  binaların içi değil, kapıdan girilen ayrı sahnelerdir.
- Bina cepheleri mevcut doku atlasını renkle çarptığı için cam, ahşap ve metal okunur kalır; ancak tek tek bina
  ayrıntısı elle gözden geçirilmedi.

## 101'e git Sosyal Merkez'de

- "101'e git" görevinin ikinci adımı artık "Sosyal Merkez'e gir" (eskiden "Kafes'e gir").
- Görev eli Sosyal Merkez giriş katındaki okey kafede dağıtılır; görev kartında yer "SOSYAL MERKEZ" yazar.
- Kafes'teki masa serbest 101 için açık kalır.
