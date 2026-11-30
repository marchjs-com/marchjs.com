// The topics of /seo (one page each, /seo/<slug>): titles, one-line descriptions, groups. The section page loads
// only this file; src/topics.ts gathers every section for the menu, MarchIDE and the start-up titles.
import type { Topic } from "./types.ts";

// /seo is one page now (its sections are anchors on it): no topic pages. The section stays a hub so the old
// /seo/<slug> addresses still reach the page, which opens at their section.
export const TOPICS: readonly Topic[] = [];
