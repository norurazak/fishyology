// Shapes and constants for the Spinning Reel Master Guide, shared by the server loader (lib/masterGuide.ts)
// and the client explorer, so this file must not import anything server-only.

import { FX } from "@/lib/reelFactsheetTypes";

/**
 * Size bands every brand's sizes are sorted into, by spool volume (see lib/reelCapacity.ts). The limits sit
 * between Shimano's own sizes, so "≈ Shimano" is a fair shorthand. Bands are named by size, not use: a deep-spool
 * budget reel and a GT popping reel can hold the same line.
 */
export const SIZE_BANDS = [
  { key: "micro", name: "Micro", shimano: "500 – C2000", max: 3.5, line: "PE0.3–0.8 · 2–6lb mono", jobs: "Ultralight lures for trout, panfish and small stream fish; light rock fishing and ajing." },
  { key: "light", name: "Light", shimano: "2500 – C3000", max: 10, line: "PE0.6–1.2 · 6–10lb mono", jobs: "Bass finesse, soft plastics and small hard baits; the first reel for most anglers, from ponds to the estuary edge." },
  { key: "mid", name: "Medium", shimano: "3000 – 4000", max: 18, line: "PE1–2 · 10–14lb mono", jobs: "Casting for bass, snook, redfish and barramundi; light jigging inshore." },
  { key: "heavy", name: "Medium-heavy", shimano: "5000 – 6000", max: 30, line: "PE2–3 · 15–25lb mono", jobs: "Big barramundi, striped bass and snapper around structure; surf and pier casting; light offshore jigging." },
  { key: "offshore", name: "Large", shimano: "8000 – 10000", max: 50, line: "PE3–5", jobs: "Popping and jigging for mackerel, amberjack and smaller tuna and GT." },
  { key: "gt", name: "Extra large", shimano: "14000 and up", max: Infinity, line: "PE5–10", jobs: "Big GT and tuna popping, sailfish and deep jigging." },
] as const;

export type SizeBandKey = (typeof SIZE_BANDS)[number]["key"];

/** Price bands in US dollars, the page's price reference. */
export const PRICE_BANDS = [
  { name: "Budget", max: 100 },
  { name: "Value", max: 200 },
  { name: "Mid-range", max: 400 },
  { name: "Upper", max: 700 },
  { name: "Flagship", max: Infinity },
] as const;

export const priceBandOf = (usd: number) => PRICE_BANDS.findIndex((b) => usd < b.max);

/** "US$85", "US$1,235": whole dollars under US$100, the nearest US$5 above. */
export const money = (usd: number) => `US$${(usd < 100 ? Math.round(usd) : Math.round(usd / 5) * 5).toLocaleString("en-US")}`;

/** Where a model's price comes from, weakest last. */
export const PRICE_SOURCES = ["Shop price", "List price (factsheet)", "Japanese list price", "Malaysian estimate"] as const;

/** One brand, as the explorer needs it. */
export interface MasterBrand {
  slug: string;
  name: string;
  color: string;
  /** A colour no other brand uses, for the lineup map. */
  chart: string;
}

/** One series, as the explorer needs it. */
export interface MasterSeries {
  name: string;
  /** Index into the brand list. */
  b: number;
  /** Link to the series card on the brand page. */
  href: string;
  /** Surf, bait and feeder reels: banded by spool like the rest, but their size codes aren't the usual ones. */
  surf: boolean;
  /** Release year of a 2026-or-later series, for the glowing "NEW" badge. */
  fresh?: number;
}

/** One model, kept small because every model of every brand is sent to the page. */
export interface MasterPoint {
  /** Index into the series list. */
  s: number;
  /** Model code. */
  m: string;
  /** Size band index, or -1 when the reel isn't sized like the rest (surf, lever brake, ice) or has no capacity. */
  z: number;
  /** Weight in grams. */
  w: number | null;
  /** Max drag in kg. */
  d: number | null;
  /** Price in US dollars. */
  p: number | null;
  /** Gear ratio, e.g. 6.2 for 6.2:1. */
  g: number | null;
  /** Line retrieved per handle turn, cm. */
  r: number | null;
  /** Bearings in total (ball + roller). */
  bb: number | null;
  /** Line capacity as metres of PE1 braid that would fill the spool (see lib/reelCapacity.ts). */
  c: number | null;
  /** Index into PRICE_SOURCES. */
  ps: number;
  /** Sealed or water-resistance rated. */
  wr: boolean;
  /** Sold through Malaysian shops. */
  my: boolean;
}

