// Adapter for the Abu Garcia factsheet (data/reel-factsheets/abu-garcia-spinning-2026.csv).
// Its layout differs from the Shimano one the shared loader reads: model names are Abu Garcia Japan's
// (often in half-width katakana), line capacity sits in one text column per line type, and materials
// are one long sentence per series. This turns each row into the Shimano layout, then hands the rows
// to seriesFromRows.

import { readPrices, readRows, seriesFromRows, type Row } from "@/lib/reelFactsheet";
import type { FactsheetSeries } from "@/lib/reelFactsheetTypes";

interface SeriesConfig {
  name: string;
  category: string;
  body: string;
  rotor: string;
  tech: string;
  water: string;
  /** Model name for reels whose factsheet name has no size number to pick out. */
  model?: string;
}

/**
 * Factsheet Series value → English name, category and materials. Materials are written out from the
 * factsheet's own Body_Rotor_Gear_Materials text: one place to read and correct them.
 * "asymmetric" stays in the body text: the A-SYM design card finds its series by it.
 */
const SERIES: Record<string, SeriesConfig> = {
  "26 ZENON CX SP": {
    name: "26 ZENON CX",
    category: "General / Inshore",
    body: "X-Mag magnesium, one-piece asymmetric (salt-treated)",
    rotor: "FCC forged compressed carbon V-Rotor",
    tech: "Carbon Matrix drag; AM Gearing; Super Duralumin main shaft; Turbine spool; 3D-printed knob; MagneTrip manual bail; left-hand only",
    water: "Salt Shield pinion and line roller bearings",
  },
  "26 REVO MGX GANMA": {
    name: "26 REVO MGX GANMA",
    category: "General / Inshore",
    body: "MagAlloy magnesium, one-piece asymmetric",
    rotor: "C6 carbon V-Rotor",
    tech: "2-way Carbon Matrix drag; AM Gearing and COG design; Friction-Free main shaft; V-Spool",
    water: "None listed (rated for saltwater use)",
  },
  "23 REVO SP Rocket": {
    name: "23 REVO SP ROCKET",
    category: "General / Inshore",
    body: "DuraMetal aluminium alloy, one-piece asymmetric",
    rotor: "C6 V-Rotor",
    tech: "Water Shield Carbon Matrix drag; large AM Gearing and COG design; Super Duralumin Friction-Free main shaft; aluminium V-Spool",
    water: "Salt Shield pinion and line roller bearings, Water Shield drag",
  },
  "24 Roxani SP": {
    name: "24 ROXANI SP",
    category: "General / Inshore",
    body: "DuraMetal aluminium alloy, one-piece asymmetric",
    rotor: "V-Rotor",
    tech: "2-way Carbon Matrix drag; large drive gear; Friction-Free main shaft; DuraCarbon handle",
    water: "Salt Shield pinion and line roller bearings",
  },
  "26 RAYREX SP": {
    name: "26 RAYREX SP",
    category: "General / Inshore",
    body: "C6 carbon, asymmetric",
    rotor: "V-Rotor",
    tech: "2-way Carbon Matrix drag; V-Spool; Rocket Line Management; DuraCarbon handle",
    water: "None listed",
  },
  "25 BEAST SP": {
    name: "25 BEAST SP",
    category: "Light Salt / Shore Jigging",
    body: "DuraMetal high-strength asymmetric frame",
    rotor: "V-Rotor",
    tech: "GenIII Duragear (aluminium 3000–4000, brass 5000); Power Stack Carbon Matrix drag; stainless main shaft; aluminium handle",
    water: "3 Salt Shield bearings",
  },
  "24 MAX SX SP": {
    name: "24 MAX SX",
    category: "Entry / General",
    body: "Graphite, asymmetric",
    rotor: "V-Rotor",
    tech: "Felt drag; aluminium spool with a spare; screw-in aluminium handle; Rocket Line Management",
    water: "None listed",
  },
  "24 MAX X SP": {
    name: "24 MAX X",
    category: "Entry / General",
    body: "Asymmetric (material not listed)",
    rotor: "Not listed",
    tech: "Comes spooled with nylon line; aluminium spool; screw-in handle; Rocket Line Management",
    water: "None listed",
  },
  "27 MAX SILVERMAX SP": {
    name: "27 MAX SILVERMAX",
    category: "Entry / General",
    body: "Asymmetric (material not listed)",
    rotor: "V-Rotor",
    tech: "Aluminium spool; screw-in aluminium handle; Rocket Line Management",
    water: "None listed",
  },
  "26 506 MK II": {
    name: "26 506 MK II",
    category: "General / Underspin",
    body: "Closed-face underspin, aluminium front cone",
    rotor: "None (closed face)",
    tech: "Synchro drag; oscillation; on/off instant anti-reverse; left-hand only",
    water: "None listed",
    model: "506 MK II Underspin",
  },
  "26 Abumatic 276Ui": {
    name: "26 ABUMATIC 276UI",
    category: "General / Underspin",
    body: "Closed-face trigger underspin (material not listed)",
    rotor: "None (closed face)",
    tech: "Trigger cast; dual pickup pins; instant anti-reverse; comes spooled with No.2 nylon",
    water: "None listed",
    model: "276Ui Trigger Underspin",
  },
};

