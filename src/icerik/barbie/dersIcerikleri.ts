// BARBIE ÜNİ: DERS İÇERİKLERİ (dinleme ve not alma)
// Her ders üç slayttan oluşur. Slayt perdede görünür; hoca anlatırken oyuncu "dinler" (konuşma balonu yazılır),
// sonra dört not adayından slayttaki iki doğru notu seçer. Yanlış seçimde ipucu gelir. Derste en sonda tek bir
// kısa soru vardır. MISY2213-L dışındaki ders içerikleri oyun için yazılmış örnek konulardır.

export interface DersSlayti {
  baslik: string;
  maddeler: string[];
  /** hocanın anlattığı cümle (dinleme) */
  hoca: string;
  /** not adayları: tam olarak ikisi doğru */
  notlar: { metin: string; dogru: boolean }[];
  ipucu: string;
}
export interface DersIcerigi { kod: string; konu: string; slaytlar: DersSlayti[]; soru: { metin: string; secenekler: string[]; dogru: number; aciklama: string } }

export const DERS_ICERIKLERI: DersIcerigi[] = [
  { kod: 'MISY2213-L', konu: 'HTML sayfa iskeleti ve semantik etiketler', slaytlar: [
    { baslik: 'Bir HTML belgesinin iskeleti', maddeler: ['<!DOCTYPE html> belgenin HTML5 olduğunu söyler', '<head>: başlık, karakter seti, stil bağlantıları', '<body>: ekranda görünen bütün içerik'],
      hoca: 'Tarayıcı önce DOCTYPE satırına bakar; head kısmı görünmez bilgileri, body ise ekranda gördüğümüz her şeyi taşır.',
      notlar: [{ metin: 'head görünmeyen bilgiler, body görünen içerik', dogru: true }, { metin: 'DOCTYPE = HTML5 belgesi', dogru: true }, { metin: 'body içine yalnızca CSS yazılır', dogru: false }, { metin: 'head ekranda en üstte büyük yazı olarak çıkar', dogru: false }],
      ipucu: 'Slaytta head ile body\'nin farkı ve DOCTYPE\'ın görevi yazıyor.' },
    { baslik: 'Semantik etiketler', maddeler: ['<header>, <nav>, <main>, <footer> bölümleri anlatır', '<article>: kendi başına okunabilen içerik', 'Ekran okuyucular ve arama motorları bu etiketleri anlar'],
      hoca: 'Her şeyi div ile yapmak yerine header, nav, main ve footer kullanırsanız sayfanız erişilebilir olur; ekran okuyucular bölümleri tanır.',
      notlar: [{ metin: 'Semantik etiketler erişilebilirliği artırır', dogru: true }, { metin: 'article = tek başına okunabilen içerik', dogru: true }, { metin: 'nav yalnızca resim galerisi içindir', dogru: false }, { metin: 'Semantik etiketler sayfayı yavaşlatır', dogru: false }],
      ipucu: 'Hoca ekran okuyuculardan ve article etiketinden söz etti.' },
    { baslik: 'Bağlantılar ve görseller', maddeler: ['<a href="..."> bağlantı kurar', '<img src="..." alt="..."> görsel ekler', 'alt metni görseli göremeyenler için açıklamadır'],
      hoca: 'Bir görselin alt metnini asla boş bırakmayın; görmeyen bir kullanıcı o görseli alt metinden öğrenir.',
      notlar: [{ metin: 'img için alt metni zorunlu sayılmalı', dogru: true }, { metin: 'a etiketi href ile bağlantı kurar', dogru: true }, { metin: 'alt metni görselin dosya boyutudur', dogru: false }, { metin: 'Bağlantılar yalnızca <link> ile kurulur', dogru: false }],
      ipucu: 'Slaytta a/href ve img/alt yazıyor.' },
  ], soru: { metin: 'Ekranda görünen içerik hangi etiketin içinde yer alır?', secenekler: ['<head>', '<body>', '<meta>'], dogru: 1, aciklama: 'Görünen her şey <body> içindedir.' } },
  { kod: 'MATH1101', konu: 'Fonksiyonlar ve limit', slaytlar: [
    { baslik: 'Fonksiyon nedir?', maddeler: ['Her girdiye tek bir çıktı', 'Tanım kümesi: girilebilen değerler', 'Görüntü kümesi: çıkan değerler'],
      hoca: 'Bir fonksiyon her girdiye yalnızca bir çıktı verir; aynı x için iki farklı y varsa fonksiyon değildir.',
      notlar: [{ metin: 'Her girdiye tek çıktı', dogru: true }, { metin: 'Tanım kümesi = girilebilen değerler', dogru: true }, { metin: 'Bir x için iki y olabilir', dogru: false }, { metin: 'Görüntü kümesi her zaman boştur', dogru: false }],
      ipucu: 'Hoca "aynı x için iki y olmaz" dedi.' },
    { baslik: 'Limit fikri', maddeler: ['x bir değere yaklaşırken f(x) neye yaklaşıyor?', 'Soldan ve sağdan limit eşitse limit vardır', 'Limit, fonksiyonun o noktadaki değerinden farklı olabilir'],
      hoca: 'Limit, x bir sayıya yaklaşırken fonksiyonun gittiği değerdir; soldan ve sağdan gelen değerler eşit olmalı.',
      notlar: [{ metin: 'Soldan = sağdan ise limit var', dogru: true }, { metin: 'Limit "yaklaşılan değer"dir', dogru: true }, { metin: 'Limit her zaman f(a)\'ya eşittir', dogru: false }, { metin: 'Limit yalnızca tam sayılarda alınır', dogru: false }],
      ipucu: 'Slaytın son maddesi limitin f(a)\'dan farklı olabileceğini söylüyor.' },
    { baslik: 'Süreklilik', maddeler: ['f(a) tanımlı', 'x→a için limit var', 'Limit = f(a) ise f, a\'da süreklidir'],
      hoca: 'Süreklilik için üç şart var: değer tanımlı olacak, limit olacak ve ikisi birbirine eşit olacak.',
      notlar: [{ metin: 'Süreklilik için limit = f(a)', dogru: true }, { metin: 'Üç şart: tanımlı, limit var, eşit', dogru: true }, { metin: 'Sürekli fonksiyonun grafiği kopuktur', dogru: false }, { metin: 'Süreklilik yalnızca doğrularda olur', dogru: false }],
      ipucu: 'Hoca üç şartı tek tek saydı.' },
  ], soru: { metin: 'Soldan limit 2, sağdan limit 3 ise x→a limiti için ne söylenir?', secenekler: ['Limit 2,5', 'Limit yoktur', 'Limit 3'], dogru: 1, aciklama: 'Soldan ve sağdan limit eşit değilse limit yoktur.' } },
  { kod: 'ISE2101', konu: 'İlişkisel veri tabanı temelleri', slaytlar: [
    { baslik: 'Tablolar ve anahtarlar', maddeler: ['Veri satır ve sütunlarda tutulur', 'Birincil anahtar her satırı tek tanımlar', 'Yabancı anahtar başka tabloya bağlar'],
      hoca: 'Birincil anahtar bir satırın kimliğidir; iki satır aynı birincil anahtara sahip olamaz.',
      notlar: [{ metin: 'Birincil anahtar = satırın kimliği (tekil)', dogru: true }, { metin: 'Yabancı anahtar tabloları bağlar', dogru: true }, { metin: 'İki satır aynı birincil anahtarı paylaşabilir', dogru: false }, { metin: 'Veri tabanında sütun olmaz', dogru: false }],
      ipucu: 'Hoca birincil anahtarın tekil olduğunu vurguladı.' },
    { baslik: 'SELECT sorgusu', maddeler: ['SELECT sütunlar FROM tablo', 'WHERE ile satırları süz', 'ORDER BY ile sırala'],
      hoca: 'SELECT ile hangi sütunları istediğinizi, WHERE ile hangi satırları istediğinizi söylersiniz.',
      notlar: [{ metin: 'WHERE satırları süzer', dogru: true }, { metin: 'ORDER BY sıralar', dogru: true }, { metin: 'SELECT tabloyu siler', dogru: false }, { metin: 'WHERE yeni sütun ekler', dogru: false }],
      ipucu: 'Slayttaki üç maddeye bak: SELECT, WHERE, ORDER BY.' },
    { baslik: 'Normalizasyon', maddeler: ['Tekrarlanan veriyi azaltır', 'Güncelleme hatalarını önler', 'Tabloları anlamlı parçalara böler'],
      hoca: 'Aynı bilgiyi on yerde tutarsanız birini güncellemeyi unutursunuz; normalizasyon bunu önler.',
      notlar: [{ metin: 'Normalizasyon tekrarı azaltır', dogru: true }, { metin: 'Güncelleme hatalarını önler', dogru: true }, { metin: 'Bütün veriyi tek tabloya koyar', dogru: false }, { metin: 'Sorguları imkânsız hale getirir', dogru: false }],
      ipucu: 'Hoca "on yerde tutarsanız" örneğini verdi.' },
  ], soru: { metin: 'Bir tablodaki her satırı benzersiz olarak tanımlayan nedir?', secenekler: ['Yabancı anahtar', 'Birincil anahtar', 'ORDER BY'], dogru: 1, aciklama: 'Birincil anahtar tekildir.' } },
  { kod: 'ENG1102', konu: 'Akademik sunum dili', slaytlar: [
    { baslik: 'Opening a presentation', maddeler: ['Greet the audience', 'State the topic clearly', 'Give a short outline'],
      hoca: 'Start with a greeting, then tell the audience your topic and the three parts of your talk.',
      notlar: [{ metin: 'Önce selam, sonra konu', dogru: true }, { metin: 'Kısa bir ana hat ver', dogru: true }, { metin: 'Sunuma sonuçla başla, konuyu söyleme', dogru: false }, { metin: 'Dinleyiciye hiç bakma', dogru: false }],
      ipucu: 'Slaytta greet, topic, outline yazıyor.' },
    { baslik: 'Signposting', maddeler: ['"Firstly… / Moving on to…"', '"Let me turn to…"', 'Geçişleri dinleyiciye haber ver'],
      hoca: 'Signposting phrases tell the audience where you are in the talk; use them between sections.',
      notlar: [{ metin: 'Bölüm geçişlerinde yön ifadeleri kullan', dogru: true }, { metin: '"Moving on to…" bir geçiş ifadesidir', dogru: true }, { metin: 'Geçişleri gizli tut', dogru: false }, { metin: 'Signposting = slayt rengi', dogru: false }],
      ipucu: 'Hoca "where you are in the talk" dedi.' },
    { baslik: 'Closing', maddeler: ['Summarise the key points', 'Thank the audience', 'Invite questions'],
      hoca: 'Finish by summarising, thanking your audience and inviting questions.',
      notlar: [{ metin: 'Özetle ve teşekkür et', dogru: true }, { metin: 'Soru davet et', dogru: true }, { metin: 'Yeni bir konuya başla', dogru: false }, { metin: 'Soruları yasakla', dogru: false }],
      ipucu: 'Slaytın üç maddesi: summarise, thank, questions.' },
  ], soru: { metin: '"Moving on to the next point" ne tür bir ifadedir?', secenekler: ['Signposting', 'Closing', 'Greeting'], dogru: 0, aciklama: 'Bölümler arası geçiş ifadesi: signposting.' } },
  { kod: 'ECON1001', konu: 'Arz ve talep', slaytlar: [
    { baslik: 'Talep yasası', maddeler: ['Fiyat artınca talep edilen miktar azalır', 'Talep eğrisi aşağı eğimlidir', 'Diğer her şey sabitken geçerlidir'],
      hoca: 'Fiyat yükselince insanlar daha az alır; bu yüzden talep eğrisi aşağı doğru iner.',
      notlar: [{ metin: 'Fiyat ↑ → talep edilen miktar ↓', dogru: true }, { metin: 'Talep eğrisi aşağı eğimli', dogru: true }, { metin: 'Fiyat artınca herkes daha çok alır', dogru: false }, { metin: 'Talep eğrisi dikeydir', dogru: false }],
      ipucu: 'Hoca eğrinin yönünü söyledi.' },
    { baslik: 'Arz yasası', maddeler: ['Fiyat artınca arz edilen miktar artar', 'Arz eğrisi yukarı eğimlidir', 'Üretici daha yüksek fiyatta daha çok satmak ister'],
      hoca: 'Üreticiler yüksek fiyatta daha çok üretmek ister; arz eğrisi yukarı çıkar.',
      notlar: [{ metin: 'Arz eğrisi yukarı eğimli', dogru: true }, { metin: 'Fiyat ↑ → arz edilen miktar ↑', dogru: true }, { metin: 'Arz fiyattan bağımsızdır', dogru: false }, { metin: 'Üretici düşük fiyatı sever', dogru: false }],
      ipucu: 'Slaytın ilk iki maddesine bak.' },
    { baslik: 'Denge', maddeler: ['Arz = talep olduğu fiyat', 'Fazla arz fiyatı düşürür', 'Fazla talep fiyatı yükseltir'],
      hoca: 'Piyasa, arz ile talebin kesiştiği fiyata doğru kendiliğinden gider.',
      notlar: [{ metin: 'Denge: arz = talep', dogru: true }, { metin: 'Fazla talep fiyatı yükseltir', dogru: true }, { metin: 'Fazla arz fiyatı yükseltir', dogru: false }, { metin: 'Denge hiç oluşmaz', dogru: false }],
      ipucu: 'Hoca "kesiştiği fiyat" dedi.' },
  ], soru: { metin: 'Piyasada fazla arz varsa fiyat ne yöne gider?', secenekler: ['Yükselir', 'Düşer', 'Değişmez'], dogru: 1, aciklama: 'Fazla arz fiyatı düşürür.' } },
  { kod: 'STAT2001', konu: 'Merkezi eğilim ölçüleri', slaytlar: [
    { baslik: 'Ortalama', maddeler: ['Değerlerin toplamı / sayısı', 'Uç değerlerden etkilenir', 'En sık kullanılan ölçü'],
      hoca: 'Ortalamayı tüm değerleri toplayıp sayısına bölerek buluruz; çok büyük bir uç değer onu kolayca kaydırır.',
      notlar: [{ metin: 'Ortalama = toplam / sayı', dogru: true }, { metin: 'Uç değerler ortalamayı etkiler', dogru: true }, { metin: 'Ortalama en büyük değerdir', dogru: false }, { metin: 'Ortalama uç değerlerden etkilenmez', dogru: false }],
      ipucu: 'Hoca uç değer örneği verdi.' },
    { baslik: 'Medyan', maddeler: ['Sıralı verinin ortasındaki değer', 'Uç değerlere dayanıklı', 'Çift sayıda veride iki ortanın ortalaması'],
      hoca: 'Medyan için veriyi önce sıralarız; ortadaki değer medyandır ve uç değerlere karşı dayanıklıdır.',
      notlar: [{ metin: 'Medyan için önce sırala', dogru: true }, { metin: 'Medyan uç değerlere dayanıklı', dogru: true }, { metin: 'Medyan en sık görülen değerdir', dogru: false }, { metin: 'Medyan için sıralama gerekmez', dogru: false }],
      ipucu: 'En sık görülen değer moddur, medyan değil.' },
    { baslik: 'Mod', maddeler: ['En sık görülen değer', 'Birden fazla mod olabilir', 'Kategorik veride de kullanılır'],
      hoca: 'Mod en çok tekrarlanan değerdir; örneğin en çok satılan tişört bedeni bir moddur.',
      notlar: [{ metin: 'Mod = en sık tekrar eden', dogru: true }, { metin: 'Kategorik veride de mod olur', dogru: true }, { metin: 'Her veride tek mod vardır', dogru: false }, { metin: 'Mod her zaman ortalamaya eşittir', dogru: false }],
      ipucu: 'Slayt "birden fazla mod olabilir" diyor.' },
  ], soru: { metin: '1, 2, 2, 3, 100 verisinde uç değerden en az etkilenen ölçü hangisidir?', secenekler: ['Ortalama', 'Medyan', 'Toplam'], dogru: 1, aciklama: 'Medyan (2) uç değere dayanıklıdır.' } },
];
export const dersIcerigi = (kod: string) => DERS_ICERIKLERI.find((d) => d.kod === kod) ?? DERS_ICERIKLERI[0];
