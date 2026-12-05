import { definePlayground } from "../../spec.ts";

interface Values { compact: boolean; search: string; motion: string; fail: boolean; hooks: boolean; create: boolean }

export default definePlayground<Values>({
  options: [
    // accounts is required: the IDE's bare component gets two sample accounts
    { key: "compact", label: "Dar ray: yalnız avatar (compact)", default: false,
      toProps: (v) => ({ compact: v, accounts: [{ id: "a", name: "Elif Yıldız", email: "elif@ornek.com", workspaces: [{ id: "w", name: "Lale Stüdyo", plan: "Pro" }] }, { id: "b", name: "Mert Aksoy", email: "mert@ornek.com" }] }) },
    { key: "search", label: "Arama (search)", default: "auto", options: [{ value: "auto", label: "çoksa" }, { value: "always", label: "her zaman" }, { value: "never", label: "yok" }],
      toProp: (v) => (v === "always" ? true : v === "never" ? false : 7), toCode: { auto: null, always: "", never: "{false}" } },
    { key: "motion", label: "Geçiş sonrası (motion)", default: "pop", options: [{ value: "pop", label: "zıpla" }, { value: "fade", label: "sol" }, { value: "slide", label: "kay" }, { value: "none", label: "hareketsiz" }], toCode: { pop: null } },
    { key: "fail", label: "Geçiş başarısız olsun (onSwitch reddeder)", default: false, prop: false },
    { key: "hooks", label: "Ekle / çıkış kancaları (onAddAccount, onSignOut, onSignOutAll)", default: true, prop: false },
    { key: "create", label: "Çalışma alanı oluştur (onCreateWorkspace)", default: true, prop: "onCreateWorkspace", toCode: { true: "{createWorkspace}", false: null } },
  ],
  code: { props: { accounts: "{accounts}", "bind:value": "{$where}", onSwitch: "{(to) => api.switchTo(to)}" } },
});
