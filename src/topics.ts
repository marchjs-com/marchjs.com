// Section pages with one page per topic (/editors/terminal, /forms/select…): the overview at /<section> shows the
// topics as grouped cards, the side menu lists them under the section, Ctrl+K finds them. Titles, one-line
// descriptions and groups only (start-up needs the titles for the breadcrumb); each page module draws its topics.
// Each section's list is its own file (src/topics/<section>.ts): a section page loads only its own. A new section also
// gets its loader in wb-topics.ts (test/wb-topics.test.js checks it).
import type { Topic } from "./topics/types.ts";
import { TOPICS as editors } from "./topics/editors.ts";
import { TOPICS as forms } from "./topics/forms.ts";
import { TOPICS as data } from "./topics/data.ts";
import { TOPICS as bigData } from "./topics/big-data.ts";
import { TOPICS as feedback } from "./topics/feedback.ts";
import { TOPICS as navigation } from "./topics/navigation.ts";
import { TOPICS as social } from "./topics/social.ts";
import { TOPICS as layout } from "./topics/layout.ts";
import { TOPICS as buttons } from "./topics/buttons.ts";
import { TOPICS as text } from "./topics/text.ts";
import { TOPICS as overlays } from "./topics/overlays.ts";
import { TOPICS as themes } from "./topics/themes.ts";
import { TOPICS as overlay } from "./topics/overlay.ts";
import { TOPICS as player } from "./topics/player.ts";
import { TOPICS as studio } from "./topics/studio.ts";
import { TOPICS as video } from "./topics/video.ts";
import { TOPICS as mediaTools } from "./topics/media-tools.ts";
import { TOPICS as capture } from "./topics/capture.ts";
import { TOPICS as location } from "./topics/location.ts";
import { TOPICS as time } from "./topics/time.ts";
import { TOPICS as entry } from "./topics/entry.ts";
import { TOPICS as touch } from "./topics/touch.ts";
import { TOPICS as reading } from "./topics/reading.ts";
import { TOPICS as workspace } from "./topics/workspace.ts";
import { TOPICS as account } from "./topics/account.ts";
import { TOPICS as settings } from "./topics/settings.ts";
import { TOPICS as files } from "./topics/files.ts";
import { TOPICS as device } from "./topics/device.ts";
import { TOPICS as animated } from "./topics/animated.ts";
import { TOPICS as app } from "./topics/app.ts";
import { TOPICS as motion } from "./topics/motion.ts";
import { TOPICS as animation } from "./topics/animation.ts";
import { TOPICS as charts } from "./topics/charts.ts";
import { TOPICS as speed } from "./topics/speed.ts";
import { TOPICS as network } from "./topics/network.ts";
import { TOPICS as seo } from "./topics/seo.ts";
import { TOPICS as ideShell } from "./topics/ide-shell.ts";
import { TOPICS as language } from "./topics/language.ts";
import { TOPICS as managers } from "./topics/managers.ts";
import { TOPICS as managersData } from "./topics/managers-data.ts";
import { TOPICS as managersOps } from "./topics/managers-ops.ts";
import { TOPICS as managersA11y } from "./topics/managers-a11y.ts";
import { TOPICS as managersEnv } from "./topics/managers-env.ts";
import { TOPICS as web } from "./topics/web.ts";
import { TOPICS as sites, SITE_KINDS } from "./topics/sites.ts";

export type { Topic } from "./topics/types.ts";
export { SITE_KINDS };

export const HUBS: Record<string, readonly Topic[]> = {
  "/editors": editors,
  "/forms": forms,
  "/data": data,
  "/big-data": bigData,
  "/feedback": feedback,
  "/navigation": navigation,
  "/social": social,
  "/layout": layout,
  "/buttons": buttons,
  "/text": text,
  "/overlays": overlays,
  "/themes": themes,
  "/overlay": overlay,
  "/player": player,
  "/studio": studio,
  "/video": video,
  "/media-tools": mediaTools,
  "/capture": capture,
  "/motion": motion,
  "/animation": animation,
  "/charts": charts,
  "/location": location,
  "/time": time,
  "/entry": entry,
  "/touch": touch,
  "/reading": reading,
  "/workspace": workspace,
  "/account": account,
  "/settings": settings,
  "/files": files,
  "/device": device,
  "/animated": animated,
  "/app": app,
  "/speed": speed,
  "/network": network,
  "/seo": seo,
  "/ide-shell": ideShell,
  "/language": language,
  "/managers": managers,
  "/managers-data": managersData,
  "/managers-ops": managersOps,
  "/managers-a11y": managersA11y,
  "/managers-env": managersEnv,
  "/web": web,
  "/sites": sites,
};

/** Every topic as a sub page under its section (path, title, parent) for the routes, the breadcrumb and the menu. */
export const TOPIC_PAGES: { path: string; title: string; parent: string; desc: string; name?: string | undefined; added?: string | undefined }[] = [
  ...SITE_KINDS.map((k) => ({ path: `/sites/${k.slug}`, title: k.title, parent: "/sites", desc: k.desc })),
  ...Object.entries(HUBS).flatMap(([base, list]) => list.map((t) => ({ path: `${base}/${t.slug}`, title: t.title, parent: t.parent ?? base, desc: t.desc, name: t.name, added: t.added }))),
];
