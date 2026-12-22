// Adapter for brand baitcasting reel factsheets. The CSVs use the same 26-column layout as the overhead
// factsheets, so rows get the overhead adapter's cell clean-up (lib/overheadFactsheet.ts) and then:
//
// - A row that lists several models with one gear ratio each ("100 / 100H / 100XH" at "6.3 / 7.1 / 8.1") is
//   split into one model per ratio. The retrieve follows when it lists as many values; a range ("63-83") goes to
//   the slowest and fastest models, and a single figure to the fastest. Rows whose counts don't line up ("70 / 71", a hand pair) stay as one model.
// - Bare line cells ("8lb-50m") read as lb–metres, and a yen range ("87000-89000") keeps its lower figure.
// - Each series is grouped from its category: BFS & finesse, low-profile, round, big bait and heavy saltwater.
//
// Editorial notes, prices and capacity come from the Baitcasting Reel Master Guide (lib/baitcastGuideData.ts),
// matched to the factsheet's series by name.

import { readPrices, readRows, seriesFromRows, type Row } from "@/lib/reelFactsheet";
import type { FactsheetSeries, SeriesGroup, SeriesNote } from "@/lib/reelFactsheetTypes";
import { BRANDS as BAITCAST_BRANDS, type Brand as BaitcastBrand, type ReelSeries } from "@/lib/baitcastGuideData";
import { highest, lineCell, marketCell, readSpecs, rmCell, withSpecs, yearless } from "@/lib/overheadFactsheet";

/** The baitcasting master guide's entry for a brand, by the id it uses there ("abugarcia" for Abu Garcia). */
export function baitcastMaster(id: string): BaitcastBrand {
  const b = BAITCAST_BRANDS.find((x) => x.id === id);
  if (!b) throw new Error(`No baitcasting master-guide entry "${id}"`);
  return b;
}

const parts = (cell: string) => cell.split(/\s*\/\s*/).map((p) => p.trim()).filter(Boolean);

/**
 * One row per model where the row lists several gear ratios: one per listed model ("100 / 100H / 100XH" at
 * "6.3 / 7.1 / 8.1"), or, for a single model name, one per ratio ("Supreme LP" at "5.4 / 6.3" → "Supreme LP 5.4:1"
 * and "Supreme LP 6.3:1"). Rows whose counts don't line up ("70 / 71", a hand pair at one ratio) stay as they are.
 */
function splitModels(r: Row): Row[] {
  let models = parts(r.Model);
  const gears = parts(r.Gear_Ratio);
  if (models.length === 1 && gears.length > 1) models = gears.map((g) => `${models[0]} ${g}:1`);
  if (models.length < 2 || gears.length !== models.length) return [r];
  const ratios = gears.map(parseFloat);
  const retrieves = parts(r.Max_Retrieve_cm);
  const range = retrieves.length === 1 ? r.Max_Retrieve_cm.match(/^([\d.]+)\s*-\s*([\d.]+)$/) : null;
  // Fewer retrieve figures than ratios: each goes to the ratio it fits, at about 10cm of line per turn per
  // point of ratio (Zenon MG-X: 83.8cm is the 8.3:1; Hakai DT's 64 and 76cm are the 6.2 and 7.3).
  const fitted = new Map<number, string>();
  if (!range && retrieves.length < models.length)
    for (const v of retrieves) {
      const want = parseFloat(v) / 10.2;
      const free = ratios.map((g, i) => ({ i, d: Math.abs(g - want) })).filter((x) => !fitted.has(x.i));
      const best = free.sort((a, b) => a.d - b.d)[0];
      if (best) fitted.set(best.i, v);
    }
  return models.map((model, i) => ({
    ...r,
    Model: model,
    Gear_Ratio: gears[i],
    Max_Retrieve_cm:
      retrieves.length === models.length
        ? retrieves[i]
        : range
          ? i === 0
            ? range[1]
            : i === models.length - 1
              ? range[2]
              : ""
          : (fitted.get(i) ?? ""),
  }));
}

