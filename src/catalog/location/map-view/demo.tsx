// Showcase stage for MapView: HADİ events in İzmir (and a few in İstanbul and Ankara) on a stylized basemap the demo
// draws itself through renderTile (the site's CSP allows no tile service): an approximate Türkiye outline, the İzmir
// bay, lakes, highways and İzmir's streets, all coarse coordinate lists written by hand below. Buttons fly between the
// cities; every option of the panel (layers, cluster, heat, draw tool, controls, motion) changes the same map.
import { signal } from "march";
import { MapView, type MapViewApi, type MapMarker, type MapShape, type TileInfo, type DrawFeature, type LngLat } from "march/components/location/map-view";
import { Button } from "march/components/actions/button";

export const code = `<MapView bind:center={$center} bind:zoom={$zoom} label="HADİ etkinlik haritası"
  renderTile={(ctx, { project, color, size }) => drawBasemap(ctx, project, color, size)}
  markers={events} cluster bind:selected={$picked} onMarkerSelect={(e) => open(e)}
  routes={[{ id: "kordon", path: kordon, color: "brand-blue", moving: true }]}
  controls={["zoom", "locate", "home"]} api={(m) => map = m} />
// map.flyTo([28.98, 41.02], 12) · map.fitBounds(events.map((e) => [e.lng, e.lat]))
// heat · draw="polygon" onDraw={(f) => …} · tiles="https://…/{z}/{x}/{y}.png" attribution="…" · motion={false}`

// ------------------------------------------------------------------ the basemap (coarse, self-made)
type P = [number, number];
const THRACE: P[] = [[26.05, 40.6], [26.2, 41.0], [26.35, 41.7], [26.6, 41.95], [27.5, 42.05], [28.0, 41.95], [28.6, 41.45], [29.05, 41.22], [29.0, 41.04], [28.6, 40.97], [28.0, 40.98], [27.5, 40.97], [26.9, 40.56], [26.4, 40.38], [26.2, 40.33]];
const ANATOLIA: P[] = [[29.1, 41.22], [30.5, 41.15], [31.4, 41.3], [32.5, 41.8], [33.5, 42.0], [35.1, 42.05], [36.0, 41.7], [36.9, 41.3], [38.3, 40.95], [39.7, 41.05], [41.5, 41.5], [42.8, 41.55], [43.5, 41.1], [43.7, 40.1], [44.8, 39.7], [44.4, 38.4], [44.3, 37.2], [42.8, 37.3], [41.2, 37.1], [40.0, 36.8], [38.4, 36.9], [37.0, 36.65], [36.6, 36.2], [36.2, 35.8], [35.8, 36.3], [36.1, 36.65], [35.5, 36.6], [34.6, 36.8], [33.5, 36.15], [32.5, 36.1], [31.5, 36.7], [30.6, 36.85], [30.4, 36.25], [29.6, 36.2], [28.6, 36.7], [27.4, 36.7], [27.3, 37.4], [26.6, 38.1], [26.3, 38.25], [26.5, 38.42], [26.7, 38.42], [26.9, 38.72], [26.6, 39.4], [26.1, 39.5], [26.2, 40.05], [26.7, 40.4], [27.5, 40.35], [28.9, 40.42], [29.9, 40.72], [29.4, 40.8], [29.0, 41.0]];
const IZMIR_BAY: P[] = [[27.145, 38.423], [27.125, 38.437], [27.085, 38.447], [27.05, 38.456], [27.0, 38.468], [26.93, 38.47], [26.87, 38.5], [26.8, 38.55], [26.72, 38.62], [26.7, 38.7], [26.85, 38.72], [26.95, 38.6], [27.03, 38.52], [27.1, 38.474], [27.15, 38.458], [27.172, 38.445]];
const LAKES: P[][] = [
  [[42.3, 38.9], [42.9, 38.95], [43.4, 38.6], [43.1, 38.35], [42.5, 38.5]], // Van
  [[33.2, 39.0], [33.6, 38.95], [33.55, 38.6], [33.3, 38.65]], // Tuz
  [[31.2, 37.95], [31.6, 38.2], [31.7, 37.75], [31.4, 37.6]], // Beyşehir
];
const HIGHWAYS: P[][] = [
  [[28.97, 41.01], [29.9, 40.77], [30.4, 40.75], [31.6, 40.75], [32.85, 39.93]],
  [[27.14, 38.42], [28.0, 38.6], [29.4, 38.68], [30.5, 39.0], [31.3, 39.4], [32.85, 39.93]],
  [[28.97, 41.01], [29.0, 40.6], [28.0, 40.0], [27.9, 39.65], [27.4, 38.9], [27.14, 38.42]],
  [[32.85, 39.93], [33.5, 38.8], [34.6, 37.9], [35.3, 37.0]],
  [[27.14, 38.42], [27.3, 37.85], [28.4, 37.5], [30.7, 36.9]],
];
const STREETS: P[][] = [
  [[27.128, 38.419], [27.133, 38.428], [27.138, 38.436], [27.143, 38.441]], // Kordon
  [[27.07, 38.392], [27.15, 38.382], [27.22, 38.42], [27.25, 38.46], [27.2, 38.5], [27.1, 38.485]], // ring road
  [[27.143, 38.437], [27.18, 38.452], [27.216, 38.462]], // Bornova
  [[27.135, 38.418], [27.16, 38.39], [27.18, 38.385]], // Buca
  [[27.105, 38.46], [27.09, 38.47], [27.07, 38.475], [27.03, 38.48]], // Karşıyaka – Bostanlı
  [[27.128, 38.419], [27.07, 38.395], [26.95, 38.37], [26.76, 38.32]], // Urla
  [[28.97, 41.01], [29.03, 41.04], [29.06, 41.03]], // İstanbul bridge
];
const CITIES: { at: P; name: string; min: number }[] = [
  { at: [28.97, 41.01], name: "İstanbul", min: 4 }, { at: [32.85, 39.93], name: "Ankara", min: 4 }, { at: [27.14, 38.42], name: "İzmir", min: 4 },
  { at: [30.7, 36.9], name: "Antalya", min: 5 }, { at: [29.06, 40.19], name: "Bursa", min: 5 }, { at: [35.32, 37.0], name: "Adana", min: 5 },
  { at: [39.72, 41.0], name: "Trabzon", min: 5 }, { at: [43.38, 38.5], name: "Van", min: 6 }, { at: [40.23, 37.91], name: "Diyarbakır", min: 6 },
  { at: [27.143, 38.437], name: "Alsancak", min: 11 }, { at: [27.216, 38.462], name: "Bornova", min: 11 }, { at: [27.11, 38.462], name: "Karşıyaka", min: 11 },
  { at: [27.18, 38.385], name: "Buca", min: 11 }, { at: [26.76, 38.32], name: "Urla", min: 10 }, { at: [27.06, 38.395], name: "Göztepe", min: 12 },
];

