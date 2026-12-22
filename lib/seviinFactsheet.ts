// Seviin factsheet (data/reel-factsheets/seviin-spinning-2026.csv), read through the shared US-layout
// adapter. Prices are the sheet's own until a shop-checked prices sidecar is added.

import { loadSheetFactsheet, type SheetBrandConfig } from "@/lib/sheetFactsheet";
import type { Row } from "@/lib/reelFactsheet";

/**
 * The Veltrix 2000–3000 gear ratio is written "5:1:1"; read it as 5.1:1. The GF rows all carry the status
 * "2500 variant currently out of stock": move that note onto the 2500 row alone.
 */
function fix(r: Row): Row {
  let out = r.Gear_Ratio === "5:1:1" ? { ...r, Gear_Ratio: "5.1:1" } : r;
  if (/2500 variant currently out of stock/.test(out["2026_Status"])) {
    out = { ...out, "2026_Status": "Active" };
    if (/^GFS2500\b/.test(out.Model)) out = { ...out, Model: `${out.Model} (Out of stock)` };
  }
  return out;
}

export const SEVIIN: SheetBrandConfig = {
  brand: "Seviin",
  fix,
  // "GFS750 (750 Ultralight)" → "750".
  model: (r) => r.Model.match(/\((\d{3,4})/)?.[1] ?? r.Model,
  series: {
    "23 GX Spinning": {
      name: "23 GX",
      category: "General / Bass",
      body: "Carbon fibre / polymer body and sideplate",
      rotor: "Carbon fibre / polymer",
      tech: ["Precision-hobbed hard brass pinion", "Die-cast helical drive gear"],
    },
    "23 GS Spinning": {
      name: "23 GS",
      category: "General / Bass",
      body: "Carbon fibre / polymer body and sideplate",
      rotor: "Carbon fibre / polymer",
      tech: ["Precision-hobbed hard brass pinion", "Die-cast helical drive gear"],
    },
    "23 GW Saltwater Spinning": {
      name: "23 GW",
      category: "Inshore / Light Salt",
      body: "Die-cast aluminium body and sideplate",
      rotor: "Carbon polymer (2500–4000), die-cast aluminium (5000–6000)",
      water: "IPX5",
      tech: ["Hard brass pinion", "Die-cast drive gear"],
    },
    "26 GF Color Rush Spinning": {
      name: "26 GF Color Rush",
      category: "General / Bass",
      body: "Carbon-fibre-infused polymer body and sideplate",
      rotor: "Carbon-fibre-infused polymer",
      tech: ["TruTorque gears", "Hard brass pinion", "Die-cast helical drive gear"],
    },
    "24 GF Spinning": {
      name: "24 GF",
      category: "General / Bass",
      body: "Carbon fibre / polymer body and sideplate",
      rotor: "Carbon fibre / polymer",
      tech: ["Precision-hobbed hard brass pinion", "Die-cast helical drive gear"],
    },
    "26 Nautrex Saltwater Spinning": {
      name: "26 Nautrex",
      category: "Inshore / Light Salt",
      body: "Graphite polymer body",
      rotor: "Graphite polymer (ported)",
      tech: ["TruTorque precision gearing", "Oversized EVA power knob"],
    },
    "27 Veltrix Spinning": {
      name: "27 Veltrix",
      category: "General / Bass",
      body: "Long-strand carbon body and sideplate",
      rotor: "Long-strand carbon",
      tech: ["TruTorque machined aluminium drive gear", "Hard brass pinion", "One-piece carbon fibre handle"],
    },
  },
};

export const loadSeviinFactsheet = (file: string) => loadSheetFactsheet(file, SEVIIN);
