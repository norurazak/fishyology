// Adapter for brand overhead (conventional / baitcast) reel factsheets. The CSVs use the same 26-column layout as
// the Shimano spinning factsheet, so rows go through seriesFromRows after a little normalising:
//
// - 2-speed and multi-ratio cells ("4.7 / 2.1", "5.1 / 6.3 / 7.4", "85.1 / 38.1") keep their highest number, the
//   reel's top gear and its fastest retrieve; drag cells listing two values ("6.0 / 5.5") keep the higher one.
// - Imperial line cells ("50lb~350yd") become lb–metres, and Okuma's diameter cells ("0.37mm~320m") are kept as
//   diameters; both read the same way as the spinning guides' capacity text.
// - "Global" (Okuma) counts as sold in Malaysia; Okuma's bare ringgit ranges ("2200-3500+") get their RM prefix.
// - Spinning groups and uses don't fit overhead reels, so each series is regrouped from its category: inshore
//   casting, jigging, light boat, offshore star drag, lever drag and big game.
//
// Editorial notes, prices and capacity come from the Overhead Reel Master Guide (lib/overheadGuideData.ts),
// matched to the factsheet's series by name.
//
// Two optional files sit beside a factsheet: "<name>.prices.csv" (checked shop prices, US dollars first) and
// "<name>.specs.csv" (line capacity and weight from the maker's own product pages). The specs file only fills cells
// the factsheet leaves empty; both are keyed by Series and Model as they read after `fix`.

import fs from "node:fs";
import path from "node:path";
import { readPrices, readRows, seriesFromRows, type Row } from "@/lib/reelFactsheet";
import type { FactsheetSeries, SeriesGroup, SeriesNote } from "@/lib/reelFactsheetTypes";
import { BRANDS as OVERHEAD_BRANDS, type Brand as OverheadBrand, type OverheadSeries } from "@/lib/overheadGuideData";

const M_PER_YD = 0.9144;

/**
 * "17-21 OCEA JIGGER F CUSTOM" → "Ocea Jigger F Custom". Short codes (LD, IC, II, SLX) and words with a digit
 * (400B, G2) stay in capitals; "(SMALL" → "(Small".
 */
export function displayName(name: string): string {
  // Short words that are words, not codes ("Custom Pro", "The G.O.A.T.", "Lin 10").
  const WORDS = new Set(["AIR", "BAY", "MAX", "SEA", "PRO", "THE", "LIN"]);
  const word = (p: string) => {
    // Codes stay as written: anything with a digit, short codes like "SV", and dotted acronyms like "G.O.A.T.".
    if (/\d/.test(p) || (p.length <= 3 && !WORDS.has(p)) || /^([A-Z]\.)+$/.test(p)) return p;
    return p.replace(/^([^A-Za-z]*)([A-Za-z])(.*)$/, (_, pre: string, first: string, rest: string) => pre + first.toUpperCase() + rest.toLowerCase());
  };
  return name
    .replace(/^\d{2}(?:[-/]\d{2})?\s+/, "")
    .split(" ")
    .map((w) => w.split("-").map(word).join("-"))
    .join(" ");
}

/** A series key without its model year: "22 FATHOM II SD" → "FATHOM II SD". */
export const yearless = (key: string) => key.replace(/^\d{2}(?:[-/]\d{2})?\s+/, "");

/** The highest number in a cell such as "4.7 / 2.1" or "6.0 / 5.5"; the cell unchanged when it has none. */
export function highest(raw: string): string {
  const nums = [...raw.matchAll(/\d+(?:\.\d+)?/g)].map((m) => parseFloat(m[0]));
  // "45.4+" (Everol's 12/0) reads as its number.
  return nums.length > 1 ? String(Math.max(...nums)) : raw.replace(/\+$/, "");
}

/** Yards (or a range of yards, "300-400") to metres, keeping the range: "274–366". */
function toMetres(len: string, unit: string): string {
  return len
    .split("-")
    .map((n) => {
      const v = parseFloat(n.replace(/,/g, ""));
      return String(unit === "yd" ? Math.round(v * M_PER_YD) : Math.round(v));
    })
    .join("–");
}

