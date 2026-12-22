// Builds the Overhead Reel Master Guide's data from every overhead brand factsheet (the same loads the brand pages
// make): one small record per model, a use group for the explorer, and a line class for the size translator.

import { OVERHEAD_BRAND_PAGES, brandTile, type OverheadBrandPage } from "@/lib/overheadBrandPages";
import { displayName, loadOverheadFactsheet } from "@/lib/overheadFactsheet";
import { bearingTotal } from "@/lib/masterGuide";
import { PE1_VOLUME, spoolVolume } from "@/lib/reelCapacity";
import {
  OVERHEAD_LINE_BANDS,
  OVERHEAD_PRICE_BANDS,
  OVERHEAD_USES,
  type MasterData,
  type MasterPoint,
} from "@/lib/masterGuideTypes";
import { seriesAnchor, usdFromJpy, usdFromMyr, type FactsheetSeries } from "@/lib/reelFactsheetTypes";

/**
 * Brand colours on the lineup map, where all 14 show at once. The first five match the spinning guide's map; the
 * set was checked with the dataviz palette validator in this order (lightness, chroma, contrast on white, and
 * colour-blind and normal-vision separation between neighbours). Re-run it if a brand is added or moved.
 */
const CHART: Record<string, string> = {
  shimano: "#2E6FDB",
  daiwa: "#0E9180",
  "abu-garcia": "#D13B2E",
  penn: "#7E57D8",
  okuma: "#D12F6B",
  accurate: "#E5701F",
  alutecnos: "#C4398F",
  avet: "#6E8F1A",
  everol: "#0F9DB0",
  "fin-nor": "#B48A00",
  maxel: "#4A55C8",
  "oceans-legacy": "#1A9A5B",
  "studio-ocean-mark": "#A23FB8",
};

export interface OverheadLineup {
  cfg: OverheadBrandPage;
  series: FactsheetSeries[];
}

let lineups: OverheadLineup[] | null = null;

