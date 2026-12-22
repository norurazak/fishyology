// Adapter for the Quantum factsheet (data/reel-factsheets/quantum-spinning-2026.csv).
// Every row is a Quantum USA listing in imperial units: drag in lb, weight in oz, retrieve in inches
// and line as "yards (lb test)". The materials column is mostly "N/A", so body, rotor, sealing and drag
// tech come from the SERIES config below, written from Quantum's own product descriptions (checked
// 2026-12-18). There are no Japanese or Malaysian listings. This turns each row into the Shimano layout,
// then hands the rows to seriesFromRows.

import { readPrices, readRows, seriesFromRows, type Row } from "@/lib/reelFactsheet";
import type { FactsheetSeries } from "@/lib/reelFactsheetTypes";

interface SeriesConfig {
  category: string;
  body: string;
  rotor: string;
  water: string;
  tech: string[];
}

/** Per series, in tier order (flagship first): the order the guide lists them in. */
const SERIES: Record<string, SeriesConfig> = {
  "26 Exceed": {
    category: "Inshore / Large SW",
    body: "Cerakote-coated aluminium body and sideplate",
    rotor: "Carbon",
    water: "IPX8 sealed (SEALOQ 8), sealed line roller",
    tech: ["GEARTEQ machined gearing", "CFX200 carbon fibre drag", "CastTeq slow oscillation (2500–5000)"],
  },
  "25 Cabo": {
    category: "Inshore / Large SW",
    body: "Aluminium body and sideplate",
    rotor: "",
    water: "IPX8 sealed (SEALOQ 8)",
    tech: ["GEARTEQ machined gearing", "CFX200 carbon fibre drag", "CastTeq slow oscillation"],
  },
  "24 Benchmark": {
    category: "General / Inshore",
    body: "Aluminium body",
    rotor: "",
    water: "IPX6 sealed (SEALOQ 6)",
    tech: ["GEARTEQ machined aluminium and brass gearing", "CFX200 carbon fibre drag"],
  },
  "24 Strive": {
    category: "General / Inshore",
    body: "Aluminium body",
    rotor: "",
    water: "IPX6 sealed (SEALOQ 6)",
    tech: ["CFX200 carbon fibre drag", "DURA-LOQ instant anti-reverse clutch"],
  },
  "25 Merit Free Liner": {
    category: "Live Liner / Inshore",
    body: "Graphite body, aluminium sideplate",
    rotor: "Graphite",
    water: "IPX6 sealed (SEALOQ 6)",
    tech: ["Free-Liner rear drag", "CFX200 carbon fibre drag", "DURA-LOQ instant anti-reverse clutch"],
  },
  "25 Merit": {
    category: "Entry / Inshore",
    body: "Graphite body, aluminium sideplate",
    rotor: "Graphite",
    water: "IPX6 sealed (SEALOQ 6)",
    tech: ["CFX200 carbon fibre drag", "DURA-LOQ instant anti-reverse clutch"],
  },
  "25 Adapt": {
    category: "Entry / Inshore",
    body: "Corrosion-resistant frame, aluminium sideplate",
    rotor: "",
    water: "IPX5 sealed (SEALOQ 5)",
    tech: ["Carbon composite drag", "DURA-LOQ instant anti-reverse clutch"],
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

/** "10.6 oz" → "301" (grams). */
function grams(raw: string): string {
  const oz = num(raw, "oz");
  return oz ? Math.round(parseFloat(oz) * G_PER_OZ).toString() : "";
}

/** "33 in" → "84" (cm per handle turn). */
function retrieveCm(raw: string): string {
  const inches = num(raw, "in");
  return inches ? Math.round(parseFloat(inches) * 2.54).toString() : "";
}

/** "210 yds (8 lb)" → "8lb-192m". */
function lineText(raw: string): string {
  const m = raw.match(/([\d.]+)\s*yds?\s*\(([\d.]+)\s*lb\)/);
  return m ? `${m[2]}lb-${Math.round(parseFloat(m[1]) * M_PER_YD)}m` : "";
}

/** "NEW" only for 2026 releases: the shared card calls a new series "New for 2026". */
function statusOf(r: Row): string {
  if (/NEW/.test(r["2026_Status"]) && r.Release_Year === "2026") return "NEW 2026";
  if (/NEW/.test(r["2026_Status"])) return `${r.Release_Year} release`;
  return "Active";
}

function normalise(rows: Row[]): Row[] {
  const order = Object.keys(SERIES);
  return rows
    .map((r) => {
      const cfg = SERIES[r.Series];
      if (!cfg) throw new Error(`Quantum factsheet: no SERIES entry for "${r.Series}"`);
      return {
        // No Malaysian or Japanese listing: every series is a US-market code, labelled "US only" on the page.
        Market_Availability: `US (${statusOf(r)})`,
        Category: cfg.category,
        Series: r.Series,
        Model: r.Model.match(/\b(\d{4})\b/)?.[1] ?? r.Model,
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

export function loadQuantumFactsheet(file: string): FactsheetSeries[] {
  return seriesFromRows(normalise(readRows(file)), readPrices(file));
}
