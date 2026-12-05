// Sample family of the FamilyTree card (playground.ts gives it to MarchIDE's bare component too).
import type { FamilyPerson } from "march/components/workspace/family-tree";

export const KAYA: FamilyPerson = { id: "ali", name: "Ali Kaya", born: 1938, died: 2011, partners: [{ id: "ayse", name: "Ayşe Kaya", born: 1942 }], children: [
  { id: "mehmet", name: "Mehmet Kaya", born: 1964, color: "cat-2", partners: [{ id: "zeynep", name: "Zeynep Kaya", born: 1967 }], children: [
    { id: "can", name: "Can Kaya", born: 1992 },
    { id: "elif", name: "Elif Aydın", born: 1995, partners: [{ id: "emre", name: "Emre Aydın", born: 1993 }], children: [{ id: "defne", name: "Defne Aydın", born: 2022 }] },
  ] },
  { id: "fatma", name: "Fatma Şen", born: 1969, color: "cat-5", partners: [{ id: "hasan", name: "Hasan Şen", born: 1965, died: 2020 }], children: [{ id: "selin", name: "Selin Şen", born: 1998 }] },
] };
