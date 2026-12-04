// Showcase stage for Teleprompter: a short show script with scene notes; press Oynat (or Space) and it scrolls past the
// reading line. Every option reaches a prop.
import { Teleprompter } from "march/components/capture/teleprompter"

export const code = `<Teleprompter text={script} speed={1.2} onEnd={() => $live = false} />`

export const SCRIPT = `Merhaba ve hoş geldiniz! Bugün sizlere March ile kamerayı, ekran kaydını ve canlı yayını tek bir sayfada nasıl bir araya getirdiğimizi göstereceğim.

[Ekrana geç]

Önce kamera: düğmeye basana kadar hiçbir şey açılmaz. Sayfa izin vermiyorsa demo görüntüsü devreye girer.

Sonra ekran kaydı: köşedeki balonda yüzünüz, mikrofonda sesiniz. Üç, iki, bir ve kayıttayız.

[Kameraya dön, gülümse]

Son olarak yayın stüdyosu: sahneler, alt bant, kayan yazı ve tek tuşla yayına geçiş. Teşekkürler!`

export interface TeleprompterValues { speed: number; size: number; mirror: boolean; cue: number; controls: boolean; marker: boolean; motion: boolean }

export default function TeleprompterDemo(props: { values: TeleprompterValues }) {
  let $state = "Hazır"
  return <div class="sc-col" style={{ width: "100%", maxWidth: "44rem", marginInline: "auto" }}>
    {() => {
      const v = props.values
      return <div style={{ height: "24rem" }}>
        <Teleprompter text={SCRIPT} speed={v.speed} size={v.size} mirror={v.mirror} cue={v.cue / 100} controls={v.controls} marker={v.marker}
          motion={v.motion ? undefined : false} onPlayingChange={(p: boolean) => { $state = p ? "Okunuyor" : "Duraklatıldı" }} onEnd={() => { $state = "Metin bitti" }} />
      </div>
    }}
    <p class="sc-strip-label" aria-live="polite">{() => $state}</p>
  </div>
}
