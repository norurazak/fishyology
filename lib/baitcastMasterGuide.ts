// Builds the Baitcasting Reel Master Guide's data from every baitcasting brand factsheet (the same loads the brand
// pages make). One point per series and frame size: "Curado DC 150" and "Curado DC 200" are two points, but the
// gear-ratio and left/right-hand versions of a size are one, as the user asked for ("all models, not every variant").
// Baitcasters are shopped by job, so the explorer bands by use group; the frame size drives the size translator.

import { BAITCAST_BRAND_PAGES, type BaitcastBrandPage } from "@/lib/baitcastBrandPages";
import { loadBaitcastFactsheet } from "@/lib/baitcastFactsheet";
import { BRAND_COLORS, OTHER_BRAND_COLOR } from "@/lib/baitcastGuideData";
import { brandTile } from "@/lib/overheadBrandPages";
import { displayName, yearless } from "@/lib/overheadFactsheet";
import { bearingTotal } from "@/lib/masterGuide";
import { PE1_VOLUME, spoolVolume } from "@/lib/reelCapacity";
import {
  BAITCAST_FRAMES,
  BAITCAST_PRICE_BANDS,
  BAITCAST_USES,
  type MasterData,
  type MasterPoint,
} from "@/lib/masterGuideTypes";
import { seriesAnchor, usdFromJpy, usdFromMyr, type FactsheetModel, type FactsheetSeries } from "@/lib/reelFactsheetTypes";

export interface BaitcastLineup {
  cfg: BaitcastBrandPage;
  series: FactsheetSeries[];
}

let lineups: BaitcastLineup[] | null = null;

/** Every baitcasting brand's series, loaded once per build. */
export function loadBaitcastLineups(): BaitcastLineup[] {
  lineups ??= BAITCAST_BRAND_PAGES.map((cfg) => ({
    cfg,
    series: loadBaitcastFactsheet(cfg.file, cfg.masterId, {
      aliases: cfg.aliases,
      notes: cfg.notes,
      groups: cfg.groups,
      uses: cfg.uses,
      fix: cfg.fix,
    }).series,
  }));
  return lineups;
}

const round = (n: number | null, dp = 0) => (n == null ? null : Math.round(n * 10 ** dp) / 10 ** dp);
const USE_INDEX = new Map<string, number>(BAITCAST_USES.map((u, i) => [u.key, i]));

/** Frame sizes printed in a model code: "150HG" → [150], "TW 103XHL" → [103]. Gear ratios ("7.1:1") don't count. */
const codeSizes = (model: string) => [...model.matchAll(/(?<![\d.])(\d{2,4})(?![\d.:])/g)].map((x) => Number(x[1]));

/** A model code's size on Shimano's scale: Daiwa's 1000/1016 are its 100, Abu's round 4600/5500/6500 step up a class. */
function shimanoSize(n: number): number {
  const ROUND: Record<number, number> = { 1: 100, 2: 100, 3: 150, 4: 200, 5: 300, 6: 400 };
  if (n === 800) return 70; // Daiwa's compact Alphas
  return n >= 1000 ? (ROUND[Math.floor(n / 1000)] ?? 0) : n;
}

/**
 * The frame class of one model, as an index into BAITCAST_FRAMES, or -1 when nothing says: a size set for the series
 * in the brand config, the size in the model code, or a BFS series with no code (always the smallest frame).
 */
function frameOf(m: FactsheetModel, s: FactsheetSeries, cfg: BaitcastBrandPage): { frame: number; size: number | null } {
  const set = cfg.mapSizes?.[yearless(s.key)];
  if (set) return { frame: set - 1, size: null };
  const sizes = cfg.sizeCodes === false ? [] : codeSizes(m.model).filter((n) => shimanoSize(n) >= 30 && shimanoSize(n) <= 600);
  if (sizes.length) {
    const top = Math.max(...sizes.map(shimanoSize));
    return { frame: BAITCAST_FRAMES.findIndex((f) => top <= f.upTo), size: Math.max(...sizes) };
  }
  return { frame: s.group === "bfs" ? 0 : -1, size: null };
}

