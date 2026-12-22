// Builds the Spinning Reel Master Guide's data from every brand's factsheet: one small record per model, with a
// size band from its spool volume and one price in US dollars.

import { loadAllLineups } from "@/lib/allReels";
import { PE1_VOLUME, spoolVolume } from "@/lib/reelCapacity";
import { PRICE_BANDS, SIZE_BANDS, priceBandOf, type MasterData, type MasterPoint } from "@/lib/masterGuideTypes";
import { seriesAnchor, usdFromJpy, usdFromMyr, type FactsheetSeries } from "@/lib/reelFactsheetTypes";

/** Groups sized by spool volume. Lever-brake reels are a different tool and stay out of the bands; ice reels publish no capacity. */
const SIZED_GROUPS = new Set(["general", "entry", "light-salt", "large-sw", "surf-bait"]);

/** Sealing or a water-resistance rating, as the factsheets word it; "shielded" bearings and "none listed" don't count. */
export function isWaterResistant(s: FactsheetSeries): boolean {
  return /seal|ipx|x-?protect|mag ?seal|waterproof|hydro/i.test(s.water) && !/^none/i.test(s.water);
}

export function bandOf(volume: number | null): number {
  if (volume == null) return -1;
  return SIZE_BANDS.findIndex((b) => volume < b.max);
}

/** "10+1" → 11, "9" → 9, "4+1 (US: 6+1)" → 5 (the first figure given). */
export function bearingTotal(text: string): number | null {
  const pair = text.match(/(\d+)\s*\+\s*(\d+)/);
  if (pair) return parseInt(pair[1], 10) + parseInt(pair[2], 10);
  const one = text.match(/^\s*(\d+)/);
  return one ? parseInt(one[1], 10) : null;
}

const round = (n: number | null, dp = 0) => (n == null ? null : Math.round(n * 10 ** dp) / 10 ** dp);

export function loadMasterData(): MasterData {
  const data: MasterData = { brands: [], series: [], points: [] };
  for (const { brand, series } of loadAllLineups()) {
    const b = data.brands.length;
    data.brands.push({ slug: brand.slug, name: brand.name, color: brand.color, chart: brand.chart });
    for (const s of series) {
      const si = data.series.length;
      data.series.push({ name: s.name, b, href: `/resources/spinning-reel-guide/${brand.slug}#${seriesAnchor(s.key)}`, surf: s.group === "surf-bait" , ...(s.newYear ? { fresh: s.newYear } : {}) });
      const wr = isWaterResistant(s);
      // Japanese surf reels carry deliberately shallow thin-line spools ("hoso", "gokuboso", "fine line"), so their
      // capacity understates a 400–600g reel; they stay on the map but out of the size bands.
      const banded = SIZED_GROUPS.has(s.group) && !(s.group === "surf-bait" && brand.origin === "Japan");
      for (const m of s.models) {
        const volume = spoolVolume(m);
        // Price: a checked shop price first (for some brands the factsheet's own list price), then the Japanese
        // list price, then the factsheet's Malaysian estimate for the series.
        let p: number | null = null;
        let ps = 3;
        if (m.street) {
          p = m.street.usd;
          ps = brand.pricesChecked && !/factsheet/i.test(m.street.retailer) ? 0 : 1;
        } else if (m.jdmPrice) {
          p = usdFromJpy(m.jdmPrice);
          ps = 2;
        } else if (s.rmLow) {
          p = usdFromMyr(s.rmLow);
        }
        const point: MasterPoint = {
          s: si,
          m: m.model,
          z: banded ? bandOf(volume) : -1,
          w: round(m.weight),
          d: round(m.maxDrag, 1),
          p: round(p),
          g: round(m.gear, 1),
          r: round(m.retrieve),
          bb: bearingTotal(m.bearings),
          c: volume == null ? null : Math.round(volume / PE1_VOLUME / 5) * 5,
          ps,
          wr,
          my: s.soldInMalaysia,
        };
        // A model with neither weight nor drag (Okuma's "Specs not published" rows, most ice reels) has nothing to compare.
        if (point.w == null && point.d == null) continue;
        data.points.push(point);
      }
    }
  }
  return data;
}

// ---------------------------------------------------------------------------------------------------------------
// Summaries the page renders on the server.

const median = (a: number[]): number | null => {
  if (a.length === 0) return null;
  const s = [...a].sort((x, y) => x - y);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
};

