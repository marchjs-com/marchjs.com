// Showcase stage for ScreenRecorder: the drawn screen and presenter (no sharing asked: this site's page does not allow
// screen capture), so Start counts 3-2-1 and records the mixed picture right here; Stop plays the take back with a
// Download link. Every option rebuilds the recorder.
import { ScreenRecorder } from "march/components/capture/screen-recorder"

export const code = `<ScreenRecorder onSave={(file, meta) => upload(file, meta)} onEdit={(file) => openEditor(file)} maxDuration={300} />
<ScreenRecorder screen="demo" camera="demo" what="screen-camera" corner="top-end" shape="rounded" countdown={0} />`

export interface ScreenRecorderValues { what: string; corner: string; shape: string; bubbleSize: number; countdown: number; mic: boolean; options: boolean; download: boolean; save: boolean; motion: boolean }

export default function ScreenRecorderDemo(props: { values: ScreenRecorderValues }) {
  let $said = "Kaydı başlat'a basın."
  return <div class="sc-col" style={{ width: "100%", maxWidth: "46rem", marginInline: "auto" }}>
    {() => {
      const v = props.values
      return <ScreenRecorder screen="demo" camera="demo" what={v.what as "screen-camera"} corner={v.corner as "bottom-end"} shape={v.shape as "circle"} bubbleSize={v.bubbleSize / 100}
        countdown={v.countdown} mic={v.mic} options={v.options} download={v.download} maxDuration={60} motion={v.motion ? undefined : false}
        onSave={v.save ? (f: Blob) => { $said = `Kaydedildi: ${Math.round(f.size / 1024)} KB` } : undefined}
        onStop={(_f: Blob, m: { duration: number }) => { $said = `Çekim hazır: ${(m.duration / 1000).toFixed(1)} sn` }} />
    }}
    <p class="sc-strip-label" aria-live="polite">{() => $said}</p>
  </div>
}
