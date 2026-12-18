# Katkılar ve lisanslar

| Ne | Kaynak | Lisans |
| --- | --- | --- |
| Kampüs haritası (binalar, yollar, kapılar, alanlar) | © OpenStreetMap katkıda bulunanlar, Overpass API ile indirildi (`data/osm-raw.json`) | ODbL 1.0, https://www.openstreetmap.org/copyright |
| Arazi yüksekliği (`data/terrarium-14-*.png`, 9 karo; oyunda `src/veri/arazi.json`) | Mapzen / Tilezen "Terrain Tiles" (Terrarium biçimi), AWS Open Data: `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/14/{9536..9538}/{6131..6133}.png` | Açık veri; aşağıdaki kaynak gösterimi şartıyla (https://github.com/tilezen/joerd/blob/master/docs/attribution.md) |
| İnsan modelleri ve animasyonları (`public/varliklar/karakter/`) | Kenney, "Mini Characters" 2.0, https://kenney.nl/assets/mini-characters | CC0 1.0 |
| Araba modelleri (`public/varliklar/araba/`; oyunda `sedan.glb`, ötekiler genişletmek için hazır) | Kenney, "Car Kit" 3.1, https://kenney.nl/assets/car-kit | CC0 1.0 |
| Örnek afiş (`public/ogrenci/ornek-afis.png`) | Bu proje için kodla çizildi (Barlow Condensed yazı tipiyle) | Oyunun koduyla aynı: MIT |
| Yazı tipi: Barlow Condensed | Jeremy Tribby, Google Fonts; `@fontsource/barlow-condensed` paketi ile | SIL Open Font License 1.1 |
| Kod kitaplıkları: three.js, react, react-three-fiber, drei, zustand, vite | npm | MIT |

Oyunun kodu MIT lisanslıdır (`LICENSE`); varlıklar ve veri yukarıdaki kendi lisanslarıyla gelir.

Oyunda kodla üretilenler (indirilmiş dosya yok): binalar ve pencere dokusu, yollar, çamlar, nizamiye,
gökyüzü, deniz, penguenler, radar, sesler, Türk bayrağı.

Referans görüntüleri: `fotograflar/` klasöründeki sokak görünümü ekran görüntüleri ve tanıtım fotoğrafları
yalnızca bakılarak (bina renkleri, kat sayıları, nizamiye) kullanıldı. Özgür lisanslı olmadıkları ve bazılarında
tanınabilir kişiler bulunduğu için oyuna, depoya ve yayına girmezler. Oyunda görünen fotoğraf kartları yalnızca
`kendi-fotograflar/` klasörüne konan, hakkı size ait fotoğraflardan oluşur (klasör yoksa kart yoktur).

Bilerek kullanılmayanlar: üniversitenin logosu, gerçek kişiler, marka adları (kafeler yalnızca "Kafe" ve
"Yemek" olarak etiketlenir), başka oyunlara ait ad, logo, yazı tipi, müzik ya da ses.

## Öğrencilerin eklediği varlıklar

Projeyi geliştiren öğrenci, eklediği her görseli, modeli ya da sesi bu dosyaya bir satır olarak yazar: ne olduğu,
kaynağı ve lisansı. Kendi ürettiği görseller `public/ogrenci/` klasöründe durur ve ona aittir.

| Ne | Kaynak | Lisans |
| --- | --- | --- |
| Barbie Üni afişleri (`public/ogrenci/barbie-uni-afis-defile.webp`, `-101.webp`, `-html.webp`) | Bu proje için kodla çizildi (canvas + Barlow Condensed) | Oyunun koduyla aynı: MIT |
| Kıyafet dokuları, aksesuarlar (fiyonk, taç, inci kolye, çanta, etek), makyaj katmanı | Kenney "Mini Characters" modelinin üzerine kodla çizilir/kurulur (`src/hayat/gorunum/`) | MIT (model CC0) |
| Mavi Yurt odası, sınıf, market, yemek tezgâhları, kulüp çadırı, okey masası, çiçek ve yıldız süsleri, tabela yazıları | Kodla kuruldu (`src/hayat/dunya/`) | MIT |
| Oda, sınıf ve market NPC'leri | Kenney "Mini Characters" (mevcut modeller) | CC0 1.0 |
| 2. tur: Sosyal Merkez girişi, yemekhane, okey kafe, Kahve Dünyası, Kafes, İki Kola Kafası, tatlıcı, Ken'in odası, 3 kişilik yurt odası, Barbie arabası ve bisikleti, pembe peluş ayıcıklar, pembe yol/kaldırım/çim dokuları | Kodla kuruldu (`src/hayat/dunya/`, `src/hayat/arac/`, `src/oyun/Penguenler.tsx`, `src/dunya/araziGeo.ts`) | MIT |
| Kullanıcının verdiği afiş ve resimler (`public/ogrenci/axis-kulubu-christmas-game-night.webp`, `barbie-arkadaslar.webp`, `barbie-uni-ayricalik.webp`, `barbie-101-oyun-alani.webp`, `barbie-gorevleri-tamamla.webp`) | Proje sahibi tarafından sağlandı (18 Aralık); webp'ye dönüştürüldü | Proje sahibinin |
| Giydirme ekranındaki moda bebeği, kıyafet kartları ve makyaj malzemeleri (ruj, allık, far paleti, eyeliner, pamuk) | Bu proje için SVG olarak kodla çizildi (`src/hayat/arayuz/Giydirme.tsx`) | MIT |

Not: "Barbie" adı ve Bado, O Pilavcı, Yemekhane, The Favorite, Ondi işletme adları, AGENTS.md'deki "marka adı yok"
kuralına rağmen projenin sahibi tarafından açıkça istendiği için kullanıldı. 2. turda aynı istekle Kahve Dünyası,
Kafes ve İki Kola Kafası adları da eklendi. Bebek "Barbie tarzında" özgün bir çizimdir: Mattel'e ait hiçbir resmî
doku, model, logo ya da yazı tipi projede yoktur ve indirilmedi. Logo, resmi görsel ya da gerçek menü
kullanılmadı; fiyatlar ve menüler oyun içi örnektir, yemek noktalarının konumları temsilîdir.

## Yükseklik verisi için zorunlu kaynak gösterimi

Arazi karoları Mapzen'in barındırdığı Terrain Tiles hizmetinden alınmıştır (Mapzen). Hizmetin istediği kaynak
gösterimi, olduğu gibi:

* ArcticDEM terrain data DEM(s) were created from DigitalGlobe, Inc., imagery and funded under National Science Foundation awards 1043681, 1559691, and 1542736;
* Australia terrain data © Commonwealth of Australia (Geoscience Australia) 2017;
* Austria terrain data © offene Daten Österreichs – Digitales Geländemodell (DGM) Österreich;
* Canada terrain data contains information licensed under the Open Government Licence – Canada;
* Europe terrain data produced using Copernicus data and information funded by the European Union - EU-DEM layers;
* Global ETOPO1 terrain data U.S. National Oceanic and Atmospheric Administration
* Mexico terrain data source: INEGI, Continental relief, 2016;
* New Zealand terrain data Copyright 2011 Crown copyright (c) Land Information New Zealand and the New Zealand Government (All rights reserved);
* Norway terrain data © Kartverket;
* United Kingdom terrain data © Environment Agency copyright and/or database right 2015. All rights reserved;
* United States 3DEP (formerly NED) and global GMTED2010 and SRTM terrain data courtesy of the U.S. Geological Survey.

Şile için karolar bu listedeki küresel kaynaklardan (SRTM / GMTED2010, kıyıda ETOPO1) ve Avrupa için EU-DEM'den türetilir.
Oyunda veri yumuşatılmış, yolların, binaların ve meydanların altında düzlenmiştir (`scripts/arazi-uret.mjs`).
