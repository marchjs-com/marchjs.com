// Showcase stage for TerminalDemo: an install guide that types its own commands. The options change the typing speed,
// the loop, the window bar, the buttons, the prompt and motion; Pause / Play in the bar control it.
import { TerminalDemo } from "march/components/text/terminal-demo";

export const code = `<TerminalDemo title="~/projeler — zsh" loop steps={[
  { cmd: "npx march create my-app" },
  { out: ["Oluşturuluyor…", "[ok] 12 dosya, 1,4 sn"] },
]} />`

const STEPS = [
  { cmd: "npx march create gezi-rehberi" },
  { out: ["Şablon: site · TypeScript", "\x1b[2m12 dosya yazılıyor…\x1b[22m", "[ok] Hazır: 1,4 sn"] },
  { cmd: "cd gezi-rehberi && npx march dev" },
  { out: ["\x1b[32m➜\x1b[39m  Yerel:  \x1b[36mhttp://localhost:5173\x1b[39m", "\x1b[2m➜  Ağ:     --host ile açın\x1b[22m"], wait: 900 },
  { cmd: "npx march build --release" },
  { out: ["giriş  \x1b[1m14,8 KB\x1b[22m gzip", "[ok] bütçe içinde", "[info] dist/ hazır"], wait: 1400 },
]

type V = { title: string; speed: number; loop: boolean; chrome: boolean; controls: boolean; copy: boolean; prompt: string; motion: boolean }

export default function TerminalDemoDemo(props: { values: V }) {
  return <div class="sc-col">
    {() => {
      const v = props.values
      return <div style={{ maxWidth: "40rem" }}>
        <TerminalDemo steps={STEPS} title={v.title} speed={v.speed} loop={v.loop} chrome={v.chrome} controls={v.controls} copy={v.copy}
          prompt={v.prompt} motion={v.motion} />
      </div>
    }}
  </div>
}
