// BARBIE ÜNİ: YEMEK NOKTALARI
// Menüler ve fiyatlar OYUN İÇİN ÖRNEKTİR; işletmelerin gerçek menüsü, fiyatı ya da konumu değildir.
// Konumlar özo'nun tarifine göredir (Bado DMF girişi, O Pilavcı SFL yanı, Ondi ve The Favorite Sosyal Merkez girişi,
// Yemekhane Sosyal Merkez alt katı); oyundaki yerleşim temsilîdir.
import type { YerId } from './yerler';

export interface MenuKalemi { id: string; ad: string; fiyat: number; ana: boolean }
export interface YemekYeri { yer: YerId; ad: string; slogan: string; menu: MenuKalemi[] }

export const YEMEK_NOKTALARI: YemekYeri[] = [
  { yer: 'bado', ad: 'Bado', slogan: 'Tost, bazlama, çay', menu: [
    { id: 'bado-tost', ad: 'Kaşarlı tost', fiyat: 70, ana: true },
    { id: 'bado-bazlama', ad: 'Karışık bazlama', fiyat: 85, ana: true },
    { id: 'bado-cay', ad: 'Çay', fiyat: 15, ana: false },
    { id: 'bado-limonata', ad: 'Limonata', fiyat: 45, ana: false },
  ] },
  { yer: 'oPilavci', ad: 'O Pilavcı', slogan: 'Sıcak pilav', menu: [
    { id: 'op-nohut', ad: 'Nohutlu pilav', fiyat: 80, ana: true },
    { id: 'op-tavuk', ad: 'Tavuklu pilav', fiyat: 105, ana: true },
    { id: 'op-ayran', ad: 'Ayran', fiyat: 20, ana: false },
  ] },
  { yer: 'yemekhane', ad: 'Yemekhane', slogan: 'Günün tabldotu', menu: [
    { id: 'yh-tabldot', ad: 'Günün tabldotu', fiyat: 55, ana: true },
    { id: 'yh-corba', ad: 'Mercimek çorbası', fiyat: 25, ana: true },
    { id: 'yh-su', ad: 'Su', fiyat: 10, ana: false },
  ] },
  { yer: 'theFavorite', ad: 'The Favorite', slogan: 'Makarna ve tatlı', menu: [
    { id: 'tf-makarna', ad: 'Kremalı makarna', fiyat: 140, ana: true },
    { id: 'tf-salata', ad: 'Tavuklu salata', fiyat: 120, ana: true },
    { id: 'tf-milkshake', ad: 'Çilekli milkshake', fiyat: 90, ana: false },
  ] },
  { yer: 'ondi', ad: 'Ondi', slogan: 'Waffle ve kahve', menu: [
    { id: 'on-waffle', ad: 'Meyveli waffle', fiyat: 120, ana: true },
    { id: 'on-sandvic', ad: 'Sıcak sandviç', fiyat: 95, ana: true },
    { id: 'on-kahve', ad: 'Filtre kahve', fiyat: 60, ana: false },
  ] },
  // ---- yemek görevine sayılmayan ikram noktaları (tatlı, kahve, içecek)
  { yer: 'tatlici', ad: 'Tatlıcı', slogan: 'Cupcake, sütlaç, profiterol', menu: [
    { id: 'tt-cupcake', ad: 'Pembe cupcake', fiyat: 55, ana: false },
    { id: 'tt-sutlac', ad: 'Fırın sütlaç', fiyat: 60, ana: false },
    { id: 'tt-profiterol', ad: 'Profiterol', fiyat: 75, ana: false },
  ] },
  { yer: 'kulupOdasi', ad: 'Kahve Dünyası', slogan: 'Kahve ve sıcak çikolata', menu: [
    { id: 'kd-latte', ad: 'Çilekli latte', fiyat: 85, ana: false },
    { id: 'kd-turk', ad: 'Türk kahvesi', fiyat: 60, ana: false },
    { id: 'kd-cikolata', ad: 'Sıcak çikolata', fiyat: 80, ana: false },
  ] },
  { yer: 'okeyMasasi', ad: 'Kafes', slogan: 'Çay, tost, oyun masaları', menu: [
    { id: 'kf-cay', ad: 'Demlik çay', fiyat: 20, ana: false },
    { id: 'kf-tost', ad: 'Ayvalık tostu', fiyat: 90, ana: false },
    { id: 'kf-limonata', ad: 'Pembe limonata', fiyat: 50, ana: false },
  ] },
  { yer: 'okeyKafe', ad: 'Okey Kafe', slogan: 'Çay ocağı', menu: [
    { id: 'ok-cay', ad: 'Çay', fiyat: 15, ana: false },
    { id: 'ok-kahve', ad: 'Filtre kahve', fiyat: 45, ana: false },
  ] },
  { yer: 'ikiKola', ad: 'İki Kola Kafası', slogan: 'Parti içecekleri', menu: [
    { id: 'ik-kola', ad: 'Kola', fiyat: 40, ana: false },
    { id: 'ik-mocktail', ad: 'Pembe mocktail', fiyat: 70, ana: false },
    { id: 'ik-cips', ad: 'Parti cipsi', fiyat: 35, ana: false },
  ] },
];
const IKRAM = new Set<string>(['tatlici', 'kulupOdasi', 'okeyMasasi', 'okeyKafe', 'ikiKola']);
export const yemekYeriBul = (yer: string) => YEMEK_NOKTALARI.find((y) => y.yer === yer);
/** Yemek görevini tamamlamak için en az bir ana yemek sipariş edilmeli */
export const EN_UCUZ_ANA_YEMEK = Math.min(...YEMEK_NOKTALARI.filter((y) => !IKRAM.has(y.yer)).flatMap((y) => y.menu.filter((m) => m.ana).map((m) => m.fiyat)));
