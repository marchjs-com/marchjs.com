// Showcase stage for ImageView: a sample photo (drawn in code) through a look at a strength, for the Playground values
// (playground.ts). The view stays the same while the look changes, so each change crossfades; a new renderer makes a
// new view (it is read once).
import { untrack } from "march";
import { ImageView } from "march/components/photo/image-view";
import { samplePhoto, type SampleId } from "march/image/samples";
import { look } from "march/image/looks";
import type { ImageViewValues } from "./playground.ts";

const photos = new Map<string, ReturnType<typeof samplePhoto>>();
const photo = (id: string) => { let c = photos.get(id); if (!c) { c = samplePhoto(id as SampleId, 1200); photos.set(id, c); } return c; };

export default function ImageViewDemo(props: { values: ImageViewValues }) {
  return <div class="sc-ed-one">
    {() => {
      const renderer = props.values.renderer as "auto" | "canvas" | "css"
      return untrack(() => <ImageView
        renderer={renderer}
        src={photo(props.values.photo)}
        ops={look(props.values.look, props.values.strength / 100)}
        compare={props.values.compare as "hold"}
        ratio={props.values.ratio || undefined}
        fit={props.values.fit as "contain"}
        crossfade={props.values.crossfade}
        motion={props.values.motion}
        zoom={props.values.zoom}
        badges={props.values.badges}
        alt={props.values.alt} />)
    }}
    <p class="m-muted">{() => (props.values.compare === "hold" ? (props.values.zoom ? "Tekerlekle yakınlaştırın, sürükleyerek gezinin; aslı için kımıldatmadan basılı tutun ya da \\ tuşunu tutun." : "Aslını görmek için fotoğrafa basılı tutun ya da \\ tuşunu basılı tutun.") : props.values.compare === "split" ? "Ayırıcıyı sürükleyin: solda asıl, sağda düzenlenmiş." : "")}</p>
  </div>
}
