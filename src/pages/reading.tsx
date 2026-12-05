// Reading and teaching: the text family on march/text (kinetic type, marks, notes, glossary, spoilers, translations,
// link previews, consent-gated embeds, code walkthroughs, terminal demos): one MarchIDE page per component
// (src/topics/reading.ts); each draw function shows the component's card (src/catalog/text/<name>/).
import { lazy } from "march/lazy";
import { Hub } from "../hub.tsx";
import { ComponentDemo } from "../component-demo.tsx";
import { TOPICS } from "../topics/reading.ts";

export default function ReadingPage(props: { params?: { rest?: string } }) {
  // the text components are their own entries (march/text, outside the ui barrel): each card is a lazy part
  const RENDER: Record<string, () => unknown> = {
    "kinetic-text": () => <ComponentDemo folder="text/kinetic-text" title="KineticText: açılış başlığı" desc="Efekti, tetikleyiciyi ve döngüyü panelden seçin; Yeniden oynat düğmesi aynı metni baştan oynatır."
      view={lazy(() => import("../catalog/text/kinetic-text/demo.tsx"), { placeholder: "card" })} />,
    "text-on-path": () => <ComponentDemo folder="text/text-on-path" title="TextOnPath: kahveci rozeti ve kampanya şeridi" desc="Şekli, bükülmeyi ve hareketi değiştirin: yay üstünde başlık, dalgada akan şerit, dönen daire rozet."
      view={lazy(() => import("../catalog/text/text-on-path/demo.tsx"), { placeholder: "card" })} />,
    "hand-mark": () => <ComponentDemo folder="text/hand-mark" title="HandMark: öğretmenin kalemi" desc="İşaret türünü, rengi, titremeyi ve geçiş sayısını seçin; Yeniden çiz kalemi baştan oynatır."
      view={lazy(() => import("../catalog/text/hand-mark/demo.tsx"), { placeholder: "card" })} />,
    "footnote": () => <ComponentDemo folder="text/footnote" title="Footnote: dipnotlu makale" desc="Numaraya basın: geniş ekranda yan not parlar, dar ekranda yerinde açılır; panelden yüzen panel ya da satır içi kipe geçin."
      view={lazy(() => import("../catalog/text/footnote/demo.tsx"), { placeholder: "card" })} />,
    "glossary-term": () => <ComponentDemo folder="text/glossary-term" title="GlossaryTerm: terimli açıklama" desc="Altı noktalı kelimelerin üstüne gelin ya da Tab ile odaklanın: anlamı ipucunda; görünümü panelden seçin."
      view={lazy(() => import("../catalog/text/glossary-term/demo.tsx"), { placeholder: "card" })} />,
    "spoiler": () => <ComponentDemo folder="text/spoiler" title="Spoiler: dizi yorumu" desc="Gizli yere tıklayın ya da Enter tuşuna basın; örtüyü (bulanık, şerit, kumlu) ve yeniden gizlemeyi panelden seçin."
      view={lazy(() => import("../catalog/text/spoiler/demo.tsx"), { placeholder: "card" })} />,
    "translated-text": () => <ComponentDemo folder="text/translated-text" title="TranslatedText: ürün yorumları" desc="Özgününü göster ile yorumun asıl diline geçin; çeviri kancası gecikmeyle çalışır, hata seçeneği yeniden denemeyi gösterir."
      view={lazy(() => import("../catalog/text/translated-text/demo.tsx"), { placeholder: "card" })} />,
    "link-preview": () => <ComponentDemo folder="text/link-preview" title="LinkPreview: mesaj yazarken bağlantı" desc="Görünümü (kart, satır, tek satır) ve yükleniyor durumunu panelden seçin; kaldır düğmesi önizlemeyi atar."
      view={lazy(() => import("../catalog/text/link-preview/demo.tsx"), { placeholder: "card" })} />,
    "consent-embed": () => <ComponentDemo folder="text/consent-embed" title="ConsentEmbed: iletişim sayfasındaki anket" desc="İçeriği yükle düğmesine basana kadar hiçbir şey yüklenmez; izin kipini ve kaynağı panelden değiştirin (izin verilmeyen sunucuda bağlantı çıkar)."
      view={lazy(() => import("../catalog/text/consent-embed/demo.tsx"), { placeholder: "card" })} />,
    "code-walkthrough": () => <ComponentDemo folder="text/code-walkthrough" title="CodeWalkthrough: sayaç bileşeni turu" desc="Oklarla ya da notlara basarak gezinin: adımın satırları parlar, diğerleri soluklaşır."
      view={lazy(() => import("../catalog/text/code-walkthrough/demo.tsx"), { placeholder: "card" })} />,
    "terminal-demo": () => <ComponentDemo folder="text/terminal-demo" title="TerminalDemo: kurulum rehberi" desc="Terminal komutlarını kendisi yazar; hızı, döngüyü ve düğmeleri panelden değiştirin, Duraklat ile durdurun."
      view={lazy(() => import("../catalog/text/terminal-demo/demo.tsx"), { placeholder: "card" })} />,
  }
  return <Hub section="/reading" topics={TOPICS} kicker="Bileşenler" title="Okuma ve öğretim" lead="Hareketle gelen yazı, yol üstünde metin ve el çizimi işaretler; dipnot, sözlük, spoiler ve özgününü gösteren çeviri; bağlantı önizleme ve tıklanmadan yüklenmeyen gömme; adım adım kod turu ve kendi yazan terminal. Hepsi march/text üstünde, ui paketinin dışında. Her metin, parça ve hareket sizin." render={RENDER} params={props.params} />
}
