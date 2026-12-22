// Adapter for the Okuma factsheet (data/reel-factsheets/okuma-spinning-2026.csv).
// Its layout differs from the Shimano one the shared loader reads: specs come from Okuma USA, Okuma
// Europe and Okuma's global site in imperial and metric units, line capacity is "diameter:metres",
// and materials are one sentence per series. There are no Japanese codes or yen prices. This turns
// each row into the Shimano layout, then hands the rows to seriesFromRows.

import { readPrices, readRows, seriesFromRows, type Row } from "@/lib/reelFactsheet";
import type { FactsheetSeries } from "@/lib/reelFactsheetTypes";

/** Factsheet series names that need more than the trailing "Spinning" taken off. */
const NAME_OVERRIDES: Record<string, string> = {
  "24 Inspira ISX / Inspira Spinning": "24 Inspira ISX",
  // Okuma Europe's older Inspira (ISX-20B, ISX-30B), a different reel from the 24 Inspira ISX.
  Inspira: "Inspira B",
  "Rockaway SI Surf Inshore": "Rockaway SI",
  "25 Outrax / Outrax Sand Green": "25 Outrax Sand Green",
  'Aria / Aria "a"': "Aria A",
  '23 Ceymar Baitfeeder "A"': "23 Ceymar Baitfeeder A",
  "Dana / Dyna Drag XP Baitfeeder": "Dyna Drag XP Baitfeeder",
  "Carbonite Baitfeeder / B-Feeder": "Carbonite B-Feeder",
  "Okuma 40th Anniversary Commemorative": "40th Anniversary",
  "Ceymar ODT Limited Edition": "Ceymar ODT",
  "GT Spinning Reel": "GT",
};

export function okumaSeriesName(raw: string): string {
  return NAME_OVERRIDES[raw] ?? raw.replace(/\s+(?:Spinning Reel|Spinning|Spin)$/, "");
}

/**
 * Factsheet category → the shared vocabulary, so uses read the same as on the other brand pages
 * and series land in the right group ("Large SW" → large saltwater, "Carp" and "Bait" → surf & bait).
 */
const CATEGORIES: Record<string, string> = {
  "Heavy Offshore SW": "Large SW",
  "Inshore/Saltwater SW": "Inshore / Light Salt",
  "Saltwater Spinning": "Inshore / Light Salt",
  "General Freshwater/Inshore SW": "General / Inshore",
  "General Freshwater/SW": "General / Inshore",
  "General Freshwater": "General",
  "Inshore/Surf SW": "Inshore / Surf",
  "Long Cast/Surf SW": "Surf",
  "Long Cast/Surf Baitfeeder": "Surf / Baitfeeder",
  "Baitfeeder SW": "Baitfeeder / Inshore",
  "Baitfeeder FW": "Baitfeeder / General",
  "Baitfeeder FW/SW": "Baitfeeder / General / Inshore",
  "Baitfeeder FW/Carp": "Baitfeeder / Carp",
  "Baitfeeder/Catfish FW": "Baitfeeder / Catfish",
  "Carp/Big Pit": "Carp / Big Pit",
  "Carp/Baitfeeder": "Carp / Baitfeeder",
  "Carp/Spod": "Carp / Spod",
  Carp: "Carp",
  "Match & Feeder": "Match / Feeder",
  "Limited Edition FW": "General / Limited Edition",
  "Limited Edition": "General / Limited Edition",
};

/** The one row with no category (Powerliner Pro Baitfeeder) is a carp baitfeeder like its neighbours. */
const DEFAULT_CATEGORY = "Carp / Baitfeeder";

const LB_PER_KG = 2.20462;

/** "25 kg (55 lb)" → "25"; "33 lb" or "up to 22 lb" → kg to one decimal. */
function dragKg(raw: string): string {
  const kg = raw.match(/([\d.]+)\s*kg/)?.[1];
  if (kg) return kg;
  const lb = raw.match(/([\d.]+)\s*lb/)?.[1];
  return lb ? (Math.round((parseFloat(lb) / LB_PER_KG) * 10) / 10).toString() : "";
}

/** "810 g (28.2 oz)" → "810". */
const grams = (raw: string) => raw.match(/([\d.]+)\s*g\b/)?.[1] ?? "";

/** "40 in/turn" → "102" (cm per handle turn). */
function retrieveCm(raw: string): string {
  const inches = raw.match(/([\d.]+)\s*in/)?.[1];
  return inches ? Math.round(parseFloat(inches) * 2.54).toString() : "";
}

/** "0.35mm:380m, 0.40mm:300m" → "0.35mm-380m, 0.40mm-300m"; "PE 0.8 (0.148mm):105m" → "PE0.8-105m". */
function lineText(raw: string): string {
  return raw
    .split(",")
    .map((seg) => {
      const [size, metres] = seg.split(":").map((p) => p.trim());
      if (!metres) return "";
      const pe = size.match(/PE\s?([\d.]+)/)?.[1];
      return `${pe ? `PE${pe}` : size.replace(/\s/g, "")}-${metres}`;
    })
    .filter(Boolean)
    .join(", ");
}

