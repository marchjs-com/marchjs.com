// API examples of the data group: queries and mutations, access control, grouping (march/data), schemas
// (march/schema).
// Layout and rules: tools/api-examples.js. Each `run` is a small live demo of its `code`.
import { signal, computed, effect, untrack, onCleanup } from "march";
import { appUrl } from "march/base";
import {
  access, aggregate, aggregates, can, Can, clearCache, configure, denied, fetchJson, Gate, groupRows, hasMethod, hasRole,
  invalidate, mutation, query, resource, role, setAccess, signedIn, VirtualList, type AccessInput, type Denial,
} from "march/data";
import { fieldType, options, schema, TYPES, type FieldSpec } from "march/schema";
import { Button, Badge, Segmented, Slider, TextInput } from "march/ui";
import {
  Altimeter, AnalogClock, AttitudeIndicator, BatteryGauge, Compass, decimalMark, dialGeometry, dialStep, DotMatrix, drumText, FLAP_REEL,
  FlipClock, Gauge, glyphOf, LevelMeter, normHeading, Odometer, SplitFlap, Stopwatch, textColumns, Thermometer, toCelsius,
  toFahrenheit, unwrap,
} from "march/data";
import { QrCode } from "march/data";
import { Card, countLabel, IconTile, JsonView, Kanban, KeyValue, ListRow, StatTile, timePercent, TimeRuler, timeTicks, Timeline, Tree, type KanbanColumn, type TimelineItem, type TreeNode } from "march/data";
import { bell, zap, star, trash, settings, users, globe, shieldCheck, search } from "march/icons";
import { useLog } from "./_ui-b.tsx";
import { examples } from "./types.ts";
import { Out, Log, Row } from "./_kit.tsx";
import { ORDERS, money } from "./_orders.ts";
import "./data.css";
import "./ui-a.css";
import "./ui-b.css";
import "./ui-d.css";
import "./ui-e.css";
export { default as SIG } from "./data.sig.gen.ts";

const now = () => new Date().toLocaleTimeString("tr-TR")
/** A number that wanders on its own while the demo is open (a stand-in for a live reading: LevelMeter). */
function wander(start: number, lo: number, hi: number, step: number) {
  const v = signal(start)
  const id = setInterval(() => v.update((x) => Math.min(hi, Math.max(lo, x + (Math.random() - 0.5) * step))), 900)
  onCleanup(() => clearInterval(id))
  return v
}

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))
const json = (v: unknown) => JSON.stringify(v)

// the Tree example's sample files
const FILES: TreeNode[] = [
  { id: "src", label: "src", children: [
    { id: "app", label: "app.tsx", meta: "2 KB" },
    { id: "pages", label: "pages", children: [{ id: "home", label: "home.tsx", meta: "4 KB" }, { id: "about", label: "about.tsx", meta: "1 KB" }] },
  ] },
  { id: "public", label: "public", children: [{ id: "logo", label: "logo.svg", meta: "3 KB" }] },
  { id: "pkg", label: "package.json", meta: "1 KB" },
]

// ---- access: three sample users; every example puts the page's own access state back when it closes
type PersonaId = "guest" | "viewer" | "admin"
const PERSONAS: Record<PersonaId, AccessInput | null> = {
  guest: null,
  viewer: { user: { id: 1, name: "Ada" }, roles: ["viewer"], perms: ["reports.view"], methods: ["password"] },
  admin: { user: { id: 2, name: "Deniz" }, roles: ["admin", "viewer"], perms: ["*"], methods: ["password", "passkey"] },
}
const PERSONA_OPTS = [{ value: "guest", label: "Misafir" }, { value: "viewer", label: "İzleyici" }, { value: "admin", label: "Yönetici" }]
const personaPlay = { key: "persona", label: "Kullanıcı", default: "viewer", options: PERSONA_OPTS }
function sandbox() { const prev = untrack(access); onCleanup(() => setAccess(prev)) }
/** A user picker that sets the access state (restored when the example closes). */
function Persona(props: { start?: PersonaId }) {
  sandbox()
  const who = signal<string>(props.start ?? "viewer")
  effect(() => setAccess(PERSONAS[who() as PersonaId]))
  return <Segmented value={who} onChange={(v: string) => who.set(v)} options={PERSONA_OPTS} aria-label="Kullanıcı" />
}
const usePersona = (p: { values: { persona: PersonaId } }) => { sandbox(); effect(() => setAccess(PERSONAS[p.values.persona])) }

// ---- sample rows
// ---- sample rows: ./_orders.ts
// ---- a fake server for queries: a list that changes, answered after a short wait
const server = { version: 1, calls: 0 }
const fetchStock = async (page: number, signal?: AbortSignal) => {
  server.calls++
  await wait(450)
  if (signal?.aborted) throw Object.assign(new Error("Aborted"), { name: "AbortError" })
  return Array.from({ length: 3 }, (_, i) => `Ürün ${page * 3 + i + 1} · stok ${((page * 7 + i * 5 + server.version * 3) % 40) + 1}`)
}
const usersUrl = () => appUrl("demo-api/users.json")

