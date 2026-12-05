// Showcase stage for ImageHotspots: shop the look on an evening photo: press a pin to see the card with its price and
// link, or "Etiketleri göster" to see every label. The options change the pin style, the button, the colour and the pulse.
import { ImageHotspots } from "march/components/photo/image-hotspots"
import { appUrl } from "march/base"

export const code = `<ImageHotspots src="/room.jpg" alt="Salon" spots={[{ id: "lamp", x: 0.2, y: 0.3, title: "Lamba", price: "₺2.450", href: "/p/lamp" }]} />`

type V = { variant: string; showAll: boolean; color: string; motion: boolean }

const SPOTS = [
  { id: "sky", x: 0.22, y: 0.24, title: "Gün batımı baskısı", price: "₺640", text: "50 × 70 cm, mat kâğıt", href: "#sky" },
  { id: "hill", x: 0.62, y: 0.58, title: "Çerçeve: meşe", price: "₺1.150", text: "El yapımı, 3 boy", href: "#frame" },
  { id: "sea", x: 0.84, y: 0.78, title: "Duvar lambası", price: "₺2.450", href: "#lamp" },
]

export default function ImageHotspotsDemo(props: { values: V }) {
  let $last = "Bir iğneye basın"
  return <div class="sc-col" sx={{ gap: 2 }}>
    <span class="sc-strip-label" aria-live="polite">{() => $last}</span>
    {() => {
      const v = props.values
      return <ImageHotspots src={appUrl("media/dusk.jpg")} alt="Akşam manzarası" spots={SPOTS} variant={v.variant === "tag" ? "tag" : "dot"} showAll={v.showAll}
        color={v.color as "primary"} motion={v.motion} onSpot={(s: { title: string }) => { $last = `Açıldı: ${s.title}` }} />
    }}
  </div>
}
