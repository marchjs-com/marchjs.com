// lang.json in MarchIDE, one module for every workspace (layout: component, layout: project): the texts the last build
// found (JSX text, titles, labels…: March's compiler lists them) as the default language, each key its own text; a
// language added with + starts as a copy and is translated here (by hand or by the user's own AI); the preview's
// language picker lists them and draws the app in one. Where the languages are kept is the workspace's: a component
// page keeps them per built file in this browser, a project keeps them as its own files (lang/<code>.json).
import { signal, computed, effect, untrack, t } from "march";
import { IconButton, Button, Alert, Spinner, Dropdown, JsonView, toast } from "march/ui";
import { TextInput, JsonEditor } from "march/forms";
import { x as xIcon, plus, sparkles } from "march/icons";
import type { AiService } from "march/app-ui";

/** Each added language: its code and its texts (key → translation). */
export type LangSet = Record<string, Record<string, string>>;
/** Where a workspace keeps its languages. */
export interface LangStore { read(): LangSet | Promise<LangSet>; write(v: LangSet): void | Promise<void> }

/** The languages kept in this browser under `key()` (a component page: one set per built file). */
export function localLangStore(storageKey: string, key: () => string): LangStore {
  const all = (): Record<string, LangSet> => { try { return JSON.parse(localStorage.getItem(storageKey) ?? "{}") as Record<string, LangSet>; } catch { return {}; } };
  return {
    read: () => all()[untrack(key)] ?? {},
    write: (v) => { const a = all(), k = untrack(key); if (Object.keys(v).length) a[k] = v; else delete a[k]; try { localStorage.setItem(storageKey, JSON.stringify(a)); } catch { /* private mode */ } },
  };
}

/** A language's name in itself ("English", "Türkçe"); the code when the browser does not know it. */
export const langName = (code: string): string => { try { const n = new Intl.DisplayNames([code], { type: "language" }).of(code); return n && n !== code ? n.charAt(0).toLocaleUpperCase(code) + n.slice(1) : code; } catch { return code; } };
/** A language code as lang.json takes it (tr, en, pt-br). */
export const LANG_CODE = /^[a-z]{2,3}(-[a-z0-9]{2,8})*$/;
const BROWSER_LANG = (globalThis.navigator?.language ?? "").toLowerCase();
const parseJsonReply = (text: string): unknown => {
  const m = /```(?:json)?\s*([\s\S]*?)```/.exec(text), body = (m ? m[1]! : text).trim();
  const a = body.indexOf("{"), b = body.lastIndexOf("}");
  return JSON.parse(a >= 0 && b > a ? body.slice(a, b + 1) : body);
};
const NOTE_KEY = "sc.playground.langNote";

export interface Languages {
  /** The added languages (reactive). */
  langs: () => LangSet;
  /** The default texts of the last build: key → itself. */
  langJson: () => Record<string, string>;
  /** A language's file: every key of the code, its own translations kept (a new text starts as itself). */
  langFile(code: string): Record<string, string>;
  /** The preview's language ("" = the code's own texts): the preview toolbar's picker writes it. */
  previewLang: ReturnType<typeof signal<string>>;
  /** The picker's list: the default, then every added language. */
  languageList(): { value: string; label: string }[];
  removeLang(code: string): void;
  /** Adds a language: a copy of the one shown in the panel (the default texts at first). */
  addLang(code: string): void;
  /** The language panel (the Console's globe, the project's Diller tab). */
  Panel(): unknown;
  /** Reads the store again (another project, another build file). */
  reload(): Promise<void>;
}

/**
 * The languages of a workspace: `texts` are the last build's, `key` names what they belong to (another key reloads
 * them), `title` is shown over the panel, `print` writes to the Console, `ai` is the user's AI service (for "AI ile
 * dil ekle").
 */