const tidy = (t: string) => {
  const s = t.replace(/\baluminum\b/gi, (m) => (m[0] === "A" ? "Aluminium" : "aluminium")).replace(/\s+/g, " ").trim();
  return s.charAt(0).toUpperCase() + s.slice(1);
};

/**
 * Splits the materials sentence into body, rotor, sealing and the rest:
 * "Alumilite body/sideplate/CFR rotor, IPX-7 waterproof, HDG-II/brass pinion" →
 * body "Alumilite body/sideplate", rotor "CFR rotor", sealing "IPX-7 waterproof", tech ["HDG-II/brass pinion"].
 */
function materials(raw: string): { body: string; rotor: string; water: string; tech: string[] } {
  // Split on commas outside brackets: "(EU/Global: C-40X)" stays with its item.
  const items = raw.split(/,(?![^(]*\))/).map((i) => i.trim()).filter(Boolean);
  let body = "";
  let rotor = "";
  const water: string[] = [];
  const tech: string[] = [];
  for (const item of items) {
    if (!body && /body|frame/i.test(item)) {
      // "body/sideplate/rotor", "body/CFR rotor" and "composite/graphite body & CFR rotor" all list parts.
      const parts = item.split(/\/| & /).map((p) => p.trim());
      const ri = parts.findIndex((p) => /rotor/i.test(p));
      if (ri >= 0) {
        const part = parts[ri];
        // A bare "rotor" shares the material named before "body"; "CFR rotor" names its own.
        rotor = /^rotor\b/i.test(part)
          ? `${item.match(/^(.*?)\s*\b(?:body|frame)/i)?.[1] ?? ""} rotor`.trim()
          : part.replace(/\s*\(.*\)$/, "");
        const note = part.match(/\(.*\)$/)?.[0];
        body = [...parts.slice(0, ri), ...parts.slice(ri + 1)].join("/") + (note ? ` ${note}` : "");
      } else body = item;
      if (/sealed/i.test(item)) water.push("Sealed body");
    } else if (!rotor && /rotor/i.test(item)) rotor = item.split(" & ").find((p) => /rotor/i.test(p)) ?? item;
    else if (/Hydro Block|IPX|waterproof|CRC|sealed/i.test(item)) water.push(item);
    else tech.push(item);
  }
  return { body: tidy(body), rotor: tidy(rotor), water: water.map(tidy).join("; "), tech: tech.map(tidy) };
}

/** "NEW" only for 2026 releases: the shared card calls a new series "New for 2026". */
function statusOf(r: Row): string {
  if (r["2026_Status"] === "NEW" && r.Release_Year === "2026") return "NEW 2026";
  if (r["2026_Status"] === "NEW") return `${r.Release_Year} release`;
  return "Active";
}

/** Sold in Malaysia when the factsheet names MY or SEA; otherwise US and/or Europe only. */
const soldInSea = (r: Row) => /\bMY\b|SEA/.test(r.Market_Availability);

/** "RM790 ~ RM1,100+ (Local) / RM1,600 ~ RM2,100 (Import)" → the local band; "See Local Dealer" → "". */
function rmText(raw: string): string {
  if (!/RM\s?\d/.test(raw)) return "";
  return raw.split(" / ")[0].replace(/\s*\(Local\)$/, "");
}

function normalise(rows: Row[]): Row[] {
  return rows.map((r) => {
    const m = materials(r.Body_Rotor_Gear_Materials);
    const noSpecs = /Spec table not rendered/.test(r.Model_Code);
    return {
      Market_Availability: `${soldInSea(r) ? "MY" : "US/EU"} (${statusOf(r)})`,
      Category: CATEGORIES[r.Category] ?? DEFAULT_CATEGORY,
      Series: okumaSeriesName(r.Series),
      Model: noSpecs ? "Specs not published" : r.Model_Code.replace(/\s+braided$/, ""),
      Gear_Ratio: r.Gear_Ratio.replace(/:1$/, ""),
      Practical_Drag_kg: "",
      Max_Drag_kg: dragKg(r.Max_Drag),
      Weight_g: grams(r.Weight),
      Spool_Dia_mm: "",
      Spool_Stroke_mm: "",
      Nylon_Line: lineText(r.Mono_Fluoro_Line),
      Fluoro_Line: "",
      PE_Braided: lineText(r.PE_Braid_Line),
      Max_Retrieve_cm: retrieveCm(r.Retrieve),
      Handle_mm: "",
      Bearings_BB_RB: r.Bearings_BB_RB,
      Body_Material: m.body,
      Rotor_Material: m.rotor,
      Gear_Drag_Tech: m.tech.join("; "),
      Waterproofing: m.water,
      JDM_Code: "",
      JDM_MSRP_JPY: "",
      Malaysia_Est_Retail_RM: rmText(r.Malaysia_Est_Retail_RM),
      Source_URL: r.Source_URL.split(";")[0].trim(),
    };
  });
}

export function loadOkumaFactsheet(file: string): FactsheetSeries[] {
  return seriesFromRows(normalise(readRows(file)), readPrices(file));
}