function poly(ctx: CanvasRenderingContext2D, project: TileInfo["project"], pts: readonly P[], close: boolean): void {
  ctx.beginPath();
  pts.forEach((p, i) => { const [x, y] = project(p); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); });
  if (close) ctx.closePath();
}
function drawBasemap(ctx: CanvasRenderingContext2D, t: TileInfo): void {
  const { project, color, size, z } = t;
  // sea
  ctx.fillStyle = color("surface-2");
  ctx.fillRect(0, 0, size, size);
  ctx.globalAlpha = 0.22;
  ctx.fillStyle = color("brand-blue");
  ctx.fillRect(0, 0, size, size);
  ctx.globalAlpha = 1;
  // land with a soft coast
  ctx.fillStyle = color("surface");
  ctx.strokeStyle = color("border-strong");
  ctx.lineWidth = 1.2;
  for (const land of [THRACE, ANATOLIA]) { poly(ctx, project, land, true); ctx.fill(); ctx.stroke(); }
  // water on land
  ctx.globalAlpha = 0.3;
  ctx.fillStyle = color("brand-blue");
  for (const w of [IZMIR_BAY, ...LAKES]) { poly(ctx, project, w, true); ctx.fill(); }
  ctx.globalAlpha = 1;
  // roads: highways always, streets from zoom 10
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.strokeStyle = color("brand-gold");
  ctx.globalAlpha = 0.7;
  ctx.lineWidth = Math.max(1, Math.min(5, (z - 3) * 0.7));
  for (const r of HIGHWAYS) { poly(ctx, project, r, false); ctx.stroke(); }
  if (z >= 10) {
    ctx.strokeStyle = color("muted");
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = Math.min(6, (z - 9) * 1.2);
    for (const r of STREETS) { poly(ctx, project, r, false); ctx.stroke(); }
  }
  ctx.globalAlpha = 1;
  // names (drawn in every tile they reach, so they join across tile edges)
  ctx.font = `600 ${z >= 11 ? 12 : 11}px system-ui, sans-serif`;
  ctx.textAlign = "center";
  for (const c of CITIES) {
    if (z < c.min || (c.min <= 6 && z > 12)) continue;
    const [x, y] = project(c.at);
    if (x < -120 || y < -40 || x > size + 120 || y > size + 40) continue;
    ctx.fillStyle = color("muted");
    ctx.beginPath(); ctx.arc(x, y, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = color("surface");
    ctx.strokeText(c.name, x, y - 7);
    ctx.fillStyle = color("text");
    ctx.fillText(c.name, x, y - 7);
  }
}

// ------------------------------------------------------------------ HADİ events
const EVENTS: MapMarker[] = [
  { id: "kordon", lng: 27.1342, lat: 38.4326, label: "Kordon'da gün batımı yürüyüşü", color: "brand-orange", weight: 5 },
  { id: "alsancak", lng: 27.1431, lat: 38.4372, label: "Alsancak akustik gece", color: "brand-purple", weight: 4 },
  { id: "kultur", lng: 27.1452, lat: 38.4292, label: "Kültürpark açık hava sineması", color: "brand-blue", weight: 4 },
  { id: "konak", lng: 27.1286, lat: 38.4189, label: "Saat Kulesi fotoğraf turu", color: "brand-green", weight: 3 },
  { id: "kemeralti", lng: 27.1326, lat: 38.4176, label: "Kemeraltı lezzet turu", color: "brand-gold", weight: 5 },
  { id: "bornova", lng: 27.2162, lat: 38.4621, label: "Bornova sabah koşusu", color: "brand-green", weight: 2 },
  { id: "karsiyaka", lng: 27.1104, lat: 38.4602, label: "Karşıyaka bisiklet turu", color: "brand-blue", weight: 3 },
  { id: "bostanli", lng: 27.0948, lat: 38.4565, label: "Bostanlı kaykay buluşması", color: "brand-pink", weight: 2 },
  { id: "goztepe", lng: 27.0812, lat: 38.3987, label: "Göztepe kitap kulübü", color: "brand-purple", weight: 1 },
  { id: "buca", lng: 27.1752, lat: 38.3889, label: "Buca parkta yoga", color: "brand-green", weight: 2 },
  { id: "urla", lng: 26.7647, lat: 38.3226, label: "Urla bağ gezisi", color: "brand-gold", weight: 2 },
  { id: "kadikoy", lng: 29.0264, lat: 40.9906, label: "Kadıköy caz gecesi", color: "brand-purple", weight: 4 },
  { id: "moda", lng: 29.0255, lat: 40.9819, label: "Moda sahil pikniği", color: "brand-green", weight: 3 },
  { id: "karakoy", lng: 28.9770, lat: 41.0222, label: "Karaköy sergi turu", color: "brand-blue", weight: 3 },
  { id: "besiktas", lng: 29.0076, lat: 41.0430, label: "Beşiktaş maç izleme", color: "brand-orange", weight: 5 },
  { id: "kugulu", lng: 32.8597, lat: 39.9032, label: "Kuğulu Park kahve buluşması", color: "brand-gold", weight: 2 },
];
const KORDON: P[] = [[27.1286, 38.4189], [27.1305, 38.4232], [27.1342, 38.4326], [27.1380, 38.4372], [27.1431, 38.4372], [27.1452, 38.4292]];
const AREAS: MapShape[] = [
  { type: "circle", center: [27.1384, 38.4189], radius: 450, color: "brand-orange", label: "Festival alanı" },
  { type: "polygon", path: [[27.139, 38.4275], [27.1505, 38.4275], [27.1505, 38.4335], [27.139, 38.4335]], color: "brand-blue", dash: true, label: "Kültürpark" },
];
// heat: the events plus the crowd around them (a fixed pseudo-random spread)
let seed = 7;
const rnd = (): number => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const CROWD = EVENTS.flatMap((e) => Array.from({ length: (e.weight ?? 1) * 6 }, () => ({ lng: e.lng + (rnd() - 0.5) * 0.02, lat: e.lat + (rnd() - 0.5) * 0.016, weight: 0.6 + rnd() })));
const CITY: Record<string, { at: LngLat; zoom: number }> = { izmir: { at: [27.14, 38.43], zoom: 12.5 }, istanbul: { at: [29.0, 41.01], zoom: 12.5 }, turkey: { at: [35.2, 39.0], zoom: 5.4 } };

type V = { label: string; markers: boolean; cluster: boolean; heat: boolean; routes: boolean; shapes: boolean; draw: string; controls: string; interactive: boolean; motion: string };

export default function MapViewDemo(props: { values: V }) {
  let map: MapViewApi | undefined
  const center = signal<LngLat>(CITY.izmir!.at)
  const zoom = signal(CITY.izmir!.zoom)
  const picked = signal<string | number | null>(null)
  const drawn = signal<{ shapes: MapShape[]; markers: MapMarker[] }>({ shapes: [], markers: [] })
  const status = signal("Bir etkinliğe dokunun ya da sürükleyip yakınlaştırın.")
  const onDraw = (f: DrawFeature) => {
    const d = drawn()
    const g = f.geometry
    if (f.properties.tool === "marker" && g.type === "Point") drawn.set({ ...d, markers: [...d.markers, { id: `d${d.markers.length}`, lng: g.coordinates[0], lat: g.coordinates[1], label: "Yeni buluşma noktası", color: "brand-pink" }] })
    else if (f.properties.tool === "circle" && g.type === "Point") drawn.set({ ...d, shapes: [...d.shapes, { type: "circle", center: g.coordinates, radius: f.properties.radius ?? 100, color: "brand-pink" }] })
    else if (g.type === "LineString") drawn.set({ ...d, shapes: [...d.shapes, { type: "line", path: g.coordinates, color: "brand-pink", width: 3 }] })
    else if (g.type === "Polygon") drawn.set({ ...d, shapes: [...d.shapes, { type: "polygon", path: g.coordinates[0]!, color: "brand-pink" }] })
    status.set(f.properties.tool === "circle" ? `Daire çizildi: ${f.properties.radius} m yarıçap` : f.properties.tool === "marker" ? "İşaret kondu" : "Şekil çizildi")
  }
  const go = (k: string) => { const c = CITY[k]!; void map?.flyTo(c.at, c.zoom) }
  const motion = () => (props.values.motion === "off" ? false : props.values.motion === "calm" ? { fly: false, inertia: false } : true)
  return <div class="sc-col">
    <div class="sc-row">
      <Button size="sm" on:click={() => go("izmir")}>İzmir</Button>
      <Button size="sm" on:click={() => go("istanbul")}>İstanbul</Button>
      <Button size="sm" on:click={() => go("turkey")}>Tüm Türkiye</Button>
      <Button size="sm" variant="ghost" on:click={() => void map?.fitBounds(EVENTS.map((e) => [e.lng, e.lat] as LngLat), { padding: 56 })}>Bütün etkinlikler</Button>
      {() => (drawn().shapes.length || drawn().markers.length ? <Button size="sm" variant="ghost" on:click={() => drawn.set({ shapes: [], markers: [] })}>Çizimleri sil</Button> : null)}
    </div>
    <MapView label={props.values.label || "HADİ etkinlik haritası"} height={460}
      center={center()} setCenter={(c: LngLat) => center.set(c)} zoom={zoom()} setZoom={(z: number) => zoom.set(z)} minZoom={4} maxZoom={17}
      maxBounds={[[24.5, 34.5], [46, 43.5]]} renderTile={drawBasemap}
      markers={props.values.markers ? [...EVENTS, ...drawn().markers] : drawn().markers}
      cluster={props.values.cluster ? { radius: 56, maxZoom: 14 } : false}
      heat={props.values.heat ? { points: CROWD, radius: 26, max: 3 } : false}
      routes={props.values.routes ? [{ id: "kordon", path: KORDON, color: "brand-blue", width: 5, label: "Kordon yürüyüş rotası", moving: { duration: 9000 } }] : []}
      shapes={[...(props.values.shapes ? AREAS : []), ...drawn().shapes]}
      draw={props.values.draw === "none" ? false : props.values.draw as "polygon"} onDraw={onDraw}
      controls={props.values.controls === "all" ? ["zoom", "locate", "home"] : props.values.controls === "none" ? false : ["zoom"]}
      locate={async () => ({ lng: 27.1384, lat: 38.4250, accuracy: 120 })}
      interactive={props.values.interactive} motion={motion()}
      selected={picked()} setSelected={(v: string | number | null) => picked.set(v)}
      onMarkerSelect={(m: MapMarker) => status.set(`Seçildi: ${m.label}`)}
      api={(a: MapViewApi) => { map = a }} />
    <p class="m-muted">{() => `Merkez ${center()[1].toFixed(3)}, ${center()[0].toFixed(3)} · yakınlık ${zoom().toFixed(1)} · ${props.values.motion === "off" ? "hareket kapalı: uçuşlar ve dağılmalar anında" : "hareket açık: uçuş, damla, küme dağılması, rota çizimi"}`}</p>
    <p role="status">{status}</p>
  </div>
}
