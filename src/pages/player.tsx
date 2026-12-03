// Player and captions: one MarchIDE page per component of the audio / video player family (src/components/media/,
// forms/knob, social/: the controls, the players, captions and lyrics, sharing). The topics are src/topics/player.ts
// (listed once ready); each draw function shows the component's card (src/catalog/<cat>/<name>/: demo.tsx,
// playground.ts). The demos play the site's own synthesized media (public/media/, tools/gen-media.mjs).
import { Hub } from "../hub.tsx";
import { TOPICS } from "../topics/player.ts";
// with the first ready topic: import { ComponentDemo } from "../component-demo.tsx";

// a component with its own package entry (meta.entry: march/av…) passes its demo as `view` (a lazy part, as on /charts)

export default function PlayerPage(props: { params?: { rest?: string } }) {
  // one line per ready topic (a folder that has no card yet would break the page: add a line with its card)
  const RENDER: Record<string, () => unknown> = {
    // "play-button": () => <ComponentDemo folder="media/play-button" title="PlayButton: oynat ve duraklat" desc="…" />,
  }
  return <Hub section="/player" topics={TOPICS} kicker="Bileşenler" title="Oynatıcı ve altyazı" lead="Ses ve video oynatıcılar, tek tek denetimleri (oynat, süre, ilerleme, ses, hız), çalma listesi ve ekolayzır; şarkı sözleri, altyazı, döküm ve altyazı düzenleyici; bir anı ya da dizeyi paylaşmak, birlikte dinlemek. Hepsi bir MediaPlayer'a bağlanır ya da tek başına değerlerle çalışır; klavye, ekran okuyucu ve azaltılmış hareket dahil." render={RENDER} params={props.params} />
}