/** "8lb-50m" → "8lb~50m" and "10lb-130yd" → "10lb~130yd", so the overhead adapter reads them as lb–metres. */
const bareLine = (raw: string) => raw.replace(/^([\d.]+lb)-([\d,]+(?:m|yd))$/, "$1~$2");

/** A bare ringgit figure ("1695") reads as "RM1695"; ranges go through the overhead adapter. */
const rm = (raw: string) => (/^\d+$/.test(raw) ? `RM${raw}` : rmCell(raw));

/** Baitcasting series groups, first match wins: the map's "use" filter and the tier rows. */
export function baitcastGroup(category: string): SeriesGroup {
  if (/Round/i.test(category)) return "round";
  if (/BFS/i.test(category)) return "bfs";
  if (/Inshore|Offshore/i.test(category)) return "heavy-salt";
  if (/Big Bait|Heavy Duty|Heavy \//i.test(category)) return "big-bait";
  return "low-profile";
}

/** Single uses for a series, from its category, tech list and name together. */
const USE_RULES: [RegExp, string][] = [
  [/BFS|\bBF\b|Finesse|FTB|Air Spool|\bAIR TW\b/i, "BFS"],
  [/\bI-DC|\bDC\b|VOLTIQ|Digital/i, "Digital Brake"],
  [/\bSV\b(?! ?Infinity)|SV Concept|SV Spool|SV Boost/i, "SV"],
  [/Mag ?force|MAG-Z|MagTrax|Magnetic|ParaMag|FTB/i, "Magnetic"],
  [/SVS|IVCB|Centrifugal|6-Way/i, "Centrifugal"],
  [/Big Bait|\bMD\b|Beast|Heavy Duty|Heavy \//i, "Big Bait"],
  [/Saltwater|Inshore|Offshore|PE Special/i, "Saltwater"],
  [/High Speed|Rocket/i, "High Speed"],
  [/Power Crank|Winch/i, "Power Crank"],
  [/Flagship/i, "Flagship"],
];

/** Applications the baitcasting uses sit under, for the series explorer's filter rows. */
export const BAITCAST_APPLICATIONS: { name: string; uses: string[] }[] = [
  { name: "Finesse", uses: ["BFS"] },
  { name: "Braking", uses: ["Digital Brake", "SV", "Magnetic", "Centrifugal"] },
  { name: "Profile", uses: ["Low-Profile", "Round"] },
  { name: "Heavy", uses: ["Big Bait", "Saltwater", "Power Crank"] },
  { name: "Tier & speed", uses: ["Flagship", "High Speed"] },
];

const norm = (s: string) => s.toUpperCase().replace(/^\d{2}(?:[-/]\d{2})?\s+/, "").replace(/[^A-Z0-9]+/g, " ").trim();

/**
 * The master-guide lineup entry for a factsheet series: the entry with the longest name (or "/"-separated part
 * of its name, with any bracketed variant list dropped) that starts the series name, e.g. "STEEZ SV TW" →
 * "Steez (SV TW, A II, Air)". `aliases` maps a series name without its year to an entry where names don't line up.
 */
export function baitcastEntry(master: BaitcastBrand, s: FactsheetSeries, aliases: Record<string, string> = {}): ReelSeries | null {
  const alias = aliases[yearless(s.key)];
  if (alias) return master.lineup.find((l) => l.s === alias) ?? null;
  const name = norm(s.name);
  let best: ReelSeries | null = null;
  let bestLen = 0;
  for (const l of master.lineup) {
    const names = [...l.s.split(/\s*[/·]\s*/), ...l.s.replace(/\([^)]*\)/g, " ").split(/\s*[/·]\s*/)];
    for (const part of names) {
      const p = norm(part);
      if (p && p.length > bestLen && (name === p || name.startsWith(`${p} `))) {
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

export interface BaitcastLoadOptions {
  /** Series name without its year → master-guide entry name, where the names don't line up. */
  aliases?: Record<string, string>;
  /** Notes for series the master guide doesn't cover, by series name without its year. */
  notes?: Record<string, SeriesNote>;
  /** Group per series name without its year, where the category doesn't say. */
  groups?: Record<string, SeriesGroup>;
  /** Extra uses per series name without its year. */
  uses?: Record<string, string[]>;
  fix?: (r: Row) => Row;
}

export interface BaitcastLoad {
  series: FactsheetSeries[];
  notes: Record<string, SeriesNote>;
  /** Series whose price is the master guide's approximate range (no factsheet price). */
  masterPriced: number;
}

/**
 * Reads a brand's baitcasting factsheet. `masterId` is the brand's id in the Baitcasting Reel Master Guide, or
 * null for a brand it doesn't cover (notes then come from `opts.notes` alone).
 */
export function loadBaitcastFactsheet(file: string, masterId: string | null, opts: BaitcastLoadOptions = {}): BaitcastLoad {
  const { aliases = {}, fix } = opts;
  const specs = readSpecs(file);
  const rows = readRows(file)
    .map((r) => (fix ? fix(r) : r))
    .map((r) => withSpecs(r, specs))
    .flatMap(splitModels)
    .map((r) => ({
      ...r,
      Market_Availability: marketCell(r.Market_Availability),
      Gear_Ratio: highest(r.Gear_Ratio),
      Max_Drag_kg: highest(r.Max_Drag_kg),
      Max_Retrieve_cm: highest(r.Max_Retrieve_cm.replace(/^([\d.]+)\s*-\s*([\d.]+)$/, "$1 / $2")),
      Nylon_Line: lineCell(bareLine(r.Nylon_Line)),
      Fluoro_Line: lineCell(bareLine(r.Fluoro_Line)),
      PE_Braided: lineCell(bareLine(r.PE_Braided)),
      Rotor_Material: "",
      JDM_MSRP_JPY: r.JDM_MSRP_JPY.match(/^(\d+)\s*-\s*\d+$/)?.[1] ?? r.JDM_MSRP_JPY,
      // Two weights in one cell ("162 / 159", by hand) or a range ("198-204") keep the first.
      Weight_g: (parts(r.Weight_g)[0] ?? "").replace(/^([\d.]+)\s*-\s*[\d.]+$/, "$1"),
      Malaysia_Est_Retail_RM: rm(r.Malaysia_Est_Retail_RM),
    }));

  const master = masterId ? baitcastMaster(masterId) : null;
  const notes: Record<string, SeriesNote> = {};
  let masterPriced = 0;

  const series = seriesFromRows(rows, readPrices(file)).map((s) => {
    const name = yearless(s.key);
    const entry = master ? baitcastEntry(master, s, aliases) : null;
    if (opts.notes?.[name]) notes[s.key] = opts.notes[name];
    else if (entry) notes[s.key] = { tier: entry.t, advantage: entry.a, weakness: entry.k, bestFor: entry.ap };
    const group = opts.groups?.[name] ?? baitcastGroup(s.category);
    const text = `${s.category} ${s.tech.join(" ")} ${s.name}`;
    const uses = [
      ...new Set([
        ...USE_RULES.filter(([re]) => re.test(text)).map(([, u]) => u),
        group === "round" ? "Round" : "Low-Profile",
        ...(opts.uses?.[name] ?? []),
      ]),
    ];
    const out: FactsheetSeries = { ...s, group, uses };
    // No factsheet price: use the master guide's approximate range for the series, in US dollars.
    const range = entry && !opts.notes?.[name] ? usdRange(entry.p) : null;
    if (range && s.rmLow == null && s.streetMin == null) {
      out.streetMin = range[0];
      out.streetMax = range[1];
      masterPriced++;
    }
    return out;
  });

  return { series, notes, masterPriced };
}
