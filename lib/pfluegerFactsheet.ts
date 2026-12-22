// Adapter for the Pflueger factsheet (data/reel-factsheets/pflueger-spinning-2026.csv).
// Every row is a Pflueger USA listing in imperial units: drag in lb and line capacity as
// "yards @ lb test" for several line sizes. Pflueger publishes no weights or retrieve rates. Materials
// come as one sentence per series, so body, rotor, sealing and tech are set in the SERIES config below
// from that sentence. Every series carries a Malaysian reference price. The President 2 Pack is two
// President reels sold as a bundle, so it is left out: its pack price would read as a reel price.

import { readPrices, readRows, seriesFromRows, type Row } from "@/lib/reelFactsheet";
import { FX, type FactsheetSeries } from "@/lib/reelFactsheetTypes";

interface SeriesConfig {
  name: string;
  category: string;
  body: string;
  rotor: string;
  water: string;
  tech: string[];
}

/** Factsheet series name → the guide's series, in tier order (flagship first): the order the guide lists them in. */
const SERIES: Record<string, SeriesConfig> = {
  "16 Patriarch® Spinning Reel": {
    name: "16 Patriarch",
    category: "General / Bass",
    body: "Magnesium body",
    rotor: "",
    water: "Sealed carbon fibre drag",
    tech: ["Titanium main shaft", "Machined aluminium main gear", "Skeletonised braid-ready spool", "Carbon handle", "XCR bearings", "Total Line Control"],
  },
  "26 Supreme® XT Spinning Reel (2026 Gen)": {
    name: "26 Supreme XT",
    category: "General / Bass",
    body: "Magnesium body",
    rotor: "Carbon",
    water: "Sealed carbon drag",
    tech: ["Machined aluminium main gear", "Machined aluminium braid-ready spool", "Carbon handle", "Slow oscillation"],
  },
  "23 Supreme® XT Spinning Reel (Prior Gen)": {
    name: "23 Supreme XT",
    category: "General / Bass",
    body: "Magnesium body",
    rotor: "Carbon",
    water: "Sealed carbon drag",
    tech: ["Machined aluminium main gear", "Machined aluminium braid-ready spool", "Carbon handle", "Slow oscillation"],
  },
  "26 Supreme® Spinning Reel (2026 Gen)": {
    name: "26 Supreme",
    category: "General / Bass",
    body: "Magnesium body",
    rotor: "Carbon",
    water: "Sealed drag",
    tech: ["Machined aluminium main gear", "Machined aluminium braid-ready spool", "Aluminium handle", "Slow oscillation"],
  },
  "23 Supreme® Spinning Reel (Prior Gen)": {
    name: "23 Supreme",
    category: "General / Bass",
    body: "Magnesium body",
    rotor: "Carbon",
    water: "Sealed drag",
    tech: ["Machined aluminium main gear", "Machined aluminium braid-ready spool", "Aluminium handle", "Slow oscillation"],
  },
  "24 President® XT Spinning Reel": {
    name: "24 President XT",
    category: "General / Bass",
    body: "Carbon body",
    rotor: "",
    water: "",
    tech: ["Machined aluminium main gear", "Aluminium main shaft", "Machined aluminium braid-ready spool", "Cork knob", "Slow oscillation", "Total Line Control"],
  },
  "24 President® Spinning Reel": {
    name: "24 President",
    category: "General / Trout",
    body: "Graphite body",
    rotor: "Graphite",
    water: "",
    tech: ["Aluminium braid-ready spool", "Aluminium handle", "Slow oscillation", "Total Line Control"],
  },
  "24 President® LE Spinning Reel (Ladies Edition)": {
    name: "24 President LE",
    category: "General / Trout",
    body: "Graphite body",
    rotor: "Graphite",
    water: "",
    tech: ["Aluminium braid-ready spool", "Aluminium handle", "Slow oscillation", "Total Line Control"],
  },
  "26 Trion® Spinning Reel": {
    name: "26 Trion",
    category: "Entry / General",
    body: "Graphite body",
    rotor: "Graphite",
    water: "",
    tech: ["Aluminium braid-ready spool", "Aluminium handle", "Slow oscillation", "Total Line Control"],
  },
  "26 Monarch Spinning Reel": {
    name: "26 Monarch",
    category: "Entry / General",
    body: "Graphite body",
    rotor: "Graphite",
    water: "",
    tech: ["Aluminium braid-ready spool", "Graphite handle", "Slow oscillation", "Total Line Control"],
  },
  "17 Monarch Ice Spinning Reel": {
    name: "17 Monarch Ice",
    category: "Ice / Entry",
    body: "Graphite body",
    rotor: "Graphite",
    water: "",
    tech: ["Thick aluminium bail wire"],
  },
};