export interface MasterData {
  brands: MasterBrand[];
  series: MasterSeries[];
  points: MasterPoint[];
}

// ---------------------------------------------------------------------------------------------------------------
// Overhead Reel Master Guide (lib/overheadMasterGuide.ts). Overhead reels are shopped by job more than by size,
// and a third of the factsheet models publish no line capacity, so the page's main control is the use group
// (every model has one); line capacity only drives the size translator.

/** The use groups, in the order the page shows them: light to heavy. Keys match SeriesGroup. */
export const OVERHEAD_USES = [
  { key: "inshore", name: "Inshore casting", sub: "Baitcasters", jobs: "Casting lures and live bait from a boat or the shore: barramundi, snapper, mangrove jack and bass." },
  { key: "light-boat", name: "Light boat", sub: "Tai-rubber · light jigs", jobs: "Tai-rubber, light slow pitch and bottom fishing from a boat for snapper, grouper and amberjack." },
  { key: "jigging", name: "Jigging", sub: "Star & slow pitch", jobs: "Slow pitch and speed jigging in 40–200m for grouper, amberjack, dogtooth and tuna." },
  { key: "offshore-star", name: "Offshore star drag", sub: "Bottom · trolling", jobs: "General offshore work: bottom fishing, light trolling and live baiting with a star drag." },
  { key: "lever-drag", name: "Lever drag", sub: "Heavy jigging · trolling", jobs: "Heavy jigging, live baiting and trolling where a preset drag and a strike setting count." },
  { key: "big-game", name: "Big game", sub: "Trolling · stand-up", jobs: "Trolling and stand-up fighting for marlin, sailfish and big tuna." },
] as const;

/** Price bands for overhead reels, which start dearer than spinning reels. */
export const OVERHEAD_PRICE_BANDS = [
  { name: "Budget", max: 150 },
  { name: "Value", max: 300 },
  { name: "Mid-range", max: 500 },
  { name: "Upper", max: 800 },
  { name: "Flagship", max: Infinity },
] as const;

/** Where an overhead model's price comes from, weakest last. */
export const OVERHEAD_PRICE_SOURCES = [
  "Shop price",
  "List price (factsheet)",
  "Japanese list price",
  "Malaysian estimate",
  "Approximate series price",
] as const;

/**
 * Line-class bands for the overhead size translator, by spool volume in metres of PE1 (see lib/reelCapacity.ts).
 * The limits sit between Shimano's sizes, as the spinning bands do.
 */
export const OVERHEAD_LINE_BANDS = [
  { key: "light", name: "Light", shimano: "Engetsu 150 · Ocea Conquest 200", max: 500, line: "PE0.8–1.5 · 150–300m", jobs: "Tai-rubber, light slow pitch and casting baitcasters." },
  { key: "mid", name: "Medium", shimano: "Ocea Conquest 300 · Ocea Jigger 1500", max: 1100, line: "PE1.5–3 · 200–400m", jobs: "Slow pitch to 150m, inshore casting with heavier lines, bottom fishing." },
  { key: "heavy", name: "Medium-heavy", shimano: "Ocea Jigger 2000 · Torium 16", max: 2500, line: "PE3–5 · 300–400m", jobs: "Speed jigging, deep slow pitch, live baiting for GT and dogtooth." },
  { key: "xheavy", name: "Heavy", shimano: "Ocea Jigger 4000 · TLD 25", max: 6000, line: "PE5–8 · 30–50lb mono", jobs: "Heavy jigging for big tuna and amberjack, light-tackle trolling." },
  { key: "game", name: "Big game", shimano: "Tyrnos 50 · Tiagra 30 and up", max: Infinity, line: "50–130lb mono", jobs: "Trolling and stand-up for marlin, sailfish and big tuna." },
] as const;

