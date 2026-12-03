// Showcase stage for VolumeControl: a "now playing" row on a stand-in player (its volume and mute live in signals).
// Every option goes to the control; the line under it reads the player, so the mute button, the slider, the wheel
// and the boost show where the player's volume really is.
import { VolumeControl } from "march/components/player/volume-control";
import { IconButton } from "march/components/actions/icon-button";
import { play, pause } from "march/icons";
import type { ColorToken } from "march/theme";
import { standInPlayer, clock } from "../../media/stand-in-player.ts";

export const code = `<VolumeControl player={player} />
<VolumeControl player={player} compact orientation="vertical" />          // the slider opens on hover / focus
<VolumeControl bind:value={$vol} bind:muted={$muted} max={2} showValue />  // boost to 200 %
<VolumeControl player={player} advanced onMono={fx.mono} onBalance={fx.balance} />`

type V = { orientation: string; compact: boolean; max: number; showValue: boolean; advanced: boolean; size: string; color: string; inverse: boolean }

export default function VolumeControlDemo(props: { values: V }) {
  const player = standInPlayer(21)
  let $mono = false
  let $balance = 0
  type P = NonNullable<Parameters<typeof VolumeControl>[0]["player"]>
  return <div class="sc-col">
    {() => {
      const v = { ...props.values }
      return <div class={v.inverse ? "sc-row sc-on-dark" : "sc-row"} sx={{ gap: 3, p: 3 }}>
        <IconButton icon={() => (player.playing() ? pause : play)} label={() => (player.playing() ? "Duraklat" : "Çal")} pressed={() => player.playing()} inverse={v.inverse} on:click={() => void player.toggle()} />
        <span sx={{ flex: "col" }}><strong>Birlikte söyle</strong><span class="m-muted">{() => `${clock(player.time())} / 0:21`}</span></span>
        <VolumeControl player={player as unknown as P} orientation={v.orientation as "horizontal"} compact={v.compact} max={v.max} showValue={v.showValue} advanced={v.advanced}
          size={v.size as "md"} color={(v.color || undefined) as ColorToken | undefined} inverse={v.inverse}
          mono={$mono} onMono={(m: boolean) => { $mono = m }} balance={$balance} onBalance={(b: number) => { $balance = b }} />
      </div>
    }}
    <span class="sc-demo-call">{() => `Oynatıcı: ses %${Math.round(player.volume() * 100)}${player.muted() ? " · sessiz" : ""}${player.volume() > 1 ? " · güçlendirilmiş" : ""}${$mono ? " · mono" : ""}${$balance ? ` · denge ${$balance > 0 ? "sağ" : "sol"} %${Math.round(Math.abs($balance) * 100)}` : ""} — tekerlek de çalışır.`}</span>
  </div>
}
