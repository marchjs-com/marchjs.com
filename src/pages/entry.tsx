// Entry: rich data entry on march/entry (tags, mentions, emoji, the calculator field, palettes) and BulkEditTable: one
// MarchIDE page per component (src/topics/entry.ts); each draw function shows the component's card (src/catalog/entry/<name>/).
import { lazy } from "march/lazy";
import { Hub } from "../hub.tsx";
import { ComponentDemo } from "../component-demo.tsx";
import { TOPICS } from "../topics/entry.ts";

export default function EntryPage(props: { params?: { rest?: string } }) {
  // the entry components are their own entries (march/entry, outside the ui barrel): each card is a lazy part
  const RENDER: Record<string, () => unknown> = {
    "tag-input": () => <ComponentDemo folder="entry/tag-input" title="TagInput: gönderinin konuları" desc="Enter ya da virgülle etiket ekleyin, bir liste yapıştırın, Alt + ok ya da sürükleyerek sıralayın; renk, sınır ve doğrulamayı panelden değiştirin."
      view={lazy(() => import("../catalog/entry/tag-input/demo.tsx"), { placeholder: "card" })} />,
    "mention-input": () => <ComponentDemo folder="entry/mention-input" title="MentionInput: gönderi yazma" desc="@ ile bir kişi (sahte sunucudan), # ile bir konu seçin; bahsetme vurgulanır ve Backspace onu bütün siler. Saklanan değer altta."
      view={lazy(() => import("../catalog/entry/mention-input/demo.tsx"), { placeholder: "card" })} />,
    "emoji-picker": () => <ComponentDemo folder="entry/emoji-picker" title="EmojiPicker: mesaj yazarken" desc="'kalp' ya da 'heart' yazın, ten rengini değiştirin, oklarla gezin; seçilen emoji mesaja eklenir, son kullanılanlara geçer."
      view={lazy(() => import("../catalog/entry/emoji-picker/demo.tsx"), { placeholder: "card" })} />,
    "calc-input": () => <ComponentDemo folder="entry/calc-input" title="CalcInput: hesabı böl" desc="Tutara 249,5*3 ya da 1000+18% yazın: sonuç canlı görünür, Enter tutar, Esc bırakır; kişi başı tutar altta."
      view={lazy(() => import("../catalog/entry/calc-input/demo.tsx"), { placeholder: "card" })} />,
    "palette-builder": () => <ComponentDemo folder="entry/palette-builder" title="PaletteBuilder: marka paleti" desc="Bir taban renk seçin, uyumu değiştirin, sevdiklerinizi kilitleyip karıştırın; kontrast tablosu ve dışa aktarım altta."
      view={lazy(() => import("../catalog/entry/palette-builder/demo.tsx"), { placeholder: "card" })} />,
    "bulk-edit-table": () => <ComponentDemo folder="entry/bulk-edit-table" title="BulkEditTable: kırtasiye fiyat listesi" desc="'Excel'den örnek yapıştır' ile bir blok yapıştırın, Shift + oklarla aralık seçin, Ctrl+D ile aşağı doldurun; hatalar kırmızı, değişenler noktalı."
      view={lazy(() => import("../catalog/entry/bulk-edit-table/demo.tsx"), { placeholder: "card" })} />,
  }
  return <Hub section="/entry" topics={TOPICS} kicker="Bileşenler" title="Veri girişi" lead="Etiketler, @ bahsetmeler, emoji, hesap makineli sayı alanı, renk paleti ve Excel gibi toplu düzenleme. Hepsi march/entry üstünde, ui paketinin dışında: sayfa yalnız kullandığını yükler. Her metin, parça ve hareket sizin." render={RENDER} params={props.params} />
}
