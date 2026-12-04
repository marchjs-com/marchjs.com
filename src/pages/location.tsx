// Location: maps, Turkish region and address pickers and seat plans on march/location: one MarchIDE page per
// component (src/topics/location.ts); each draw function shows the component's card (src/catalog/location/<name>/).
import { lazy } from "march/lazy";
import { Hub } from "../hub.tsx";
import { ComponentDemo } from "../component-demo.tsx";
import { TOPICS } from "../topics/location.ts";

export default function LocationPage(props: { params?: { rest?: string } }) {
  // the location components are their own entries (march/location, outside the ui barrel): each card is a lazy part
  const RENDER: Record<string, () => unknown> = {
    "map-view": () => <ComponentDemo folder="location/map-view" title="MapView: HADİ etkinlik haritası" desc="İzmir'deki etkinlikler kendi çizdiğimiz haritada: sürükleyin, yakınlaştırın, kümeye dokunun; rota ve ısıyı açın, alan çizin."
      view={lazy(() => import("../catalog/location/map-view/demo.tsx"), { placeholder: "card" })} />,
    "tr-region-picker": () => <ComponentDemo folder="location/tr-region-picker" title="TrRegionPicker: etkinlik yeri formu" desc="Bir il seçin, ilçe hareketle açılır; plaka koduyla da bulunur. 'Rastgele bir şehir' ilçe düzeyini yeniden canlandırır."
      view={lazy(() => import("../catalog/location/tr-region-picker/demo.tsx"), { placeholder: "card" })} />,
    "address-autocomplete": () => <ComponentDemo folder="location/address-autocomplete" title="AddressAutocomplete: buluşma noktası" desc="Sahte bir servisle adres arayın: harf harf iptal edilen istekler, vurgulanan eşleşme, son seçimler; gecikmeyi panelden ayarlayın."
      view={lazy(() => import("../catalog/location/address-autocomplete/demo.tsx"), { placeholder: "card" })} />,
    "seat-picker": () => <ComponentDemo folder="location/seat-picker" title="SeatPicker: HADİ Sahnesi, İzmir" desc="Bir bölüme basın, plan o bölüme süzülür; koltuk seçin, toplam altta. 'Biri az önce aldı' canlı satışı gösterir."
      view={lazy(() => import("../catalog/location/seat-picker/demo.tsx"), { placeholder: "card" })} />,
  }
  return <Hub section="/location" topics={TOPICS} kicker="Bileşenler" title="Konum ve harita" lead="Kaydırılan harita, il / ilçe / mahalle seçici, adres arama ve salon planında koltuk seçimi. Hepsi march/location üstünde: harita karoları, adres servisi ve mahalle listesi sizin kancanız, March hiçbir dış servise bağlanmaz. Her metin, parça ve hareket sizin." render={RENDER} params={props.params} />
}