/** "NEW 2026 (Sep 2026)" → "NEW 2026"; "NEW 2027 (Late Jan 2027)" → "Jan 2027" (upcoming); anything else is current. */
function statusOf(raw: string): string {
  const upcoming = raw.match(/\((?:Late |Early )?(\w{3}) (20(?:2[7-9]|3\d))\)/);
  if (upcoming) return `${upcoming[1]} ${upcoming[2]}`;
  if (/NEW 2026/.test(raw)) return "NEW 2026";
  return "Active";
}

/** The size code at the end of the name: "ｾﾞﾉﾝ CX ｽﾋﾟﾆﾝｸﾞ 1000S" → "1000S", "Max X 750 糸付き" → "750". */
function modelCode(raw: string, cfg: SeriesConfig): string {
  if (cfg.model) return cfg.model;
  const code = raw.replace(/\s*糸付き$/, "").match(/(\d{3,5}[A-Z]*)$/)?.[1];
  if (!code) throw new Error(`Abu Garcia factsheet: no size code in model "${raw}"`);
  return code;
}

/**
 * Line capacity as "size-metres" items joined with " · ":
 * "2lb(0.128mm)~100m" → "2lb-100m", "0.205(6lb)~100" → "6lb-100m",
 * "1.5号~85m / 0.205(6lb)~90m" → "No.1.5-85m · 6lb-90m", "PE0.3~120m" → "PE0.3-120m".
 */
function lineText(raw: string): string {
  return raw
    .split("/")
    .map((seg) => {
      const metres = seg.match(/~\s*(\d+)/)?.[1];
      if (!metres) return "";
      const pe = seg.match(/PE\s?([\d.]+)/)?.[1];
      if (pe) return `PE${pe}-${metres}m`;
      const go = seg.match(/([\d.]+)号/)?.[1];
      if (go) return `No.${go}-${metres}m`;
      const lb = seg.match(/([\d.]+)\s?lb/)?.[1];
      return lb ? `${lb}lb-${metres}m` : "";
    })
    .filter(Boolean)
    .join(" · ");
}

function normalise(rows: Row[]): Row[] {
  return rows.map((r) => {
    const cfg = SERIES[r.Series];
    if (!cfg) throw new Error(`Abu Garcia factsheet: no English name for series "${r.Series}"`);
    const hasMy = r.Market_Availability.includes("MY");
    return {
      Market_Availability: `${hasMy ? "JDM & MY" : "JDM Only"} (${statusOf(r["2026_Status"])})`,
      Category: cfg.category,
      Series: cfg.name,
      Model: modelCode(r.Model, cfg),
      Gear_Ratio: r.Gear_Ratio.replace(/:1$/, ""),
      Practical_Drag_kg: "",
      Max_Drag_kg: r.Max_Drag_kg,
      Weight_g: r.Weight_g,
      Spool_Dia_mm: "",
      Spool_Stroke_mm: "",
      Nylon_Line: lineText(r.Nylon_Fluoro_Line),
      Fluoro_Line: "",
      PE_Braided: lineText(r.PE_Braided),
      Max_Retrieve_cm: r.Retrieve_cm,
      Handle_mm: r.Handle_mm,
      Bearings_BB_RB: r.Bearings_BB_RB,
      Body_Material: cfg.body,
      Rotor_Material: cfg.rotor,
      Gear_Drag_Tech: cfg.tech,
      Waterproofing: cfg.water,
      // "036282165236 / 1663911": the JAN code, then Abu Garcia Japan's item number. Keep the JAN.
      JDM_Code: r.JAN_or_Code.split(" / ")[0],
      JDM_MSRP_JPY: /^\d+$/.test(r.JDM_MSRP_JPY) ? r.JDM_MSRP_JPY : "",
      Malaysia_Est_Retail_RM: /RM\s?\d/.test(r.Malaysia_Est_Retail_RM) ? r.Malaysia_Est_Retail_RM : "",
      Source_URL: r.Source_URL,
    };
  });
}

export function loadAbuGarciaFactsheet(file: string): FactsheetSeries[] {
  return seriesFromRows(normalise(readRows(file)), readPrices(file));
}