/**
 * Line capacity cells: "50lb~350yd / 65lb~300yd" → "50~320 / 65~274 (lb-m)"; "0.37mm~320m" → "0.37mm-320m"
 * (no "~", so the reader keeps it as written); "PP: 50lb~530yd" keeps its PowerPro prefix.
 */
export function lineCell(raw: string): string {
  if (!raw) return raw;
  const pp = raw.startsWith("PP:");
  let body = pp ? raw.slice(3).trim() : raw;
  let imperial = false;
  body = body.replace(/([\d.]+)\s*lb\s*~\s*([\d,]+(?:-[\d,]+)?)\s*yd/g, (_, lb: string, yd: string) => {
    imperial = true;
    return `${lb}~${toMetres(yd, "yd")}`;
  });
  // Fin-Nor writes pound test against metres: "15lb~245m".
  body = body.replace(/([\d.]+)\s*lb\s*~\s*([\d,]+(?:-[\d,]+)?)\s*m\b/g, (_, lb: string, m: string) => {
    imperial = true;
    return `${lb}~${toMetres(m, "m")}`;
  });
  body = body.replace(/([\d.]+mm)\s*~\s*([\d,]+(?:-[\d,]+)?)\s*(yd|m)\b/g, (_, dia: string, len: string, unit: string) => `${dia}-${toMetres(len, unit)}m`);
  if (imperial && !pp) body = `${body} (lb-m)`;
  return pp ? `PP:${body}` : body;
}

/** "Global" (Okuma's sheet) is sold in Malaysia too; keep the status in brackets. */
export function marketCell(raw: string): string {
  // "JDM / Global" (Studio Ocean Mark): a Japanese brand that also sells worldwide.
  if (/JDM/.test(raw) && /Global/i.test(raw)) return `MY & JDM (${raw.match(/\(([^)]+)\)/)?.[1] ?? "Active"})`;
  if (/MY|JDM/.test(raw)) return raw;
  const status = raw.match(/\(([^)]+)\)/)?.[1] ?? "Active";
  return `MY (${status})`;
}

/** Okuma writes "2200-3500+" and "276-452.50"; the reader wants "RM2200 ~ RM3500+". */
export function rmCell(raw: string): string {
  if (!raw || /RM/.test(raw)) return raw;
  const m = raw.match(/^([\d,.]+)\s*-\s*([\d,.]+)(\+?)$/);
  if (!m) return raw;
  const r = (s: string) => Math.round(parseFloat(s.replace(/,/g, "")));
  return `RM${r(m[1])} ~ RM${r(m[2])}${m[3]}`;
}

/** Single uses for an overhead category, e.g. "Offshore Jigging (Star Drag)" → Jigging, Star Drag. */
const USE_RULES: [RegExp, string][] = [
  [/Big Game|Trolling/i, "Big Game"],
  [/Slow Jigging/i, "Slow Jigging"],
  [/(?<!Slow )Jigging/i, "Jigging"],
  [/Tai-Rubber/i, "Tai-Rubber"],
  [/Finesse/i, "Finesse"],
  [/Inshore/i, "Inshore"],
  [/Low-Profile/i, "Low-Profile"],
  [/Round/i, "Round"],
  [/Monster Drive/i, "Monster Drive"],
  [/Casting/i, "Casting"],
  [/Surf/i, "Surf"],
  [/Boat/i, "Boat"],
  [/Bottom/i, "Bottom"],
  [/Counter|\bIC\b|DLC/i, "Line Counter"],
  [/Levelwind/i, "Levelwind"],
  [/Star Drag/i, "Star Drag"],
  [/Lever Drag/i, "Lever Drag"],
  [/2-Speed/i, "2-Speed"],
  [/Entry/i, "Entry"],
  [/Classic/i, "Classic"],
];

function usesOf(category: string): string[] {
  const uses = USE_RULES.filter(([re]) => re.test(category)).map(([, u]) => u);
  // "Offshore" only when nothing more specific says what kind of offshore reel it is.
  if (/Offshore/i.test(category) && !uses.some((u) => /Jigging|Big Game|Lever|Star|Bottom|Casting|Line Counter|Boat/.test(u)))
    uses.push("Offshore");
  return uses.length ? uses : ["Other"];
}