/** A model's price and where it comes from (an index into BAITCAST_PRICE_SOURCES). */
function priceOf(m: FactsheetModel, s: FactsheetSeries): { p: number | null; ps: number } {
  if (m.street) return { p: m.street.usd, ps: /factsheet/i.test(m.street.retailer) ? 1 : 0 };
  if (m.jdmPrice) return { p: usdFromJpy(m.jdmPrice), ps: 2 };
  if (s.rmLow) return { p: usdFromMyr(s.rmLow), ps: 3 };
  if (s.streetMin) return { p: s.streetMin, ps: 4 };
  return { p: null, ps: 4 };
}

const DIGITAL = (s: FactsheetSeries) => s.uses.includes("Digital Brake");

/** A size the series name already carries ("Kapstan Elite 300") isn't repeated after it. */
const inName = (name: string, n: number) => new RegExp(`(^|\\D)${n}(\\D|$)`).test(name);

/**
 * What the explorer shows after the series name: the sizes ("150 / 200"), or for a one-model series without a size,
 * the model name with the series name taken out ("Revo5 Rocket" + "Rocket" → ""). Empty when it would repeat.
 */
function modelLabel(name: string, sizes: number[], ms: FactsheetModel[]): string {
  if (sizes.length) return sizes.filter((n) => !inName(name, n)).join(" / ");
  if (ms.length !== 1) return "";
  const bare = (w: string) => w.replace(/[^a-z0-9.]/gi, "").toLowerCase();
  const inSeries = new Set(name.split(/\s+/).map(bare));
  const words = ms[0].model.split(/\s+/).filter((w) => bare(w) && !inSeries.has(bare(w)));
  return words.join(" ").replace(/^[\s/]+|[\s/]+$/g, "");
}

/** Server-side facts about each series, in the same order as MasterData.series, for the insights and FAQ. */
export interface SeriesFacts {
  brand: string;
  name: string;
  group: string;
  digital: boolean;
  jdmOnly: boolean;
}

export interface BaitcastMasterData extends MasterData {
  facts: SeriesFacts[];
  /** Per point, the frame class (index into BAITCAST_FRAMES, -1 unknown) and the size codes it covers. */
  frames: { frame: number; sizes: number[] }[];
  /** Factsheet models (every gear ratio and hand) behind the points. */
  variants: number;
}

export function loadBaitcastMasterData(): BaitcastMasterData {
  const data: BaitcastMasterData = { brands: [], series: [], points: [], facts: [], frames: [], variants: 0 };
  for (const { cfg, series } of loadBaitcastLineups()) {
    const b = data.brands.length;
    const id = cfg.masterId ?? cfg.slug.replace(/-/g, "");
    data.brands.push({ slug: cfg.slug, name: cfg.name, color: cfg.dot, chart: BRAND_COLORS[id] ?? OTHER_BRAND_COLOR });
    for (const s of series) {
      const si = data.series.length;
      data.series.push({
        name: s.name,
        b,
        href: `/resources/baitcasting-reel-guide/${cfg.slug}#${seriesAnchor(s.key)}`,
        surf: false,
        ...(s.newYear ? { fresh: s.newYear } : {}),
      });
      data.facts.push({ brand: cfg.name, name: displayName(s.name), group: s.group, digital: DIGITAL(s), jdmOnly: s.jdmOnly });

      // Group the series' models by frame class; every gear ratio and hand of one size becomes one point.
      const byFrame = new Map<number, FactsheetModel[]>();
      const sizesOf = new Map<number, Set<number>>();
      for (const m of s.models) {
        data.variants++;
        const { frame, size } = frameOf(m, s, cfg);
        if (!byFrame.has(frame)) {
          byFrame.set(frame, []);
          sizesOf.set(frame, new Set());
        }
        byFrame.get(frame)!.push(m);
        if (size != null) sizesOf.get(frame)!.add(size);
      }
      for (const [frame, ms] of byFrame) {
        const nums = (f: (m: FactsheetModel) => number | null) => ms.map(f).filter((n): n is number => n != null);
        const min = (a: number[]) => (a.length ? Math.min(...a) : null);
        const max = (a: number[]) => (a.length ? Math.max(...a) : null);
        const priced = ms.map((m) => priceOf(m, s)).filter((x) => x.p != null).sort((x, y) => x.p! - y.p!);
        const vols = nums((m) => spoolVolume(m));
        // Left-hand twins print one more than the right-hand size (100/101, 150/151): name the right-hand one.
        const set = sizesOf.get(frame)!;
        const sizes = [...set].filter((n) => !set.has(n - 1)).sort((x, y) => x - y);
        const point: MasterPoint = {
          s: si,
          m: modelLabel(displayName(s.name), sizes, ms),
          z: USE_INDEX.get(s.group) ?? -1,
          w: round(min(nums((m) => m.weight))),
          d: round(max(nums((m) => m.maxDrag)), 1),
          p: round(priced[0]?.p ?? null),
          g: round(max(nums((m) => m.gear)), 1),
          r: round(max(nums((m) => m.retrieve))),
          bb: max(nums((m) => bearingTotal(m.bearings))),
          c: vols.length ? Math.round(Math.max(...vols) / PE1_VOLUME / 5) * 5 : null,
          ps: priced[0]?.ps ?? 4,
          wr: DIGITAL(s),
          my: s.soldInMalaysia,
        };
        if (point.w == null && point.d == null) continue;
        data.points.push(point);
        data.frames.push({ frame, sizes });
      }
    }
  }
  return data;
}

