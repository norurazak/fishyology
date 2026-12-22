// Toadfish factsheet (data/reel-factsheets/toadfish-spinning-2026.csv), read through the shared US-layout
// adapter. Prices are the sheet's own until a shop-checked prices sidecar is added.

import { loadSheetFactsheet, type SheetBrandConfig } from "@/lib/sheetFactsheet";
import type { Row } from "@/lib/reelFactsheet";

/**
 * The Nearshore/Offshore rows have line capacity with pound and yard swapped ("225lb~12yd" for 12lb on
 * 225yd), and the 6000's retrieve repeats the 5000's "(86.8cm)". Swap the pairs back; the retrieve is read
 * from the inches figure, so the stray cm figure is ignored.
 */
function fix(r: Row): Row {
  if (!/Nearshore/.test(r.Series)) return r;
  const swap = (s: string) => s.replace(/([\d.]+)lb~([\d.]+)yd/g, "$2lb~$1yd");
  return { ...r, Mono_Fluoro_Line: swap(r.Mono_Fluoro_Line), PE_Braid_Line: swap(r.PE_Braid_Line) };
}

export const TOADFISH: SheetBrandConfig = {
  brand: "Toadfish",
  fix,
  model: (r) => r.Model.match(/\d{4}/)?.[0] ?? r.Model,
  series: {
    "22 Carbon Elite Nearshore/Offshore Spinning Reels": {
      name: "22 Carbon Elite Nearshore/Offshore",
      category: "Inshore / Large SW",
      body: "Aluminium body",
      rotor: "Carbon",
      water: "Sealed carbon drag, sealed bearings",
      tech: ["Sealed carbon drag", "Carbon fibre handle with power knob"],
    },
    "25 Carbon Elite II Spinning Reels": {
      name: "25 Carbon Elite II",
      category: "Inshore / Light Salt",
      body: "Carbon body",
      rotor: "Carbon",
      water: "Triple-carbon sealed drag, sealed bearings",
      tech: ["Machined aluminium main gear", "Triple-carbon sealed drag", "CNC aluminium handle with carbon inlay"],
    },
    "26 Stono Inshore Reel": {
      name: "26 Stono",
      category: "Inshore / Light Salt",
      body: "Carbon fibre body",
      rotor: "Carbon fibre",
      water: "Sealed carbon-washer drag, sealed handle and bearings",
      tech: ["Carbon-washer sealed drag", "Cork handle knob"],
    },
  },
};

export const loadToadfishFactsheet = (file: string) => loadSheetFactsheet(file, TOADFISH);
