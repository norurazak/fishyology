// Reads a brand reel factsheet CSV from data/reel-factsheets/ at build time and
// groups its rows into series for the brand spinning reel guides.
// The CSV is the source of truth: update the file, rebuild, and the page follows.

import fs from "fs";
import path from "path";
import { FX } from "@/lib/reelFactsheetTypes";
import { newYearOf } from "@/lib/newYear";
import type { FactsheetModel, FactsheetSeries, MarketCode, SeriesGroup, StreetPrice } from "@/lib/reelFactsheetTypes";

const FACTSHEET_DIR = path.join(process.cwd(), "data", "reel-factsheets");

export type Row = Record<string, string>;

/** Minimal RFC 4180 parser: quoted fields may hold commas, quotes ("") and line breaks. */
function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;

  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else quoted = false;
      } else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") {
      row.push(field);
      field = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else field += c;
  }
  if (field || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((r) => r.some((f) => f.trim() !== ""));
}

export function readRows(file: string): Row[] {
  const text = fs.readFileSync(path.join(FACTSHEET_DIR, file), "utf8").replace(/^﻿/, "");
  const [header, ...body] = parseCsv(text);
  return body.map((cells) => Object.fromEntries(header.map((h, i) => [h.trim(), (cells[i] ?? "").trim()])));
}

function num(value: string): number | null {
  if (!/^\d+(\.\d+)?$/.test(value)) return null;
  return parseFloat(value);
}

/** "2~170 / 2.5~150 (No.-m)" or "2~170, 2.5~150" → "No.2-170m · No.2.5-150m". */
function fmtLine(raw: string, defaultUnit: "No." | "lb" | "PE"): string {
  if (!raw) return "";
  const unit = raw.includes("(lb-m)") ? "lb" : raw.includes("(No.-m)") ? "No." : defaultUnit;
  return raw
    .replace(/\((lb|No\.)-m\)/, "")
    .split(/\s*[/,]\s*/)
    .map((seg) => seg.trim())
    .filter(Boolean)
    .map((seg) => {
      const [size, metres] = seg.split("~");
      if (!metres) return seg;
      if (unit === "lb") return `${size}lb-${metres}m`;
      return `${unit}${size}-${metres}m`;
    })
    .join(" · ");
}

/** The PE column can carry "PE:…; PP:…" (PowerPro, in lb) as well as plain PE sizes. */
function splitBraid(raw: string): { pe: string; powerPro: string } {
  let pe = "";
  let powerPro = "";
  for (const part of raw.split(";").map((p) => p.trim()).filter(Boolean)) {
    if (part.startsWith("PP:")) powerPro = fmtLine(part.slice(3), "lb");
    else pe = fmtLine(part.replace(/^PE:/, ""), "PE");
  }
  return { pe, powerPro };
}

function market(value: string): { code: MarketCode; status: string } {
  const status = value.match(/\(([^)]+)\)/)?.[1] ?? "";
  const hasMy = /MY/.test(value);
  const hasJdm = /JDM/.test(value);
  return { code: hasMy && hasJdm ? "MY & JDM" : hasMy ? "MY" : "JDM", status };
}

/** Size number with its prefix: "C3000" (Shimano), "LT2500" or "SF2000" (Daiwa, after any variant word like FC or PC). */
function sizeClass(model: string): string | null {
  return model.match(/^(?:(?:ST|HD|FC|PC)\s+)*((?:LT|SF)\d{3,5}|C?\d{3,5})(?=\D|$)/)?.[1] ?? null;
}

function groupOf(category: string): SeriesGroup {
  if (/Large SW/.test(category)) return "large-sw";
  if (/Lever-Brake/.test(category)) return "lever-brake";
  if (/Surf|Match|Bait|Feeder|Carp|Live Liner/.test(category)) return "surf-bait";
  if (/Seabass|Light Salt|Eging|Yaen/.test(category)) return "light-salt";
  if (/^Entry/.test(category)) return "entry";
  return "general";
}

/**
 * Factsheet categories pair uses ("General / Bass", "Yaen / Squid"). Split them into single uses so a
 * reader can filter by one. A few parts are renamed so the same use reads the same everywhere.
 */