/** Overhead series groups, first match wins: the map's "use" filter and the tier rows. */
export function overheadGroup(category: string): SeriesGroup {
  if (/Big Game|Trolling \(2-Speed\)|Classic Offshore/i.test(category)) return "big-game";
  if (/Lever Drag/i.test(category)) return "lever-drag";
  // Star-drag reels that aren't jiggers, e.g. Penn's "Inshore / Light Offshore (Star Drag)" Squall II SD.
  if (/\(Star Drag\)/i.test(category) && !/Jigging/i.test(category)) return "offshore-star";
  if (/Tai-Rubber|Light Boat|Light Finesse|Finesse \/|Light Jigging|Light Offshore/i.test(category)) return "light-boat";
  if (/Jigging/i.test(category)) return "jigging";
  if (/Inshore/i.test(category)) return "inshore";
  return "offshore-star";
}

/** Applications the overhead uses sit under, for the series explorer's filter rows. */
export const OVERHEAD_APPLICATIONS: { name: string; uses: string[] }[] = [
  { name: "Inshore", uses: ["Inshore", "Low-Profile", "Round", "Monster Drive", "Casting", "Surf", "Finesse"] },
  { name: "Jigging", uses: ["Jigging", "Slow Jigging", "Tai-Rubber"] },
  { name: "Boat", uses: ["Boat", "Bottom", "Line Counter", "Levelwind"] },
  { name: "Offshore", uses: ["Offshore", "Star Drag", "Lever Drag", "2-Speed", "Big Game"] },
  { name: "Entry", uses: ["Entry", "Classic"] },
];

/** The overhead master guide's entry for a brand, by the id it uses there ("abugarcia" for Abu Garcia). */
export function overheadMaster(id: string): OverheadBrand {
  const b = OVERHEAD_BRANDS.find((x) => x.id === id);
  if (!b) throw new Error(`No overhead master-guide entry "${id}"`);
  return b;
}

const norm = (s: string) => s.toUpperCase().replace(/^\d{2}(?:[-/]\d{2})?\s+/, "").replace(/[^A-Z0-9]+/g, " ").trim();

/**
 * The master-guide lineup entry for a factsheet series: the entry with the longest name (or "/"-separated part
 * of its name) that starts the series name, e.g. "OCEA JIGGER F CUSTOM" → "Ocea Jigger F Custom / LD".
 * `aliases` maps a series name without its year to a master entry name where the names don't line up.
 */
export function masterEntry(master: OverheadBrand, s: FactsheetSeries, aliases: Record<string, string> = {}): OverheadSeries | null {
  // Aliases are keyed by the series name without its model year ("FATHOM II SD").
  const alias = aliases[yearless(s.key)];
  if (alias) return master.lineup.find((l) => l.s === alias) ?? null;
  const name = norm(s.name);
  let best: OverheadSeries | null = null;
  let bestLen = 0;
  for (const l of master.lineup) {
    for (const part of l.s.split(/\s*[/·]\s*/)) {
      const p = norm(part);
      if (p.length > bestLen && (name === p || name.startsWith(`${p} `))) {
        best = l;
        bestLen = p.length;
      }
    }
  }
  return best;
}

/** "$550 – $650", "$1,200+" → [550, 650] / [1200, 1200]; null when there's no dollar figure. */
function usdRange(text: string): [number, number] | null {
  const nums = [...text.matchAll(/\$\s?([\d,]+)/g)].map((m) => parseInt(m[1].replace(/,/g, ""), 10));
  return nums.length ? [Math.min(...nums), Math.max(...nums)] : null;
}

export interface OverheadLoad {
  series: FactsheetSeries[];
  notes: Record<string, SeriesNote>;
  /** Series whose price is the master guide's approximate range (no factsheet price). */
  masterPriced: number;
}

/**
 * Reads a brand's overhead factsheet. `masterId` is the brand's id in the overhead master guide;
 * `aliases` pins series the name match gets wrong; `fix` corrects known sheet errors in a raw row.
 */
export interface OverheadLoadOptions {
  /** Series name without its year → master-guide entry name, where the names don't line up. */
  aliases?: Record<string, string>;
  /** Notes for brands the master guide doesn't cover, by series name without its year. */
  notes?: Record<string, SeriesNote>;
  /** Group per series name without its year, where the category doesn't say (e.g. lever drags written as "Offshore Overhead"). */
  groups?: Record<string, SeriesGroup>;
  /** Extra uses per series name without its year. */
  uses?: Record<string, string[]>;
  fix?: (r: Row) => Row;
}