/** Bundles of reels already listed on their own. */
const SKIP = /2 Pack/;

const LB_PER_KG = 2.20462;
const M_PER_YD = 0.9144;

/** "8 lb" → "3.6" (kg to one decimal). */
function dragKg(raw: string): string {
  const lb = raw.match(/([\d.]+)\s*lb/)?.[1];
  return lb ? (Math.round((parseFloat(lb) / LB_PER_KG) * 10) / 10).toString() : "";
}

/** "230 yd @ 2 lb; 110 yd @ 4 lb" → "2lb-210m, 4lb-101m". */
function lineText(raw: string): string {
  return raw
    .split(";")
    .map((seg) => seg.match(/([\d.]+)\s*yd\s*@\s*([\d.]+)\s*lb/))
    .filter((m): m is RegExpMatchArray => m != null)
    .map((m) => `${m[2]}lb-${Math.round(parseFloat(m[1]) * M_PER_YD)}m`)
    .join(", ");
}

/**
 * "RM415 ~ RM600 (MY Ref)" → "RM415 ~ RM600", or "" when the band can't be right: some series carry a
 * band copied from a cheaper reel (the US$279.95 Patriarch at RM415–600). A band whose top converts to
 * under 60% of the US price is dropped rather than shown.
 */
function rmText(r: Row): string {
  const band = r.Malaysia_Est_Retail_RM.replace(/\s*\(MY Ref\)$/, "");
  const top = Math.max(...[...band.matchAll(/RM\s?([\d,]+)/g)].map((m) => parseFloat(m[1].replace(/,/g, ""))));
  const usd = parseFloat(r.MSRP_USD.match(/\$([\d.]+)/)?.[1] ?? "");
  if (!isFinite(top) || !isFinite(usd)) return "";
  return top / FX.myrPerUsd < 0.6 * usd ? "" : band;
}

function statusOf(r: Row): string {
  const s = r["2026_Status"];
  if (/NEW/.test(s) && r.Release_Year === "2026") return "NEW 2026";
  if (/Prior Gen/.test(s)) return "Prior generation, still sold";
  return "Active";
}

export function pfluegerSeriesName(raw: string): string {
  const cfg = SERIES[raw];
  if (!cfg) throw new Error(`Pflueger factsheet: no SERIES entry for "${raw}"`);
  return cfg.name;
}

function normalise(rows: Row[]): Row[] {
  const order = Object.values(SERIES).map((c) => c.name);
  return rows
    .filter((r) => !SKIP.test(r.Series))
    .map((r) => {
      const cfg = SERIES[r.Series];
      if (!cfg) throw new Error(`Pflueger factsheet: no SERIES entry for "${r.Series}"`);
      return {
        // Every series is a Pflueger USA model that Pure Fishing also sells in Malaysia.
        Market_Availability: `MY (${statusOf(r)})`,
        Category: cfg.category,
        Series: cfg.name,
        Model: r.Model.match(/(\d{2})\s*$/)?.[1] ?? r.Model,
        Gear_Ratio: r.Gear_Ratio.replace(/:1$/, ""),
        Practical_Drag_kg: "",
        Max_Drag_kg: dragKg(r.Max_Drag),
        Weight_g: "",
        Spool_Dia_mm: "",
        Spool_Stroke_mm: "",
        Nylon_Line: lineText(r.Mono_Fluoro_Line),
        Fluoro_Line: "",
        PE_Braided: lineText(r.PE_Braid_Line),
        Max_Retrieve_cm: "",
        Handle_mm: "",
        Bearings_BB_RB: r.Bearings_BB_RB,
        Body_Material: cfg.body,
        Rotor_Material: cfg.rotor,
        Gear_Drag_Tech: cfg.tech.join("; "),
        Waterproofing: cfg.water,
        JDM_Code: "",
        JDM_MSRP_JPY: "",
        Malaysia_Est_Retail_RM: rmText(r),
        Source_URL: r.Source_URL,
      };
    })
    .sort((a, b) => order.indexOf(a.Series) - order.indexOf(b.Series) || parseInt(a.Model) - parseInt(b.Model));
}

export function loadPfluegerFactsheet(file: string): FactsheetSeries[] {
  return seriesFromRows(normalise(readRows(file)), readPrices(file));
}
