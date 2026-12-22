// Adapter for the 13 Fishing factsheet (data/reel-factsheets/13-fishing-spinning-2026.csv).
// Every row is a 13 Fishing listing on Rapala's US site, in imperial units: drag in lb, weight in oz,
// retrieve in inches and line as "4 lb/165 yds". Three open-water series come in 1000, 2500 and 3000;
// the seven ice reels are one model each, named here by SKU. Many ice-reel specs are N/A on the site.
// Body, rotor and gear tech come from the SERIES config below, written from the sheet's materials column.
// The sheet's Malaysian band (RM180–280) is for other 13 Fishing reels (Kalon, Architect), so it isn't
// used. This turns each row into the Shimano layout, then hands the rows to seriesFromRows.

import { readPrices, readRows, seriesFromRows, type Row } from "@/lib/reelFactsheet";
import type { FactsheetSeries } from "@/lib/reelFactsheetTypes";

interface SeriesConfig {
  category: string;
  body: string;
  rotor: string;
  tech: string[];
}

/** Per series, in tier order (open water first, then ice, dearest first): the order the guide lists them in. */
const SERIES: Record<string, SeriesConfig> = {
  "26 SHYFT": {
    category: "General / Bass",
    body: "Cast Iron Carbon frame",
    rotor: "Cast Iron Carbon",
    tech: ["CNC Z-Cast gearing", "Hardened brass pinion", "Hardened aluminium main shaft", "Ported two-tone aluminium spool"],
  },
  "26 Slate": {
    category: "General / Bass",
    body: "Cast Iron Carbon / HTS frame",
    rotor: "Cast Iron Carbon / HTS",
    tech: ["CNC Z-Cast gearing", "Brass pinion", "Ported aluminium spool"],
  },
  "26 STRYD": {
    category: "General / Bass",
    body: "Cast Iron Carbon frame",
    rotor: "Cast Iron Carbon",
    tech: ["CNC Z-Cast gearing", "Hardened brass pinion", "Hardened aluminium main shaft", "Ported two-tone aluminium spool"],
  },
  BaitStriker: {
    category: "Ice",
    body: "Carbon body",
    rotor: "Carbon",
    tech: ["Evolve folding aluminium handle", "Aluminium spool"],
  },
  "26 Clout": {
    category: "Ice",
    body: "Composite frame",
    rotor: "Composite",
    tech: ["Evolve folding aluminium handle, cork knob", "Two-tone aluminium spool"],
  },
  Whiteout: {
    category: "Ice",
    body: "",
    rotor: "",
    tech: ["Aluminium handle, EVA knob", "Aluminium spool"],
  },
  Wicked: {
    category: "Ice",
    body: "Composite frame",
    rotor: "Composite",
    tech: ["Evolve folding aluminium handle", "Ported aluminium spool"],
  },
  "Wicked Long Stem": {
    category: "Ice",
    body: "Composite frame",
    rotor: "Composite",
    tech: ["Long reel stem", "Evolve folding aluminium handle", "Ported aluminium spool"],
  },
  Thermo: {
    category: "Ice",
    body: "Graphite body",
    rotor: "Graphite",
    tech: ["Aluminium spool"],
  },
  Heatwave: {
    category: "Ice",
    body: "",
    rotor: "",
    tech: ["Graphite spool"],
  },
};

const LB_PER_KG = 2.20462;
const G_PER_OZ = 28.3495;
const M_PER_YD = 0.9144;

const num = (raw: string, unit: string) => raw.match(new RegExp(`([\\d.]+)\\s*${unit}`))?.[1];

/** "14 lbs" → "6.4" (kg to one decimal). */
function dragKg(raw: string): string {
  const lb = num(raw, "lb");
  return lb ? (Math.round((parseFloat(lb) / LB_PER_KG) * 10) / 10).toString() : "";
}

/** "7.13 oz" → "202" (grams). */
function grams(raw: string): string {
  const oz = num(raw, "oz");
  return oz ? Math.round(parseFloat(oz) * G_PER_OZ).toString() : "";
}

/** '19.25"' → "49" (cm per handle turn). */
function retrieveCm(raw: string): string {
  const inches = raw.match(/([\d.]+)\s*(?:"|in)/)?.[1];
  return inches ? Math.round(parseFloat(inches) * 2.54).toString() : "";
}

/** "4 lb/165 yds, 6 lb/110 yds" → "4lb-151m, 6lb-101m". */
function lineText(raw: string): string {
  return [...raw.matchAll(/([\d.]+)\s*lb\s*\/\s*([\d.]+)\s*yds?/g)]
    .map((m) => `${m[1]}lb-${Math.round(parseFloat(m[2]) * M_PER_YD)}m`)
    .join(", ");
}

/** The open-water size ("SHYFT 2500" → "2500"); an ice reel is named by its SKU. */
function modelOf(r: Row): string {
  return r.Model.match(/\b(\d{4})\b/)?.[1] ?? r.SKU;
}

function statusOf(r: Row): string {
  return r.Release_Year === "2026" ? "NEW 2026" : "Active";
}

function normalise(rows: Row[]): Row[] {
  const order = Object.keys(SERIES);
  return rows
    .map((r) => {
      const cfg = SERIES[r.Series];
      if (!cfg) throw new Error(`13 Fishing factsheet: no SERIES entry for "${r.Series}"`);
      return {
        // No Malaysian or Japanese listing for these models: every series is a US-market code.
        Market_Availability: `US (${statusOf(r)})`,
        Category: cfg.category,
        Series: r.Series,
        Model: modelOf(r),
        Gear_Ratio: r.Gear_Ratio.replace(/:1$/, ""),
        Practical_Drag_kg: "",
        Max_Drag_kg: dragKg(r.Max_Drag),
        Weight_g: grams(r.Weight),
        Spool_Dia_mm: "",
        Spool_Stroke_mm: "",
        Nylon_Line: lineText(r.Mono_Fluoro_Line),
        Fluoro_Line: "",
        PE_Braided: "",
        Max_Retrieve_cm: retrieveCm(r.Retrieve_Rate),
        Handle_mm: "",
        // "7+1 (spec table; bullets state 8+1)" → "7+1": the spec table's figure.
        Bearings_BB_RB: r.Bearings_BB_RB.match(/\d+\+\d+/)?.[0] ?? "",
        Body_Material: cfg.body,
        Rotor_Material: cfg.rotor,
        Gear_Drag_Tech: cfg.tech.join("; "),
        Waterproofing: "",
        JDM_Code: "",
        JDM_MSRP_JPY: "",
        Malaysia_Est_Retail_RM: "",
        Source_URL: r.Source_URL,
      };
    })
    .sort((a, b) => order.indexOf(a.Series) - order.indexOf(b.Series) || parseInt(a.Model) - parseInt(b.Model));
}

export function loadThirteenFishingFactsheet(file: string): FactsheetSeries[] {
  return seriesFromRows(normalise(readRows(file)), readPrices(file));
}
