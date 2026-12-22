// Adapter for the Van Staal factsheet (data/reel-factsheets/van-staal-spinning-2026.csv).
// Every row is a Van Staal USA listing in imperial units. The factsheet has one row per colour and hand
// (black or silver; a "51", "151" or "201" code is the right-hand version), so rows are folded into one
// model per series and size. Van Staal publishes no weights, retrieve rates or bearing counts. The two
// limited editions (Red, 2026; Gold, 2022) are colourways of the VSX2 Bail-less 150 and share a series.
// Materials come as one sentence per series, so body, sealing and tech are set in the SERIES config below.

import { readPrices, readRows, seriesFromRows, type Row } from "@/lib/reelFactsheet";
import type { FactsheetSeries } from "@/lib/reelFactsheetTypes";

interface SeriesConfig {
  name: string;
  category: string;
  body: string;
  water: string;
  tech: string[];
}

const VSX2: Omit<SeriesConfig, "name" | "category" | "tech"> = {
  body: "Unibody (one-piece body)",
  water: "Fully sealed unibody",
};
const VSX2_TECH = ["Longer handle, power knob and power drag knob", "Oversized pinion-side clutch"];

/** Factsheet series name → the guide's series, in tier order (flagship first): the order the guide lists them in. */
const SERIES: Record<string, SeriesConfig> = {
  "22 VSX2 Bail-less Spinning Reel": {
    name: "22 VSX2 Bail-less",
    category: "Surf / Large SW",
    ...VSX2,
    tech: ["Bail-less", ...VSX2_TECH, "Right-hand 151 and 201"],
  },
  "23 VSX2 Bail-less Spinning Reel Fast": {
    name: "23 VSX2 Bail-less Fast",
    category: "Surf / Large SW",
    ...VSX2,
    tech: ["Bail-less", "Faster gears (5.4:1 on the 150, 5.1:1 on the 200–250)", ...VSX2_TECH],
  },
  "26 LE Red VSX2 Bail-Less Spinning Reel": {
    name: "VSX2 Bail-less LE",
    category: "Surf / Large SW",
    ...VSX2,
    tech: ["Bail-less", ...VSX2_TECH, "Limited-edition red (2026) or gold (2022) finish"],
  },
  "22 VSX2 Bailed Spinning Reel": {
    name: "22 VSX2 Bailed",
    category: "Surf / Large SW",
    ...VSX2,
    tech: ["Bailed", ...VSX2_TECH],
  },
  "26 VR II Series Bailed Spinning Reel": {
    name: "26 VR II",
    category: "Inshore / Surf",
    body: "6061 aluminium",
    water: "Fully sealed, waterproof drag",
    tech: ["Bailed", "Powergrip handle and drag knob", "Right-hand 51, 151 and 201"],
  },
  "16 VR Series Bailed Spinning Reel": {
    name: "16 VR",
    category: "Inshore / Surf",
    body: "6061 aluminium",
    water: "Fully sealed, waterproof drag",
    tech: ["Bailed, with a bail-less conversion kit", "Right-hand only (151, 201)"],
  },
};
SERIES["22 LE Gold VSX2 Bail-less Spinning Reel"] = SERIES["26 LE Red VSX2 Bail-Less Spinning Reel"];

const LB_PER_KG = 2.20462;
const M_PER_YD = 0.9144;

/** "25lb" → "11.3" (kg to one decimal). */
function dragKg(raw: string): string {
  const lb = raw.match(/([\d.]+)\s*lb/)?.[1];
  return lb ? (Math.round((parseFloat(lb) / LB_PER_KG) * 10) / 10).toString() : "";
}

/** "170 yd @ 10 lb" → "10lb-155m". */
function lineText(raw: string): string {
  const m = raw.match(/([\d.]+)\s*yd\s*@\s*([\d.]+)\s*lb/);
  return m ? `${m[2]}lb-${Math.round(parseFloat(m[1]) * M_PER_YD)}m` : "";
}

/** "Special Order / Import (~RM3,500 ~ RM4,500+ landed; …)" → "RM3,500 ~ RM4,500+". */
const rmText = (raw: string) => raw.match(/RM[\d,]+\s*~\s*RM[\d,]+\+?/)?.[0] ?? "";

function statusOf(r: Row): string {
  if (/NEW/.test(r["2026_Status"]) && r.Release_Year === "2026") return "NEW 2026";
  if (/Sale/.test(r["2026_Status"])) return `${r.Release_Year} model, on sale`;
  return "Active";
}

/** The model the guide shows: the size, plus the finish for the limited editions ("150 Red"). */
export function vanStaalModel(r: Row): string {
  const finish = r.Series.match(/LE (Red|Gold)/i)?.[1];
  return finish ? `${r.Size} ${finish[0].toUpperCase()}${finish.slice(1).toLowerCase()}` : r.Size;
}

export function vanStaalSeriesName(raw: string): string {
  const cfg = SERIES[raw];
  if (!cfg) throw new Error(`Van Staal factsheet: no SERIES entry for "${raw}"`);
  return cfg.name;
}

function normalise(rows: Row[]): Row[] {
  const order = [...new Set(Object.values(SERIES).map((c) => c.name))];
  // One row per series and size: the first listed (Van Staal lists black, left-hand first).
  const seen = new Set<string>();
  return rows
    .filter((r) => {
      const id = `${vanStaalSeriesName(r.Series)}|${vanStaalModel(r)}`;
      if (seen.has(id)) return false;
      seen.add(id);
      return true;
    })
    .map((r) => {
      const cfg = SERIES[r.Series];
      return {
        // Every series is a Van Staal USA model, a special order in Malaysia.
        Market_Availability: `US (${statusOf(r)})`,
        Category: cfg.category,
        Series: cfg.name,
        Model: vanStaalModel(r),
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
        Bearings_BB_RB: "",
        Body_Material: cfg.body,
        Rotor_Material: "",
        Gear_Drag_Tech: cfg.tech.join("; "),
        Waterproofing: cfg.water,
        JDM_Code: "",
        JDM_MSRP_JPY: "",
        Malaysia_Est_Retail_RM: rmText(r.Malaysia_Est_Retail_RM),
        Source_URL: r.Source_URL,
      };
    })
    .sort((a, b) => order.indexOf(a.Series) - order.indexOf(b.Series) || parseInt(a.Model) - parseInt(b.Model));
}

export function loadVanStaalFactsheet(file: string): FactsheetSeries[] {
  return seriesFromRows(normalise(readRows(file)), readPrices(file));
}
