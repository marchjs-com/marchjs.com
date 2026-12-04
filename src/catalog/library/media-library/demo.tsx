// Showcase stage for MediaLibrary: a library filled at runtime with pictures drawn on a canvas, synthesized sounds and
// short clips recorded from a canvas, in nested folders with tags, a remix and two duplicate pairs. Every option of the
// panel changes the library; below it, the selection and the picker dialog (openMediaPicker).
import { MediaLibrary, openMediaPicker } from "march/components/library/media-library";
import { Button } from "march/components/actions/button";
import type { MediaKind, MediaAsset } from "march/media-lib";
import { demoLibrary, emptyLibrary } from "./seed.ts";

export const code = `const lib = createMediaLibrary({ store: "memory" })
<MediaLibrary library={lib} select="multiple" bind:value={$ids} onOpen={(a) => edit(a)} />
const [photo] = await openMediaPicker(lib, { kind: "image" })`

type V = {
  view: string; size: string; select: string; kind: string; folders: boolean; tags: boolean; search: boolean; sort: string; order: string;
  duplicates: boolean; details: boolean; import: boolean; actions: string; labels: boolean; motion: boolean; empty: boolean;
};
const KINDS: Record<string, MediaKind | MediaKind[] | undefined> = { all: undefined, image: "image", video: "video", audio: "audio", visual: ["image", "video"] };
const ACTIONS: Record<string, boolean | ("star" | "download")[]> = { all: true, few: ["star", "download"], none: false };
const OWN = { library: "Fotoğraflarım", search: "Fotoğraflarımda ara", import: "Yükle", empty: "Burası boş", emptyHint: "İlk fotoğrafını sürükleyip bırak.", count: (n: number, s: number) => `${n} dosya${s ? `, ${s} seçili` : ""}` };

export default function MediaLibraryDemo(props: { values: V }) {
  let $ids: string[] = []
  let $picked = ""
  const lib = demoLibrary()
  const pick = async () => {
    const got: MediaAsset[] = await openMediaPicker(lib, { multiple: true, title: "Kapak için seç" })
    $picked = got.length ? got.map((a) => a.name).join(", ") : "Hiçbiri seçilmedi"
  }
  return <div class="sc-col">
    {() => {
      const v = props.values
      return <MediaLibrary library={v.empty ? emptyLibrary() : lib} bind:value={$ids}
        view={v.view as "grid"} size={v.size as "md"} select={v.select as "multiple"} kind={KINDS[v.kind]}
        folders={v.folders} tags={v.tags} search={v.search} sort={v.sort === "off" ? false : v.sort as "date"} order={v.order as "asc"}
        duplicates={v.duplicates} details={v.details} import={v.import} actions={ACTIONS[v.actions]}
        labels={v.labels ? OWN : undefined} motion={v.motion} />
    }}
    <div class="sc-row">
      <Button size="sm" variant="secondary" data-audit-try on:click={pick}>Seçici aç (openMediaPicker)</Button>
      <small>{() => $picked || `${$ids.length} seçili`}</small>
    </div>
  </div>
}
