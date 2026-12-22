// Adapter for the Penn factsheet (data/reel-factsheets/penn-spinning-2026.csv).
// Its layout differs from the Shimano one the shared loader reads, and it mixes two sources: Penn
// Japan rows (metric, yen list price, JAN code) and Penn USA rows (drag in lb, line in lb and yards, no
// weight). Some series appear in both, with different sizes. Materials are one sentence per row and
// are worded differently by each source, so they are written out once per series here. This turns
// each row into the Shimano layout, sorts each series by size, then hands the rows to seriesFromRows.

import { readPrices, readRows, seriesFromRows, type Row } from "@/lib/reelFactsheet";
import type { FactsheetSeries } from "@/lib/reelFactsheetTypes";

interface SeriesConfig {
  category: string;
  body: string;
  rotor: string;
  tech: string;
  water: string;
}

const SPINFISHER = {
  body: "Full metal (aluminium alloy) body and sideplate",
  rotor: "Carbon-reinforced resin to 5500; aluminium alloy from 6500",
  water: "IPX5 sealed body and spool",
};

/** Factsheet Series value → category and materials, from the factsheet's own materials text. */
const SERIES: Record<string, SeriesConfig> = {
  "22 Authority": {
    category: "Large SW",
    body: "Full metal body and sideplate",
    rotor: "Full metal",
    tech: "CNC stainless steel main and pinion gears; Slammer Dura-Drag",
    water: "IPX8 sealed body and spool",
  },
  "22 Slammer IV DX": {
    category: "Large SW",
    body: "Full metal body and sideplate",
    rotor: "Full metal",
    tech: "CNC stainless steel main and pinion gears; Slammer Dura-Drag",
    water: "IPX6 sealed body and spool",
  },
  "21 Slammer IV": {
    category: "Large SW",
    body: "Full metal body and sideplate",
    rotor: "Full metal (graphite on the 2500 and 2500HS)",
    tech: "CNC brass main gear; Slammer Dura-Drag (HT-100 on the 2500 and 2500HS)",
    water: "IPX6 sealed body and spool",
  },
  "23 Spinfisher VII": {
    category: "Large SW / Surf",
    ...SPINFISHER,
    tech: "CNC brass main gear; HT-100 carbon drag in a sealed spool; aluminium spool; bail-less BLS models",
  },
  "23 Spinfisher VII Live Liner": {
    category: "Live Liner / Inshore",
    ...SPINFISHER,
    tech: "Live Liner free-spool; CNC Gear; HT-100 carbon drag in a sealed spool",
  },
  "23 Spinfisher VII Long Cast": {
    category: "Surf",
    ...SPINFISHER,
    tech: "Long Cast spool; CNC Gear; HT-100 carbon drag in a sealed spool",
  },
  "20 Clash II": {
    category: "Inshore / Light Salt",
    body: "Not listed",
    rotor: "Not listed",
    tech: "CNC Gear; HT-100 carbon drag; Clutch Armor; Leveline slow oscillation",
    water: "Hydrophobic line roller bearing",
  },
  "24 Battle IV": {
    category: "General / Inshore",
    body: "Full metal (aluminium alloy) body and sideplate",
    rotor: "Graphite",
    tech: "CNC Gear (aluminium on the Japanese 2500–4000, brass on the 4000HS); HT-100 carbon drag; aluminium spool",
    water: "Hydro Armor sealing",
  },
  "26 Fierce V": {
    category: "General / Inshore",
    body: "Full metal body and sideplate",
    rotor: "Not listed",
    tech: "CNC Gear; HT-100 carbon drag",
    water: "4 sealed stainless bearings",
  },
  "26 Fierce V Live Liner": {
    category: "Live Liner / Inshore",
    body: "Full metal body and sideplate",
    rotor: "Not listed",
    tech: "Live Liner free-spool; CNC Gear; HT-100 carbon drag",
    water: "4 sealed stainless bearings",
  },
  "25 Pursuit V": {
    category: "Entry / Inshore",
    body: "Corrosion-resistant graphite",
    rotor: "Not listed",
    tech: "HT-100 drag; braid-ready spool; line clip",
    water: "4 sealed stainless bearings",
  },
  "23 Wrath II": {
    category: "Entry",
    body: "Lightweight corrosion-resistant body (material not listed)",
    rotor: "Not listed",
    tech: "Machined, anodised aluminium spool; instant anti-reverse",
    water: "Shielded stainless bearings",
  },
};

const LB_PER_KG = 2.20462;
const M_PER_YD = 0.9144;

/** "9kg" → "9"; "20lb" → "9.1". */
function dragKg(raw: string): string {
  const kg = raw.match(/([\d.]+)\s*kg/)?.[1];
  if (kg) return kg;
  const lb = raw.match(/([\d.]+)\s*lb/)?.[1];
  return lb ? (Math.round((parseFloat(lb) / LB_PER_KG) * 10) / 10).toString() : "";
}

