// Shapes for a brand reel factsheet (one row per model, grouped into series).
// Shared by the server loader (lib/reelFactsheet.ts) and the client components,
// so this file must not import anything server-only.

export type MarketCode = "MY & JDM" | "MY" | "JDM";

export interface FactsheetModel {
  model: string;
  market: MarketCode;
  /** Text in brackets after the market in the factsheet, e.g. "Active", "2026 SS NEW". */
  status: string;
  /** Size number with its C prefix, e.g. "C3000", or null for surf and lever-brake codes. */
  sizeClass: string | null;
  gear: number | null;
  /** Practical (recommended working) drag as printed: "2", "Brake 10", or "" when not published. */
  practicalDrag: string;
  maxDrag: number | null;
  /** Max drag as printed, for values that aren't a number ("Dragless"). */
  maxDragText: string;
  weight: number | null;
  spoolDia: number | null;
  stroke: number | null;
  nylon: string;
  fluoro: string;
  pe: string;
  /** Braid capacity Shimano SEA quotes in PowerPro lb, when given. */
  powerPro: string;
  retrieve: number | null;
  handle: number | null;
  bearings: string;
  jdmCode: string;
  jdmPrice: number | null;
  jdmPriceText: string;
  /** A checked shop price for this model, from the brand's prices file; null when none was found. */
  street: StreetPrice | null;
}

/** One shop price, as listed on the retailer's page on the checked date. */
export interface StreetPrice {
  price: number;
  currency: "USD" | "GBP" | "EUR" | "JPY" | "MYR";
  /** The price in US dollars: as listed for USD, converted at FX for GBP and EUR. */
  usd: number;
  retailer: string;
  /** The model code the shop lists; can differ in gear ratio from the factsheet row (same size). */
  listedAs: string;
  url: string;
  checked: string;
}

export interface FactsheetSeries {
  key: string;
  name: string;
  category: string;
  group: SeriesGroup;
  /** Single uses from the factsheet category, e.g. "General / Bass" → ["General", "Bass"]. */
  uses: string[];
  models: FactsheetModel[];
  soldInMalaysia: boolean;
  jdmOnly: boolean;
  isNew: boolean;
  /** Release year for a 2026-or-later series (shown as a "NEW 2026" badge), else null. */
  newYear: number | null;
  upcoming: boolean;
  statuses: string[];
  rmPrice: string;
  rmLow: number | null;
  /** Lowest and highest checked shop price across the series' models, in US dollars. */
  streetMin: number | null;
  streetMax: number | null;
  jdmMin: number | null;
  jdmMax: number | null;
  weightMin: number | null;
  weightMax: number | null;
  dragMin: number | null;
  dragMax: number | null;
  gears: number[];
  bearings: string[];
  sizes: string[];
  body: string;
  rotor: string;
  tech: string[];
  water: string;
  source: string;
}

export type SeriesGroup =
  | "general"
  | "entry"
  | "light-salt"
  | "large-sw"
  | "lever-brake"
  | "surf-bait"
  // Overhead reels (lib/overheadFactsheet.ts)
  | "inshore"
  | "light-boat"
  | "jigging"
  | "offshore-star"
  | "lever-drag"
  | "big-game"
  // Baitcasting reels (lib/baitcastFactsheet.ts)
  | "bfs"
  | "low-profile"
  | "round"
  | "big-bait"
  | "heavy-salt";

export const GROUP_LABELS: Record<SeriesGroup | "all", string> = {
  all: "All",
  general: "General & Bass",
  entry: "Entry",
  "light-salt": "Seabass, Light Salt & Squid",
  "large-sw": "Large Saltwater",
  "lever-brake": "Lever Brake",
  "surf-bait": "Surf, Bait & Feeder",
  inshore: "Inshore Casting",
  "light-boat": "Light Boat & Tai-Rubber",
  jigging: "Jigging",
  "offshore-star": "Offshore Star Drag",
  "lever-drag": "Lever Drag",
  "big-game": "Big Game Trolling",
  bfs: "BFS & Finesse",
  "low-profile": "Low-Profile",
  round: "Round Profile",
  "big-bait": "Big Bait & Heavy Duty",
  "heavy-salt": "Heavy Inshore & Saltwater",
};

export function fmtRange(min: number | null, max: number | null, unit: string): string {
  if (min == null || max == null) return "—";
  return min === max ? `${min} ${unit}` : `${min}–${max} ${unit}`;
}

export function fmtYen(n: number | null): string {
  return n == null ? "" : `¥${n.toLocaleString("en-US")}`;
}

/** How a factsheet market code reads on the page: international vs Japanese domestic market. */
export const MARKET_SHORT: Record<MarketCode, string> = {
  "MY & JDM": "Intl & JDM",
  MY: "Intl",
  JDM: "JDM",
};

/**
 * Prices are shown in US dollars. The factsheet stores Malaysian street prices (RM) and
 * Shimano Japan list prices (yen); both are converted at these fixed rates. Update the
 * rates and the date together.
 */
export const FX = { myrPerUsd: 4.2, jpyPerUsd: 150, usdPerGbp: 1.27, usdPerEur: 1.16, asOf: "December 2026" };

const roundUsd = (n: number) => (n < 100 ? Math.round(n) : Math.round(n / 5) * 5);

export const usdFromMyr = (n: number | null) => (n == null ? null : roundUsd(n / FX.myrPerUsd));
export const usdFromJpy = (n: number | null) => (n == null ? null : roundUsd(n / FX.jpyPerUsd));

/** "US$865" for a whole-dollar price, "US$865 – 895" for a range. */
export function fmtUsdRange(min: number | null, max: number | null): string {
  if (min == null || max == null) return "";
  const a = Math.round(min);
  const b = Math.round(max);
  return a === b ? fmtUsd(a) : `${fmtUsd(a)} – ${b.toLocaleString("en-US")}`;
}