// ---------------------------------------------------------------------------------------------------------------
// Baitcasting Reel Master Guide (lib/baitcastMasterGuide.ts). Few baitcasting factsheets publish line capacity, so
// the explorer bands by use group and the size translator by the frame size in the model code.

/** The use groups, light to heavy. Keys match SeriesGroup. */
export const BAITCAST_USES = [
  { key: "bfs", name: "BFS & finesse", sub: "Light lures · light line", jobs: "Casting and skipping 2–7g lures on light line: trout, finesse bass, small snakehead and jungle-stream fish." },
  { key: "low-profile", name: "All-round", sub: "Low-profile", jobs: "Crankbaits, spinnerbaits, frogs and soft plastics for bass, snakehead, peacock bass and barramundi: the reel most anglers own." },
  { key: "round", name: "Round", sub: "Cranking · bait · trolling", jobs: "Deep cranking, live bait and light trolling, where a deep round spool and a stiff frame pay off." },
  { key: "big-bait", name: "Big bait & power", sub: "Swimbaits · heavy cover", jobs: "Swimbaits, big glide baits and heavy braid in thick cover, for musky, pike, giant snakehead and big bass." },
  { key: "heavy-salt", name: "Saltwater", sub: "Inshore · offshore", jobs: "Casting and light jigging in salt: snook, redfish, mangrove jack, light-tackle GT and tuna." },
] as const;

/** Frame sizes for the baitcasting size translator, on Shimano's scale (Daiwa's 100 is Shimano's 100). */
export const BAITCAST_FRAMES = [
  { key: "micro", name: "Micro", shimano: "30 – 50", upTo: 50, line: "PE0.6–1.2 · 6–10lb", jobs: "BFS: the lightest lures on light line." },
  { key: "compact", name: "Compact", shimano: "70", upTo: 80, line: "PE0.8–1.5 · 8–14lb", jobs: "Light all-round casting, small hard baits and finesse plastics." },
  { key: "standard", name: "Standard", shimano: "100 – 150", upTo: 150, line: "PE1.5–3 · 12–20lb", jobs: "The everyday size: bass, snakehead and inshore casting." },
  { key: "large", name: "Large", shimano: "200", upTo: 250, line: "PE3–4 · 16–25lb", jobs: "Big baits, heavy cover and inshore salt." },
  { key: "heavy", name: "Heavy", shimano: "300", upTo: 350, line: "PE4–6 · 20–30lb", jobs: "Swimbaits, musky and offshore casting." },
  { key: "xheavy", name: "Extra heavy", shimano: "400 and up", upTo: 600, line: "PE5–8 · 30lb and up", jobs: "The biggest swimbaits, jigging and light trolling." },
] as const;

/** Price bands for baitcasting reels. */
export const BAITCAST_PRICE_BANDS = [
  { name: "Budget", max: 100 },
  { name: "Value", max: 200 },
  { name: "Mid-range", max: 350 },
  { name: "Upper", max: 550 },
  { name: "Flagship", max: Infinity },
] as const;

/** Which guide the explorer is showing: it picks its bands, prices and wording from this. */
export type GuideKind = "spinning" | "overhead" | "baitcast";

