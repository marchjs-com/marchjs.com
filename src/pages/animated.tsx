// Hareketli ikonlar ve görseller: one MarchIDE page per component (src/topics/animated.ts); each draw function shows the component's card
// (src/catalog/<category>/<name>/). The components are their own entries (outside the ui barrel): each card is a lazy part.
import { lazy } from "march/lazy";
import { Hub } from "../hub.tsx";
import { ComponentDemo } from "../component-demo.tsx";
import { TOPICS } from "../topics/animated.ts";

export default function AnimatedPage(props: { params?: { rest?: string } }) {
  const RENDER: Record<string, () => unknown> = {
    "morph-icon": () => <ComponentDemo folder="animation/morph-icon" title="MorphIcon: iki durumlu düğmeler" desc="Düğmelere basın: ikon öbürüne dönüşür; çifti, boyutu ve hareketi seçeneklerden değiştirin."
      view={lazy(() => import("../catalog/animation/morph-icon/demo.tsx"), { placeholder: "card" })} />,
    "vector-player": () => <ComponentDemo folder="animation/vector-player" title="VectorPlayer: ödeme tamam rozeti" desc="Oynat'a basın, çubuktan sarın; döngüyü, hızı ve \"giriş\" işaretini seçeneklerden değiştirin."
      view={lazy(() => import("../catalog/animation/vector-player/demo.tsx"), { placeholder: "card" })} />,
    "path-draw": () => <ComponentDemo folder="animation/path-draw" title="PathDraw: imza, rota, kalp" desc="\"Yeniden çiz\"e basın; çizimi, rengi, kalınlığı, dolguyu ve döngüyü değiştirin."
      view={lazy(() => import("../catalog/animation/path-draw/demo.tsx"), { placeholder: "card" })} />,
    "shape-morph": () => <ComponentDemo folder="animation/shape-morph" title="ShapeMorph: profil fotoğrafı" desc="İzleyin: fotoğraf şekilden şekle akar; \"üzerine gelince\" kipinde imleci üstüne getirin."
      view={lazy(() => import("../catalog/animation/shape-morph/demo.tsx"), { placeholder: "card" })} />,
    "sprite-animation": () => <ComponentDemo folder="animation/sprite-animation" title="SpriteAnimation: videonun kareleri" desc="Kare hızını, kipi ve ölçeği değiştirin; \"üzerine gelince\" seçeneğinde yalnız imleç üstündeyken oynar."
      view={lazy(() => import("../catalog/animation/sprite-animation/demo.tsx"), { placeholder: "card" })} />,
    "cursor-trail": () => <ComponentDemo folder="animation/cursor-trail" title="CursorTrail: tanıtım alanı" desc="Fareyi renkli alanda gezdirin; türü, parça sayısını ve takip sıkılığını değiştirin."
      view={lazy(() => import("../catalog/animation/cursor-trail/demo.tsx"), { placeholder: "card" })} />,
    "emoji-burst": () => <ComponentDemo folder="animation/emoji-burst" title="EmojiBurst: beğen ve dersi bitir" desc="Düğmelere basın; emoji kümesini, sayıyı, yelpazeyi ve uzaklığı değiştirin."
      view={lazy(() => import("../catalog/animation/emoji-burst/demo.tsx"), { placeholder: "card" })} />,
    "theme-switch": () => <ComponentDemo folder="animation/theme-switch" title="ThemeSwitch: gece okuma" desc="Anahtara basın: kart geceye geçer; geçişin şeklini ve kapsamı (tüm sayfa) seçeneklerden değiştirin."
      view={lazy(() => import("../catalog/animation/theme-switch/demo.tsx"), { placeholder: "card" })} />,
    "image-hotspots": () => <ComponentDemo folder="photo/image-hotspots" title="ImageHotspots: görünümü satın al" desc="Bir iğneye basın: kart açılır; \"Etiketleri göster\" tüm adları gösterir; ok tuşlarıyla iğneler arasında gezin."
      view={lazy(() => import("../catalog/photo/image-hotspots/demo.tsx"), { placeholder: "card" })} />,
  }
  return <Hub section="/animated" topics={TOPICS} kicker="Bileşenler" title="Hareketli ikonlar ve görseller" lead="Biçim değiştiren ikonlar, kendi JSON biçimiyle vektör animasyonları, kendini çizen çizgiler, şekil dönüşümü, sprite animasyonu, imleç izi, emoji patlaması, dairesel tema geçişi ve görsel üzerinde ürün etiketleri. Hepsi March motorunda; azaltılmış harekette durur." render={RENDER} params={props.params} />
}
