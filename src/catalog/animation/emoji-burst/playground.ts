import { definePlayground } from "../../spec.ts";

interface Values { set: string; count: number; spread: number; distance: number }

export default definePlayground<Values>({
  stage: "center",
  options: [
    { key: "set", label: "Emojiler (emoji)", default: "love", prop: "emoji", options: [{ value: "party", label: "kutlama" }, { value: "love", label: "sevgi" }, { value: "stars", label: "yıldız" }],
      toCode: (v) => (v === "love" ? "{[\"❤️\", \"💖\", \"💕\"]}" : v === "stars" ? "{[\"⭐\", \"🌟\", \"🏆\"]}" : null),
      toProps: (v) => ({ emoji: v === "love" ? ["❤️", "💖", "💕"] : v === "stars" ? ["⭐", "🌟", "🏆"] : undefined, children: "🎁" }) },
    { key: "count", label: "Parça (count)", default: 14, min: 4, max: 40, step: 1, toCode: (v) => (v === 14 ? null : `{${v}}`) },
    { key: "spread", label: "Yelpaze (spread)", default: 120, min: 30, max: 360, step: 10, unit: "°", toCode: (v) => (v === 120 ? null : `{${v}}`) },
    { key: "distance", label: "Uzaklık (distance)", default: 110, min: 50, max: 220, step: 10, unit: "px", toCode: (v) => (v === 110 ? null : `{${v}}`) },
  ],
  code: { children: "<LikeButton />" },
});