/**
 * Reads a brand's overhead factsheet. `masterId` is the brand's id in the overhead master guide, or null for a
 * brand it doesn't cover (notes then come from `opts.notes`).
 */
/** Cells the specs file may fill. */
const SPEC_FIELDS = ["Nylon_Line", "PE_Braided", "Weight_g", "Max_Drag_kg", "Gear_Ratio", "Max_Retrieve_cm"] as const;

/** "<name>.specs.csv" beside the factsheet, by "SERIES|Model"; empty when there is none. */
export function readSpecs(file: string): Map<string, Row> {
  const specsFile = file.replace(/\.csv$/, ".specs.csv");
  const specs = new Map<string, Row>();
  if (!fs.existsSync(path.join(process.cwd(), "data", "reel-factsheets", specsFile))) return specs;
  for (const r of readRows(specsFile)) specs.set(`${r.Series.toUpperCase()}|${r.Model}`, r);
  return specs;
}

/** The row with any empty capacity, weight or drag cell filled from the specs file. */
export function withSpecs(r: Row, specs: Map<string, Row>): Row {
  const extra = specs.get(`${r.Series.toUpperCase()}|${r.Model}`);
  if (!extra) return r;
  const out = { ...r };
  for (const k of SPEC_FIELDS) if (!out[k]?.trim() && extra[k]?.trim()) out[k] = extra[k].trim();
  return out;
}

export function loadOverheadFactsheet(file: string, masterId: string | null, opts: OverheadLoadOptions = {}): OverheadLoad {
  const { aliases = {}, fix } = opts;
  const specs = readSpecs(file);
  const rows = readRows(file)
    .map((r) => (fix ? fix(r) : r))
    .map((r) => withSpecs(r, specs))
    .map((r) => ({
      ...r,
      Market_Availability: marketCell(r.Market_Availability),
      Gear_Ratio: highest(r.Gear_Ratio),
      Max_Drag_kg: highest(r.Max_Drag_kg),
      Max_Retrieve_cm: highest(r.Max_Retrieve_cm),
      Nylon_Line: lineCell(r.Nylon_Line),
      Fluoro_Line: lineCell(r.Fluoro_Line),
      PE_Braided: lineCell(r.PE_Braided),
      Rotor_Material: /^N\/?A$/i.test(r.Rotor_Material) ? "" : r.Rotor_Material,
      Malaysia_Est_Retail_RM: rmCell(r.Malaysia_Est_Retail_RM),
    }));

  const master = masterId ? overheadMaster(masterId) : null;
  const notes: Record<string, SeriesNote> = {};
  let masterPriced = 0;

  const series = seriesFromRows(rows, readPrices(file)).map((s) => {
    const name = yearless(s.key);
    const entry = master ? masterEntry(master, s, aliases) : null;
    if (entry) notes[s.key] = { tier: entry.t, advantage: entry.a, weakness: entry.k, bestFor: entry.ap };
    else if (opts.notes?.[name]) notes[s.key] = opts.notes[name];
    // The tech list says lever drag, 2-speed, line counter or levelwind where the category doesn't (Okuma).
    const tech = s.tech.filter((t) => /Lever Drag|2-Speed|Counter|\bIC\b|Levelwind|Star Drag|Low-Profile/i.test(t)).join(" ");
    const lever = s.tech.filter((t) => /Lever Drag/i.test(t)).join(" ");
    const uses = [...new Set([...usesOf(`${s.category} ${tech}`), ...(opts.uses?.[name] ?? [])])];
    const out: FactsheetSeries = {
      ...s,
      group: opts.groups?.[name] ?? overheadGroup(`${s.category} ${lever}`),
      uses: uses.length > 1 ? uses.filter((u) => u !== "Other") : uses,
    };
    // No factsheet price: use the master guide's approximate range for the series, in US dollars.
    const range = entry ? usdRange(entry.p) : null;
    if (range && s.rmLow == null && s.streetMin == null) {
      out.streetMin = range[0];
      out.streetMax = range[1];
      masterPriced++;
    }
    return out;
  });

  return { series, notes, masterPriced };
}
