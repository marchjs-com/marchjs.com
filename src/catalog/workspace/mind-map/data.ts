// Sample mind map of the MindMap card (playground.ts gives it to MarchIDE's bare component too).
import type { MindNode } from "march/components/workspace/mind-map";

export const TRIP: MindNode = { id: "trip", text: "Kapadokya hafta sonu", children: [
  { id: "go", text: "Ulaşım", children: [{ id: "bus", text: "Gece otobüsü" }, { id: "car", text: "Araç kiralama" }] },
  { id: "stay", text: "Konaklama", children: [{ id: "cave", text: "Mağara otel" }] },
  { id: "see", text: "Görülecekler", children: [{ id: "balloon", text: "Balon turu" }, { id: "valley", text: "Güvercinlik Vadisi" }, { id: "museum", text: "Açık Hava Müzesi" }] },
  { id: "money", text: "Bütçe", collapsed: true, children: [{ id: "ticket", text: "Bilet" }, { id: "food", text: "Yemek" }] },
  { id: "pack", text: "Bavul", children: [{ id: "coat", text: "Kalın mont" }, { id: "shoes", text: "Yürüyüş ayakkabısı" }] },
] };