// ---------------------------------------------------------------------------------------------------------------
// Summaries the page renders on the server.

export const median = (a: number[]): number | null => {
  if (a.length === 0) return null;
  const s = [...a].sort((x, y) => x - y);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
};

export const priceBandOf = (usd: number) => BAITCAST_PRICE_BANDS.findIndex((b) => usd < b.max);

/** For each brand, the series and sizes it makes in each frame class: "Curado DC 150/200". */
export function baitcastTranslator(data: BaitcastMasterData): { brand: MasterData["brands"][number]; cells: string[][] }[] {
  return data.brands.map((brand, bi) => {
    const cells: string[][] = BAITCAST_FRAMES.map(() => []);
    data.points.forEach((p, i) => {
      if (data.series[p.s].b !== bi) return;
      const { frame, sizes } = data.frames[i];
      if (frame < 0) return;
      const name = data.facts[p.s].name;
      const shown = sizes.filter((n) => !new RegExp(`(^|\\D)${n}(\\D|$)`).test(name));
      cells[frame].push(shown.length ? `${name} ${shown.join("/")}` : name);
    });
    return { brand, cells };
  });
}

export interface BaitcastBrandSummary {
  slug: string;
  name: string;
  color: string;
  tile: string;
  series: number;
  models: number;
  priceMin: number | null;
  priceMax: number | null;
  /** First and last use group the brand covers, as indexes into BAITCAST_USES. */
  useFrom: number;
  useTo: number;
  lightest: number | null;
  logo?: string;
}

export function baitcastBrandSummaries(data: BaitcastMasterData): BaitcastBrandSummary[] {
  return loadBaitcastLineups().map(({ cfg, series }, bi) => {
    const pts = data.points.filter((p) => data.series[p.s].b === bi);
    const prices = pts.map((p) => p.p).filter((n): n is number => n != null);
    const uses = pts.map((p) => p.z).filter((z) => z >= 0);
    const weights = pts.map((p) => p.w).filter((n): n is number => n != null);
    return {
      slug: cfg.slug,
      name: cfg.name,
      color: cfg.dot,
      tile: brandTile(cfg, 1200, 600),
      series: series.length,
      models: pts.length,
      priceMin: prices.length ? Math.min(...prices) : null,
      priceMax: prices.length ? Math.max(...prices) : null,
      useFrom: uses.length ? Math.min(...uses) : -1,
      useTo: uses.length ? Math.max(...uses) : -1,
      lightest: weights.length ? Math.min(...weights) : null,
      logo: cfg.logo?.path,
    };
  });
}

