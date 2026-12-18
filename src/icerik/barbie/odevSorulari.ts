// BARBIE ÜNİ: HTML ÖDEVİ SORU HAVUZU
// Çalışma masasındaki ödev her seferinde bu havuzdan tekrarsız TAM ÜÇ soru seçer.
// Kod örnekleri ekranda düz metin olarak (textContent) gösterilir; hiçbir zaman HTML olarak çalıştırılmaz.

export interface OdevSorusu {
  id: string;
  konu: string;
  soru: string;
  /** isteğe bağlı kod örneği: ekranda olduğu gibi, düz metin olarak yazılır */
  kod?: string;
  secenekler: [string, string, string, string];
  dogru: 0 | 1 | 2 | 3;
  aciklama: string;
  ipucu: string;
}

export const ODEV_SORULARI: OdevSorusu[] = [
  { id: 'h1', konu: 'Başlıklar', soru: 'Sayfanın en önemli (birinci düzey) başlığı hangi etiketle yazılır?',
    secenekler: ['<head>', '<h1>', '<header>', '<title>'], dogru: 1,
    aciklama: '<h1> birinci düzey başlıktır; <h2>…<h6> alt başlıklardır.', ipucu: 'Başlık etiketleri h harfi ve bir sayıdan oluşur.' },
  { id: 'h2', konu: 'Başlıklar', soru: 'Başlık düzeylerinden hangisi en küçük (en alt) düzeydir?',
    secenekler: ['<h1>', '<h3>', '<h6>', '<h9>'], dogru: 2,
    aciklama: 'HTML altı başlık düzeyi tanımlar: h1 en üst, h6 en alt düzeydir.', ipucu: 'Altı düzey vardır.' },
  { id: 'p1', konu: 'Paragraf', soru: 'Bir paragraf hangi etiketle yazılır?',
    secenekler: ['<p>', '<para>', '<text>', '<br>'], dogru: 0,
    aciklama: '<p> paragraf etiketidir; <br> yalnızca satır kırar.', ipucu: 'Paragrafın İngilizcesinin ilk harfi.' },
  { id: 'p2', konu: 'Paragraf', soru: 'Aşağıdaki kodda tarayıcı kaç paragraf gösterir?', kod: '<p>Merhaba</p>\n<p>Barbie Üni</p>',
    secenekler: ['1', '2', '3', 'Hiç'], dogru: 1,
    aciklama: 'İki ayrı <p>…</p> çifti iki ayrı paragraf oluşturur.', ipucu: 'Açılan ve kapanan <p> çiftlerini say.' },
  { id: 'a1', konu: 'Bağlantı', soru: 'Bir bağlantının gideceği adres hangi özniteliğe yazılır?', kod: '<a ___="https://ornek.com">Tıkla</a>',
    secenekler: ['src', 'link', 'href', 'url'], dogru: 2,
    aciklama: '<a> etiketinde hedef adres href özniteliğiyle verilir.', ipucu: '"Hypertext reference" kısaltması.' },
  { id: 'a2', konu: 'Bağlantı', soru: 'Bağlantının yeni sekmede açılması için hangisi eklenir?',
    secenekler: ['target="_blank"', 'open="new"', 'tab="yes"', 'href="_new"'], dogru: 0,
    aciklama: 'target="_blank" bağlantıyı yeni sekmede açar.', ipucu: 'Hedef (target) özniteliğini düşün.' },
  { id: 'i1', konu: 'Görsel', soru: 'Görselin dosya yolu hangi özniteliğe yazılır?', kod: '<img ___="kampus.png" alt="Kampüs">',
    secenekler: ['href', 'src', 'path', 'file'], dogru: 1,
    aciklama: '<img> görselin yolunu src (source) özniteliğinden okur.', ipucu: '"Kaynak" anlamına gelen kısaltma.' },
  { id: 'i2', konu: 'Görsel', soru: 'alt özniteliğinin görevi nedir?', kod: '<img src="yurt.png" alt="Mavi Yurt binası">',
    secenekler: ['Görseli sola hizalar', 'Görsel yüklenemezse ya da ekran okuyucu için açıklama verir', 'Görseli büyütür', 'Görseli gizler'], dogru: 1,
    aciklama: 'alt metni erişilebilirlik içindir: ekran okuyucular okur, görsel yüklenmezse görünür.', ipucu: 'Görmeyen bir kullanıcı görseli nasıl öğrenir?' },
  { id: 'l1', konu: 'Liste', soru: 'Numaralı (sıralı) liste hangi etiketle başlar?',
    secenekler: ['<ul>', '<ol>', '<li>', '<dl>'], dogru: 1,
    aciklama: '<ol> sıralı (ordered) listedir; <ul> madde işaretlidir; maddeler <li> ile yazılır.', ipucu: 'Ordered list.' },
  { id: 'l2', konu: 'Liste', soru: 'Bir listenin her maddesi hangi etiketle yazılır?', kod: '<ul>\n  <___>Su</___>\n  <___>Süt</___>\n</ul>',
    secenekler: ['<item>', '<li>', '<lt>', '<p>'], dogru: 1,
    aciklama: 'Hem <ul> hem <ol> içinde maddeler <li> (list item) ile yazılır.', ipucu: 'List item.' },
  { id: 'f1', konu: 'Form', soru: 'Kullanıcıdan tek satırlık metin almak için hangisi kullanılır?',
    secenekler: ['<input type="text">', '<textbox>', '<form type="text">', '<label>'], dogru: 0,
    aciklama: '<input type="text"> tek satırlık metin kutusudur.', ipucu: 'Girdi (input) etiketi ve type özniteliği.' },
  { id: 'f2', konu: 'Form', soru: '<label> etiketinin for özniteliği neyle eşleşir?', kod: '<label for="ad">Adın</label>\n<input id="ad">',
    secenekler: ['Girdinin name değeriyle', 'Girdinin id değeriyle', 'Formun action değeriyle', 'Hiçbir şeyle'], dogru: 1,
    aciklama: 'for değeri, etiketin bağlı olduğu girdinin id değeriyle aynı olmalıdır.', ipucu: 'Koddaki iki değer aynı: "ad".' },
  { id: 'f3', konu: 'Form', soru: 'Bir formu gönderen düğme hangisidir?',
    secenekler: ['<button type="submit">', '<button type="reset">', '<input type="hidden">', '<a href="#">'], dogru: 0,
    aciklama: 'type="submit" olan düğme formu gönderir; reset alanları temizler.', ipucu: 'Göndermek: submit.' },
  { id: 's1', konu: 'Semantik HTML', soru: 'Sayfanın ana gezinme bağlantıları için en uygun semantik etiket hangisidir?',
    secenekler: ['<div>', '<nav>', '<span>', '<section>'], dogru: 1,
    aciklama: '<nav> gezinme (navigation) bölümünü anlatır; <div> anlamsız bir kaptır.', ipucu: 'Navigation.' },
  { id: 's2', konu: 'Semantik HTML', soru: 'Sayfanın asıl, tek ana içeriği hangi etiketle sarılır?',
    secenekler: ['<main>', '<body>', '<article>', '<aside>'], dogru: 0,
    aciklama: '<main> sayfanın ana içeriğidir ve sayfada bir kez kullanılır.', ipucu: 'Ana = main.' },
  { id: 's3', konu: 'Semantik HTML', soru: 'Kendi başına anlamlı bir blog yazısı ya da haber için en uygun etiket?',
    secenekler: ['<aside>', '<footer>', '<article>', '<b>'], dogru: 2,
    aciklama: '<article> tek başına dağıtılabilecek bağımsız içerik içindir.', ipucu: 'Makale.' },
  { id: 'y1', konu: 'Sayfa yapısı', soru: 'Tarayıcı sekmesinde görünen sayfa başlığı nereye yazılır?',
    secenekler: ['<h1> içine', '<head> içindeki <title> etiketine', '<header> içine', '<body> içindeki <title> etiketine'], dogru: 1,
    aciklama: 'Sekme başlığı <head> bölümündeki <title> etiketinden gelir.', ipucu: 'Görünmeyen baş (head) bölümü.' },
  { id: 'y2', konu: 'Sayfa yapısı', soru: 'Türkçe karakterlerin doğru görünmesi için <head> içine genellikle ne yazılır?',
    secenekler: ['<meta charset="UTF-8">', '<lang="tr">', '<font="tr">', '<meta tr>'], dogru: 0,
    aciklama: 'UTF-8 karakter kodlaması Türkçe harfleri (ş, ğ, ı...) doğru gösterir.', ipucu: 'Karakter kümesi: charset.' },
];
