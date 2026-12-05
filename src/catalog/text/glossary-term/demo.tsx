// Showcase stage for GlossaryTerm: a privacy notice whose terms explain themselves. The definitions come from one
// app-wide glossary (setGlossary); the options change the look, the tip's side and entrance, and one term's own text.
import { GlossaryTerm, setGlossary } from "march/components/text/glossary-term";

export const code = `setGlossary({ KVKK: "Kişisel Verilerin Korunması Kanunu (6698)." })
<p><GlossaryTerm>KVKK</GlossaryTerm> uyumlu formlar.</p>
<GlossaryTerm definition="Hep aynı sırayla çalışan adımlar." variant="highlight">akış</GlossaryTerm>`

setGlossary({
  KVKK: { title: "KVKK", definition: "Kişisel Verilerin Korunması Kanunu (6698): kişisel verinin nasıl işleneceğini düzenler." },
  "açık rıza": { title: "Açık rıza", definition: "Belirli bir konuya ilişkin, bilgilendirmeye dayanan ve özgür iradeyle açıklanan onay.", aliases: ["açık rızanız"] },
  "veri sorumlusu": { definition: "Verinin neden ve nasıl işleneceğini belirleyen kişi ya da kurum." },
})

type V = { definition: string; variant: string; placement: string; motion: string }

export default function GlossaryTermDemo(props: { values: V }) {
  return <div class="sc-col">
    {() => {
      const v = props.values
      const vr = v.variant as "dotted", pl = v.placement as "top", mo = v.motion as "scale"
      return <p sx={{ p: 4 }} style={{ maxWidth: "40rem", lineHeight: "1.8" }}>
        Bu form <GlossaryTerm variant={vr} placement={pl} motion={mo}>KVKK</GlossaryTerm> kapsamında hazırlanmıştır.
        Bilgileriniz yalnız <GlossaryTerm variant={vr} placement={pl} motion={mo}>açık rızanız</GlossaryTerm> ile işlenir;
        <GlossaryTerm term="veri sorumlusu" variant={vr} placement={pl} motion={mo}> veri sorumlusu</GlossaryTerm> şirketimizdir.
        Bültene <GlossaryTerm definition={v.definition} variant={vr} placement={pl} motion={mo}>abone</GlossaryTerm> olabilirsiniz.
      </p>
    }}
  </div>
}