/** The size a brand prints for a model: "C3000", "LT2500", "100" ("Standard" IRT 100s take the series number). */
function sizeLabel(model: string, seriesName: string): string | null {
  const m = model.match(/(?:\b|-)((?:C|LT|SF)?\d{2,5})(?=[A-Za-z\-\s(]|$)/);
  if (m) return m[1];
  return seriesName.match(/\b(\d{3})\b/)?.[1] ?? null;
}

const numeric = (label: string) => parseInt(label.replace(/\D/g, ""), 10);

/** For each brand, the sizes it prints in each band (a size goes in the band most of its models fall into). */
export function sizeTranslator(data: MasterData): { brand: MasterData["brands"][number]; cells: string[][] }[] {
  return data.brands.map((brand, bi) => {
    const votes = new Map<string, number[]>();
    const brandModels = data.points.filter((p) => data.series[p.s].b === bi).length;
    for (const p of data.points) {
      if (p.z < 0 || data.series[p.s].b !== bi) continue;
      // Shimano's and Daiwa's surf reels print their own codes (30, 35, 45); the translator shows the usual sizes.
      if (brandModels >= 100 && data.series[p.s].surf) continue;
      const label = sizeLabel(p.m, data.series[p.s].name);
      if (!label) continue;
      const v = votes.get(label) ?? new Array(SIZE_BANDS.length).fill(0);
      v[p.z]++;
      votes.set(label, v);
    }
    // At the big brands, a size only one model uses is usually a regional code (Daiwa 2506, 2004): leave it out.
    const cells: string[][] = SIZE_BANDS.map(() => []);
    for (const [label, v] of votes) {
      if (brandModels >= 100 && v.reduce((a, b) => a + b, 0) < 2) continue;
      cells[v.indexOf(Math.max(...v))].push(label);
    }
    for (const c of cells) c.sort((a, b) => numeric(a) - numeric(b) || a.localeCompare(b));
    return { brand, cells };
  });
}

export interface BrandSummary {
  slug: string;
  name: string;
  color: string;
  /** Logo tile image (4:3). */
  tile: string;
  origin: string;
  series: number;
  models: number;
  priceMin: number | null;
  priceMax: number | null;
  /** First and last size band the brand covers, as indexes. */
  bandFrom: number;
  bandTo: number;
  soldInMalaysia: number;
  pricesChecked: boolean;
}

export function brandSummaries(data: MasterData): BrandSummary[] {
  return loadAllLineups().map(({ brand, series }, bi) => {
    const pts = data.points.filter((p) => data.series[p.s].b === bi);
    const prices = pts.map((p) => p.p).filter((n): n is number => n != null);
    const bands = pts.map((p) => p.z).filter((z) => z >= 0);
    return {
      slug: brand.slug,
      name: brand.name,
      color: brand.color,
      tile: brand.tile,
      origin: brand.origin,
      series: series.length,
      models: pts.length,
      priceMin: prices.length ? Math.min(...prices) : null,
      priceMax: prices.length ? Math.max(...prices) : null,
      bandFrom: bands.length ? Math.min(...bands) : -1,
      bandTo: bands.length ? Math.max(...bands) : -1,
      soldInMalaysia: pts.filter((p) => p.my).length,
      pricesChecked: brand.pricesChecked,
    };
  });
}

/** Figures behind the buying insights, all computed from the factsheets. */
export interface MasterInsights {
  /** Median spool volume of a "2500" per brand, for brands with at least two. */
  size2500: { brand: string; volume: number; n: number }[];
  /** Share of sized models that are sealed or water-rated, per price band. */
  sealedShare: number[];
  /** Small reels (Micro to Medium): median weight and price per price band. */
  smallWeight: (number | null)[];
  smallPrice: (number | null)[];
  /** Big reels (Medium-heavy and up): median weight and drag per price band. */
  bigWeight: (number | null)[];
  bigDrag: (number | null)[];
  /** Models sold through Malaysian shops, and brands with none. */
  soldHere: number;
  total: number;
  importOnly: string[];
}

export function masterInsights(data: MasterData): MasterInsights {
  const byPrice = (filter: (p: MasterPoint) => boolean, get: (p: MasterPoint) => number | null) =>
    PRICE_BANDS.map((_, i) =>
      median(data.points.filter((p) => filter(p) && p.p != null && priceBandOf(p.p) === i).map(get).filter((n): n is number => n != null)),
    );
  const small = (p: MasterPoint) => p.z >= 0 && p.z <= 2;
  const big = (p: MasterPoint) => p.z >= 3;

  const size2500 = new Map<string, number[]>();
  for (const { brand, series } of loadAllLineups()) {
    for (const s of series) {
      if (!SIZED_GROUPS.has(s.group)) continue;
      for (const m of s.models) {
        if (!/^(C|LT)?2500$/.test(m.sizeClass ?? "") && !/^2500\b/.test(m.model)) continue;
        const v = spoolVolume(m);
        if (v != null) size2500.set(brand.name, [...(size2500.get(brand.name) ?? []), v]);
      }
    }
  }

  const sized = data.points.filter((p) => p.z >= 0 && p.p != null);
  const brandsSold = new Set(data.points.filter((p) => p.my).map((p) => data.series[p.s].b));
  return {
    size2500: [...size2500]
      .filter(([, v]) => v.length >= 2)
      .map(([brand, v]) => ({ brand, volume: median(v)!, n: v.length }))
      .sort((a, b) => a.volume - b.volume),
    sealedShare: PRICE_BANDS.map((_, i) => {
      const inBand = sized.filter((p) => priceBandOf(p.p!) === i);
      return inBand.length ? inBand.filter((p) => p.wr).length / inBand.length : 0;
    }),
    smallWeight: byPrice(small, (p) => p.w),
    smallPrice: byPrice(small, (p) => p.p),
    bigWeight: byPrice(big, (p) => p.w),
    bigDrag: byPrice(big, (p) => p.d),
    soldHere: data.points.filter((p) => p.my).length,
    total: data.points.length,
    importOnly: data.brands.filter((_, i) => !brandsSold.has(i)).map((b) => b.name),
  };
}
