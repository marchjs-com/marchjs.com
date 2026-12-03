// Showcase stage for SpeedControl: a podcast episode on a stand-in player; the clock runs at the chosen rate (play
// it and change the speed). Every option goes to the control; the line under it reads the player and the toggles.
import { SpeedControl } from "march/components/player/speed-control";
import { IconButton } from "march/components/actions/icon-button";
import { play, pause } from "march/icons";
import type { ColorToken } from "march/theme";
import { standInPlayer, clock } from "../../media/stand-in-player.ts";

export const code = `<SpeedControl player={player} />
<SpeedControl player={player} compact />                                  // a "1.25×" button opens the panel
<SpeedControl bind:value={$rate} presets={[1, 1.25, 1.5, 2, 3]} pitchToggle={false} />
<SpeedControl player={player} bind:smartSpeed={$skip} onSmartSpeed={(on) => engine.skipSilence(on)} />`

type V = { compact: boolean; presets: string; fine: boolean; pitchToggle: boolean; smartToggle: boolean; color: string; inverse: boolean }
const SETS: Record<string, number[]> = { standard: [0.5, 0.75, 1, 1.25, 1.5, 2], podcast: [1, 1.25, 1.5, 2, 3], slow: [0.25, 0.5, 0.75, 1] }

export default function SpeedControlDemo(props: { values: V }) {
  const player = standInPlayer(1800, 754)
  let $smart = false
  type P = NonNullable<Parameters<typeof SpeedControl>[0]["player"]>
  return <div class="sc-col">
    {() => {
      const v = { ...props.values }
      return <div class={v.inverse ? "sc-row sc-on-dark" : "sc-row"} sx={{ gap: 3, p: 3 }}>
        <IconButton icon={() => (player.playing() ? pause : play)} label={() => (player.playing() ? "Duraklat" : "Çal")} pressed={() => player.playing()} inverse={v.inverse} on:click={() => void player.toggle()} />
        <span sx={{ flex: "col" }}><strong>Bölüm 12: Yavaş kahve</strong><span class="m-muted">{() => `${clock(player.time())} / 30:00`}</span></span>
        <SpeedControl player={player as unknown as P} compact={v.compact} presets={SETS[v.presets] ?? SETS["standard"]} fine={v.fine} pitchToggle={v.pitchToggle} smartToggle={v.smartToggle}
          color={(v.color || undefined) as ColorToken | undefined} inverse={v.inverse} smartSpeed={$smart} onSmartSpeed={(on: boolean) => { $smart = on }}
          labels={{ speed: "Hız", title: "Oynatma hızı", presets: "Hazır hızlar", slower: "Yavaşlat", faster: "Hızlandır", preservePitch: "Perdeyi koru", smartSpeed: "Akıllı hız", smartHint: "Sessizlikleri atlar" }} />
      </div>
    }}
    <span class="sc-demo-call">{() => `Oynatıcı: ${player.rate()}× · perde ${player.preservePitch() ? "korunuyor" : "hızla değişiyor"} · akıllı hız ${$smart ? "açık" : "kapalı"} — odak içerdeyken < ve > tuşları.`}</span>
  </div>
}
