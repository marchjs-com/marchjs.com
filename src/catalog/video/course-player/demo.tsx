// Showcase stage for CoursePlayer: a two-section course whose lessons are the site's own clips (the first with its
// Turkish caption file as the transcript). Watch to 90 % and the lesson is ticked; write a note while it plays and it
// keeps the moment you started typing. Every option reaches a prop.
import { CoursePlayer, type CourseSection } from "march/components/video/course-player"
import { CLIP, TRACKS } from "../data.ts"

export const code = `<CoursePlayer sections={course} completed={done} onComplete={(l) => save(l.id)}
  onNotesChange={(notes) => sync(notes)} />`

export const COURSE: CourseSection[] = [
  { id: "temel", title: "Temeller", items: [
    { id: "l1", title: "Bir günün ışığı", src: CLIP, image: "/media/dusk.jpg", duration: 12, transcript: "/media/video.tr.vtt", tracks: TRACKS, description: "Gün doğumundan geceye ışığın rengi." },
    { id: "l2", title: "Dalgaların ritmi", src: "/media/hadi-waves.webm", image: "/media/hadi-waves.jpg", duration: 8, description: "Tekrar eden hareketle ritim kurmak." },
  ] },
  { id: "ileri", title: "İleri", items: [
    { id: "l3", title: "Saatin sesi", src: CLIP, image: "/media/cover-3.jpg", duration: 12, transcript: "/media/video.en.vtt", description: "Ses ve görüntüyü eşleştirmek." },
    { id: "l4", title: "Final projesi", src: CLIP, image: "/media/cover-4.jpg", duration: 12, locked: true, description: "Önceki dersleri bitirince açılır." },
  ] },
]

export interface CoursePlayerValues { view: string; completed: boolean; autoNext: boolean; lessons: boolean; notes: boolean; transcript: boolean; progress: boolean; motion: boolean }

export default function CoursePlayerDemo(props: { values: CoursePlayerValues }) {
  return <div class="sc-col" style={{ width: "100%" }}>
    {() => {
      const v = props.values
      return <CoursePlayer sections={COURSE} view={v.view as "lessons" | "notes" | "transcript"} completed={v.completed ? ["l1"] : []} autoNext={v.autoNext} notesKey="site-course-notes"
        player={{ muted: true }} motion={v.motion} parts={{ lessons: v.lessons, notes: v.notes, transcript: v.transcript, progress: v.progress }} />
    }}
  </div>
}