const USE_ALIASES: Record<string, string[]> = {
  "Bass-Specific": ["Bass"],
  Salt: ["Light Salt"],
  "Large SW": ["Large Saltwater"],
  "Lever-Brake Iso": ["Lever Brake", "Iso"],
  "Lever-Brake Light": ["Lever Brake"],
  Eging: ["Eging", "Squid"],
  // Every "Big Pit" series is also "Surf", so it adds nothing as a separate filter.
  "Big Pit": [],
};

function usesOf(category: string): string[] {
  const parts = category.split("/").map((p) => p.trim()).filter(Boolean);
  return [...new Set(parts.flatMap((p) => USE_ALIASES[p] ?? [p]))];
}

/** Series names carry a model year ("23 STRADIC"); the MY site sometimes drops it. This is the name without it. */
function seriesKey(name: string): string {
  return name.replace(/^\d{2}(?:[-/]\d{2})?\s+/, "").toUpperCase();
}


function mostCommon(values: string[]): string {
  const counts = new Map<string, number>();
  for (const v of values) if (v) counts.set(v, (counts.get(v) ?? 0) + 1);
  let best = "";
  let bestCount = 0;
  for (const [v, c] of counts) if (c > bestCount) [best, bestCount] = [v, c];
  return best;
}

function unique<T>(values: T[]): T[] {
  return Array.from(new Set(values));
}

function minOf(values: (number | null)[]): number | null {
  const nums = values.filter((v): v is number => v != null);
  return nums.length ? Math.min(...nums) : null;
}

function maxOf(values: (number | null)[]): number | null {
  const nums = values.filter((v): v is number => v != null);
  return nums.length ? Math.max(...nums) : null;
}

/**
 * Checked shop prices sit beside the factsheet in "<name>.prices.csv" (Series, Model, Price,
 * Currency, Retailer, Listed_As, URL, Checked), keyed by the factsheet's own Series and Model,
 * so the factsheet itself stays as the brand sheet was supplied.
 */
export function readPrices(file: string): Map<string, StreetPrice> {
  const pricesFile = file.replace(/\.csv$/, ".prices.csv");
  const prices = new Map<string, StreetPrice>();
  if (!fs.existsSync(path.join(FACTSHEET_DIR, pricesFile))) return prices;
  for (const r of readRows(pricesFile)) {
    const price = num(r.Price);
    const currency = r.Currency === "GBP" || r.Currency === "USD" || r.Currency === "EUR" || r.Currency === "JPY" || r.Currency === "MYR" ? r.Currency : null;
    if (price == null || currency == null) continue;
    const perUsd = { USD: 1, GBP: FX.usdPerGbp, EUR: FX.usdPerEur, JPY: 1 / FX.jpyPerUsd, MYR: 1 / FX.myrPerUsd }[currency];
    prices.set(`${r.Series}|${r.Model}`, {
      price,
      currency,
      usd: price * perUsd,
      retailer: r.Retailer,
      listedAs: r.Listed_As,
      url: r.URL,
      checked: r.Checked,
    });
  }
  return prices;
}

function toModel(row: Row, street: StreetPrice | null): FactsheetModel {
  const m = market(row.Market_Availability);
  const braid = splitBraid(row.PE_Braided);
  const jdmPrice = num(row.JDM_MSRP_JPY);
  return {
    model: row.Model,
    market: m.code,
    status: m.status,
    sizeClass: sizeClass(row.Model),
    gear: num(row.Gear_Ratio),
    practicalDrag: row.Practical_Drag_kg,
    maxDrag: num(row.Max_Drag_kg),
    maxDragText: row.Max_Drag_kg,
    weight: num(row.Weight_g),
    spoolDia: num(row.Spool_Dia_mm),
    stroke: num(row.Spool_Stroke_mm),
    nylon: fmtLine(row.Nylon_Line, "No."),
    fluoro: fmtLine(row.Fluoro_Line, "No."),
    pe: braid.pe,
    powerPro: braid.powerPro,
    retrieve: num(row.Max_Retrieve_cm),
    handle: num(row.Handle_mm),
    bearings: row.Bearings_BB_RB,
    jdmCode: row.JDM_Code,
    jdmPrice,
    jdmPriceText: jdmPrice == null ? row.JDM_MSRP_JPY : "",
    street,
  };
}

