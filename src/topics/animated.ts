// The topics of /animated (one page each, /animated/<slug>): march/animation components.
import type { Topic } from "./types.ts";

export const TOPICS: readonly Topic[] = [
  { slug: "morph-icon", title: "Biçim değiştiren ikon", name: "MorphIcon", desc: "Değişmek yerine biçim değiştiren ikon: menü ↔ kapat, oynat ↔ duraklat, artı ↔ onay, oklar; yay hareketiyle, yarıda kesilince geri döner.", group: "İkonlar" },
  { slug: "vector-player", title: "Vektör animasyon oynatıcı", name: "VectorPlayer", desc: "March'ın kendi JSON biçimindeki vektör animasyonlarını oynatır: konum, ölçek, dönüş, opaklık, çizgi çizimi ve yol dönüşümü; işaretler, hız, sarma çubuğu.", group: "Çizimler" },
  { slug: "path-draw", title: "Kendini çizen çizgi", name: "PathDraw", desc: "Kendini çizen çizgi sanatı: imza, rota, logo; çizgiler sırayla çizilir, dolgu ardından belirir; görününce, bir değerle ya da döngüyle.", group: "Çizimler" },
  { slug: "shape-morph", title: "Şekil dönüşümü", name: "ShapeMorph", desc: "Ana hatları bir şekilden ötekine akan görsel ya da renk alanı: daire, damla, çiçek, yıldız, altıgen; döngüde ya da üzerine gelince.", group: "Çizimler" },
  { slug: "sprite-animation", title: "Sprite animasyonu", name: "SpriteAnimation", desc: "Sprite sayfasından kare kare animasyon: döngü, ileri-geri ya da bir kez; ekrandayken ya da üzerine gelince oynar.", group: "Çizimler" },
  { slug: "cursor-trail", title: "İmleç izi", name: "CursorTrail", desc: "İşaretçiyi izleyen oyunbaz iz: HADİ renklerinde noktalar, şerit ya da emojiler; dokunmatikte ve azaltılmış harekette yok.", group: "Etkiler" },
  { slug: "emoji-burst", title: "Emoji patlaması", name: "EmojiBurst", desc: "Basınca içinden fışkıran emojiler ve çıkartmalar: her parça kendi yayında uçar, döner ve kaybolur.", group: "Etkiler" },
  { slug: "theme-switch", title: "Tema anahtarı", name: "ThemeSwitch", desc: "Açık / koyu anahtarı: yeni görünüm anahtarın kendisinden daire olarak büyür; gündüz göğü yıldızlı geceye, güneş aya döner.", group: "Etkiler" },
  { slug: "image-hotspots", title: "Görsel üzerinde etiketler", name: "ImageHotspots", desc: "Üzerinde dokunulabilir noktalar olan görsel: ürün etiketleri, parçalar, yerler; basınca görsel, fiyat ve bağlantılı kart açılır.", group: "Görseller" },
];
