// Sample company of the OrgChart card (playground.ts gives the same data to MarchIDE's bare component).
import type { OrgPerson } from "march/components/workspace/org-chart";

export const SMALL: OrgPerson = { id: "ada", name: "Ada Yılmaz", title: "Genel Müdür", reports: [
  { id: "burak", name: "Burak Kaya", title: "Teknoloji Direktörü", color: "cat-2", reports: [
    { id: "can", name: "Can Demir", title: "Ön yüz geliştirici", team: "Web" },
    { id: "deniz", name: "Deniz Ak", title: "Test mühendisi", team: "Kalite" },
  ] },
  { id: "ece", name: "Ece Tan", title: "Finans Direktörü", color: "cat-4", reports: [{ id: "fatih", name: "Fatih Er", title: "Muhasebe uzmanı" }] },
] };

export const BIG: OrgPerson = { id: "ada", name: "Ada Yılmaz", title: "Genel Müdür", reports: [
  { id: "burak", name: "Burak Kaya", title: "Teknoloji Direktörü", color: "cat-2", reports: [
    { id: "can", name: "Can Demir", title: "Web ekip lideri", team: "Web", reports: [
      { id: "gul", name: "Gül Şen", title: "Ön yüz geliştirici", team: "Web" },
      { id: "hakan", name: "Hakan Öz", title: "Tasarımcı", team: "Web" },
    ] },
    { id: "deniz", name: "Deniz Ak", title: "Mobil ekip lideri", team: "Mobil", reports: [{ id: "irem", name: "İrem Ay", title: "iOS geliştirici", team: "Mobil" }] },
    { id: "jale", name: "Jale Koç", title: "Test mühendisi", team: "Kalite" },
  ] },
  { id: "ece", name: "Ece Tan", title: "Finans Direktörü", color: "cat-4", reports: [
    { id: "fatih", name: "Fatih Er", title: "Muhasebe uzmanı" },
    { id: "kerem", name: "Kerem Uçar", title: "Bütçe analisti" },
  ] },
  { id: "leyla", name: "Leyla Arslan", title: "İnsan Kaynakları", color: "cat-6", reports: [{ id: "murat", name: "Murat Çelik", title: "İşe alım uzmanı" }] },
] };

/** A copy of the tree with person `id` moved under manager `to`. */
export function moveUnder(tree: OrgPerson, id: string, to: string): OrgPerson {
  let moved: OrgPerson | undefined;
  const take = (p: OrgPerson): OrgPerson => ({ ...p, reports: (p.reports ?? []).filter((r) => { if (r.id === id) { moved = r; return false; } return true; }).map(take) });
  const rest = take(tree);
  if (!moved) return tree;
  const put = (p: OrgPerson): OrgPerson => (p.id === to ? { ...p, reports: [...(p.reports ?? []), moved as OrgPerson] } : { ...p, reports: (p.reports ?? []).map(put) });
  return put(rest);
}
