// Adapter for the Lew's factsheet (data/reel-factsheets/lews-spinning-2026.csv).
// Every row is a Lew's USA listing in imperial units: drag in lb, weight in oz, retrieve in inches and
// line as "6lb~135yd". The materials column mixes real entries with "N/A", so body, rotor and gear/drag
// tech come from the SERIES config below, written from the sheet and Lew's own product descriptions
// (checked 2026-12-18). There are no Japanese or Malaysian listings. This turns each row into the
// Shimano layout, then hands the rows to seriesFromRows.

import { readPrices, readRows, seriesFromRows, type Row } from "@/lib/reelFactsheet";
import type { FactsheetSeries } from "@/lib/reelFactsheetTypes";

interface SeriesConfig {
  /** Name the guide uses, with the model year where Lew's gives one. */
  name: string;
  category: string;
  body: string;
  rotor: string;
  water: string;
  tech: string[];
}

/** Per raw series name, in tier order (flagship first): the order the guide lists them in. */
const SERIES: Record<string, SeriesConfig> = {
  "21 HyperMag® Spinning Reel": {
    name: "21 HyperMag",
    category: "Bass / General",
    body: "Magnesium frame and sideplate",
    rotor: "C40 carbon (skeletal)",
    water: "ClutchGuard sealed clutch",
    tech: ["AccuGear machined aluminium drive gear", "Hybrid carbon drag", "EvenLay slow oscillation"],
  },
  "25 HyperMag® Shallow Spool Spinning Reel": {
    name: "25 HyperMag Shallow Spool",
    category: "Bass / Finesse",
    body: "Magnesium frame and sideplate",
    rotor: "C40 carbon (skeletal)",
    water: "ClutchGuard sealed clutch",
    tech: ["AccuGear machined aluminium drive gear", "Hybrid carbon drag", "EvenLay slow oscillation", "Shallow spool"],
  },
  "22 Custom Lite Spinning Reel": {
    name: "22 Custom Lite",
    category: "Bass / General",
    body: "Tanso Tech carbon frame",
    rotor: "Tanso Tech (skeletal)",
    water: "",
    tech: ["AccuGear machined aluminium drive gear", "Hybrid carbon drag", "Titanium-coated line roller"],
  },
  "24 Custom Lite Shallow Spool Spinning Reel": {
    name: "24 Custom Lite Shallow Spool",
    category: "Bass / Finesse",
    body: "Tanso Tech carbon frame",
    rotor: "Tanso Tech",
    water: "",
    tech: ["Machined aluminium drive gear", "Hybrid carbon drag", "Shallow spool"],
  },
  "24 Custom Pro Spinning Reel": {
    name: "24 Custom Pro",
    category: "Bass / General",
    body: "Aluminium body and sideplate",
    rotor: "C60 carbon (skeletal)",
    water: "",
    tech: ["AccuGear machined aluminium drive gear", "Hybrid carbon drag", "Speed Lube"],
  },
  "Custom Spinning Reel": {
    name: "Custom",
    category: "Bass / General",
    body: "Aluminium body and sideplate",
    rotor: "C60 carbon (skeletal)",
    water: "Sealed drag",
    tech: ["Aluminium drive gear", "Sealed hybrid carbon drag"],
  },
  "23 MACH 2 Series Spinning Reel": {
    name: "23 MACH 2",
    category: "Bass / General",
    body: "Aluminium frame",
    rotor: "C40 carbon (skeletal)",
    water: "",
    tech: ["Machined gears", "DuraMax drag"],
  },
  "KVD Elite Spinning Reel": {
    name: "KVD Elite",
    category: "Bass / General",
    body: "C40 carbon frame and sideplate",
    rotor: "",
    water: "",
    tech: ["Hybrid carbon drag", "Zero Reverse one-way clutch"],
  },
  "KVD Elite Shallow Spool Spinning Reel": {
    name: "KVD Elite Shallow Spool",
    category: "Bass / Finesse",
    body: "C40 carbon frame and sideplate",
    rotor: "",
    water: "",
    tech: ["Hybrid carbon drag", "Zero Reverse one-way clutch", "Shallow spool"],
  },
  "23 MACH 1® Spinning Reel": {
    name: "23 MACH 1",
    category: "Bass / General",
    body: "Graphite body and sideplate",
    rotor: "C40 carbon (skeletal)",
    water: "",
    tech: ["Oversized multi-disc drag"],
  },
  "Speed Spin® CRX Spinning Reel": {
    name: "Speed Spin CRX",
    category: "Bass / General",
    body: "Graphite body",
    rotor: "C40 carbon (skeletal)",
    water: "",
    tech: ["Hybrid carbon drag"],
  },
  "Speed Spin® Spinning Reel": {
    name: "Speed Spin",
    category: "Entry / Bass",
    body: "Graphite body",
    rotor: "Graphite (skeletal)",
    water: "",
    tech: ["Multi-disc drag"],
  },
  "American Hero Camo Spinning Reel": {
    name: "American Hero Camo",
    category: "Entry / General",
    body: "Graphite body",
    rotor: "",
    water: "",
    tech: ["Solid brass Speed Gears", "Zero Reverse one-way clutch"],
  },
  "American Hero Spinning Reel": {
    name: "American Hero",
    category: "Entry / General",
    body: "Graphite frame and sideplate",
    rotor: "Graphite (skeletal)",
    water: "",
    tech: ["Solid brass Hamai CNC Speed Gears", "Speed Lube"],
  },
  "Laser® SG Spinning Reel": {
    name: "Laser SG",
    category: "Entry / General",
    body: "",
    rotor: "Skeletal Speed Rotor",
    water: "",
    tech: ["Solid brass Hamai CNC Speed Gears", "Oiled felt multi-disc drag"],
  },
  "Laser® Lite Spinning Reel": {
    name: "Laser Lite",
    category: "Entry / General",
    body: "Graphite body",
    rotor: "Graphite (skeletal)",
    water: "",
    tech: ["Oiled felt drag", "Zero Reverse one-way clutch"],
  },
  "26 Accel™ Spinning Reel": {
    name: "26 Accel",
    category: "Entry / General",
    body: "Graphite frame",
    rotor: "Graphite",
    water: "",
    tech: ["Multi-disc drag", "Zero Reverse one-way clutch"],
  },
  "Wally Marshall Pro Target Spinning Reel": {
    name: "Wally Marshall Pro Target",
    category: "Crappie / Panfish",
    body: "Carbon fibre / graphite body",
    rotor: "",
    water: "",
    tech: ["Carbon fibre drag"],
  },
  "Wally Marshall Signature Series Spinning Reel": {
    name: "Wally Marshall Signature Series",
    category: "Crappie / Panfish",
    body: "Graphite frame and sideplate",
    rotor: "Graphite (skeletal)",
    water: "",
    tech: ["Oiled felt multi-disc drag", "Zero Reverse one-way clutch"],
  },
  "Wally Marshall Speed Shooter Spinning Reel": {
    name: "Wally Marshall Speed Shooter",
    category: "Crappie / Panfish",
    body: "Graphite frame and sideplate",
    rotor: "",
    water: "",
    tech: ["Oiled felt multi-disc drag", "Zero Reverse one-way clutch"],
  },
  "Crappie Thunder® Spinning Reel": {
    name: "Crappie Thunder",
    category: "Crappie / Panfish",
    body: "Graphite body",
    rotor: "Skeletal",
    water: "",
    tech: ["Comes spooled with 6lb mono"],
  },
};