/** Figures behind the buying insights and the FAQ, all computed from the factsheets. */
export function baitcastInsights(data: BaitcastMasterData) {
  const pts = data.points;
  const f = (p: MasterPoint) => data.facts[p.s];
  const frame = (p: MasterPoint) => data.frames[pts.indexOf(p)].frame;
  const nums = (a: (number | null)[]) => a.filter((n): n is number => n != null);
  const med = (a: (number | null)[]) => median(nums(a));
  const USE = (key: string) => BAITCAST_USES.findIndex((u) => u.key === key);

  // Digital brakes against the rest, in the same use and frame (all-round low-profiles at 100–150 size).
  const std = pts.filter((p) => p.z === USE("low-profile") && frame(p) === 2);
  const dig = std.filter((p) => f(p).digital);
  const mech = std.filter((p) => !f(p).digital);
  const digital = {
    price: med(dig.map((p) => p.p)),
    mechPrice: med(mech.map((p) => p.p)),
    weight: med(dig.map((p) => p.w)),
    mechWeight: med(mech.map((p) => p.w)),
    n: dig.length,
    cheapest: [...pts.filter((p) => f(p).digital && p.p != null)].sort((a, b) => a.p! - b.p!)[0] ?? null,
    brands: [...new Set(pts.filter((p) => f(p).digital).map((p) => f(p).brand))],
  };

  // BFS against full-size low-profiles.
  const bfs = pts.filter((p) => p.z === USE("bfs"));
  const lp = pts.filter((p) => p.z === USE("low-profile"));
  const finesse = {
    price: med(bfs.map((p) => p.p)),
    lpPrice: med(lp.map((p) => p.p)),
    weight: med(bfs.map((p) => p.w)),
    lpWeight: med(lp.map((p) => p.w)),
    drag: med(bfs.map((p) => p.d)),
    n: bfs.length,
  };

  // What each price band buys in all-round low-profiles.
  const lpPriced = lp.filter((p) => p.p != null);
  const lpBands = BAITCAST_PRICE_BANDS.map((_, i) => {
    const inBand = lpPriced.filter((p) => priceBandOf(p.p!) === i);
    return { n: inBand.length, weight: med(inBand.map((p) => p.w)), drag: med(inBand.map((p) => p.d)), bearings: med(inBand.map((p) => p.bb)) };
  });

  // Strong for its weight: reels with 8kg of drag or more.
  const strong = pts.filter((p) => p.d != null && p.d >= 8 && p.w != null);
  const lightestStrong = [...strong].sort((a, b) => a.w! - b.w!)[0] ?? null;

  // Round against low-profile, for the same jobs.
  const round = pts.filter((p) => p.z === USE("round"));
  const roundVs = {
    price: med(round.map((p) => p.p)),
    weight: med(round.map((p) => p.w)),
    drag: med(round.map((p) => p.d)),
    lpDrag: med(lp.map((p) => p.d)),
    n: round.length,
  };

  // Bearings: does the count follow the price?
  const bearingsByBand = BAITCAST_PRICE_BANDS.map((_, i) => med(pts.filter((p) => p.p != null && priceBandOf(p.p) === i).map((p) => p.bb)));

  // Japan-only models.
  const jdm = pts.filter((p) => f(p).jdmOnly);

  const byUse = (get: (p: MasterPoint) => number | null) => BAITCAST_USES.map((_, i) => med(pts.filter((p) => p.z === i).map(get)));

  return {
    digital: {
      ...digital,
      cheapest: digital.cheapest && { brand: f(digital.cheapest).brand, name: f(digital.cheapest).name, model: digital.cheapest.m, p: digital.cheapest.p! },
    },
    digitalByUse: BAITCAST_USES.map((_, i) => {
      const inUse = pts.filter((p) => p.z === i);
      return inUse.length ? inUse.filter((p) => p.wr).length / inUse.length : 0;
    }),
    finesse,
    lpBands,
    lightestStrong: lightestStrong && { brand: f(lightestStrong).brand, name: f(lightestStrong).name, model: lightestStrong.m, w: lightestStrong.w!, d: lightestStrong.d! },
    strongWeight: med(strong.map((p) => p.w)),
    strongN: strong.length,
    roundVs,
    bearingsByBand,
    jdm: jdm.length,
    jdmBrands: [...new Set(jdm.map((p) => f(p).brand))],
    total: pts.length,
    dragByUse: byUse((p) => p.d),
    weightByUse: byUse((p) => p.w),
    priceByUse: byUse((p) => p.p),
    gearByUse: byUse((p) => p.g),
    noFrame: data.frames.filter((x) => x.frame < 0).length,
    unpriced: pts.filter((p) => p.p == null).length,
  };
}

export type BaitcastInsights = ReturnType<typeof baitcastInsights>;
