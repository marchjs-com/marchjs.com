// The workbench's Parçalar tab: the Turkish title and one sentence of a component from its topic page. Loaded when that
// tab first opens, and only the sections its cards belong to (each src/topics/<section>.ts on its own): every section's
// tables together grew past the 25 KB part budget (4 Dec 2026).
import type { Topic } from "./topics/types.ts";

const LOAD: Record<string, () => Promise<{ TOPICS: readonly Topic[] }>> = {
  "/editors": () => import("./topics/editors.ts"),
  "/forms": () => import("./topics/forms.ts"),
  "/data": () => import("./topics/data.ts"),
  "/big-data": () => import("./topics/big-data.ts"),
  "/feedback": () => import("./topics/feedback.ts"),
  "/navigation": () => import("./topics/navigation.ts"),
  "/social": () => import("./topics/social.ts"),
  "/layout": () => import("./topics/layout.ts"),
  "/buttons": () => import("./topics/buttons.ts"),
  "/text": () => import("./topics/text.ts"),
  "/overlays": () => import("./topics/overlays.ts"),
  "/themes": () => import("./topics/themes.ts"),
  "/overlay": () => import("./topics/overlay.ts"),
  "/player": () => import("./topics/player.ts"),
  "/studio": () => import("./topics/studio.ts"),
  "/video": () => import("./topics/video.ts"),
  "/capture": () => import("./topics/capture.ts"),
  "/media-tools": () => import("./topics/media-tools.ts"),
  "/motion": () => import("./topics/motion.ts"),
  "/animation": () => import("./topics/animation.ts"),
  "/charts": () => import("./topics/charts.ts"),
  "/location": () => import("./topics/location.ts"),
  "/time": () => import("./topics/time.ts"),
  "/entry": () => import("./topics/entry.ts"),
  "/touch": () => import("./topics/touch.ts"),
  "/reading": () => import("./topics/reading.ts"),
  "/workspace": () => import("./topics/workspace.ts"),
  "/account": () => import("./topics/account.ts"),
  "/settings": () => import("./topics/settings.ts"),
  "/files": () => import("./topics/files.ts"),
  "/device": () => import("./topics/device.ts"),
  "/animated": () => import("./topics/animated.ts"),
  "/app": () => import("./topics/app.ts"),
  "/speed": () => import("./topics/speed.ts"),
  "/network": () => import("./topics/network.ts"),
  "/seo": () => import("./topics/seo.ts"),
  "/ide-shell": () => import("./topics/ide-shell.ts"),
  "/language": () => import("./topics/language.ts"),
  "/managers": () => import("./topics/managers.ts"),
  "/managers-data": () => import("./topics/managers-data.ts"),
  "/managers-ops": () => import("./topics/managers-ops.ts"),
  "/managers-a11y": () => import("./topics/managers-a11y.ts"),
  "/managers-env": () => import("./topics/managers-env.ts"),
  "/web": () => import("./topics/web.ts"),
  "/sites": () => import("./topics/sites.ts"),
};

/** The topic lookup for the cards on showcase pages `ws` ("/<hub>/<slug>"): loads those sections' tables only. */
export async function topicsFor(ws: readonly (string | undefined)[]): Promise<(w: string | undefined, n: string) => Topic | undefined> {
  const hubs = [...new Set(ws.map((w) => `/${(w ?? "").split("/")[1] ?? ""}`))].filter((h) => LOAD[h]);
  const lists = new Map(await Promise.all(hubs.map(async (h) => [h, (await LOAD[h]!()).TOPICS] as const)));
  return (w, n) => {
    const [, hub, slug] = (w ?? "").split("/");
    return lists.get(`/${hub ?? ""}`)?.find((t) => t.slug === slug && (!t.name || t.name === n));
  };
}