export default examples({
  "march/data": {
    access: {
      code: `const a = access()            // reactive: user, roles, perms, methods, meta
<p>{() => access().user?.name ?? "Misafir"}</p>`,
      run: () => <div class="sc-ex-data-stack">
        <Persona />
        <Out label="user" value={() => json(access().user)} />
        <Out label="roles" value={() => json(access().roles)} />
        <Out label="perms" value={() => json(access().perms)} />
      </div>,
    },
    aggregate: {
      code: `aggregate(orders, (o) => o.amount, "sum")      // 12925
aggregate(orders, (o) => o.region, "distinct")  // 3
aggregate(orders, (o) => o.amount, (vals) => Math.max(...vals) - Math.min(...vals))`,
      run: () => {
        const kind = signal("sum")
        const rows = signal(ORDERS.slice(0, 5))
        const kinds = ["sum", "avg", "min", "max", "count", "distinct"]
        const result = () => aggregate(rows(), (o) => (kind() === "distinct" ? o.region : o.amount), kind() as "sum")
        return <div class="sc-ex-data-stack">
          <Segmented value={kind} onChange={(v: string) => kind.set(v)} options={kinds} aria-label="Toplama" />
          <Row>
            <Button onClick={() => rows.update((l) => ORDERS.slice(0, Math.min(ORDERS.length, l.length + 1)))}>Sipariş ekle</Button>
            <Button variant="ghost" onClick={() => rows.update((l) => l.slice(0, Math.max(0, l.length - 1)))}>Çıkar</Button>
            <Out label={() => `${kind()} (${rows().length} satır)`} value={() => { const r = result(); return kind() === "count" || kind() === "distinct" ? String(r) : money(r) }} />
          </Row>
        </div>
      },
    },
    aggregates: {
      code: `aggregates(orders, [
  { key: "total", value: (o) => o.amount, aggregate: "sum" },
  { key: "regions", value: (o) => o.region, aggregate: "distinct" },
])   // { total: 12925, regions: 3 }`,
      run: () => {
        const paidOnly = signal(false)
        const rows = () => (paidOnly() ? ORDERS.filter((o) => o.paid) : ORDERS)
        const out = () => aggregates(rows(), [
          { key: "total", value: (o) => o.amount, aggregate: "sum" },
          { key: "average", value: (o) => o.amount, aggregate: "avg" },
          { key: "regions", value: (o) => o.region, aggregate: "distinct" },
        ])
        return <div class="sc-ex-data-stack">
          <Row><Button onClick={() => paidOnly.update((x) => !x)}>{() => (paidOnly() ? "Tüm siparişler" : "Yalnız ödenenler")}</Button></Row>
          <Row>
            <Out label="total" value={() => money(out().total)} />
            <Out label="average" value={() => money(out().average)} />
            <Out label="regions" value={() => String(out().regions)} />
          </Row>
        </div>
      },
    },
    can: {
      code: `can("reports.view")                 // one permission
can(["users.edit", "users.admin"])  // any of them
can((a) => a.meta.plan === "pro")   // a predicate over access()`,
      run: () => <div class="sc-ex-data-stack">
        <Persona />
        <Row>
          <Out label='can("reports.view")' value={() => String(can("reports.view"))} />
          <Out label='can("users.edit")' value={() => String(can("users.edit"))} />
          <Out label="can(a => a.user)" value={() => String(can((a) => !!a.user))} />
        </Row>
      </div>,
    },
    Can: {
      code: `<Can perm="reports.export" fallback={<Badge>Yetki yok</Badge>}>
  <Button>Raporu indir</Button>
</Can>`,
      play: { options: [personaPlay, { key: "fallback", label: "Yedek içerik", default: true }] },
      run: (p: { values: { persona: PersonaId; fallback: boolean } }) => {
        usePersona(p)
        return <Row>
          <Can perm="reports.view" fallback={() => (p.values.fallback ? <Badge>Rapor görme yetkisi yok</Badge> : null)}><Button>Raporu aç</Button></Can>
          <Can role="admin" fallback={() => (p.values.fallback ? <Badge tone="warn">Yalnız yönetici</Badge> : null)}><Button variant="primary">Kullanıcıları yönet</Button></Can>
        </Row>
      },
    },
    clearCache: {
      code: `async function signOut() {
  await auth.signOut()
  clearCache()          // no user's data stays in memory
}`,
      run: () => {
        const mounts = signal(0), log = signal<string[]>([])
        const Reader = () => {
          const q = query(() => { log.update((l) => [...l, `${now()} sunucuya gidildi`]); return wait(300).then(() => "HADİ bakiye: ₺12.925") }, { key: "ex-clear-cache", staleTime: 60_000 })
          return <Out label="veri" value={() => (q.loading() ? "yükleniyor…" : q())} />
        }
        return <div class="sc-ex-data-stack">
          <Row>
            <Button onClick={() => mounts.update((x) => x + 1)}>Ekranı yeniden aç</Button>
            <Button variant="ghost" onClick={() => { clearCache(); log.update((l) => [...l, `${now()} önbellek boşaltıldı`]) }}>clearCache()</Button>
          </Row>
          {() => { mounts(); return untrack(() => <Reader />) }}
          <Log lines={log} />
        </div>
      },
    },
    configure: {
      code: `configure({
  retry: 1,
  onError: (e) => toast.error(e.message),
})`,
      run: () => {
        onCleanup(() => configure({ retry: 2, retryDelay: 300 }))
        const retry = signal(2), log = signal<string[]>([]), tick = signal(0)
        let attempt = 0
        const r = resource(async () => {
          if (!tick()) return "henüz çalıştırılmadı"
          attempt++
          log.update((l) => [...l, `${now()} deneme ${attempt}`])
          await wait(80)
          throw Object.assign(new Error("Sunucu meşgul"), { transient: true })
        }, { refetchOnFocus: false })
        const go = () => { attempt = 0; log.set([]); configure({ retry: retry(), retryDelay: 120 }); tick.update((x) => x + 1) }
        return <div class="sc-ex-data-stack">
          <Row><Segmented value={retry} onChange={(v: number) => retry.set(v)} options={[0, 1, 2, 3]} aria-label="retry" /><Button onClick={go}>İsteği çalıştır</Button></Row>
          <Out label="sonuç" value={() => (r.loading() ? "deneniyor…" : r.error() ? `hata: ${(r.error() as Error).message}` : String(r()))} />
          <Log lines={log} />
        </div>
      },
    },
    denied: {
      code: `denied({ perm: "users.edit" })        // "auth" when signed out, "perm" when not allowed
denied({ method: "passkey" })          // "method"
denied({ role: "admin" }) ?? "izinli"`,
      run: () => {
        const reqs = [{ perm: "reports.view" }, { perm: "users.edit" }, { role: "admin" }, { method: "passkey" }]
        return <div class="sc-ex-data-stack">
          <Persona start="guest" />
          <ul class="sc-ex-data-list">{reqs.map((r) => <li><code>{json(r)}</code><span>{() => denied(r) ?? "izinli"}</span></li>)}</ul>
        </div>
      },
    },
    fetchJson: {
      code: `const users = await fetchJson<User[]>("/api/users")
await fetchJson("/api/users", { method: "POST", body: { name: "Ada" } })
// errors: e.status, e.message (the server's message)`,
      run: () => {
        const out = signal("—")
        const load = async (url: string) => {
          out.set("yükleniyor…")
          try { const users = await fetchJson<{ name: string; role: string }[]>(url); out.set(`${users.length} kullanıcı · ilk: ${users[0]?.name} (${users[0]?.role})`) }
          catch (e) { out.set(`hata ${(e as { status?: number }).status}: ${(e as Error).message}`) }
        }
        return <div class="sc-ex-data-stack">
          <Row>
            <Button onClick={() => load(usersUrl())}>users.json oku</Button>
            <Button variant="ghost" onClick={() => load(appUrl("demo-api/yok.json"))}>Olmayan adres</Button>
          </Row>
          <Out label="sonuç" value={out} />
        </div>
      },
    },
    Gate: {
      code: `<Gate method="passkey" fallback={(why) => <p>Bu ekran için {why} gerekli</p>}>
  <BillingSettings />
</Gate>`,
      play: { options: [personaPlay, { key: "need", label: "Gereken", default: "method", options: [{ value: "auth", label: "Giriş" }, { value: "method", label: "Geçiş anahtarı" }, { value: "role", label: "Yönetici" }] }] },
      run: (p: { values: { persona: PersonaId; need: string } }) => {
        usePersona(p)
        const why: Record<Denial, string> = { auth: "Önce giriş yapın.", method: "Bu ekran geçiş anahtarıyla giriş ister.", role: "Bu ekran yalnız yöneticilere açık.", perm: "Yetkiniz yok." }
        return <div>{() => {
          const need = p.values.need
          return untrack(() => <Gate auth={need === "auth" || undefined} method={need === "method" ? "passkey" : undefined} role={need === "role" ? "admin" : undefined}
            fallback={(reason: Denial) => <p role="note"><Badge tone="warn">{reason}</Badge> {why[reason]}</p>}>
            <p><Badge tone="success">açık</Badge> Fatura ayarları</p>
          </Gate>)
        }}</div>
      },
    },
    groupRows: {
      code: `const items = groupRows(orders, [{ key: "region", value: (o) => o.region }], {
  aggregates: [{ key: "amount", value: (o) => o.amount, aggregate: "sum" }],
  collapsed: (id) => closed.has(id),
})   // [{ kind: "group", id: "Ege", count: 3, aggregates: { amount: … } }, { kind: "row", row }, …]`,
      run: () => {
        const closed = signal(new Set<string>())
        const flip = (id: string) => closed.update((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n })
        const items = () => groupRows(ORDERS, [{ key: "region", value: (o) => o.region }], { aggregates: [{ key: "amount", value: (o) => o.amount, aggregate: "sum" }], collapsed: (id) => closed().has(id) })
        return <ul class="sc-ex-data-list">{() => items().map((it) => (it.kind === "group"
          ? <li class="is-group" role="button" tabindex="0" aria-expanded={String(it.open)} onClick={() => flip(it.id)} onKeyDown={(e: KeyboardEvent) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flip(it.id) } }}>
            <span>{it.open ? "▾" : "▸"} {String(it.value)} ({it.count})</span><span>{money(it.aggregates.amount)}</span></li>
          : <li><span>{it.row.customer}</span><span>{money(it.row.amount)}</span></li>))}</ul>
      },
    },
    hasMethod: {
      code: `if (!hasMethod("passkey")) askForPasskey()
hasMethod(["otp", "passkey"])   // any of them`,
      run: () => <div class="sc-ex-data-stack">
        <Persona />
        <Row>
          <Out label='hasMethod("password")' value={() => String(hasMethod("password"))} />
          <Out label='hasMethod("passkey")' value={() => String(hasMethod("passkey"))} />
        </Row>
      </div>,
    },
    hasRole: {
      code: `hasRole("admin")
hasRole(["editor", "admin"])   // any of them`,
      run: () => <div class="sc-ex-data-stack">
        <Persona />
        <Row>
          <Out label='hasRole("admin")' value={() => String(hasRole("admin"))} />
          <Out label='hasRole(["viewer", "admin"])' value={() => String(hasRole(["viewer", "admin"]))} />
        </Row>
      </div>,
    },
    invalidate: {
      code: `const stock = query(() => api.stock(page), { key: () => ["stock", page] })
await api.restock()
invalidate("stock")   // every active ["stock", …] query refetches`,
      run: () => {
        const page = signal(0)
        const q = query(({ signal }) => fetchStock(page(), signal), { key: () => ["ex-stock", page()], keep: true, refetchOnFocus: false })
        return <div class="sc-ex-data-stack">
          <Row>
            <Button onClick={() => page.update((x) => (x + 1) % 3)}>Sonraki sayfa</Button>
            <Button variant="primary" onClick={() => { server.version++; invalidate("ex-stock") }}>Stok geldi → invalidate</Button>
            <Out label="sunucu çağrısı" value={() => { q(); return String(server.calls) }} />
          </Row>
          <ul class="sc-ex-data-list" aria-busy={() => String(q.loading() || q.refreshing())}>{() => (q() ?? []).map((s) => <li class={q.refreshing() ? "is-off" : ""}>{s}</li>)}</ul>
        </div>
      },
    },
    mutation: {
      code: `const like = mutation((id) => api.like(id), {
  optimistic: (id) => { likes.update((n) => n + 1); return () => likes.update((n) => n - 1) },
  invalidates: [["post", id]],
})
<Button disabled={like.pending()} onClick={() => like(post.id)}>Beğen</Button>`,
      run: () => {
        const likes = signal(41), fail = signal(false), log = signal<string[]>([])
        const like = mutation(async (_id: number) => { await wait(600); if (fail()) throw new Error("Bağlantı koptu"); return "kaydedildi" }, {
          optimistic: () => { likes.update((n) => n + 1); return () => likes.update((n) => n - 1) },
          onSuccess: (r) => log.update((l) => [...l, `${now()} ${r}`]),
          onError: (e) => log.update((l) => [...l, `${now()} geri alındı: ${(e as Error).message}`]),
        })
        return <div class="sc-ex-data-stack">
          <Row>
            <Button variant="primary" disabled={() => like.pending()} onClick={() => like(1).catch(() => {})}>{() => `Beğen · ${likes()}`}</Button>
            <Button variant="ghost" onClick={() => fail.update((x) => !x)}>{() => (fail() ? "Ağ: kopuk" : "Ağ: bağlı")}</Button>
            <Out label="pending" value={() => String(like.pending())} />
          </Row>
          <Log lines={log} />
        </div>
      },
    },
    query: {
      code: `const users = query(({ signal }) => api.users({ page, signal }), { key: () => ["users", page], keep: true })
<p>{() => users.loading() ? "Yükleniyor…" : users()?.length}</p>
users.refetch()   users.mutate([])   users.state()   // "loading" | "error" | "ready"`,
      run: () => {
        const page = signal(0)
        const q = query(({ signal }) => fetchStock(page(), signal), { key: () => ["ex-query", page()], keep: true, refetchOnFocus: false })
        return <div class="sc-ex-data-stack">
          <Row>
            <Button disabled={() => page() === 0} onClick={() => page.update((x) => x - 1)}>‹ Önceki</Button>
            <Button onClick={() => page.update((x) => x + 1)}>Sonraki ›</Button>
            <Button variant="ghost" onClick={() => q.refetch()}>refetch()</Button>
            <Out label="state" value={() => `${q.state()}${q.refreshing() ? " · yenileniyor" : ""}`} />
          </Row>
          <ul class="sc-ex-data-list">{() => (q() ?? []).map((s) => <li>{s}</li>)}</ul>
        </div>
      },
    },
    resource: {
      code: `const user = resource(async ({ signal }) => {
  const id = userId()                 // read before the first await: tracked
  return fetchJson(\`/api/users/\${id}\`, { signal })
})`,
      run: () => {
        const id = signal(0)
        const user = resource(async ({ signal }) => {
          const i = id()
          const list = await fetchJson<{ name: string; email: string }[]>(usersUrl(), { signal })
          await wait(250)
          return list[i % list.length]
        }, { refetchOnFocus: false })
        return <div class="sc-ex-data-stack">
          <Row><Button onClick={() => id.update((x) => x + 1)}>Sonraki kullanıcı</Button><Out label="id" value={() => String(id() + 1)} /></Row>
          <Out label="kullanıcı" value={() => (user.loading() ? "yükleniyor…" : `${user()?.name} · ${user()?.email}`)} />
        </div>
      },
    },
    role: {
      code: `<Badge>{() => role() ?? "misafir"}</Badge>   // the first (primary) role`,
      run: () => <Row><Persona /><Badge tone="info">{() => role() ?? "misafir"}</Badge></Row>,
    },
    setAccess: {
      code: `setAccess({ user: { id: 7, name: "Ada" }, roles: ["editor"], perms: ["posts.edit"], methods: ["password"] })
setAccess(null)   // signed out`,
      run: () => {
        sandbox()
        const log = signal<string[]>([])
        const set = (id: PersonaId) => { setAccess(PERSONAS[id]); log.update((l) => [...l, `${now()} setAccess(${id === "guest" ? "null" : `{ roles: ${json(PERSONAS[id]?.roles)} }`})`]) }
        return <div class="sc-ex-data-stack">
          <Row>
            <Button onClick={() => set("viewer")}>Ada (izleyici)</Button>
            <Button onClick={() => set("admin")}>Deniz (yönetici)</Button>
            <Button variant="ghost" onClick={() => set("guest")}>Çıkış</Button>
          </Row>
          <Out label="signedIn / can('users.edit')" value={() => `${signedIn()} / ${can("users.edit")}`} />
          <Log lines={log} />
        </div>
      },
    },
    signedIn: {
      code: `<If when={signedIn} else={<Button>Giriş yap</Button>}><UserMenu /></If>`,
      run: () => <div class="sc-ex-data-stack">
        <Persona start="guest" />
        {() => (signedIn() ? <p>Hoş geldin, <strong>{String(access().user?.name)}</strong></p> : <Button variant="primary" onClick={() => setAccess(PERSONAS.viewer)}>Giriş yap</Button>)}
      </div>,
    },
    VirtualList: {
      code: `<VirtualList items={$messages} key={(m) => m.id} estimate={64} gap={4}
  render={(m) => <MessageRow message={m()} />} onEndReached={loadOlder} />`,
      play: { options: [{ key: "count", label: "Satır", default: 1000, options: [{ value: 100, label: "100" }, { value: 1000, label: "1.000" }, { value: 100000, label: "100.000" }] }, { key: "gap", label: "Aralık", default: 0, options: [{ value: 0, label: "0" }, { value: 6, label: "6 px" }] }] },
      run: (p: { values: { count: number; gap: number } }) => {
        const words = ["Teslimat yola çıktı.", "Fatura hazır, onayınızı bekliyor; ödeme vadesi ay sonu.", "Toplantı 14.00'e alındı.", "Yeni sipariş: 12 koli, Ege deposundan çıkacak ve iki gün içinde teslim edilecek."]
        const items = computed(() => Array.from({ length: p.values.count }, (_, i) => ({ id: i, title: `#${i + 1} · HADİ`, text: words[(i * 7) % words.length]! })))
        const reached = signal(0)
        return <div class="sc-ex-data-stack">
          {() => { const gap = p.values.gap; return untrack(() => <VirtualList class="sc-ex-data-vlist" label="Mesajlar" items={items} key={(m) => m.id} estimate={56} gap={gap} onEndReached={() => reached.update((x) => x + 1)}
            render={(m) => <div class="sc-ex-data-item"><strong>{() => m().title}</strong><p>{() => m().text}</p></div>} />) }}
          <Out label="sona ulaşıldı" value={() => `${reached()} kez · ${items().length.toLocaleString("tr-TR")} satır`} />
        </div>
      },
    },
    Badge: {
      code: `<Badge tone="success">Etkin</Badge>
<Badge count={unread} max={9} label="okunmamış" />   // 12 → "9+", 0 → gizli
<Badge dot tone="danger" />`,
      play: { options: [
        { key: "tone", label: "Ton", default: "primary", options: ["neutral", "primary", "success", "warn", "danger", "info"] },
        { key: "showZero", label: "0'ı göster", default: false },
      ] },
      run: (p: { values: { tone: "neutral" | "primary" | "success" | "warn" | "danger" | "info"; showZero: boolean } }) => {
        const n = signal(4)
        return <div class="sc-ex-stack">
          {() => { const { tone, showZero } = p.values; return <Row>
            <Badge tone={tone}>Etkin</Badge>
            <span class="sc-ex-ui-a-bell"><Button size="sm" icon={bell} aria-label="Bildirimler" /><Badge tone={tone} count={n} max={9} showZero={showZero} label="okunmamış" /></span>
            <Badge dot tone={tone} />
          </Row> }}
          <Row>
            <Button size="sm" onClick={() => n.update((x) => x + 3)}>+3</Button>
            <Button size="sm" variant="ghost" onClick={() => n.set(0)}>Sıfırla</Button>
            <Out label="count" value={n} />
          </Row>
        </div>
      },
    },
    IconTile: {
      code: `<IconTile icon={users} tone="info" size="lg" />
<IconTile icon={shieldCheck} tone="success" />`,
      play: { options: [{ key: "size", label: "Boyut", default: "md", options: ["sm", "md", "lg"] }] },
      run: (p: { values: { size: "sm" | "md" | "lg" } }) => {
        const tones = ["primary", "info", "success", "warn", "danger", "violet", "pink", "teal", "neutral"] as const
        const icons = [zap, users, shieldCheck, bell, trash, star, globe, search, settings]
        const tone = signal<(typeof tones)[number]>("primary")
        return <div class="sc-ex-stack">
          {() => { const s = p.values.size; return <Row>{tones.map((t, i) => <button type="button" class="sc-ex-data-tile" aria-label={t} aria-pressed={() => String(tone() === t)} onClick={() => tone.set(t)}><IconTile icon={icons[i]} tone={t} size={s} /></button>)}</Row> }}
          <Out label="tone" value={tone} />
        </div>
      },
    },
    ListRow: {
      code: `<ListRow lead={<Avatar name="Ada" />} title="Ada Yıldız" sub="Yeni üye" trail={<Badge tone="success">yeni</Badge>} />
<ListRow href="/ayarlar" lead={zap} title="Ayarlar" />   // bağlantı satırı`,
      play: { options: [{ key: "size", label: "Boyut", default: "md", options: ["sm", "md", "lg"] }, { key: "sub", label: "Alt metin", default: true }] },
      run: (p: { values: { size: "sm" | "md" | "lg"; sub: boolean } }) => {
        const picked = signal("Bildirimler")
        const rows = [["Bildirimler", "Anlık ve e-posta", bell], ["Hız", "Önbellek ve parçalar", zap]] as const
        return <div class="sc-ex-stack">
          {() => { const v = { ...p.values }; return <div>{rows.map(([title, sub, icon]) => <ListRow size={v.size} lead={icon} title={title} sub={v.sub ? sub : undefined}
            selected={() => picked() === title} onClick={() => picked.set(title)} />)}</div> }}
          <Out label="seçili" value={picked} />
        </div>
      },
    },
    StatTile: {
      code: `<StatTile value="1.284" label="Takipçi" />
<StatTile variant="card" value={<Counter value={$n} />} label="Bugün" hint="son 24 saat" onClick={open} />`,
      play: { options: [{ key: "variant", label: "Görünüm", default: "tile", options: ["plain", "tile", "card"] }] },
      run: (p: { values: { variant: "plain" | "tile" | "card" } }) => {
        const n = signal(128)
        return <div class="sc-ex-stack">
          {() => { const variant = p.values.variant; return <Row>
            <StatTile variant={variant} value={() => String(n())} label="Gönderi" onClick={() => n.set(n() + 1)} />
            <StatTile variant={variant} value="1.284" label="Takipçi" hint="temsili" />
          </Row> }}
          <Out label="gönderi" value={n} />
        </div>
      },
    },
    TimeRuler: {
      code: `<TimeRuler duration={2000} value={$now} onSeek={(ms) => ($now = ms)} />`,
      play: { options: [{ key: "duration", label: "Süre (ms)", default: 2000, options: [1000, 2000, 5000] }] },
      run: (p: { values: { duration: number } }) => {
        const now = signal(500)
        return <div class="sc-ex-stack">
          {() => { const duration = p.values.duration; return <TimeRuler duration={duration} value={now} onSeek={(ms: number) => now.set(ms)} /> }}
          <Out label="şimdi (ms)" value={() => Math.round(now())} />
        </div>
      },
    },
    timePercent: {
      code: `timePercent(500, 2000)   // "25%": aynı ölçekte satır konumu`,
      run: () => {
        const ms = signal(500)
        return <div class="sc-ex-stack">
          <Slider value={ms} onChange={(v: number) => ms.set(v)} min={0} max={2000} step={100} aria-label="ms" />
          <Out label="timePercent(ms, 2000)" value={() => timePercent(ms(), 2000)} />
        </div>
      },
    },
    timeTicks: {
      code: `timeTicks(2000)   // [{ at: 0, … }, { at: 50, … } …]: 250 ms'de bir etiketli çizgi`,
      run: () => {
        const duration = signal(2000)
        return <div class="sc-ex-stack">
          <Segmented value={duration} onChange={(v: number) => duration.set(v)} options={[1000, 2000, 5000]} />
          <Out label="çizgi sayısı" value={() => timeTicks(duration()).length} />
        </div>
      },
    },
    Card: {
      code: `<Card title="Aylık gelir" subtitle="Kasım" actions={[refresh]} footer={<a href="/raporlar">Rapor</a>}>
  <strong>₺48.200</strong>
</Card>`,
      play: { options: [
        { key: "actions", label: "Eylemler", default: true },
        { key: "footer", label: "Alt bilgi", default: true },
        { key: "flush", label: "Dolgusuz gövde", default: false },
      ] },
      run: (p: { values: { actions: boolean; footer: boolean; flush: boolean } }) => {
        const total = signal(48200)
        const refresh = action("Yenile", () => total.update((x) => x + Math.round(Math.random() * 900)), { icon: zap, success: false })
        return () => { const { actions, footer, flush } = p.values; return <Card title="Aylık gelir" subtitle="Kasım · HADİ" flush={flush}
          actions={actions ? [refresh] : undefined} footer={footer ? <span class="m-muted">Son güncelleme: {now()}</span> : undefined}>
          <strong class="sc-ex-ui-a-big">{() => `₺${total().toLocaleString("tr-TR")}`}</strong>
        </Card> }
      },
    },
    JsonView: {
      code: `<JsonView value={response} open={2} />`,
      play: { options: [{ key: "open", label: "Açık derinlik", default: 1, options: [0, 1, 2, 3] }] },
      run: (p: { values: { open: number } }) => {
        const n = signal(1)
        const data = () => ({ id: n(), name: "HADİ", plan: { tier: "team", seats: 5 * n(), tags: ["beta", "eu"] }, active: n() % 2 === 1, owner: null })
        return <div class="sc-ex-stack">
          <Row><Button size="sm" onClick={() => n.update((x) => x + 1)}>Sonraki kayıt</Button></Row>
          {() => { const o = p.values.open; return <JsonView value={data} open={o} /> }}
        </div>
      },
    },
    Kanban: {
      code: `<Kanban columns={columns} itemKey={(t) => t.id} card={(t) => <strong>{t.title}</strong>}
  onMove={(task, from, to) => move(task.id, to)} />   // drag, or Alt+← / Alt+→`,
      play: { options: [{ key: "tones", label: "Sütun renkleri", default: true }] },
      run: (p: { values: { tones: boolean } }) => {
        type Task = { id: string; title: string }
        const cols = signal<Record<string, Task[]>>({ todo: [{ id: "t1", title: "Giriş sayfası" }, { id: "t2", title: "Fatura e-postası" }], doing: [{ id: "t3", title: "Arama hızı" }], done: [] })
        const meta = [["todo", "Yapılacak", "info"], ["doing", "Sürüyor", "warn"], ["done", "Bitti", "success"]] as const
        const log = useLog()
        const columns = (): KanbanColumn<Task>[] => meta.map(([id, title, tone]) => ({ id, title, ...(p.values.tones ? { tone } : {}), items: cols()[id] ?? [] }))
        const move = (t: Task, from: string, to: string) => { cols.update((c) => ({ ...c, [from]: c[from]!.filter((x) => x.id !== t.id), [to]: [...c[to]!, t] })); log.push(`${t.title}: ${from} → ${to}`) }
        return <div class="sc-ex-stack">
          <Kanban columns={columns} itemKey={(t: Task) => t.id} card={(t: Task) => <strong>{t.title}</strong>} onMove={move} />
          <Log lines={log.lines} />
        </div>
      },
    },
    KeyValue: {
      code: `<KeyValue columns={2} items={[
  { label: "Plan", value: () => org.plan },
  { label: "Koltuk", value: () => org.seats, hint: "en çok 50" },
]} />
<KeyValue items={{ Bölge: "eu-west", Durum: null }} />   // null → "—"`,
      play: { options: [{ key: "columns", label: "Sütun", default: 2, options: [1, 2, 3] }] },
      run: (p: { values: { columns: number } }) => {
        const seats = signal(12), owner = signal<string | null>("Ada")
        return <div class="sc-ex-stack">
          <Row><Button size="sm" onClick={() => seats.update((n) => n + 1)}>Koltuk +1</Button><Button size="sm" variant="ghost" onClick={() => owner.update((o) => (o ? null : "Ada"))}>Sahibi değiştir</Button></Row>
          {() => { const c = p.values.columns; return <KeyValue columns={c} items={[
            { label: "Kuruluş", value: "HADİ" }, { label: "Plan", value: "Ekip" }, { label: "Koltuk", value: seats, hint: "en çok 50" },
            { label: "Sahibi", value: owner }, { label: "Bölge", value: "eu-west" }, { label: "Durum", value: () => (seats() > 15 ? "sınıra yakın" : "normal") },
          ]} /> }}
        </div>
      },
    },
    Timeline: {
      code: `<Timeline items={[
  { time: order.createdAt, title: "Sipariş alındı", tone: "info" },
  { time: "Bugün 14:20", title: "Kargoya verildi", body: "Takip no: HADI123", tone: "success" },
]} />`,
      play: { options: [{ key: "tones", label: "Renkli durumlar", default: true }, { key: "newest", label: "Yeni en üstte", default: false }] },
      run: (p: { values: { tones: boolean; newest: boolean } }) => {
        const base = Date.now() - 3 * 3600_000
        const steps: [string, string][] = [["Sipariş alındı", "info"], ["Ödeme onaylandı", "success"], ["Kargoya verildi", "success"], ["Dağıtımda", "warn"], ["Teslim edildi", "success"]]
        const n = signal(2)
        const items = computed<TimelineItem[]>(() => {
          const l = steps.slice(0, n()).map(([title, tone], i) => ({ time: base + i * 2400_000, title, tone: p.values.tones ? tone : "neutral", body: i === 2 ? "Takip no: HADI123" : undefined }))
          return p.values.newest ? l.reverse() : l
        })
        return <div class="sc-ex-stack">
          <Timeline items={items} />
          <Row><Button size="sm" disabled={() => n() >= steps.length} onClick={() => n.update((x) => x + 1)}>Sonraki olay</Button><Button size="sm" variant="ghost" onClick={() => n.set(2)}>Sıfırla</Button></Row>
        </div>
      },
    },
    Tree: {
      code: `<Tree label="Dosyalar" nodes={files} expanded={["src"]}
  selected={current} onSelect={(n) => current.set(n.id)} />`,
      play: { options: [{ key: "open", label: "Klasörler açık", default: true }] },
      run: (p: { values: { open: boolean } }) => {
        const current = signal<string | null>("app")
        const find = (l: readonly TreeNode[], id: string | null): TreeNode | undefined => { for (const n of l) { if (n.id === id) return n; const c = n.children && find(n.children, id); if (c) return c } }
        return <div class="sc-ex-stack">
          {() => { const open = p.values.open; return <Tree label="Dosyalar" nodes={FILES} expanded={open ? ["src", "pages", "public"] : []} selected={current} onSelect={(n: TreeNode) => current.set(n.id)} /> }}
          <Row><Out label="seçili" value={() => String(find(FILES, current())?.label ?? "—")} /><Out label="boyut" value={() => String(find(FILES, current())?.meta ?? "klasör")} /></Row>
        </div>
      },
    },
    countLabel: {
      code: `countLabel(5)        // "5"
countLabel(120)      // "99+"
countLabel(120, 999) // "120"`,
      run: () => {
        const n = signal(120), max = signal("99")
        return <div class="sc-ex-stack"><Row><Slider value={n} min={0} max={1500} step={10} aria-label="Sayı" /><Pick value={max} options={["9", "99", "999"]} label="Üst sınır" /></Row>
          <Row><Out label="countLabel" value={() => countLabel(n(), Number(max()))} /><Badge>{() => countLabel(n(), Number(max()))}</Badge></Row></div>
      },
    },
    Gauge: {
      code: `<Gauge value={$speed} max={240} unit="km/h" label="Hız" zones={[{ from: 200, to: 240, color: "danger" }]} />`,
      run: () => {
        const speed = signal(88)
        return <Row>
          <Gauge value={speed} max={240} unit="km/h" label="Hız" zones={[{ from: 200, to: 240, color: "danger" }]} />
          <Slider value={speed} onChange={(x: number) => speed.set(x)} min={0} max={240} aria-label="Hız" />
        </Row>
      },
    },
    Odometer: {
      code: `<Odometer value={$km} digits={6} decimals={1} unit="km" />`,
      run: () => {
        const km = signal(12345.6)
        return <Row>
          <Odometer value={km} digits={6} decimals={1} unit="km" label="Yol" />
          <Button onClick={() => km.update((x) => Math.round((x + 7.3) * 10) / 10)}>+7,3 km</Button>
        </Row>
      },
    },
    LevelMeter: {
      code: `<LevelMeter value={$level} />                       // 0–1
<LevelMeter source={audioSource("demo")} channels={2} />   // live sound`,
      run: () => {
        const level = wander(0.5, 0, 1, 0.5)
        return <Row><LevelMeter value={level} label="Seviye" /><Out label="değer" value={() => level().toFixed(2)} /></Row>
      },
    },
    dialStep: {
      code: `dialStep(240, 10)   // 20: twelve steps that end on 240
dialStep(100, 6)    // 20`,
      run: () => <Row><Out label="dialStep(240, 10)" value={String(dialStep(240, 10))} /><Out label="dialStep(100, 6)" value={String(dialStep(100, 6))} /></Row>,
    },
    dialGeometry: {
      code: `dialGeometry("half", 180)   // { cx, cy, r, h, readY, capY } in viewBox units (200 wide)`,
      run: () => <Out label={`dialGeometry("half", 180)`} value={JSON.stringify(dialGeometry("half", 180))} />,
    },
    decimalMark: {
      code: `decimalMark("tr")   // ","
decimalMark("en")   // "."`,
      run: () => <Row><Out label="tr" value={decimalMark("tr")} /><Out label="en" value={decimalMark("en")} /></Row>,
    },
    drumText: {
      code: `drumText(1234.5, 6, 1, ",")   // "001234,5": what the drums show`,
      run: () => <Out label={`drumText(1234.5, 6, 1, ",")`} value={drumText(1234.5, 6, 1, ",")} />,
    },
    unwrap: {
      code: `unwrap(350, 10, 360)   // 370: a heading 350° → 10° turns 20° forward
unwrap(10, 350, 360)   // -10: and back the short way`,
      run: () => {
        const to = signal(10)
        return <div class="sc-ex-data-stack">
          <Slider value={to} onChange={(x: number) => to.set(x)} min={0} max={359} aria-label="Yeni yön" />
          <Row><Out label={() => `unwrap(350, ${to()}, 360)`} value={() => String(unwrap(350, to(), 360))} /><Out label="dönüş" value={() => `${unwrap(350, to(), 360) - 350}°`} /></Row>
        </div>
      },
    },
    Altimeter: {
      code: `<Altimeter value={$altitude} pressure={1013} />
<Altimeter value={$alt} unit="m" pressure={29.92} pressureUnit="inHg" />`,
      run: () => {
        const alt = signal(3500)
        return <Row>
          <Altimeter value={alt} pressure={1013} size={200} />
          <div class="sc-ex-data-stack">
            <Slider value={alt} onChange={(x: number) => alt.set(x)} min={0} max={20000} step={100} aria-label="İrtifa" />
            <Row><Button onClick={() => alt.update((x) => x + 5000)}>Tırman +5000 ft</Button><Button variant="ghost" onClick={() => alt.set(0)}>İniş</Button></Row>
          </div>
        </Row>
      },
    },
    AnalogClock: {
      code: `<AnalogClock />
<AnalogClock timeZone="Asia/Tokyo" caption="Tokyo" seconds="smooth" />`,
      run: () => <Row>
        <AnalogClock caption="Burada" size={180} />
        <AnalogClock timeZone="Asia/Tokyo" caption="Tokyo" seconds="smooth" numerals="roman" size={180} />
      </Row>,
    },
    AttitudeIndicator: {
      code: `<AttitudeIndicator pitch={$pitch} roll={$roll} />`,
      run: () => {
        const pitch = signal(5), roll = signal(-15)
        return <Row>
          <AttitudeIndicator pitch={pitch} roll={roll} size={200} />
          <div class="sc-ex-data-stack">
            <Slider value={pitch} onChange={(x: number) => pitch.set(x)} min={-30} max={30} aria-label="Yunuslama (pitch)" />
            <Slider value={roll} onChange={(x: number) => roll.set(x)} min={-60} max={60} aria-label="Yatış (roll)" />
            <Out label="pitch · roll" value={() => `${pitch()}° · ${roll()}°`} />
          </div>
        </Row>
      },
    },
    BatteryGauge: {
      code: `<BatteryGauge value={$battery} charging={$plugged} />
<BatteryGauge value={18} variant="segments" segments={5} />`,
      run: () => {
        const level = signal(64), plugged = signal(false), state = signal("ok")
        return <div class="sc-ex-data-stack">
          <Row>
            <BatteryGauge value={level} charging={plugged} onStateChange={(s: string) => state.set(s)} />
            <BatteryGauge value={level} variant="segments" segments={5} readout="outside" />
            <BatteryGauge value={level} orientation="vertical" size={64} />
          </Row>
          <Row>
            <Slider value={level} onChange={(x: number) => level.set(x)} min={0} max={100} aria-label="Şarj" />
            <Button onClick={() => plugged.update((x) => !x)}>{() => (plugged() ? "Fişten çek" : "Şarja tak")}</Button>
            <Out label="durum" value={state} />
          </Row>
        </div>
      },
    },
    Compass: {
      code: `<Compass heading={$heading} bearing={120} points={8} />
<Compass heading={$wind} mode="needle" readout={false} />`,
      run: () => {
        const heading = signal(45)
        return <div class="sc-ex-data-stack">
          <Row>
            <Compass heading={heading} bearing={120} points={8} size={180} />
            <Compass heading={heading} mode="needle" readout={false} size={180} />
          </Row>
          <Row>
            <Button onClick={() => heading.update((h) => h - 30)}>−30°</Button>
            <Button onClick={() => heading.update((h) => h + 30)}>+30°</Button>
            <Out label="yön" value={() => `${normHeading(heading())}°`} />
          </Row>
        </div>
      },
    },
    normHeading: {
      code: `normHeading(370)   // 10
normHeading(-90)   // 270`,
      run: () => <Row><Out label="normHeading(370)" value={String(normHeading(370))} /><Out label="normHeading(-90)" value={String(normHeading(-90))} /><Out label="normHeading(720)" value={String(normHeading(720))} /></Row>,
    },
    DotMatrix: {
      code: `<DotMatrix value="ANKARA  14:05" />
<DotMatrix value="Kapılar kapanıyor, lütfen geri çekilin" columns={16} speed={24} />`,
      run: () => {
        const n = signal(7)
        return <div class="sc-ex-data-stack">
          <DotMatrix value="Kapılar kapanıyor, lütfen geri çekilin" columns={16} speed={24} />
          <Row>
            <DotMatrix value={n} columns={3} align="end" color="danger" />
            <Button onClick={() => n.update((x) => x + 1)}>Gol</Button>
            <DotMatrix value="I ♥ MARCH" size="sm" glyphs={{ "♥": [".#.#.", "#####", "#####", ".###.", "..#..", ".....", "....."] }} />
          </Row>
        </div>
      },
    },
    glyphOf: {
      code: `glyphOf("A")   // [126, 17, 17, 17, 126]: 5 columns, bit 0 = the top row
glyphOf("♥", { "♥": [".#.#.", "#####", "#####", ".###.", "..#..", ".....", "....."] })`,
      run: () => {
        const ch = signal("A")
        return <div class="sc-ex-data-stack">
          <Row><TextInput value={ch} onChange={(v: string) => ch.set([...v].slice(-1).join("") || " ")} aria-label="Karakter" /><DotMatrix value={ch} size="lg" /></Row>
          <Out label={() => `glyphOf("${ch()}")`} value={() => json(glyphOf(ch()))} />
        </div>
      },
    },
    textColumns: {
      code: `textColumns("HI")      // 11 columns: 5 + 1 space + 5
textColumns("HI", 2)   // 12`,
      run: () => <Row><Out label={`textColumns("HI")`} value={json(textColumns("HI"))} /><Out label={`textColumns("HI", 2).length`} value={String(textColumns("HI", 2).length)} /></Row>,
    },
    FlipClock: {
      code: `<FlipClock />
<FlipClock timeZone="Asia/Tokyo" label="Tokyo" seconds={false} />`,
      run: () => <div class="sc-ex-data-stack">
        <FlipClock size="sm" />
        <FlipClock timeZone="Asia/Tokyo" label="Tokyo" seconds={false} size="sm" color="warning" />
      </div>,
    },
    SplitFlap: {
      code: `<SplitFlap value="İSTANBUL" length={10} />
<SplitFlap value={$gate} length={3} align="end" color="warning" />`,
      run: () => {
        const cities = ["İSTANBUL", "ANKARA", "İZMİR", "TRABZON", "ANTALYA"], i = signal(0), settled = signal("")
        return <div class="sc-ex-data-stack">
          <Row>
            <SplitFlap value={() => cities[i() % cities.length]} length={10} onSettle={(t: string) => settled.set(t.trim())} />
            <SplitFlap value={() => `B${(i() * 7) % 30 + 1}`} length={3} align="end" color="warning" />
          </Row>
          <Row><Button onClick={() => i.update((x) => x + 1)}>Sonraki uçuş</Button><Out label="onSettle" value={settled} /></Row>
        </div>
      },
    },
    FLAP_REEL: {
      code: `FLAP_REEL   // " ABCÇDEFGĞHIİJ…0123456789.,:-/'!?&+#@": the default reel, the blank first
<SplitFlap value="ABC" chars={" 0123456789ABC"} />   // your own reel`,
      run: () => <div class="sc-ex-data-stack">
        <Out label="FLAP_REEL" value={json(FLAP_REEL)} />
        <Out label="FLAP_REEL.length" value={String([...FLAP_REEL].length)} />
      </div>,
    },
    Stopwatch: {
      code: `<Stopwatch />
<Stopwatch running={$on} onLap={(l) => save(l.lap)} decimals={1} />`,
      run: () => {
        const log = signal<string[]>([])
        return <div class="sc-ex-data-stack">
          <Stopwatch size={200} decimals={1} onLap={(l: { lap: number; total: number }) => log.update((x) => [...x, `tur: ${(l.lap / 1000).toFixed(1)} sn, toplam ${(l.total / 1000).toFixed(1)} sn`])}
            texts={{ start: "Başlat", stop: "Durdur", resume: "Sürdür", lap: "Tur", reset: "Sıfırla", lapName: (n: number) => `Tur ${n}` }} />
          <Log lines={log} />
        </div>
      },
    },
    QrCode: {
      code: `<QrCode value="https://hadi.app/i/7Q2" />
<QrCode value={$link} logo="/logo.svg" shape="rounded" eyes="rounded" caption="Okut, katıl" />`,
      run: () => {
        const n = signal(1)
        return <div class="sc-ex-data-stack">
          <QrCode value={() => `https://hadi.app/i/${n()}`} shape="rounded" eyes="rounded" caption={() => `Davet ${n()}`} size={160} />
          <Button size="sm" variant="secondary" on:click={() => n.set(n() + 1)}>Yeni davet</Button>
        </div>
      },
    },
    Thermometer: {
      code: `<Thermometer value={$temp} />
<Thermometer value={$t} unit="F" secondary />`,
      run: () => {
        const t = signal(22)
        const zones = [{ from: -30, to: 0, color: "info" as const }, { from: 30, to: 50, color: "danger" as const }]
        return <Row>
          <Thermometer value={t} zones={zones} size={200} />
          <Thermometer value={t} unit="F" secondary size={200} />
          <Slider value={t} onChange={(x: number) => t.set(x)} min={-30} max={50} aria-label="Sıcaklık (°C)" />
        </Row>
      },
    },
    toFahrenheit: {
      code: `toFahrenheit(100)   // 212
toFahrenheit(-40)   // -40`,
      run: () => {
        const c = signal(37)
        return <Row><Slider value={c} onChange={(x: number) => c.set(x)} min={-40} max={100} aria-label="°C" /><Out label={() => `toFahrenheit(${c()})`} value={() => `${toFahrenheit(c()).toFixed(1)} °F`} /></Row>
      },
    },
    toCelsius: {
      code: `toCelsius(212)   // 100
toCelsius(98.6)  // 37`,
      run: () => {
        const f = signal(98.6)
        return <Row><Slider value={f} onChange={(x: number) => f.set(x)} min={-40} max={212} step={0.1} aria-label="°F" /><Out label={() => `toCelsius(${f()})`} value={() => `${toCelsius(f()).toFixed(1)} °C`} /></Row>
      },
    },
  },
  "march/schema": {
    fieldType: {
      code: `fieldType("plate", {
  coerce: (v) => String(v ?? "").toUpperCase().replace(/\\s+/g, " ").trim(),
  empty: "",
  check: (v) => (/^\\d{2} [A-Z]{1,3} \\d{2,4}$/.test(v) ? null : "Plaka 34 ABC 123 biçiminde olmalı"),
})
const Car = schema({ plate: { type: "plate", required: true } })`,
      run: () => {
        if (!TYPES.plate) fieldType("plate", {
          coerce: (v) => String(v ?? "").toUpperCase().replace(/\s+/g, " ").trim(), empty: "",
          check: ((v: string) => (/^\d{2} [A-Z]{1,3} \d{2,4}$/.test(v) ? null : "Plaka 34 ABC 123 biçiminde olmalı")) as never,
        })
        const Car = schema({ plate: { type: "plate", required: true, label: "Plaka" } })
        const raw = signal("34 abc 123")
        return <div class="sc-ex-data-stack">
          <TextInput value={raw} onChange={(v: string) => raw.set(v)} aria-label="Plaka" />
          <Out label="parse" value={() => json(Car.parse({ plate: raw() }))} />
          <Out label="hata" value={() => Car.validateField("plate", raw()) ?? "yok"} />
        </div>
      },
    },
    options: {
      code: `options({ options: ["draft", "live"] })
// [{ value: "draft", label: "draft" }, { value: "live", label: "live" }]
options({ options: () => regions.map((r) => ({ value: r.id, label: r.name })) })`,
      run: () => {
        const inputs: Record<string, Pick<FieldSpec, "options">> = {
          dizi: { options: ["taslak", "yayında"] },
          nesne: { options: [{ value: 1, label: "Ege", hint: "3 depo" }, { value: 2, label: "Marmara" }] },
          "işlev": { options: () => [...new Set(ORDERS.map((o) => o.region))] },
        }
        const pick = signal("dizi")
        return <div class="sc-ex-data-stack">
          <Segmented value={pick} onChange={(v: string) => pick.set(v)} options={Object.keys(inputs)} aria-label="Girdi" />
          <pre class="sc-ex-data-pre">{() => options(inputs[pick()]!).map((o) => json(o)).join("\n")}</pre>
        </div>
      },
    },
    schema: {
      code: `const Product = schema({
  title: { type: "text", required: true, max: 40 },
  price: { type: "money", currency: "TRY", min: 1 },
  status: { type: "pick", options: ["draft", "live"] as const, default: "draft" },
})
Product.validate(values)   // { ok, errors: { price: "…" }, values }`,
      run: () => {
        const Product = schema({
          title: { type: "text", required: true, max: 40, label: "Ad" },
          price: { type: "money", currency: "TRY", min: 1, label: "Fiyat" },
          email: { type: "email", label: "İletişim" },
        })
        const values = signal<Record<string, string>>({ title: "HADİ kupa", price: "0", email: "satis@hadi" })
        const set = (k: string) => (v: string) => values.update((o) => ({ ...o, [k]: v }))
        const res = () => Product.validate(values())
        return <div class="sc-ex-data-stack">
          {Product.fields.map((f) => <TextInput value={values()[f.name] ?? ""} onChange={set(f.name)} aria-label={f.label} placeholder={f.label} />)}
          <Out label="ok" value={() => String(res().ok)} />
          <Out label="errors" value={() => json(res().errors)} />
          <Out label="values" value={() => json(res().values)} />
        </div>
      },
    },
    TYPES: {
      code: `Object.keys(TYPES)                        // "text", "email", "money", "pick", …
TYPES.money.coerce("1.234,50", field)      // 1234.5
TYPES.list.coerce("a, b\\nc", field)        // ["a", "b", "c"]`,
      run: () => {
        const name = signal("money"), raw = signal("1.234,50")
        const pickable = ["text", "email", "int", "money", "bool", "date", "list", "json"]
        const field = () => ({ name: "x", label: "x", type: name() })
        return <div class="sc-ex-data-stack">
          <Segmented value={name} onChange={(v: string) => name.set(v)} options={pickable} aria-label="Tür" />
          <TextInput value={raw} onChange={(v: string) => raw.set(v)} aria-label="Ham değer" />
          <Out label="coerce" value={() => json(TYPES[name()]!.coerce(raw(), field()))} />
          <Out label="empty" value={() => json(TYPES[name()]!.empty)} />
          <Out label="kayıtlı türler" value={() => String(Object.keys(TYPES).length)} />
        </div>
      },
    },
  },
})
