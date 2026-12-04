// Showcase stage for OneHanded: a phone (DevicePreview, touch) with a small events app whose settings button sits in the
// hard-to-reach top corner. Swipe down on the bottom edge, double tap the handle, use the floating button or the
// switch above the phone: the app slides into the thumb's reach. playground.ts: offset, side, narrow, button, guide,
// swipe, handle, motion.
import { OneHanded, type OneHandedSide } from "march/components/touch/one-handed";
import { DevicePreview } from "march/components/layout/device-preview";
import { Button } from "march/components/actions/button";

export const code = `<OneHanded bind:active={$reach} side="end" button guide={$designing}>
  <MyApp />
</OneHanded>
<OneHanded offset={0.5} side="left" narrow={0.8} motion={{ duration: 260, easing: "spring" }}>…</OneHanded>`

const EVENTS = ["Kadıköy koşu grubu", "Moda sahili buluşması", "Kitap kulübü", "Bisiklet turu", "Fotoğraf yürüyüşü", "Masa oyunları", "Kahve sohbeti", "Akşam yemeği", "Yoga parkta", "Film gecesi"]

type V = { offset: number; side: string; narrow: number; button: boolean; guide: boolean; swipe: boolean; handle: boolean; motion: boolean }

export default function OneHandedDemo(props: { values: V }) {
  let $reach = false
  let $taps = 0
  return <div class="sc-col" sx={{ gap: 3 }}>
    <div class="sc-row">
      <Button size="sm" data-audit-try pressed={() => $reach} on:click={() => { $reach = !$reach }}>{() => ($reach ? "Tam ekrana dön" : "Tek el modunu aç")}</Button>
      <span class="sc-strip-label" aria-live="polite">{() => `Tek el modu ${$reach ? "açık: üst yarı başparmağın altında" : "kapalı"} · alt kenarda aşağı kaydır ya da tutamağa iki kez dokun · ayarlar ${$taps} kez açıldı`}</span>
    </div>
    <DevicePreview device="iphone-15" touch time="9:41">
      {() => {
        // offset, side, narrow and the parts are read when it is drawn: it is drawn again when one changes
        const v = props.values
        return <OneHanded bind:active={$reach} offset={v.offset / 100} side={v.side as OneHandedSide} narrow={v.narrow / 100}
          button={v.button} guide={() => props.values.guide} swipe={v.swipe} handle={v.handle} motion={v.motion}>
          <div sx={{ flex: "col", gap: 2, p: 3 }}>
            <div sx={{ flex: ["row", "between"], gap: 2 }}>
              <strong>Etkinlikler</strong>
              <Button size="sm" variant="ghost" on:click={() => { $taps = $taps + 1 }}>Ayarlar</Button>
            </div>
            <p sx={{ text: "sm", color: "muted" }}>Sağ üstteki Ayarlar başparmağa uzak: tek el modunu açıp dokunun.</p>
            {EVENTS.map((e, i) => <div sx={{ flex: ["row", "between"], p: 2 }}><span>{e}</span><span sx={{ text: "sm", color: "muted" }}>{`${18 + (i % 4)}:00`}</span></div>)}
          </div>
        </OneHanded>
      }}
    </DevicePreview>
  </div>
}
