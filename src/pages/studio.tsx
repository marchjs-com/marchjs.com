// Studio: video and audio editing on march/vfx (GPU video filters) and march/afx (Web Audio effects): one MarchIDE
// page per component (src/topics/studio.ts); each draw function shows the component's card
// (src/catalog/studio/<name>/: demo.tsx, playground.ts). The demos play sounds and scenes made in code (no files).
import { lazy } from "march/lazy";
import { Hub } from "../hub.tsx";
import { ComponentDemo } from "../component-demo.tsx";
import { TOPICS } from "../topics/studio.ts";

export default function StudioPage(props: { params?: { rest?: string } }) {
  // the studio components are their own entries (march/studio, outside the ui barrel): each card is a lazy part
  const RENDER: Record<string, () => unknown> = {
    "effect-chain": () => <ComponentDemo folder="studio/effect-chain" title="EffectChain: efekt zinciri" desc="Çal'a basın ve satırları değiştirin: tutamaktan sürükleyerek sıralayın, anahtarla kapatın, kuru/ıslak kaydırıcısıyla karıştırın; satırın adına tıklayınca paneli açılır. Ekle menüsü efektleri ailelerine göre listeler; hazır ayarlar menüsü ses zincirlerini uygular ve kendi zincirinizi kaydeder; A / B iki sürümü karşılaştırır. Video seçeneğinde aynı raf süzgeçli videoyu düzenler."
      view={lazy(() => import("../catalog/studio/effect-chain/demo.tsx"), { placeholder: "card" })} />,
    "effect-panel": () => <ComponentDemo folder="studio/effect-panel" title="EffectPanel: bir efektin denetimleri" desc="Efekti seçin: kaydırıcılar, seçimler, anahtarlar ve renkler tanımından kurulur, değer birimiyle yazılır. Varsayılandan ayrılan parametrenin yanında bir nokta yanar; satıra çift tıklamak (ya da Hepsini sıfırla) onu kayarak varsayılana döndürür. Ses efektleri çalarken, video süzgeçleri önce/sonra bölmesinde görülür."
      view={lazy(() => import("../catalog/studio/effect-panel/demo.tsx"), { placeholder: "card" })} />,
    "video-fx": () => <ComponentDemo folder="studio/video-fx" title="VideoFx: GPU'da süzgeçli video" desc="Bir görünüm seçin; ortadaki tutamağı sürükleyerek önce ve sonrayı karşılaştırın. Stroboskop yanıp söner: koruma açıkken bir uyarı belirir ve süzgeç yumuşatılır (WCAG 2.3.1); azaltılmış hareket de yanıp sönen süzgeçleri her zaman yumuşatır. Kaynak, sitenin kendi videosu ya da kodla çizilen bir sahnedir."
      view={lazy(() => import("../catalog/studio/video-fx/demo.tsx"), { placeholder: "card" })} />,
  }
  return <Hub section="/studio" topics={TOPICS} kicker="Bileşenler" title="Stüdyo" lead="Video ve ses düzenleme: ses efektleri ve video süzgeçlerinden zincirler, bir efektin paneli, GPU'da canlı süzgeçli video. Zincir düz JSON'dur: kaydedilir, paylaşılır, sıralanır; her efekt kendi modülüdür, sayfa yalnız kullandığını yükler. Klavye, ekran okuyucu, azaltılmış hareket ve ışığa duyarlılık koruması dahil." render={RENDER} params={props.params} />
}
