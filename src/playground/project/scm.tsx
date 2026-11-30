// MarchIDE layout: "project" › Source Control: march/git's SourceControl as the "scm" activity. The layout imports this
// module lazily; it opens the project's repository (any fs with a /.git), feeds the explorer's git decorations and the
// status bar's branch item (scm.status / scm.branch / scm.isIgnored), and opens diffs and files in the IDE's tabs.
// GitHub tokens are kept in the user's vault (march/vault); remotes on github.com go through the git proxy.
import { signal, effect, untrack } from "march"
import { SourceControl } from "march/components/composite/source-control"
import { openRepo, initRepo, clone, GITHUB_PROXY, type Repo } from "march/git"
import { createVault } from "march/vault"
import type { FileSystem } from "march/fs"
import { registerActivity, scm, type ProjectContext } from "./types.ts"

// one repository per project file system (the activity can be closed and opened again without reopening it)
const repos = new WeakMap<FileSystem, ReturnType<typeof signal<Repo | null>>>()
let vault: ReturnType<typeof createVault> | undefined
const repoFor = (fs: FileSystem, root: string) => {
  let r = repos.get(fs)
  if (!r) {
    const s = signal<Repo | null>(null)
    r = s
    repos.set(fs, s)
    openRepo(fs, { dir: root }).then((x) => s.set(x)).catch(() => s.set(null))
  }
  return r
}
// the repository the explorer and the status bar follow (the last project whose Source Control was drawn)
const active = signal<Repo | null>(null)

function SourceControlActivity(p: { ctx: ProjectContext }) {
  const { ctx } = p
  const repo = repoFor(ctx.fs, ctx.root)
  vault ??= createVault()
  effect(() => active.set(repo()))
  return <SourceControl
    repo={repo}
    vault={vault}
    corsProxy={GITHUB_PROXY}
    onInit={async () => { repo.set(await initRepo(ctx.fs, { dir: ctx.root })); ctx.notify("Git deposu başlatıldı", "success") }}
    onClone={async (url, o) => { repo.set(await clone(ctx.fs, url, { ...o, dir: ctx.root })); ctx.refresh() }}
    onOpenFile={(path) => ctx.openFile("/" + path.replace(/^\/+/, ""), { preview: true })}
    onOpenDiff={(d) => ctx.openDiff({ title: d.title, left: { path: d.path, text: d.left }, right: { path: "/" + d.path, text: d.right } })}
    onFilesChanged={() => ctx.refresh()} />
}

// explorer decorations and the branch: follow the active repository's live signals
effect(() => {
  const r = active()
  scm.status.set(r ? r.status() : new Map())
  scm.branch.set(r ? r.branch() : null)
  scm.isIgnored.set(r ? untrack(() => (path: string) => r.isIgnored(path.replace(/^\/+/, ""))) : null)
})

registerActivity({
  id: "scm",
  label: "Kaynak denetimi",
  icon: "git-branch",
  order: 20,
  badge: () => active()?.changes().length || undefined,
  render: (ctx) => <SourceControlActivity ctx={ctx} />,
})