/** Everything the explorer words or bands differently per guide. Plain data, so it is safe to use in the client. */
export const GUIDE_KINDS = {
  spinning: {
    path: "/resources/spinning-reel-guide",
    reels: "spinning reels",
    control: "Shopping for",
    controlAria: "Reel size",
    all: { name: "All sizes", sub: "Full lineup" },
    bands: SIZE_BANDS.map((b) => ({ name: b.name, sub: `≈ ${b.shimano}` })),
    bandName: (i: number) => `${SIZE_BANDS[i].name} size (≈ Shimano ${SIZE_BANDS[i].shimano})`,
    allName: "every size",
    atThis: "at this size",
    pickPrompt: "Bigger reels cost more and weigh more, so comparing price bands across every size mixes them up. Pick a size above to see what moving up a band buys at that size.",
    heavierWhy: "because dearer reels at this size are built heavier for salt water",
    priceBands: PRICE_BANDS as readonly { name: string; max: number }[],
    priceSources: PRICE_SOURCES as readonly string[],
    flag: { column: "Sealed / rated", short: "sealed / rated", takeaway: "sealed or water-rated reels" },
    flagLeader: { title: "Lowest price, sealed", note: "The cheapest reel with sealing or a water-resistance rating: worth it for salt and rain." },
    lightNote: "Less to hold all day; usually a carbon or magnesium body.",
    priceNote: `Prices in US dollars; Japanese list prices converted at ¥${FX.jpyPerUsd} to the dollar`,
    hideVars: [],
  },
  overhead: {
    path: "/resources/overhead-reel-guide",
    reels: "overhead reels",
    control: "Fishing for",
    controlAria: "Reel use",
    all: { name: "All uses", sub: "Full lineup" },
    bands: OVERHEAD_USES.map((u) => ({ name: u.name, sub: u.sub })),
    bandName: (i: number) => `${OVERHEAD_USES[i].name.toLowerCase()} reels`,
    allName: "every use",
    atThis: "for this use",
    pickPrompt: "A big-game reel costs and weighs several times what a baitcaster does, so comparing price bands across every use mixes them up. Pick a use above to see what moving up a band buys for that kind of fishing.",
    heavierWhy: "as dearer reels here tend to be built heavier, not lighter",
    priceBands: OVERHEAD_PRICE_BANDS as readonly { name: string; max: number }[],
    priceSources: OVERHEAD_PRICE_SOURCES as readonly string[],
    flag: { column: "2-speed", short: "2-speed", takeaway: "2-speed reels" },
    flagLeader: { title: "Lowest price, 2-speed", note: "The cheapest reel with a low gear to winch a big fish up when it won’t come." },
    lightNote: "Less to hold all day while you jig or cast; usually a smaller frame for the line class.",
    priceNote: `Prices in US dollars; ringgit converted at RM${FX.myrPerUsd} and yen at ¥${FX.jpyPerUsd} to the dollar, pounds at US$${FX.usdPerGbp} and euros at US$${FX.usdPerEur}`,
    hideVars: [],
  },
  baitcast: {
    path: "/resources/baitcasting-reel-guide",
    reels: "baitcasting reels",
    control: "Fishing for",
    controlAria: "Reel use",
    all: { name: "All uses", sub: "Full lineup" },
    bands: BAITCAST_USES.map((u) => ({ name: u.name, sub: u.sub })),
    bandName: (i: number) => `${BAITCAST_USES[i].name.toLowerCase()} reels`,
    allName: "every use",
    atThis: "for this use",
    pickPrompt: "A BFS reel and a swimbait reel are built for different jobs, so comparing price bands across every use mixes them up. Pick a use above to see what moving up a band buys for that kind of fishing.",
    heavierWhy: "as dearer reels here tend to be built stronger, not lighter",
    priceBands: BAITCAST_PRICE_BANDS as readonly { name: string; max: number }[],
    priceSources: OVERHEAD_PRICE_SOURCES as readonly string[],
    flag: { column: "Digital brake", short: "digital brake", takeaway: "reels with a digital (DC) brake" },
    flagLeader: { title: "Lowest price, digital brake", note: "The cheapest reel with an electronically controlled brake: the easiest way to cast without backlash." },
    lightNote: "Less to hold all day while you cast; usually a magnesium or carbon frame.",
    priceNote: `Prices in US dollars; ringgit converted at RM${FX.myrPerUsd} and yen at ¥${FX.jpyPerUsd} to the dollar`,
    // Too few baitcasting factsheets publish line capacity for it to be a useful map axis.
    hideVars: ["capacity"],
  },
} as const;

export type GuideKindConfig = (typeof GUIDE_KINDS)[GuideKind];