const numeric = (raw: string) => (/^\d+(\.\d+)?$/.test(raw) ? raw : "");

/**
 * Line capacity as "size-metres" items, from either source:
 * "0.285(3)-150" → "No.3-150m", "0.31~180" → "0.31mm-180m", "6lb~255yd" → "6lb-233m",
 * and in the braid column "1.2~300" or "PE1.2号-300m" → "PE1.2-300m".
 */
function lineText(raw: string, braid: boolean): string {
  return raw
    .split(",")
    .map((seg) => seg.trim())
    .map((seg) => {
      const lbYd = seg.match(/^([\d.]+)lb\s*~\s*(\d+)yd/);
      if (lbYd) return `${lbYd[1]}lb-${Math.round(parseInt(lbYd[2], 10) * M_PER_YD)}m`;
      const go = seg.match(/^[\d.]+\(([\d.]+)\)\s*-\s*(\d+)/);
      if (go) return `No.${go[1]}-${go[2]}m`;
      const pe = seg.match(/^PE\s?([\d.]+)号?\s*[-~]\s*(\d+)/);
      if (pe) return `PE${pe[1]}-${pe[2]}m`;
      const plain = seg.match(/^([\d.]+)\s*~\s*(\d+)/);
      if (plain) return braid ? `PE${plain[1]}-${plain[2]}m` : `${plain[1]}mm-${plain[2]}m`;
      return "";
    })
    .filter(Boolean)
    .join(", ");
}

/** "Spinfisher VII Live Liner 2500LL" → "2500LL": the size code at the end of the model name. */
function modelCode(raw: string): string {
  const code = raw.match(/(\d{3,5}[A-Z]*)$/)?.[1];
  if (!code) throw new Error(`Penn factsheet: no size code in model "${raw}"`);
  return code;
}

/** "JDM & Global/MY" → sold in both; "JDM Only" → Japan; "Global & MY" → international only. */
function marketText(raw: string): string {
  const jdm = /JDM/.test(raw);
  const my = /MY/.test(raw) && !/JDM Only/.test(raw);
  return jdm && my ? "JDM & MY" : jdm ? "JDM Only" : "MY";
}

/** "031324059740 / 1649395 (SLAIV2500)" → the JAN; Penn USA's "1563146 / ATH2500" has none. */
const janOf = (raw: string) => raw.split(" / ")[0].match(/^\d{11,13}$/)?.[0] ?? "";

function normalise(rows: Row[]): Row[] {
  // Lineup order is the config's order (flagship first), not the factsheet's row order.
  const order = Object.keys(SERIES);
  const sizeOf = (r: Row) => parseInt(modelCode(r.Model), 10);
  const sorted = [...rows].sort(
    (a, b) => order.indexOf(a.Series) - order.indexOf(b.Series) || sizeOf(a) - sizeOf(b) || a.Model.localeCompare(b.Model)
  );
  return sorted.map((r) => {
    const cfg = SERIES[r.Series];
    if (!cfg) throw new Error(`Penn factsheet: no config for series "${r.Series}"`);
    const status = r.Release_Year === "2026" ? "NEW 2026" : "Active";
    return {
      Market_Availability: `${marketText(r.Market_Availability)} (${status})`,
      Category: cfg.category,
      Series: r.Series,
      Model: modelCode(r.Model),
      Gear_Ratio: r.Gear_Ratio.replace(/:1$/, ""),
      Practical_Drag_kg: "",
      Max_Drag_kg: dragKg(r.Max_Drag),
      Weight_g: numeric(r.Weight_g),
      Spool_Dia_mm: "",
      Spool_Stroke_mm: "",
      Nylon_Line: lineText(r.Mono_Fluoro_Line, false),
      Fluoro_Line: "",
      PE_Braided: lineText(r.PE_Braid_Line, true),
      Max_Retrieve_cm: numeric(r.Retrieve_cm),
      Handle_mm: "",
      Bearings_BB_RB: r.Bearings_BB_RB,
      Body_Material: cfg.body,
      Rotor_Material: cfg.rotor,
      Gear_Drag_Tech: cfg.tech,
      Waterproofing: cfg.water,
      JDM_Code: janOf(r.JAN_or_SKU),
      JDM_MSRP_JPY: numeric(r.JDM_MSRP_JPY),
      // "RM300 ~ RM400 (Fierce IV/V Ref)": the note says the estimate covers both generations; drop it.
      Malaysia_Est_Retail_RM: /RM\s?\d/.test(r.Malaysia_Est_Retail_RM) ? r.Malaysia_Est_Retail_RM.replace(/\s*\([^)]*Ref\)$/, "") : "",
      Source_URL: r.Source_URL,
    };
  });
}

export function loadPennFactsheet(file: string): FactsheetSeries[] {
  return seriesFromRows(normalise(readRows(file)), readPrices(file));
}
