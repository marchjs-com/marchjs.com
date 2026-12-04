// Showcase stage for SoundPad: the procedural one-shots of march/studio/sounds (synthesized: nothing downloaded,
// nothing licensed). The chosen pad and its knob settings are kept in signals (bind:value, bind:params) and shown
// under the board, with the last sound played. Every option goes to SoundPad; a changed option builds a fresh board.
import { SoundPad } from "march/components/studio/sound-pad";

export const code = `<SoundPad bind:value={$sound} bind:params={$params} />
<SoundPad sounds={["success", "error", "notify"]} uiToggle={false} onExport={(wav, name) => upload(wav, name)} />`

export interface SoundPadValues { sounds: string; preview: boolean; download: boolean; uiToggle: boolean; sampleRate: number; motion: boolean }

type Name = "whoosh" | "swipe" | "pop" | "click" | "tick" | "toggle" | "success" | "notify" | "error"
const SETS: Record<string, readonly Name[] | undefined> = {
  all: undefined, ui: ["click", "tick", "toggle", "pop"], alerts: ["success", "notify", "error"], motion: ["whoosh", "swipe", "pop"],
}
const NAMES: Record<string, string> = { whoosh: "vınn", swipe: "kaydırma", pop: "patlama", click: "tık", tick: "tik", toggle: "anahtar", success: "başarı", notify: "bildirim", error: "hata" }

function Stage(props: { v: SoundPadValues }) {
  const v = props.v
  const list = SETS[v.sounds]
  let $sound: Name = list?.[0] ?? "whoosh"
  let $params = {}
  let $last = ""
  return <div class="sc-col" sx={{ gap: 3 }}>
    <SoundPad bind:value={$sound} bind:params={$params} sounds={list} preview={v.preview} download={v.download} uiToggle={v.uiToggle}
      sampleRate={v.sampleRate} motion={v.motion} onPlay={(n) => { $last = `çalındı: ${NAMES[n] ?? n}` }} />
    <span class="m-muted">{() => `seçili: ${NAMES[$sound] ?? $sound}${$last ? ` · ${$last}` : ""} · ayarlar ${JSON.stringify($params)}${v.download ? ` · WAV ${v.sampleRate} Hz` : ""}`}</span>
  </div>
}

export default function SoundPadDemo(props: { values: SoundPadValues }) {
  return <div class="sc-col">{() => { const v = { ...props.values }; return <Stage v={v} /> }}</div>
}
