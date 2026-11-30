// Showcase stage for SourceControl: a real git repository in memory (march/fs memoryFs + march/git), seeded with a
// short history on two branches and some work in progress. Everything works: open a file's diff and stage one hunk,
// commit with Ctrl+Enter, switch branches, merge (the "conflict" scenario stops on a conflict to resolve), stash.
// Remotes need a network: the GitHub dialogs open, the push itself needs the git proxy.
import { SourceControl, type SourceControlView } from "march/components/composite/source-control"
import { initRepo, type Repo } from "march/git"
import { memoryFs, type FileSystem } from "march/fs"
import { signal, computed, untrack } from "march"

export const code = `const fs = memoryFs()
const repo = signal(await openRepo(fs).catch(() => null))
<SourceControl repo={repo} onInit={async () => repo.set(await initRepo(fs))}
  onOpenFile={(path) => editor.open(path)} />`

const author = { name: "Ayşe Yılmaz", email: "ayse@hadi.example" }
const HADI_TR = { changes: "Değişiklikler", history: "Geçmiş", branches: "Dallar", stashes: "Rafa kalkanlar", message: "Mesaj (Ctrl+Enter ile commit)",
  commit: "Commit", commitPush: "Commit ve gönder", amend: "Son commit'i düzelt", staged: "Hazırlananlar", unstaged: "Değişenler",
  conflicts: "Çakışmalar", noChanges: "Değişiklik yok", noRepo: "Burada git deposu yok", init: "Depo başlat", clone: "Klonla…" }

const app = (title: string, color: string) => `// HADİ etkinlik kartı
export function EventCard(p: { title: string; when: string }) {
  return <article class="card" data-color="${color}">
    <h3>{p.title}</h3>
    <time>{p.when}</time>
    <p>${title}</p>
  </article>
}
`

/** A repository with a few commits on main, a feature branch and work in progress (or a merge stopped on a conflict). */
async function seed(scenario: string): Promise<{ fs: FileSystem; repo: Repo }> {
  let t = Date.now() - 6 * 86400_000
  const fs = memoryFs()
  const repo = await initRepo(fs, { author, now: () => (t += 3 * 3600_000) })
  const commit = async (files: Record<string, string>, message: string) => {
    for (const [p, s] of Object.entries(files)) await fs.writeFile(p, s)
    await repo.add("."); await repo.commit({ message })
  }
  await commit({ "/README.md": "# HADİ etkinlikleri\n\nŞehrindeki buluşmalar.\n", "/src/card.tsx": app("Herkese açık", "orange"), "/.gitignore": "dist/\n" }, "İlk sürüm")
  await commit({ "/src/list.tsx": "export const List = () => <ul class=\"events\" />\n" }, "Etkinlik listesi")
  await repo.createBranch("tema-mavi", { checkout: true })
  await commit({ "/src/card.tsx": app("Herkese açık", "blue") }, "Kart rengi mavi")
  await repo.checkout("main")
  await commit({ "/README.md": "# HADİ etkinlikleri\n\nŞehrindeki buluşmalar, tek dokunuşla katıl.\n" }, "README güncellendi")
  await repo.createTag("v1.0", { message: "İlk yayın" })
  if (scenario === "conflict") {
    await commit({ "/src/card.tsx": app("Herkese açık", "green") }, "Kart rengi yeşil")
    await repo.merge("tema-mavi")
  } else if (scenario === "changes") {
    await fs.writeFile("/src/card.tsx", app("Herkese açık · ücretsiz", "orange").replace("<time>", "<time class=\"when\">"))
    await fs.writeFile("/src/map.tsx", "export const MapPin = () => <span class=\"pin\" />\n")
    await fs.writeFile("/README.md", "# HADİ etkinlikleri\n\nŞehrindeki buluşmalar, tek dokunuşla katıl.\n\n## Kurulum\n")
    await repo.add("README.md")
    await repo.refresh()
  }
  return { fs, repo }
}

export default function SourceControlDemo(props: { values: { scenario: string; view: string; sections: string; motion: boolean; ownLabels: boolean; historyLimit: number } }) {
  const v = props.values
  const repo = signal<Repo | null>(null)
  // a new scenario builds a new repository; the other options are live
  const scenario = computed(() => v.scenario)
  const load = (s: string) => { repo.set(null); if (s !== "empty") seed(s).then((r) => repo.set(r.repo)) }
  const views = (): SourceControlView[] => (v.sections === "work" ? ["changes", "history"] : v.sections === "changes" ? ["changes"] : ["changes", "history", "branches", "stashes"])
  return <div class="sc-scm-demo" style={{ blockSize: "32rem" }}>
    {() => { load(scenario()); return null }}
    {() => {
      // reading the options here draws the panel again when one changes (the repository and its state are kept)
      const first = v.view, motion = v.motion, own = v.ownLabels, limit = v.historyLimit; views()
      return untrack(() => <SourceControl repo={repo} views={views()} view={(views().includes(first as SourceControlView) ? first : "changes") as SourceControlView}
        motion={motion} labels={own ? HADI_TR : undefined} historyLimit={limit}
        onInit={async () => repo.set(await initRepo(memoryFs(), { author }))} />)
    }}
  </div>
}
