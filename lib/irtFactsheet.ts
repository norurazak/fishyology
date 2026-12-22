// IRT Reels factsheet (data/reel-factsheets/irt-spinning-2026.csv), read through the shared US-layout
// adapter. Prices are the sheet's own until a shop-checked prices sidecar is added. IRT lists total
// bearing counts only (no "+1" split), rates braid only, and publishes no body or gear materials beyond a
// stainless pinion on the 200 and 300s.

import { loadSheetFactsheet, type SheetBrandConfig } from "@/lib/sheetFactsheet";
import type { Row } from "@/lib/reelFactsheet";

/** Standard and Limited Edition finishes become two models; single-model series take their size; the
 * clearance reels keep a short name. */
function model(r: Row): string {
  if (/Limited Edition/.test(r.Model)) return "Limited Edition";
  if (/Standard Colors/.test(r.Model)) return "Standard";
  if (/Power Grip/.test(r.Model)) return "300 Power Grip";
  if (/Hunter/.test(r.Model)) return "400 The Hunter";
  return r.Model.replace(/^IRT\s+/, "").replace(/\s*Dual Drag$/, " DD");
}

const pinion = ["Stainless steel pinion"];

export const IRT: SheetBrandConfig = {
  brand: "IRT",
  model,
  series: {
    "IRT 100": { name: "IRT 100", category: "Inshore / Light Salt" },
    "IRT 100XL": { name: "IRT 100XL", category: "Inshore / Light Salt" },
    "IRT 200": { name: "IRT 200", category: "Inshore / Light Salt", tech: pinion },
    "IRT 300UL": { name: "IRT 300UL", category: "Inshore / Light Salt", tech: pinion },
    "IRT 300XL": { name: "IRT 300XL", category: "Inshore / Surf", tech: pinion },
    "IRT 400 DD": { name: "IRT 400 DD", category: "Surf / Inshore", tech: ["Dual drag"] },
    "IRT 500 DD": { name: "IRT 500 DD", category: "Surf / Inshore", tech: ["Dual drag"] },
    "IRT 600 DD": { name: "IRT 600 DD", category: "Large SW / Surf", tech: ["Dual drag"] },
    "IRT 700 DD": { name: "IRT 700 DD", category: "Large SW / Surf", tech: ["Dual drag"] },
    "IRT 800 DD": { name: "IRT 800 DD", category: "Large SW / Surf", tech: ["Dual drag"] },
    "Reel Deals (Single Drag 300/400)": { name: "IRT Reel Deals (clearance)", category: "Inshore / Surf", tech: ["Single drag"] },
  },
};

export const loadIrtFactsheet = (file: string) => loadSheetFactsheet(file, IRT);
