// Showcase stage for TimeZoneConverter: the HADİ team plans the live stream of "Kordon'da Gece Koşusu" (İzmir) with
// friends in Berlin, New York and Tokyo. "Yayın saatine git" glides the cursor to 21:00 in İzmir; "Ekip toplantısı"
// to 10:00. Every option of the panel reaches the converter.
import { signal, untrack } from "march";
import { TimeZoneConverter } from "march/components/time/time-zone-converter";
import { Button } from "march/components/actions/button";

export const code = `let $at = Date.now()
let $zones = ["Europe/Istanbul", "Europe/Berlin", "America/New_York", "Asia/Tokyo"]
<TimeZoneConverter bind:instant={$at} bind:zones={$zones} home="Europe/Istanbul" />
// step={30} workHours={[10, 19]} dayHours={false} editable={false} nav={false} hour12
// cityName={(zone) => …} labels={{ dayShift: (d) => …, difference: (m) => … }} motion={{ glide: 900 }}`

type V = { home: string; step: number; workHours: boolean; dayHours: boolean; editable: boolean; nav: boolean; hour12: string; locale: string; color: string; motion: string };

// today at a wall-clock hour in İzmir (UTC+3 all year)
const istanbulAt = (hh: number, mm = 0): number => {
  const d = new Date(Date.now() + 3 * 3600000);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), hh - 3, mm);
};

export default function TimeZoneConverterDemo(props: { values: V }) {
  const at = signal(istanbulAt(21));
  const zones = signal(["Europe/Istanbul", "Europe/Berlin", "America/New_York", "Asia/Tokyo"]);
  const motion = () => (props.values.motion === "off" ? false : props.values.motion === "slow" ? { glide: 900, easing: "in-out" } : true);
  const hour12 = () => (props.values.hour12 === "auto" ? undefined : props.values.hour12 === "12");
  const when = () => new Intl.DateTimeFormat(props.values.locale, { timeZone: "Europe/Istanbul", weekday: "long", hour: "2-digit", minute: "2-digit" }).format(at());
  return <div class="sc-col">
    <div class="sc-row">
      <Button size="sm" on:click={() => at.set(istanbulAt(21))}>Yayın saatine git (21:00 İzmir)</Button>
      <Button size="sm" variant="secondary" on:click={() => at.set(istanbulAt(10))}>Ekip toplantısı (10:00)</Button>
      <Button size="sm" variant="ghost" on:click={() => zones.set(zones().includes("Asia/Dubai") ? zones().filter((z) => z !== "Asia/Dubai") : [...zones(), "Asia/Dubai"])}>
        {() => (zones().includes("Asia/Dubai") ? "Dubai'yi çıkar" : "Dubai ekle")}
      </Button>
    </div>
    {() => {
      // the day bar is read once by the converter: it is drawn again when that option changes; the rest stays live
      const nav = props.values.nav
      return untrack(() => <TimeZoneConverter instant={at()} onChange={(ms: number) => at.set(ms)} zones={zones()} onZonesChange={(z: string[]) => zones.set(z)}
        home={() => props.values.home} step={() => props.values.step}
        workHours={() => (props.values.workHours ? undefined : false)} dayHours={() => (props.values.dayHours ? undefined : false)}
        editable={() => props.values.editable} nav={nav} hour12={hour12} locale={() => props.values.locale}
        color={(props.values.color || undefined) as "brand-blue" | undefined} motion={motion} />)
    }}
    <p class="m-muted" role="status">{() => `Kordon'da Gece Koşusu canlı yayını: ${when()} (İzmir)`}</p>
  </div>
}
