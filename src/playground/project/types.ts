// What layout: "project" offers the pieces that plug into it (march/git's Source Control first; see the shared note
// march-fs-interface.md): an activity is a view of the side bar (Explorer, Search, Source Control…), drawn with the
// project's context; git status reaches the explorer through `scm`.
import { signal } from "march";
type Signal<T> = ReturnType<typeof signal<T>>;
import type { FileSystem } from "march/fs";
import type { IconProp } from "march/icons";

/** A file's git status, as the explorer decorates it (folders take the strongest status of their files). */
export type GitFileStatus = "modified" | "added" | "deleted" | "untracked" | "renamed" | "conflicted" | "ignored";

/** What an activity gets: the project's file system (root "/") and the IDE's actions. */
export interface ProjectContext {
  fs: FileSystem;
  root: string;
  /** Opens a file in an editor tab (`preview`: the italic tab the next file replaces; `line`: the caret goes there). */
  openFile(path: string, o?: { line?: number; preview?: boolean }): void;
  /** A diff in an editor tab (left read-only; `editable: "right"` lets the right side be edited and saved). */
  openDiff(o: { title: string; left: { path?: string; text: string }; right: { path?: string; text: string }; editable?: "right"; onSave?: (text: string) => void }): void;
  notify(msg: string, kind?: "info" | "error" | "success"): void;
  /** A status bar item (branch, sync); null removes it. */
  status(item: { id: string; text: string; icon?: IconProp; title?: string; onClick?: () => void } | null): void;
  /** Re-reads the tree and the open files (after a checkout, a pull). */
  refresh(): void;
  confirm(msg: string, o?: { danger?: boolean; ok?: string }): Promise<boolean>;
}
/** A view of the activity bar. */
export interface ProjectActivity {
  id: string;
  label: string;
  icon: IconProp;
  /** A count on the icon (changes, problems). */
  badge?: () => number | string | undefined;
  /** Its order in the bar (Explorer 0, Search 10, Source Control 20…). */
  order?: number;
  render(ctx: ProjectContext): unknown;
}

/** The activities registered by plugins (march/git's Source Control); layout: "project" shows them in its bar. */
export const activities: Signal<readonly ProjectActivity[]> = signal([])
/** Adds an activity; returns its remover. */
export function registerActivity(a: ProjectActivity): () => void {
  activities.set([...activities.peek().filter((x) => x.id !== a.id), a])
  return () => activities.set(activities.peek().filter((x) => x !== a))
}
/** Git's view of the project for the explorer and the status bar: set by march/git's Source Control while it runs. */
export const scm = {
  status: signal<ReadonlyMap<string, GitFileStatus>>(new Map()),
  branch: signal<string | null>(null),
  /** .gitignore aware test when a repository is open (else the root .gitignore is read by the explorer itself). */
  isIgnored: signal<((path: string, isDir?: boolean) => boolean) | null>(null),
}
