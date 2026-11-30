// The topics of /language (one page each, /language/<slug>): titles, one-line descriptions, groups. The section page loads
// only this file; src/topics.ts gathers every section for the menu, MarchIDE and the start-up titles.
import type { Topic } from "./types.ts";

// /language is one page now (its sections are anchors on it): no topic pages. The section stays a hub so the old
// /language/<slug> addresses still reach the page, which opens at their section.
export const TOPICS: readonly Topic[] = [];