export function loadFactsheet(file: string): FactsheetSeries[] {
  return seriesFromRows(readRows(file), readPrices(file));
}

/** Groups factsheet rows (in the Shimano column layout) into series, in the order the rows first name them. */
export function seriesFromRows(rows: Row[], prices: Map<string, StreetPrice> = new Map()): FactsheetSeries[] {
  const order: string[] = [];
  const byKey = new Map<string, Row[]>();

  // A series name without a year joins the one dated series it matches ("SPHEROS SW" → "21 SPHEROS SW").
  // Two dated names never merge: "18 BB-X REMARE" and "26 BB-X REMARE" are different generations.
  const dated = new Map<string, string[]>();
  for (const name of new Set(rows.map((r) => r.Series))) {
    if (/^\d/.test(name)) dated.set(seriesKey(name), [...(dated.get(seriesKey(name)) ?? []), name]);
  }
  const keyFor = (name: string) => {
    if (/^\d/.test(name)) return name.toUpperCase();
    const matches = dated.get(seriesKey(name)) ?? [];
    return matches.length === 1 ? matches[0].toUpperCase() : name.toUpperCase();
  };

  for (const row of rows) {
    const key = keyFor(row.Series);
    if (!byKey.has(key)) {
      byKey.set(key, []);
      order.push(key);
    }
    byKey.get(key)!.push(row);
  }

  return order.map((key) => {
    const seriesRows = byKey.get(key)!;
    const models = seriesRows.map((r) => toModel(r, prices.get(`${r.Series}|${r.Model}`) ?? null));
    const streetPrices = models.map((m) => m.street?.usd ?? null);
    const statuses = unique(models.map((m) => m.status).filter(Boolean));
    const category = mostCommon(seriesRows.map((r) => r.Category));
    // Prefer the name that carries a model year, e.g. "21 SPHEROS SW" over "SPHEROS SW".
    const name = seriesRows.find((r) => /^\d/.test(r.Series))?.Series ?? seriesRows[0].Series;
    const rmPrice = mostCommon(seriesRows.map((r) => r.Malaysia_Est_Retail_RM));
    const rmLowMatch = rmPrice.match(/RM\s?([\d,]+)/);
    const jdmPrices = models.map((m) => m.jdmPrice);

    return {
      key,
      name,
      category,
      group: groupOf(category),
      uses: usesOf(category),
      models,
      soldInMalaysia: models.some((m) => m.market !== "JDM"),
      jdmOnly: models.every((m) => m.market === "JDM"),
      isNew: statuses.some((s) => /NEW|Added/i.test(s)),
      newYear: newYearOf(name, statuses),
      upcoming: statuses.some((s) => /20(2[7-9]|3\d)/.test(s)),
      statuses,
      rmPrice,
      streetMin: minOf(streetPrices),
      streetMax: maxOf(streetPrices),
      rmLow: rmLowMatch ? parseInt(rmLowMatch[1].replace(/,/g, ""), 10) : null,
      jdmMin: minOf(jdmPrices),
      jdmMax: maxOf(jdmPrices),
      weightMin: minOf(models.map((m) => m.weight)),
      weightMax: maxOf(models.map((m) => m.weight)),
      dragMin: minOf(models.map((m) => m.maxDrag)),
      dragMax: maxOf(models.map((m) => m.maxDrag)),
      gears: unique(models.map((m) => m.gear).filter((g): g is number => g != null)).sort((a, b) => a - b),
      bearings: unique(models.map((m) => m.bearings).filter(Boolean)),
      sizes: unique(models.map((m) => m.sizeClass ?? m.model)),
      body: mostCommon(seriesRows.map((r) => r.Body_Material)),
      rotor: mostCommon(seriesRows.map((r) => r.Rotor_Material)),
      tech: mostCommon(seriesRows.map((r) => r.Gear_Drag_Tech))
        .split(";")
        .map((t) => t.trim())
        .filter(Boolean),
      water: mostCommon(seriesRows.map((r) => r.Waterproofing)),
      source: mostCommon(seriesRows.map((r) => r.Source_URL)),
    };
  });
}