const LB_PER_KG = 2.20462;
const G_PER_OZ = 28.3495;
const M_PER_YD = 0.9144;

const num = (raw: string, unit: string) => raw.match(new RegExp(`([\\d.]+)\\s*${unit}`))?.[1];

/** "20 lbs" → "9.1" (kg to one decimal). */
function dragKg(raw: string): string {
  const lb = num(raw, "lb");
  return lb ? (Math.round((parseFloat(lb) / LB_PER_KG) * 10) / 10).toString() : "";
}

/** "7.0 oz" → "198" (grams). */
function grams(raw: string): string {
  const oz = num(raw, "oz");
  return oz ? Math.round(parseFloat(oz) * G_PER_OZ).toString() : "";
}

/** "23.5 in" → "60" (cm per handle turn). */
function retrieveCm(raw: string): string {
  const inches = num(raw, "in");
  return inches ? Math.round(parseFloat(inches) * 2.54).toString() : "";
}

/** "6lb~135yd" → "6lb-123m". */
function lineText(raw: string): string {
  const m = raw.match(/([\d.]+)\s*lb\s*~\s*([\d.]+)\s*yd/);
  return m ? `${m[1]}lb-${Math.round(parseFloat(m[2]) * M_PER_YD)}m` : "";
}

/** The size: the last two- or three-digit number before the SKU, e.g. "Mach 2 Spinning Reel 200 Size" → "200". */
function sizeOf(model: string): string {
  const sizes = model.replace(/\(.*$/, "").match(/\b\d{2,3}\b/g);
  if (!sizes) throw new Error(`Lew's factsheet: no size in "${model}"`);
  return sizes[sizes.length - 1];
}

/** "NEW 2026" only for 2026 releases; otherwise the release year where Lew's gives one. */
function statusOf(r: Row): string {
  if (r.Release_Year === "2026") return "NEW 2026";
  if (/^\d{4}$/.test(r.Release_Year)) return `${r.Release_Year} release`;
  return "Active";
}

function normalise(rows: Row[]): Row[] {
  const order = Object.keys(SERIES).map((k) => SERIES[k].name);
  return rows
    .map((r) => {
      const cfg = SERIES[r.Series];
      if (!cfg) throw new Error(`Lew's factsheet: no SERIES entry for "${r.Series}"`);
      return {
        // No Malaysian or Japanese listing: every series is a US-market code, relabelled on the page.
        Market_Availability: `US (${statusOf(r)})`,
        Category: cfg.category,
        Series: cfg.name,
        Model: sizeOf(r.Model),
        Gear_Ratio: r.Gear_Ratio.replace(/:1$/, ""),
        Practical_Drag_kg: "",
        Max_Drag_kg: dragKg(r.Max_Drag),
        Weight_g: grams(r.Weight),
        Spool_Dia_mm: "",
        Spool_Stroke_mm: "",
        Nylon_Line: lineText(r.Mono_Fluoro_Line),
        Fluoro_Line: "",
        PE_Braided: lineText(r.PE_Braid_Line),
        Max_Retrieve_cm: retrieveCm(r.Retrieve_Rate),
        Handle_mm: "",
        Bearings_BB_RB: r.Bearings_BB_RB,
        Body_Material: cfg.body,
        Rotor_Material: cfg.rotor,
        Gear_Drag_Tech: cfg.tech.join("; "),
        Waterproofing: cfg.water,
        JDM_Code: "",
        JDM_MSRP_JPY: "",
        Malaysia_Est_Retail_RM: "",
        Source_URL: r.Source_URL,
      };
    })
    .sort((a, b) => order.indexOf(a.Series) - order.indexOf(b.Series) || parseInt(a.Model) - parseInt(b.Model));
}

export function loadLewsFactsheet(file: string): FactsheetSeries[] {
  return seriesFromRows(normalise(readRows(file)), readPrices(file));
}
