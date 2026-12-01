// Source Control in layout: "project": march/git's SourceControl (git-client) as the "scm" activity of the bar. The
// project's own file system is the working tree: a project with /.git opens its repository (changes, commit, branches,
// history, stashes, sync with GitHub); one without offers "Initialize" or "Clone". A clone becomes a new project kept
// in this browser. The repository's status feeds the explorer's letters and the status bar's branch (types.ts › scm).
// march/git and its UI are loaded only when a project is open (their own chunks).
import { signal, effect, untrack, onCleanup, batch, t } from "march"
import { gitBranch } from "march/icons"
import { idbFs, type FileSystem } from "march/fs"
import { registerActivity, scm, type ProjectContext, type GitFileStatus } from "./types.ts"
import type { Project, ProjectOrigin } from "./model.ts"

type Git = typeof import("march/git")
type Repo = InstanceType<Git["Repo"]>
type Vault = { get<T = unknown>(n: string): Promise<T | undefined>; set(n: string, v: unknown): Promise<void>; remove(n: string): Promise<void> }

export interface ScmHost {
  project: () => Project | null;
  /** Opens another project (a fresh clone). */
  use(origin: ProjectOrigin, label: string): Promise<void>;
  ctx: ProjectContext;
  /** The user's vault (march/vault through vaultPlugin): tokens stay encrypted there. */
  vault: () => Vault | null;
  /** Writes a line to the Output panel. */
  log(text: string, tone?: "success" | "error" | "info" | "muted"): void;
}

let git: Promise<Git> | null = null
const loadGit = (): Promise<Git> => (git ??= import("march/git"))

/** Registers the Source Control activity; returns its remover. */
export function installScm(host: ScmHost): () => void {
  const repo = signal<Repo | null>(null)
  const repoOf = (fs: FileSystem): Promise<Repo | null> => loadGit().then(async (g) => ((await g.findRepo(fs)) !== undefined ? g.openRepo(fs) : null)).catch(() => null)
  // a project opened: its repository (if it has one), refreshed once
  effect(() => {
    const p = host.project()
    repo.set(null)
    if (!p) return
    let live = true
    onCleanup(() => { live = false })
    void repoOf(p.fs).then(async (r) => { if (!live || !r) return; await r.refresh().catch(() => {}); if (live) repo.set(r) })
  })
  // the repository's status: the explorer's letters, .gitignore through git, the branch in the status bar
  effect(() => {
    const r = repo()
    if (!r) { batch(() => { scm.status.set(new Map()); scm.branch.set(null); scm.isIgnored.set(null) }); return }
    effect(() => { const st = r.status(), b = r.branch(); untrack(() => batch(() => { scm.status.set(st as unknown as ReadonlyMap<string, GitFileStatus>); scm.branch.set(b); scm.isIgnored.set((path: string, isDir?: boolean) => r.isIgnored(path.replace(/^\//, ""), isDir ?? false)) })) })
  })
  // a file saved, renamed or changed outside: git looks again (once things are calm)
  let timer: ReturnType<typeof setTimeout> | undefined
  effect(() => {
    const p = host.project(), r = repo()
    if (!p || !r) return
    p.version()
    clearTimeout(timer); timer = setTimeout(() => void r.refresh().catch(() => {}), 400)
  })
  const author = (): { name: string; email: string } | undefined => {
    try { const a = JSON.parse(localStorage.getItem("sc.git.author") ?? "null") as { name: string; email: string } | null; return a ?? undefined } catch { return undefined }
  }
  const off = registerActivity({
    id: "scm", label: t`Kaynak denetimi (git)`, icon: gitBranch, order: 20,
    badge: () => repo()?.changes().length || undefined,
    render: (ctx) => {
      const ui = signal<((p: Record<string, unknown>) => unknown) | null>(null), proxy = signal<string | undefined>(undefined)
      void Promise.all([loadGit(), import("march/components/composite/source-control")]).then(([g, m]) => { proxy.set(g.GITHUB_PROXY); ui.set(m.SourceControl as never) /* the component itself: set() stores what it is given */ })
      return <div class="pj-scm">{() => {
        const SC = ui()
        if (!SC) return <div class="pj-empty">Git yükleniyor…</div>
        const vault = host.vault()
        return untrack(() => <SC repo={repo} {...(vault ? { vault } : {})} corsProxy={proxy()} author={author()} height="100%"
          onInit={async () => {
            const p = host.project(); if (!p) return
            const g = await loadGit(), r = await g.initRepo(p.fs)
            await r.refresh(); repo.set(r)
            host.log(t`git deposu oluşturuldu (/.git)`, "success")
          }}
          onClone={async (url: string, o: object) => {
            const g = await loadGit()
            const name = url.replace(/\.git$/, "").split("/").filter(Boolean).pop() || "depo"
            const key = `project:${name}-${Date.now().toString(36)}`
            const fs = idbFs(key); await fs.ready
            host.log(t`${url} klonlanıyor…`, "info")
            await g.clone(fs, url, { ...o, corsProxy: untrack(proxy), onMessage: (line: string) => host.log(line, "muted") } as never)
            fs.close()
            host.log(t`${name} klonlandı`, "success")
            await host.use({ kind: "browser", key }, name)
          }}
          onOpenFile={(path: string) => ctx.openFile(path.startsWith("/") ? path : "/" + path)}
          onOpenDiff={(o: { title: string; path: string; left: string; right: string }) => ctx.openDiff({ title: o.title, left: { path: o.path, text: o.left }, right: { path: o.path, text: o.right } })}
          onFilesChanged={() => ctx.refresh()} />)
      }}</div>
    },
  })
  return () => { off(); clearTimeout(timer) }
}
