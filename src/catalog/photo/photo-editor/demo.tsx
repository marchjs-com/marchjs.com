// Showcase stage for PhotoEditor: the full layered editor on its generated sample photo (or a blank page) for the
// Options values (playground.ts). workspace, uiColor, tools, sample and motion are read when the editor is built, so a
// change builds a fresh one; the part switches (menu, options bar, toolbar, status bar, panels, workspace switcher)
// are read live by the same editor.
import { PhotoEditor, type Workspace } from "march/photo-editor";
import { TOOL_SETS, type PhotoEditorValues } from "./playground.ts";

export default function PhotoEditorDemo(props: { values: PhotoEditorValues }) {
  const v = props.values
  return <div>
    {() => {
      const workspace = v.workspace as Workspace, ui = v.uiColor as "dark" | "darker" | "medium" | "light"
      const tools = TOOL_SETS[v.tools], sample = v.sample, motion = v.motion
      return <PhotoEditor
        workspace={workspace}
        uiColor={ui}
        tools={tools}
        sample={sample}
        documents={sample ? undefined : [{ width: 1024, height: 768, background: "white", name: "Boş sayfa" }]}
        motion={motion}
        menu={v.menu}
        optionsBar={v.optionsBar}
        toolbar={v.toolbar}
        statusBar={v.statusBar}
        dock={v.dock}
        workspaceSwitcher={v.workspaceSwitcher}
        height="34rem"
        labels={{ editor: "Fotoğraf düzenleyici" }} />
    }}
  </div>
}
