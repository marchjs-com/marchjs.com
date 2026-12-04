// Showcase stage for MediaBins: the project panel of a short documentary (the site's own clips, song and covers) in
// folders with colour labels, a subclip and an "A camera" smart collection. Enter or a double-click opens an item
// (here: its name under the panel). Every option reaches a prop; a changed option builds a fresh panel.
import { MediaBins } from "march/components/video/media-bins"
import { signal } from "march"
import { MEDIA, BINS } from "../edit-data.ts"

export const code = `<MediaBins bind:value={$bins} media={project.media} bind:bin={$open} bind:view={$view}
  onOpen={(item, media) => sourceMonitor.load(item, media)} onImport={(files, bin) => importInto(bin, files)} />`

export interface MediaBinsValues {
  view: string; tree: boolean; smart: boolean; breadcrumb: boolean; toolbar: string; info: boolean; rating: boolean
  labelMenu: boolean; scrub: boolean; readonly: boolean; motion: boolean
}

const PARTS: Record<string, boolean | ("search" | "view" | "newBin" | "newSmart" | "label")[]> = { all: true, search: ["search", "view"], none: false }

export default function MediaBinsDemo(props: { values: MediaBinsValues }) {
  const opened = signal("")
  return <div class="sc-col" style={{ maxWidth: "52rem", width: "100%" }}>
    {() => {
      const v = props.values
      let $bins = BINS()
      return <MediaBins bind:value={$bins} media={MEDIA()} view={v.view as "grid" | "list"} tree={v.tree} smart={v.smart} breadcrumb={v.breadcrumb}
        toolbar={PARTS[v.toolbar]} info={v.info} rating={v.rating} labelMenu={v.labelMenu} scrub={v.scrub} readonly={v.readonly}
        motion={v.motion} onOpen={(item) => opened.set(item.name ?? item.ref)} />
    }}
    <span class="sc-row">{() => (opened() ? `Kaynak monitörüne açıldı: ${opened()}` : "Bir ögeye çift tıklayın ya da Enter'a basın.")}</span>
  </div>
}
