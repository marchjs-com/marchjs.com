// Touch: phone and touch patterns on march/touch (swipe actions, one-handed mode, gesture hints): one MarchIDE page per
// component (src/topics/touch.ts); each draw function shows the component's card (src/catalog/touch/<name>/).
import { lazy } from "march/lazy";
import { Hub } from "../hub.tsx";
import { ComponentDemo } from "../component-demo.tsx";
import { TOPICS } from "../topics/touch.ts";

export default function TouchPage(props: { params?: { rest?: string } }) {
  // the touch components are their own entries (march/touch, outside the ui barrel): each card is a lazy part
  const RENDER: Record<string, () => unknown> = {
    "swipe-actions": () => <ComponentDemo folder="touch/swipe-actions" title="SwipeActions: gelen kutusu" desc="Bir satırı sola ya da sağa kaydırın (fareyle de olur); sonuna kadar çekince en dıştaki eylem çalışır. Klavyede 'Diğer eylemler' menüsü."
      view={lazy(() => import("../catalog/touch/swipe-actions/demo.tsx"), { placeholder: "card" })} />,
    "one-handed": () => <ComponentDemo folder="touch/one-handed" title="OneHanded: telefonda etkinlik uygulaması" desc="Alt kenardan aşağı kaydırın, tutamaca çift dokunun ya da yüzen düğmeye basın: uygulama başparmağa iner; başparmak haritasını panelden açın."
      view={lazy(() => import("../catalog/touch/one-handed/demo.tsx"), { placeholder: "card" })} />,
    "gesture-hint": () => <ComponentDemo folder="touch/gesture-hint" title="GestureHint: etkinlik kartında ipucu" desc="Kartın üstünde bir parmak hareketi gösterir; panelden hareketi, eli, tekrarı ve açıklamayı değiştirin. Hedefe dokununca kapanır."
      view={lazy(() => import("../catalog/touch/gesture-hint/demo.tsx"), { placeholder: "card" })} />,
  }
  return <Hub section="/touch" topics={TOPICS} kicker="Bileşenler" title="Dokunmatik ve mobil" lead="Kaydırınca beliren satır eylemleri, tek el kipi ve canlandırılmış hareket ipuçları; dokunsal geri bildirim (haptic) march/behaviors/haptic ile her bileşende. Hepsi march/touch üstünde, ui paketinin dışında. Her metin, parça ve hareket sizin." render={RENDER} params={props.params} />
}
