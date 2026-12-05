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
    "transfer-list": () => <ComponentDemo folder="entry/transfer-list" title="TransferList: rota planlama" desc="Soldan şehirleri işaretleyip oklarla, Enter'la ya da çift tıklayarak rotaya taşıyın; rotayı sürükleyerek ya da Alt + ↑ / ↓ ile sıralayın, arayın, en çok 5 sınırını deneyin."
      view={lazy(() => import("../catalog/entry/transfer-list/demo.tsx"), { placeholder: "card" })} />,
    "cascader": () => <ComponentDemo folder="entry/cascader" title="Cascader: teslimat bölgesi" desc="Alanı açın, satırların üstüne gelerek ya da → ile ilerleyin; İzmir ve Antalya'nın ilçeleri gecikmeli yüklenir; aramaya \"kadı\" yazıp bulun, temizle düğmesini deneyin."
      view={lazy(() => import("../catalog/entry/cascader/demo.tsx"), { placeholder: "card" })} />,
    "tree-select": () => <ComponentDemo folder="entry/tree-select" title="TreeSelect: toplantı davetlileri" desc="Bir takımı işaretleyin (herkesi gelir, kısmi takım çizgi gösterir), adla süzün, bir chip'i kaldırın; Çoklu seçimi kapatıp tek kişi seçin."
      view={lazy(() => import("../catalog/entry/tree-select/demo.tsx"), { placeholder: "card" })} />,
    "inline-edit": () => <ComponentDemo folder="entry/inline-edit" title="InlineEdit: proje kartı" desc="Başlığa, açıklamaya ya da bütçeye tıklayın, yazın ve Enter'a basın; \"Sunucu hatası\"nı açıp hatanın altta görünmesini ve düzenleyicinin açık kalmasını deneyin."
      view={lazy(() => import("../catalog/entry/inline-edit/demo.tsx"), { placeholder: "card" })} />,
    "shortcut-recorder": () => <ComponentDemo folder="entry/shortcut-recorder" title="ShortcutRecorder: klavye kısayolları" desc="Bir satırın alanına gelin ve tuşlara basın; Yazdır'a Ctrl+S vermeyi deneyin: çakışma uyarısı görünür. Esc vazgeçer, Backspace temizler."
      view={lazy(() => import("../catalog/entry/shortcut-recorder/demo.tsx"), { placeholder: "card" })} />,
    "char-counter": () => <ComponentDemo folder="entry/char-counter" title="CharCounter: gönderi yazmak" desc="Gönderiye yazın ya da emoji yapıştırın: halka dolar, sınıra yaklaşınca sarıya, aşınca kırmızıya döner ve aşan miktarı \"-3\" gibi gösterir."
      view={lazy(() => import("../catalog/entry/char-counter/demo.tsx"), { placeholder: "card" })} />,
    "autosave-indicator": () => <ComponentDemo folder="entry/autosave-indicator" title="AutosaveIndicator: kendini kaydeden not" desc="Nota yazın ve durun: durum \"Kaydediliyor…\" sonra \"Kaydedildi · az önce\" olur. Kayıt hatasını ya da çevrimdışını açıp Yeniden dene ile sırayı deneyin."
      view={lazy(() => import("../catalog/entry/autosave-indicator/demo.tsx"), { placeholder: "card" })} />,
    "field-repeater": () => <ComponentDemo folder="entry/field-repeater" title="FieldRepeater: rezervasyon misafirleri" desc="Misafir ekleyin, çoğaltın, tutamaktan sürükleyerek ya da oklarla sıralayın; altı misafirde Ekle kapanır, son misafir kaldırılamaz."
      view={lazy(() => import("../catalog/entry/field-repeater/demo.tsx"), { placeholder: "card" })} />,
    "hold-button": () => <ComponentDemo folder="confirm/hold-button" title="HoldButton: projeyi silme" desc="Düğmeyi (ya da Boşluk / Enter'ı) basılı tutun, erken bırakıp geri yaylanışını görün; görünümü halkaya çevirin, süreyi değiştirin, sunucuyu hata verdirip yeniden deneyin."
      view={lazy(() => import("../catalog/confirm/hold-button/demo.tsx"), { placeholder: "card" })} />,
    "slide-to-confirm": () => <ComponentDemo folder="confirm/slide-to-confirm" title="SlideToConfirm: ödemeyi onaylama" desc="Başparmağı sona sürükleyin ya da odaklanıp End ve Enter'a basın; eşiği, boyutu ve rengi değiştirin, ödemeyi reddettirip başparmağın geri gelişini izleyin."
      view={lazy(() => import("../catalog/confirm/slide-to-confirm/demo.tsx"), { placeholder: "card" })} />,
    "popconfirm": () => <ComponentDemo folder="confirm/popconfirm" title="Popconfirm: yorumu silme" desc="Bir yorumun çöp kutusuna basın: soru düğmenin yanında açılır; Escape ya da dışarı basmak vazgeçer. Yönü, açıklamayı, simgeyi ve girişi değiştirin, sunucu hatasında panelin açık kaldığını görün."
      view={lazy(() => import("../catalog/confirm/popconfirm/demo.tsx"), { placeholder: "card" })} />,
  }
  return <Hub section="/entry" topics={TOPICS} kicker="Bileşenler" title="Veri girişi" lead="Etiketler, @ bahsetmeler, emoji, hesap makineli sayı alanı, renk paleti ve Excel gibi toplu düzenleme. Hepsi march/entry üstünde, ui paketinin dışında: sayfa yalnız kullandığını yükler. Her metin, parça ve hareket sizin." render={RENDER} params={props.params} />
}