/** Every overhead brand's series, loaded once per build. */
export function loadOverheadLineups(): OverheadLineup[] {
  lineups ??= OVERHEAD_BRAND_PAGES.map((cfg) => ({
    cfg,
    series: loadOverheadFactsheet(cfg.file, cfg.masterId, {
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
const USE_INDEX = new Map<string, number>(OVERHEAD_USES.map((u, i) => [u.key, i]));

/** A 2-speed reel: the series says so, or the model code does ("LD 35-2SPD", "TLD II"). */
const isTwoSpeed = (s: FactsheetSeries, model: string) => s.uses.includes("2-Speed") || /2[- ]?SPD|2-SPEED/i.test(model);

/** Server-side facts about each series, in the same order as MasterData.series, for the insights and FAQ. */
export interface SeriesFacts {
  brand: string;
  name: string;
  group: string;
  counter: boolean;
  lever: boolean;
  jdmOnly: boolean;
}

export interface OverheadMasterData extends MasterData {
  facts: SeriesFacts[];
}

export function loadOverheadMasterData(): OverheadMasterData {
  const data: OverheadMasterData = { brands: [], series: [], points: [], facts: [] };
  for (const { cfg, series } of loadOverheadLineups()) {
    const b = data.brands.length;
    data.brands.push({ slug: cfg.slug, name: cfg.name, color: cfg.dot, chart: CHART[cfg.slug] ?? cfg.dot });
    for (const s of series) {
      const si = data.series.length;
      data.series.push({ name: s.name, b, href: `/resources/overhead-reel-guide/${cfg.slug}#${seriesAnchor(s.key)}`, surf: false , ...(s.newYear ? { fresh: s.newYear } : {}) });
      data.facts.push({
        brand: cfg.name,
        name: displayName(s.name),
        group: s.group,
        counter: s.uses.includes("Line Counter"),
        lever: s.group === "lever-drag" || s.uses.includes("Lever Drag"),
        jdmOnly: s.jdmOnly,
      });
      for (const m of s.models) {
        const volume = spoolVolume(m);
        // Price: a checked shop price, the Japanese list price, the factsheet's Malaysian estimate for the series,
        // or the old master guide's approximate range for the series (its low end).
        let p: number | null = null;
        let ps = 4;
        if (m.street) {
          p = m.street.usd;
          ps = /factsheet/i.test(m.street.retailer) ? 1 : 0;
        } else if (m.jdmPrice) {
          p = usdFromJpy(m.jdmPrice);
          ps = 2;
        } else if (s.rmLow) {
          p = usdFromMyr(s.rmLow);
          ps = 3;
        } else if (s.streetMin) {
          p = s.streetMin;
        }
        const point: MasterPoint = {
          s: si,
          m: m.model,
          z: USE_INDEX.get(s.group) ?? -1,
          w: round(m.weight),
          d: round(m.maxDrag, 1),
          p: round(p),
          g: round(m.gear, 1),
          r: round(m.retrieve),
          bb: bearingTotal(m.bearings),
          c: volume == null ? null : Math.round(volume / PE1_VOLUME / 5) * 5,
          ps,
          wr: isTwoSpeed(s, m.model),
          my: s.soldInMalaysia,
        };
        if (point.w == null && point.d == null) continue;
        data.points.push(point);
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

export const lineBandOf = (c: number | null) => (c == null ? -1 : OVERHEAD_LINE_BANDS.findIndex((b) => c < b.max));
export const priceBandOf = (usd: number) => OVERHEAD_PRICE_BANDS.findIndex((b) => usd < b.max);

/**
 * The size a model code prints: "1500HG" → 1500, "TLD 20" → 20, "BV2-600N" → 600, "FTHII15SD" → 15. Shimano's
 * left-hand codes ("301", "1501", "61") are folded into the right-hand size by the caller.
 */
function sizeOf(model: string): number | null {
  const code = model.replace(/\b(?:BV|TX|BX|FX)2\b/i, "");
  const m = code.match(/\d{2,4}/) ?? code.match(/\d/);
  return m ? parseInt(m[0], 10) : null;
}

/** A size the series name already carries ("Saltiga 15", "Blue Heaven L30") isn't repeated after it. */
const inName = (name: string, n: number) => new RegExp(`(^|\\D)${n}(\\D|$)`).test(name);

/**
 * For each brand, the series and sizes it makes in each line class: "Ocea Jigger 1500/2000". A series' sizes go
 * in the class their spool falls in; models that publish no line capacity are left out.
 */
export function overheadTranslator(data: OverheadMasterData): { brand: MasterData["brands"][number]; cells: string[][] }[] {
  return data.brands.map((brand, bi) => {
    // series display name → per band, the sizes
    const byName = new Map<string, Set<number>[]>();
    const order: string[] = [];
    for (const p of data.points) {
      if (data.series[p.s].b !== bi) continue;
      const band = lineBandOf(p.c);
      if (band < 0) continue;
      const name = data.facts[p.s].name;
      if (!byName.has(name)) {
        byName.set(name, OVERHEAD_LINE_BANDS.map(() => new Set<number>()));
        order.push(name);
      }
      const size = sizeOf(p.m);
      if (size != null) byName.get(name)![band].add(size);
      else byName.get(name)![band].add(-1);
    }
    const cells: string[][] = OVERHEAD_LINE_BANDS.map(() => []);
    for (const name of order) {
      byName.get(name)!.forEach((set, band) => {
        if (set.size === 0) return;
        // Left-hand twins: drop 301 when 300 is there, 1501 when 1500 is, 61 when 60 is.
        const sizes = [...set].filter((n) => n >= 0 && !set.has(n - 1) && !inName(name, n)).sort((a, b) => a - b);
        cells[band].push(sizes.length ? `${name} ${sizes.join("/")}` : name);
      });
    }
    return { brand, cells };
  });
}

export interface OverheadBrandSummary {
  slug: string;
  name: string;
  color: string;
  tile: string;
  strip: string;
  series: number;
  models: number;
  priceMin: number | null;
  priceMax: number | null;
  /** First and last use group the brand covers, as indexes into OVERHEAD_USES. */
  useFrom: number;
  useTo: number;
  maxDrag: number | null;
  global: boolean;
}

export function overheadBrandSummaries(data: OverheadMasterData): OverheadBrandSummary[] {
  return loadOverheadLineups().map(({ cfg, series }, bi) => {
    const pts = data.points.filter((p) => data.series[p.s].b === bi);
    const prices = pts.map((p) => p.p).filter((n): n is number => n != null);
    const uses = pts.map((p) => p.z).filter((z) => z >= 0);
    const drags = pts.map((p) => p.d).filter((n): n is number => n != null);
    return {
      slug: cfg.slug,
      name: cfg.name,
      color: cfg.dot,
      tile: brandTile(cfg, 1200, 600),
      strip: brandTile(cfg, 640, 480),
      series: series.length,
      models: pts.length,
      priceMin: prices.length ? Math.min(...prices) : null,
      priceMax: prices.length ? Math.max(...prices) : null,
      useFrom: uses.length ? Math.min(...uses) : -1,
      useTo: uses.length ? Math.max(...uses) : -1,
      maxDrag: drags.length ? Math.max(...drags) : null,
      global: !!cfg.global,
    };
  });
}

/** Figures behind the buying insights and the FAQ, all computed from the factsheets. */
export function overheadInsights(data: OverheadMasterData) {
  const pts = data.points;
  const f = (p: MasterPoint) => data.facts[p.s];
  const nums = (a: (number | null)[]) => a.filter((n): n is number => n != null);
  const med = (a: (number | null)[]) => median(nums(a));

  // Star against lever, for reels that hold the same line (Medium and Medium-heavy classes).
  const midLine = pts.filter((p) => lineBandOf(p.c) === 1 || lineBandOf(p.c) === 2);
  const star = midLine.filter((p) => !f(p).lever && f(p).group !== "inshore");
  const lever = midLine.filter((p) => f(p).lever);
  const starLever = {
    starPrice: med(star.map((p) => p.p)),
    leverPrice: med(lever.map((p) => p.p)),
    starWeight: med(star.map((p) => p.w)),
    leverWeight: med(lever.map((p) => p.w)),
    starDrag: med(star.map((p) => p.d)),
    leverDrag: med(lever.map((p) => p.d)),
    nStar: star.length,
    nLever: lever.length,
  };

  // 2-speed share by price band.
  const priced = pts.filter((p) => p.p != null);
  const twoSpeedShare = OVERHEAD_PRICE_BANDS.map((_, i) => {
    const inBand = priced.filter((p) => priceBandOf(p.p!) === i);
    return { n: inBand.length, share: inBand.length ? inBand.filter((p) => p.wr).length / inBand.length : 0 };
  });
  const twoSpeedByUse = OVERHEAD_USES.map((_, i) => {
    const inUse = pts.filter((p) => p.z === i);
    return inUse.length ? inUse.filter((p) => p.wr).length / inUse.length : 0;
  });

  // Line counters in light boat reels: how common, and what they cost against the same use without one.
  const lightBoat = pts.filter((p) => p.z === 1);
  const counter = {
    share: lightBoat.length ? lightBoat.filter((p) => f(p).counter).length / lightBoat.length : 0,
    withPrice: med(lightBoat.filter((p) => f(p).counter).map((p) => p.p)),
    withoutPrice: med(lightBoat.filter((p) => !f(p).counter).map((p) => p.p)),
    series: [...new Set(pts.filter((p) => f(p).counter).map((p) => p.s))].length,
  };

  // Strong drag doesn't have to mean a heavy reel: reels with 15kg or more.
  const strong = pts.filter((p) => p.d != null && p.d >= 15 && p.w != null);
  const lightestStrong = [...strong].sort((a, b) => a.w! - b.w!)[0] ?? null;
  const strongWeight = med(strong.map((p) => p.w));

  // What each price band buys in jigging.
  const jig = pts.filter((p) => p.z === 2 && p.p != null);
  const jigBands = OVERHEAD_PRICE_BANDS.map((_, i) => {
    const inBand = jig.filter((p) => priceBandOf(p.p!) === i);
    return { n: inBand.length, weight: med(inBand.map((p) => p.w)), drag: med(inBand.map((p) => p.d)), retrieve: med(inBand.map((p) => p.r)) };
  });

  // Japan-only models.
  const jdm = pts.filter((p) => f(p).jdmOnly);
  const jdmBrands = [...new Set(jdm.map((p) => f(p).brand))];

  // Typical max drag per use.
  const dragByUse = OVERHEAD_USES.map((_, i) => med(pts.filter((p) => p.z === i).map((p) => p.d)));
  const weightByUse = OVERHEAD_USES.map((_, i) => med(pts.filter((p) => p.z === i).map((p) => p.w)));
  const priceByUse = OVERHEAD_USES.map((_, i) => med(pts.filter((p) => p.z === i).map((p) => p.p)));

  return {
    starLever,
    twoSpeedShare,
    twoSpeedByUse,
    counter,
    lightestStrong: lightestStrong && { brand: f(lightestStrong).brand, name: f(lightestStrong).name, model: lightestStrong.m, w: lightestStrong.w!, d: lightestStrong.d! },
    strongWeight,
    strongN: strong.length,
    jigBands,
    jdm: jdm.length,
    jdmBrands,
    total: pts.length,
    dragByUse,
    weightByUse,
    priceByUse,
    noCapacity: pts.filter((p) => p.c == null).length,
    unpriced: pts.filter((p) => p.p == null).length,
  };
}

export type OverheadInsights = ReturnType<typeof overheadInsights>;
