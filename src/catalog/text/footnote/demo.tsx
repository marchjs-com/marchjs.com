// Showcase stage for Footnote: a short article with three numbered notes. The options switch how notes show (beside
// the text, a floating panel, in place), the marker style and motion.
import { Footnote } from "march/components/text/footnote";

export const code = `<article data-m-notes>
  <p>Nüfus <Footnote note="TÜİK, Adrese Dayalı Nüfus Kayıt Sistemi, 2025.">85 milyonu</Footnote> geçti.</p>
</article>`

type V = { note: string; mode: string; marker: string; motion: boolean }

export default function FootnoteDemo(props: { values: V }) {
  return <div class="sc-col">
    {() => {
      const v = props.values
      const m = (n: number) => (v.marker === "star" ? "*".repeat(n) : undefined)
      return <article data-m-notes="" sx={{ p: 3 }} style={{ maxWidth: "44rem", lineHeight: "1.7" }}>
        <h3>Çay tarlalarında hasat</h3>
        <p>Rize'de ilk hasat mayısta başlar ve <Footnote mode={v.mode as "side"} marker={m(1)} motion={v.motion} note={v.note}>ilk sürgün</Footnote> en
          değerli çay sayılır. Bir dönüm bahçeden mevsimde yaklaşık <Footnote mode={v.mode as "side"} marker={m(2)} motion={v.motion} note="Bahçenin eğimine ve yağışa göre 1,2–1,8 ton.">bir buçuk ton</Footnote> yaş
          yaprak çıkar.</p>
        <p>Yapraklar aynı gün fabrikaya taşınır; soldurma, kıvırma, fermantasyon ve kurutma ile siyah çay olur
          <Footnote mode={v.mode as "side"} marker={m(3)} motion={v.motion} note="Kurutmada su oranı yüzde 3 civarına iner." />.</p>
      </article>
    }}
  </div>
}