const CURRENCY_SIGN = { USD: "US$", GBP: "£", EUR: "€", JPY: "¥", MYR: "RM" } as const;

/** A shop price as listed: "US$864.99", "£103.94", "€99.99", "¥36,630" or "RM2,609.00". */
export function fmtListed(p: StreetPrice): string {
  if (p.currency === "JPY") return `¥${Math.round(p.price).toLocaleString("en-US")}`;
  if (p.currency === "MYR") return `RM${p.price.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  return `${CURRENCY_SIGN[p.currency]}${p.price.toFixed(2)}`;
}

/** The series price to show: checked shop prices first, then the factsheet's Malaysian estimate. */
export function seriesStreetText(s: FactsheetSeries): string {
  return fmtUsdRange(s.streetMin, s.streetMax) || rmTextToUsd(s.rmPrice);
}

/** The series price to sort and plot by, in US dollars. */
export function seriesStreetFrom(s: FactsheetSeries): number | null {
  return s.streetMin ?? usdFromMyr(s.rmLow);
}

export function fmtUsd(n: number | null): string {
  return n == null ? "" : `US$${n.toLocaleString("en-US")}`;
}

/** "RM2200 ~ RM2800+" → "US$525 – 665+"; notes in brackets are kept. */
export function rmTextToUsd(text: string): string {
  if (!text) return "";
  let first = true;
  return text
    .replace(/RM\s?([\d,]+)/g, (_, d: string) => {
      const usd = usdFromMyr(parseInt(d.replace(/,/g, ""), 10)) ?? 0;
      const out = first ? fmtUsd(usd) : usd.toLocaleString("en-US");
      first = false;
      return out;
    })
    .replace(/\s*~\s*/g, " – ");
}

/** "RM 35 – 60+" → "US$8 – 14+": every number in an RM range is converted. */
export function rmRangeToUsd(text: string): string {
  const nums = [...text.matchAll(/[\d,]+(?:\.\d+)?/g)].map((m) => usdFromMyr(parseFloat(m[0].replace(/,/g, ""))) ?? 0);
  if (nums.length === 0) return text;
  return `US$${nums.map((n) => n.toLocaleString("en-US")).join(" – ")}${/\+\s*$/.test(text) ? "+" : ""}`;
}

/** Editorial note for a series: where it sits and what it is good and bad at. */
export interface SeriesNote {
  tier: string;
  advantage: string;
  weakness: string;
  bestFor: string;
}

/** Anchor id for a series card, e.g. "22 STELLA" → "series-22-stella". */
export function seriesAnchor(key: string): string {
  return `series-${key.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;
}

/** Applications the single uses sit under, in display order. A use not listed falls under "Other". */
export const APPLICATIONS: { name: string; uses: string[] }[] = [
  { name: "Freshwater", uses: ["General", "Bass", "Area Finesse", "Trout", "Catfish", "Ice", "Finesse", "Crappie", "Panfish"] },
  { name: "Light salt", uses: ["Inshore", "Seabass", "Light Salt", "Ajing", "Eging", "Squid", "Yaen"] },
  { name: "Offshore", uses: ["Large Saltwater"] },
  { name: "Rock & pier", uses: ["Lever Brake", "Iso"] },
  { name: "Surf & bait", uses: ["Surf", "Match", "Feeder", "Baitrunner", "Bait", "Baitfeeder", "Live Liner", "Carp", "Spod"] },
  { name: "Entry", uses: ["Entry", "Rear Drag"] },
];

/** What the shared guide components need to know about the brand whose factsheet they show. */
export interface BrandMeta {
  name: string;
  /** Dot colour on the positioning map: the brand's identity colour, at least 4.5:1 on white. */
  dot: string;
  /** Header for the per-model code and Japanese list price column. */
  codeLabel?: string;
  /** Header for the braid capacity column, where it isn't all PE sizes. */
  braidLabel?: string;
  /** Header for the mono capacity column. */
  monoLabel?: string;
  /** Example model code for the search box, e.g. "C3000". */
  searchExample?: string;
  /** How the brand's two markets read; defaults to international vs Japanese domestic market. */
  markets?: MarketLabels;
  /** Reel type, for labels; spinning by default. Overhead and baitcasting reels have no rotor, so its field is hidden. */
  kind?: "spinning" | "overhead" | "baitcasting";
  /** Application rows for the series explorer's use filter; defaults to the spinning ones (APPLICATIONS). */
  applications?: { name: string; uses: string[] }[];
  /** Small line under each series price saying what the price is, e.g. "Approx. US price". */
  priceLabel?: string;
  /** The same line for a series whose price comes from checked shop listings; priceLabel when unset. */
  streetLabel?: string;
}

/**
 * Words for the factsheet's market codes. "MY" rows are sold in Malaysia; "JDM" rows are not. For the
 * Japanese brands that means Japan only; a brand with no Japanese rows can name its other market.
 */
export interface MarketLabels {
  /** Series labels: sold in both, Malaysia only, the other market only. */
  both: string;
  intl: string;
  other: string;
  /** Per-model chip text for each code. */
  chips: Record<MarketCode, string>;
  /** Market filter options. */
  filterIntl: string;
  filterOther: string;
  /** Price box text for an unpriced series sold only in the other market. */
  otherNoPrice: string;
}

export const DEFAULT_MARKETS: MarketLabels = {
  both: "International & JDM",
  intl: "International only",
  other: "JDM only",
  chips: MARKET_SHORT,
  filterIntl: "Sold internationally",
  filterOther: "JDM only",
  otherNoPrice: "Sold in Japan only",
};