export function createLanguages(o: { store: LangStore; texts: () => readonly string[]; key: () => string; title: () => string; print: (text: string, tone?: "success" | "error" | "warn" | "info" | "muted") => void; ai: () => AiService | null; previewLang?: ReturnType<typeof signal<string>> }): Languages {
  const set = signal<LangSet>({});
  const reload = async (): Promise<void> => { set.set(await o.store.read()); };
  // another key (another file's build, another project): its own languages
  effect(() => { o.key(); void untrack(reload); });
  const langs = (): LangSet => set();
  const save = (v: LangSet): void => { set.set(v); void o.store.write(v); };
  const langJson = (): Record<string, string> => Object.fromEntries(o.texts().map((k) => [k, k]));
  /** A language's translations with `next` laid over them: a text no longer in the code keeps its translation. */
  const merge = (code: string, next: Record<string, string>): LangSet => ({ ...untrack(langs), [code]: { ...(untrack(langs)[code] ?? {}), ...next } });
  const langFile = (code: string): Record<string, string> => { const own = langs()[code] ?? {}; return Object.fromEntries(Object.entries(langJson()).map(([k, v]) => [k, own[k] ?? v])); };
  const shown = signal(""), previewLang = o.previewLang ?? signal("");
  // the first language shown: the browser's when there is a file for it ("de-at" → de-at, else de), else the code's own;
  // a language picked by hand stays while the key is the same
  let autoLang = "", langFor = "";
  effect(() => {
    const l = langs(), key = o.key();
    untrack(() => {
      if (key === langFor && previewLang() !== autoLang) return;
      langFor = key;
      const base = BROWSER_LANG.split("-")[0] ?? "";
      autoLang = l[BROWSER_LANG] ? BROWSER_LANG : base && l[base] ? base : "";
      previewLang.set(autoLang);
    });
  });
  const languageList = (): { value: string; label: string }[] => [{ value: "", label: t`Varsayılan Dil` }, ...Object.keys(langs()).sort().map((c) => ({ value: c, label: `${langName(c)}: ${c}` }))];
  let addCode = "", aiText = "";
  const aiBusy = signal("");
  const addLang = (given = addCode): void => {
    const code = given.trim().toLowerCase();
    if (!LANG_CODE.test(code)) { toast(t`Dil kodu: tr, en, de, pt-br gibi`); return; }
    if (langs()[code]) { shown.set(code); return; }
    save({ ...langs(), [code]: langFile(shown()) });
    o.print(t`+ ${langName(code)}: ${code} eklendi (kopyalanan: ${shown() ? shown() : t`Varsayılan Dil`})`, "success");
    shown.set(code);
  };
  // languages made by the user's own AI (its default provider and model): one request per language; keys and {0} kept
  const addWithAi = async (given = aiText): Promise<void> => {
    const asked = given.split(/[,;\n]+/).map((s) => s.trim()).filter(Boolean);
    if (!asked.length) { toast(t`Hangi diller? Kodlarını ya da adlarını yaz: en, de, Japonca…`); return; }
    const ai = o.ai();
    if (!ai) { toast(t`AI eklentisi yok`); return; }
    const cur = await ai.current().catch(() => "locked" as const);
    if (cur === "locked" || cur === "none") { toast(cur === "locked" ? t`Önce AI anahtarları sekmesinde kasayı aç` : t`Önce bir AI anahtarı ekle`); ai.openKeys(); return; }
    const source = langJson(), keys = Object.keys(source);
    if (!keys.length) { toast(t`Çevrilecek metin yok: önce kodu derle`); return; }
    let made = 0;
    for (const [i, want] of asked.entries()) {
      aiBusy.set(`${want} (${i + 1}/${asked.length}) · ${cur.name}`);
      try {
        const r = await ai.chat({
          maxTokens: 16_000, temperature: 0.2,
          system: "You translate the user interface texts of an app. Reply with only one JSON object, nothing else.",
          messages: [{ role: "user", content: `Translate the values of this JSON (the texts of an app's interface) into: ${want}.
Reply with only a JSON object: {"code": "<the BCP 47 code of that language, lowercase, e.g. en, de, pt-br>", "texts": {<the same keys>: <the translated text>}}.
Keep every key exactly as it is. Keep {0}, {1}… placeholders, HTML-like tags and emoji as they are. Short, natural interface wording.

${JSON.stringify(source, null, 1)}` }],
        });
        const out = parseJsonReply(r.text) as { code?: string; texts?: Record<string, unknown> };
        const code = String(out.code ?? "").trim().toLowerCase();
        if (!LANG_CODE.test(code) || !out.texts || typeof out.texts !== "object") throw new Error(t`yanıt beklenen biçimde değil`);
        const file = Object.fromEntries(keys.map((k) => [k, typeof out.texts![k] === "string" && (out.texts![k] as string).trim() ? out.texts![k] as string : source[k]!]));
        const missing = keys.filter((k) => file[k] === source[k] && typeof out.texts![k] !== "string").length;
        save(merge(code, file));
        shown.set(code);
        made++;
        o.print(t`✨ ${langName(code)}: ${code} AI ile oluşturuldu (${keys.length - missing}/${keys.length} metin · ↑${r.usage.input} ↓${r.usage.output} token)`, "success");
      } catch (e) {
        o.print(t`✖ ${want}: AI ile oluşturulamadı: ${String((e as Error)?.message ?? e)}`, "error");
      }
    }
    aiBusy.set("");
    toast(made ? t`${made} dil AI ile oluşturuldu` : t`Dil oluşturulamadı: ayrıntı Konsol'da`);
  };
  const removeLang = (code: string): void => {
    const { [code]: _gone, ...rest } = langs();
    save(rest);
    if (shown() === code) shown.set("");
    if (previewLang() === code) previewLang.set("");
    o.print(t`− ${code}.json silindi`, "warn");
  };
  // the note over the languages: what lang.json is and how to try it (closed once, kept closed)
  const note = signal((() => { try { return localStorage.getItem(NOTE_KEY) !== "off"; } catch { return true; } })());
  const closeNote = (): void => { note.set(false); try { localStorage.setItem(NOTE_KEY, "off"); } catch { /* private mode */ } };
  const Panel = (): unknown => <div class="sc-lang">
    <p class="sc-lang-of">{() => (o.title() ? <><b>{o.title()}</b> derlemesinin dilleri · {Object.keys(langJson()).length} metin</> : t`Henüz derleme yok`)}</p>
    {() => (note() ? <Alert tone="info" class="sc-lang-note" dismissable onDismiss={closeNote} dismissLabel="Bilgiyi kapat">
      March, koddaki bütün metinleri kendisi bulur ve dil dosyasına çıkarır. Yeni bir dil eklemek için <b>+</b> düğmesine basın; çeviriyi denemek için önizlemedeki dil kutusundan dili değiştirin.
    </Alert> : null)}
    <div class="sc-lang-bar">
      <div class="sc-lang-tabs" role="tablist" aria-label="Diller">
        {() => languageList().map((l) => <span class="sc-lang-tab" aria-current={() => (shown() === l.value ? "true" : null)}>
          <button type="button" role="tab" class="sc-lang-tab-name" aria-selected={() => String(shown() === l.value)} on:click={() => shown.set(l.value)}>{l.label}</button>
          {l.value ? <IconButton class="sc-lang-tab-x" size="xs" icon={xIcon} label={`${l.label} dilini sil`} on:click={() => removeLang(l.value)} /> : null}
        </span>)}
      </div>
      <Dropdown icon={plus} label="Dil ekle" size="sm" variant="ghost" placement="bottom-end" panelClass="sc-lang-new">
        {(close: () => void) => <div class="sc-lang-new-body">
          <span class="sc-lang-new-hint">{() => t`${shown() ? `${langName(shown())}: ${shown()}` : t`Varsayılan Dil`} kopyalanır`}</span>
          <div class="sc-lang-new-row">
            <TextInput aria-label="Yeni dilin kodu" placeholder="tr, en, de…" onChange={(v: string) => { addCode = v; }} onKeyDown={(e: KeyboardEvent) => { if (e.key === "Enter") { addLang(); close(); } }} />
            <Button size="sm" variant="primary" on:click={() => { addLang(); close(); }}>Ekle</Button>
          </div>
          <div class="sc-lang-new-ai">
            <span class="sc-lang-new-hint">AI ile dil ekle: istediğin dilleri yaz, her biri varsayılan metinlerden çevrilir (kendi AI anahtarınla)</span>
            <div class="sc-lang-new-row">
              <TextInput aria-label="AI ile oluşturulacak diller" placeholder="en, de, fr, Japonca…" onChange={(v: string) => { aiText = v; }} onKeyDown={(e: KeyboardEvent) => { if (e.key === "Enter") { close(); void addWithAi(); } }} />
              <Button size="sm" variant="primary" icon={sparkles} disabled={() => !!aiBusy()} on:click={() => { close(); void addWithAi(); }}>Oluştur</Button>
            </div>
          </div>
        </div>}
      </Dropdown>
    </div>
    {() => (aiBusy() ? <p class="sc-lang-busy" role="status"><Spinner size="sm" /> AI çeviriyor: {aiBusy()}</p> : null)}
    {() => { const code = shown(); return untrack(() => (code
      ? <JsonEditor value={langFile(code)} onChange={(v: unknown) => { if (v && typeof v === "object") save(merge(code, v as Record<string, string>)); }} aria-label={`${code}.json`} />
      : <JsonView value={langJson} open={2} label="Varsayılan metinler" />)); }}
  </div>;
  return { langs, langJson, langFile, previewLang, languageList, removeLang, addLang: (code) => addLang(code), Panel, reload };
}
export { computed };
