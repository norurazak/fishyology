// Shared adapter for brand factsheets in the 21-column "US layout" (Market_Availability, Category,
// 2026_Status, Release_Year, Series, Model, Gear_Ratio, Retrieve_Rate, Max_Drag, Weight, Mono_Fluoro_Line,
// PE_Braid_Line, Handle_Config, Bearings_BB_RB, Body_Rotor_Gear_Materials, SKU, MSRP_USD,
// Malaysia_Est_Retail_RM, ...). Rows are in imperial units. Each brand passes a config with its series
// (in tier order), how to name a model, and any row fixes; this turns the rows into the Shimano layout
// and hands them to seriesFromRows.
//
// Prices: a <factsheet>.prices.csv sidecar wins when it exists (shop-checked prices). Without one, each
// model gets the sheet's own MSRP_USD, labelled as unverified ("checked against the factsheet only").

import { readPrices, readRows, seriesFromRows, type Row } from "@/lib/reelFactsheet";
import type { FactsheetSeries, StreetPrice } from "@/lib/reelFactsheetTypes";

export interface SheetSeriesConfig {
  /** Name the guide uses, with the model year where the brand gives one. */
  name: string;
  /** Uses joined by " / ", e.g. "Inshore / Surf"; the first part also sets the series group. */
  category: string;
  body?: string;
  rotor?: string;
  water?: string;
  tech?: string[];
}

export interface SheetBrandConfig {
  /** Brand name for the price label, e.g. "Seviin". */
  brand: string;
  /** Raw Series value → config, in tier order (the order the guide lists them in). */
  series: Record<string, SheetSeriesConfig>;
  /** The model name the guide shows, e.g. the size. Must be unique within a series. */
  model: (r: Row) => string;
  /** Fix known errors in a raw row before it is read (documented where it is defined). */
  fix?: (r: Row) => Row;
}

const LB_PER_KG = 2.20462;
const G_PER_OZ = 28.3495;
const M_PER_YD = 0.9144;

/** "25 lb (11.3kg)" or "15 lbs." → "11.3" (kg to one decimal). */
function dragKg(raw: string): string {
  const lb = raw.match(/([\d.]+)\s*lb/)?.[1];
  return lb ? (Math.round((parseFloat(lb) / LB_PER_KG) * 10) / 10).toString() : "";
}

/** "9.8 oz." → "278" (grams). */
function grams(raw: string): string {
  const oz = raw.match(/([\d.]+)\s*oz/)?.[1];
  return oz ? Math.round(parseFloat(oz) * G_PER_OZ).toString() : "";
}

/** '25"' or '22" / Turn' or "26 in" → cm per handle turn. */
function retrieveCm(raw: string): string {
  const inches = raw.match(/([\d.]+)\s*(?:"|in\b)/)?.[1];
  return inches ? Math.round(parseFloat(inches) * 2.54).toString() : "";
}

/** "4lb~175yd, 6lb~110yd" or "PowerPro braid: 10lb/150yd" → "4lb-160m, 6lb-101m". */
function lineText(raw: string): string {
  return [...raw.matchAll(/([\d.]+)\s*lb\s*[~/]\s*([\d.]+)\s*yds?/g)]
    .map((m) => `${m[1]}lb-${Math.round(parseFloat(m[2]) * M_PER_YD)}m`)
    .join(", ");
}

/** "5.2:1" or "5.9" → "5.2" / "5.9". */
const gearOf = (raw: string) => raw.match(/^\d+(?:\.\d+)?/)?.[0] ?? "";

/** "7+1 Sealed Stainless Steel" → "7+1"; "9 (total listed on site…)" → "9"; "N+A" → "". */
const bearingsOf = (raw: string) => raw.match(/\d+\+\d+/)?.[0] ?? raw.match(/^\d+\b/)?.[0] ?? "";

/** "RM700 ~ RM950+ (Import Only)" → "RM700 ~ RM950+". */
const rmText = (raw: string) => raw.match(/RM[\d,]+\s*~\s*RM[\d,]+\+?/)?.[0] ?? "";

/** "NEW 2026" / "NEW 2027" for releases from 2026 on; otherwise the release year where given. */
function statusOf(r: Row): string {
  if (/^20(2[6-9]|3\d)$/.test(r.Release_Year)) return `NEW ${r.Release_Year}`;
  if (/^\d{4}$/.test(r.Release_Year)) return `${r.Release_Year} release`;
  return "Active";
}

const soldOut = (r: Row) => /out of stock/i.test(`${r.Model} ${r["2026_Status"]}`);

export function loadSheetFactsheet(file: string, cfg: SheetBrandConfig): FactsheetSeries[] {
  const raw = readRows(file).map((r) => (cfg.fix ? cfg.fix(r) : r));
  const order = Object.values(cfg.series).map((s) => s.name);
  const fallbackPrices = new Map<string, StreetPrice>();

  const rows = raw.map((r) => {
    const s = cfg.series[r.Series];
    if (!s) throw new Error(`${cfg.brand} factsheet: no series config for "${r.Series}"`);
    const model = cfg.model(r);
    const usd = parseFloat(r.MSRP_USD.match(/\$([\d,.]+)/)?.[1].replace(/,/g, "") ?? "");
    if (!Number.isNaN(usd)) {
      fallbackPrices.set(`${s.name}|${model}`, {
        price: usd,
        currency: "USD",
        usd,
        retailer: `${cfg.brand} list price (factsheet)`,
        listedAs: `${r.Model.replace(/\s*\(out of stock\)/i, "")}${soldOut(r) ? " (out of stock per factsheet)" : ""}`,
        url: r.Source_URL,
        checked: "against the factsheet only",
      });
    }
    return {
      // No Japanese listing; the Malaysian figure is an import estimate, so every series is the "other" market.
      Market_Availability: `US (${statusOf(r)})`,
      Category: s.category,
      Series: s.name,
      Model: model,
      Gear_Ratio: gearOf(r.Gear_Ratio),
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
      Bearings_BB_RB: bearingsOf(r.Bearings_BB_RB),
      Body_Material: s.body ?? "",
      Rotor_Material: s.rotor ?? "",
      Gear_Drag_Tech: (s.tech ?? []).join("; "),
      Waterproofing: s.water ?? "",
      JDM_Code: "",
      JDM_MSRP_JPY: "",
      Malaysia_Est_Retail_RM: rmText(r.Malaysia_Est_Retail_RM),
      Source_URL: r.Source_URL,
    };
  });

  rows.sort((a, b) => order.indexOf(a.Series) - order.indexOf(b.Series));
  const checked = readPrices(file);
  return seriesFromRows(rows, checked.size ? checked : fallbackPrices);
}
