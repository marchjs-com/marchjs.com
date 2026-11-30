// The topics of /network (one page each, /network/<slug>): titles, one-line descriptions, groups. The section page loads
// only this file; src/topics.ts gathers every section for the menu, MarchIDE and the start-up titles.
import type { Topic } from "./types.ts";

// /network is one page now (its sections are anchors on it): no topic pages. The section stays a hub so the old
// /network/<slug> addresses still reach the page, which opens at their section.
export const TOPICS: readonly Topic[] = [];
