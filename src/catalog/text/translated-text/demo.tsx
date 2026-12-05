// Showcase stage for TranslatedText: product reviews written in other languages, shown in Turkish. The first review
// carries its translation; the second is translated by a hook (a small dictionary with a delay, nothing leaves the
// page). The options change the bar's place, the source line, the hook's speed and failure, and motion.
import { TranslatedText } from "march/components/text/translated-text";

export const code = `<TranslatedText original="Great product, fast shipping too." text="Harika ürün, kargo da hızlıydı." from="en" />
<TranslatedText original={review.body} from={review.lang} translate={myTranslate} source="Makine çevirisi" />`

const DICT: Record<string, string> = {
  "Die Tasche ist leicht und hält den ganzen Tag. Der Reißverschluss könnte besser sein.": "Çanta hafif ve bütün gün dayanıyor. Fermuar daha iyi olabilirdi.",
}

type V = { original: string; bar: string; source: string; delay: number; fail: boolean; motion: boolean }

export default function TranslatedTextDemo(props: { values: V }) {
  return <div class="sc-col">
    {() => {
      const v = props.values
      // the hook: answers from the dictionary after `delay` ms, or fails when the option says so
      const translate = (text: string, _from: string | undefined, _to: string, o: { signal: AbortSignal }) => new Promise<string>((res, rej) => {
        const id = setTimeout(() => (v.fail ? rej(new Error("offline")) : res(DICT[text] ?? `(çeviri) ${text}`)), v.delay)
        o.signal.addEventListener("abort", () => clearTimeout(id))
      })
      const bar = v.bar === "none" ? false : v.bar as "below"
      return <div sx={{ flex: "col", gap: 4, p: 3 }} style={{ maxWidth: "36rem" }}>
        <div sx={{ flex: "col", gap: 1 }}>
          <strong>★★★★★ Emma · Londra</strong>
          <TranslatedText original="Lovely mug, the glaze is even nicer in person. Arrived well packed." text="Güzel bir kupa, sırrı yakından daha da güzel. İyi paketlenmiş geldi."
            from="en" to="tr" bar={bar} source={v.source || undefined} motion={v.motion} />
        </div>
        <div sx={{ flex: "col", gap: 1 }}>
          <strong>★★★★☆ Jonas · Berlin</strong>
          <TranslatedText original={v.original} from="de" to="tr"
            translate={translate} bar={bar} source={v.source || undefined} motion={v.motion} />
        </div>
      </div>
    }}
  </div>
}
