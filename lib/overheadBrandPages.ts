// Per-brand settings for the overhead reel brand guides (/resources/overhead-reel-guide/<slug>), rendered by
// app/resources/overhead-reel-guide/[brand]/page.tsx. The factsheet supplies the specs; the Overhead Reel
// Master Guide (lib/overheadGuideData.ts) supplies design ideas, code key, capacity, servicing and checklists.

import type { Row } from "@/lib/reelFactsheet";
import type { FactsheetSeries, MarketLabels, SeriesGroup, SeriesNote } from "@/lib/reelFactsheetTypes";
import type { Brand as MasterBrand } from "@/lib/overheadGuideData";

export const CLD = "https://res.cloudinary.com/dub3h3elq/image/upload";

/** Market labels for a brand whose overheads are all sold in Malaysia. */
export const MY_MARKETS: MarketLabels = {
  both: "Malaysia & Japan",
  intl: "Sold in Malaysia",
  other: "Japan only",
  chips: { "MY & JDM": "MY", MY: "MY", JDM: "JDM" },
  filterIntl: "Sold in Malaysia",
  filterOther: "Japan only",
  otherNoPrice: "Sold in Japan only",
};

/** Market labels for a brand that sells one global range (no Malaysian or Japanese listing of its own). */
const GLOBAL_MARKETS: MarketLabels = {
  both: "Global & Japan",
  intl: "Global range",
  other: "Japan only",
  chips: { "MY & JDM": "Global", MY: "Global", JDM: "JDM" },
  filterIntl: "Global range",
  filterOther: "Japan only",
  otherNoPrice: "Sold in Japan only",
};

/** Editorial content for a brand the Overhead Reel Master Guide doesn't cover, in the master guide's shape. */
export type GuideContent = Pick<MasterBrand, "philosophy" | "suffix" | "capacity" | "maintenance" | "checklist" | "env" | "jdm"> & {
  /** One cell per size-ruler column (lib/overheadGuideData.ts RULER_COLS). */
  sizes: string[];
};

export interface OverheadBrandPage {
  slug: string;
  /** The brand's id in the overhead master guide, or null when the guide doesn't cover it (then `guide` and `notes` are required). */
  masterId: string | null;
  guide?: GuideContent;
  /** Series notes by series name without its year, for brands the master guide doesn't cover. */
  notes?: Record<string, SeriesNote>;
  /** Group and extra uses by series name without its year, where the sheet's category doesn't say. */
  groups?: Record<string, SeriesGroup>;
  uses?: Record<string, string[]>;
  /** Corrects a raw factsheet row, e.g. merging model years split into separate series. */
  fix?: (r: Row) => Row;
  /** The brand sells one global range: labels say "Global range" rather than "Sold in Malaysia". */
  global?: boolean;
  file: string;
  name: string;
  /** Map dot colour, 4.5:1 or better on white. */
  dot: string;
  searchExample: string;
  codeLabel?: string;
  markets?: MarketLabels;
  /** Factsheet series key → master-guide series name, where the names don't line up. */
  aliases: Record<string, string>;
  /** With no logo uploaded, the name is set as a typed wordmark (hero, intro, share and tile images). */
  wordmark?: { text: string; color: string };
  logo?: {
    path: string;
    width: number;
    height: number;
    /** Colorize the logo white on the hero (single-colour logos); full-colour badges stay as they are. */
    white: boolean;
    heroClass: string;
    /** Width the logo is scaled to on the 1200×630 share image. */
    shareScale: number;
    /** Intro logo height classes (wide wordmarks are set shorter than badges). */
    introClass: string;
    /** Multi-colour logo that would vanish on the hero colour: set on a white plate (heroClass then sizes the plate). */
    plate?: boolean;
  };
  /** One line on what the lineup covers, for the Resources card. */
  blurb: string;
  heroBackground: string;
  /** Share-image background, hex without "#". */
  shareBg: string;
  /** Short line under the hero logo's design ideas: one per master-guide philosophy item, in order. */
  designs: { feel: string; uses: (s: FactsheetSeries) => boolean }[];
  intro: (n: { series: number; models: number }) => string[];
  /** Trademark line for the disclaimer. */
  trademarks: string;
  /** What the factsheet's specs are drawn from, for the Sources text. */
  sources: string;
}

const has = (s: FactsheetSeries, re: RegExp) => s.tech.some((t) => re.test(t));

export const OVERHEAD_BRAND_PAGES: OverheadBrandPage[] = [
  {
    slug: "shimano",
    blurb: "star-drag jiggers, lever drags, light-boat reels and the Tiagra",
    masterId: "shimano",
    file: "shimano-overhead-2026.csv",
    name: "Shimano",
    dot: "#0066B3",
    searchExample: "1500HG",
    codeLabel: "JAN code / JDM list",
    aliases: {
      "SPEEDMASTER II": "Speedmaster LD / II",
      "OCEA JIGGER LD": "Ocea Jigger F Custom / LD",
    },
    logo: {
      path: "v1797134393/Shimano_transparent_rchzvb.png",
      width: 2454,
      height: 387,
      white: true,
      heroClass: "relative w-[70%] sm:w-[55%] lg:w-full max-w-[30rem] h-auto drop-shadow-[0_8px_24px_rgba(0,40,80,0.25)]",
      shareScale: 640,
      introClass: "h-9 md:h-12",
    },
    heroBackground:
      "bg-[linear-gradient(180deg,#0099DC_0%,#0072BC_45%,#005EA6_100%)] lg:bg-[linear-gradient(110deg,#005EA6_0%,#0068B0_50%,#0099DC_100%)]",
    shareBg: "0072BC",
    designs: [
      { feel: "Built to choose", uses: (s) => has(s, /Star Drag|Lever Drag/) },
      { feel: "Built for the fall", uses: (s) => has(s, /Fall Lever/) },
      { feel: "Built to winch", uses: (s) => has(s, /MicroModule|InfinityDrive/) },
      { feel: "Built rigid", uses: (s) => /HAGANE/.test(s.body) },
    ],
    intro: (n) => [
      `Shimano’s 2026/2027 overhead range runs to ${n.series} series and ${n.models} models, the widest of any brand: star-drag jiggers, lever-drag trollers, Japanese light-boat and tai-rubber reels, and the Tiagra at the top of big game.`,
      "Its jigging reels are built on HAGANE cold-forged bodies and MicroModule or InfinityDrive gearing, and the F Custom, Grappler, Engetsu and Barchetta add the Fall Lever to control how fast a jig sinks. The rest of this guide puts every series side by side so you can see the trade-offs in the numbers.",
    ],
    trademarks:
      "Shimano, the Shimano logo and all product and technology names (such as Ocea Jigger, Talica, Tiagra, HAGANE, MicroModule and InfinityDrive) are trademarks of Shimano Inc.",
    sources: "Shimano Japan and Shimano’s international product pages for the 2026 season",
  },
  {
    slug: "daiwa",
    blurb: "Saltiga jiggers and lever drags and the IC counter reels",
    masterId: "daiwa",
    file: "daiwa-overhead-2026.csv",
    name: "Daiwa",
    dot: "#2F6B57",
    searchExample: "15H",
    codeLabel: "JAN code / JDM list",
    aliases: {
      "LIGHT GAME X IC": "Lightgame IC / Kohga IC",
      "LIGHT GAME RX IC": "Lightgame IC / Kohga IC",
    },
    logo: {
      path: "v1797134392/Daiwa_transparent_qs6okz.png",
      width: 2174,
      height: 373,
      white: true,
      heroClass: "relative w-[70%] sm:w-[55%] lg:w-full max-w-[30rem] h-auto",
      shareScale: 640,
      introClass: "h-9 md:h-12",
    },
    heroBackground:
      "bg-[linear-gradient(180deg,#1C1C1C_0%,#0A0A0A_55%,#000000_100%)] lg:bg-[linear-gradient(110deg,#000000_0%,#0A0A0A_50%,#222222_100%)]",
    shareBg: "000000",
    designs: [
      { feel: "Built strong", uses: (s) => has(s, /Hyper ?Drive/i) || /Hyper Armed/.test(s.body) },
      { feel: "Built for salt", uses: (s) => /MagSealed/.test(s.water) },
      { feel: "Built to stop fish", uses: (s) => has(s, /ATD/) },
      { feel: "Built to read depth", uses: (s) => has(s, /\bIC\b/) },
    ],
    intro: (n) => [
      `Daiwa’s 2026/2027 overhead range runs to ${n.series} series and ${n.models} models, from the Saltiga jiggers and lever drags to a deep bench of Japanese IC reels for light boat fishing and tai rubber.`,
      "Where Shimano adds a mechanical lever, Daiwa adds a screen: the IC counter shows depth, fall speed and retrieve speed. Around it sit HyperDrive gearing, MagSealed bearings and ATD drag. The rest of this guide puts every series side by side so you can see the trade-offs in the numbers.",
    ],
    trademarks:
      "Daiwa, the Daiwa logo and all product and technology names (such as Saltiga, Saltist, Kohga, Tierra, MagSealed, ATD and HyperDrive) are trademarks of Globeride, Inc.",
    sources: "Daiwa Japan and Daiwa’s international product pages for the 2026 season",
  },
  {
    slug: "abu-garcia",
    blurb: "Revo low-profiles, Ambassadeurs and Japanese light-jigging reels",
    masterId: "abugarcia",
    file: "abu-garcia-overhead-2026.csv",
    name: "Abu Garcia",
    dot: "#C21D29",
    searchExample: "C3-6500",
    codeLabel: "JAN code / JDM list",
    aliases: {
      "AMBASSADEUR 7000": "Ambassadeur 7000 C3 / Pro Rocket",
    },
    logo: {
      path: "v1797134391/Abu_Garcia_transparent_ertts7.png",
      width: 1897,
      height: 1405,
      white: true,
      heroClass: "relative w-[48%] sm:w-[36%] lg:w-[72%] max-w-[22rem] h-auto drop-shadow-[0_8px_24px_rgba(60,0,0,0.25)]",
      shareScale: 460,
      introClass: "h-20 md:h-28",
    },
    heroBackground:
      "bg-[linear-gradient(180deg,#D9212E_0%,#C41C28_45%,#B0161F_100%)] lg:bg-[linear-gradient(110deg,#A8141D_0%,#BE1A25_50%,#D9212E_100%)]",
    shareBg: "C41C28",
    designs: [
      { feel: "Built to read depth", uses: (s) => has(s, /Line Counter/) },
      { feel: "Built to back off", uses: (s) => has(s, /Syncro/) },
      { feel: "Built to lay line", uses: (s) => /Round|Low-Profile/.test(s.category) || has(s, /Levelwind/) },
      { feel: "Built light", uses: (s) => /Cr[äa]ftic|DuraMetal/i.test(s.body) },
    ],
    intro: (n) => [
      `Abu Garcia’s 2026/2027 overhead range runs to ${n.series} series and ${n.models} models, and it stays out of the big-game race on purpose: low-profile Revo beasts for inshore, classic round Ambassadeurs, and Japanese light-jigging and boat reels.`,
      "Its answers to Daiwa’s IC are the DLC digital counters, and almost every reel runs a levelwind. The rest of this guide puts every series side by side so you can see the trade-offs in the numbers.",
    ],
    trademarks:
      "Abu Garcia, the Abu Garcia logo and all product and technology names (such as Revo, Ambassadeur, Salty Stage, Max DLC and Kurofune) are trademarks of Pure Fishing, Inc. or its affiliates.",
    sources: "Abu Garcia Japan and Abu Garcia’s international product pages for the 2026 season",
  },
  {
    slug: "penn",
    blurb: "International, Torque, Fathom II, Squall and Warfare",
    masterId: "penn",
    file: "penn-overhead-2026.csv",
    name: "Penn",
    dot: "#C8102E",
    searchExample: "30LD2",
    markets: MY_MARKETS,
    aliases: {
      "FATHOM II SD": "Fathom II Star Drag / Casting",
      "FATHOM II LW": "Fathom II Star Drag / Casting",
      "FATHOM II LD2": "Fathom II Lever Drag / 2-Speed",
      "SQUALL II SD": "Squall II Star Drag / Level Wind",
      "SQUALL II LW": "Squall II Star Drag / Level Wind",
      "SQUALL II LD": "Squall II Lever Drag",
      "TORQUE LD2": "Torque Lever Drag",
    },
    logo: {
      path: "v1797134391/Penn_transparent_inu7f1.png",
      width: 1354,
      height: 993,
      white: false,
      heroClass: "relative w-[48%] sm:w-[36%] lg:w-[72%] max-w-[22rem] h-auto drop-shadow-[0_8px_24px_rgba(0,10,40,0.35)]",
      shareScale: 520,
      introClass: "h-20 md:h-28",
    },
    heroBackground:
      "bg-[linear-gradient(180deg,#1A3F9E_0%,#13317F_45%,#0C2260_100%)] lg:bg-[linear-gradient(110deg,#0B1F58_0%,#13317F_50%,#1D47AE_100%)]",
    shareBg: "13317F",
    designs: [
      { feel: "Built to stop fish", uses: (s) => has(s, /Dura-Drag/) },
      { feel: "Built to shift", uses: (s) => has(s, /Quick-Shift/) },
      { feel: "Built rigid", uses: (s) => /Alumin/i.test(s.body) },
      { feel: "Built to cast", uses: (s) => has(s, /Live Spindle/) },
    ],
    intro: (n) => [
      `Penn’s 2026/2027 overhead range runs to ${n.series} series and ${n.models} models, all of them built for salt water: the International VI at the top of big game, the Torque and Fathom II in machined or cast aluminium, and the graphite Squall and Warfare below them.`,
      "Penn builds to winch rather than to finesse, with Dura-Drag washers, Quick-Shift 2-speed gearboxes and stainless gears, and its overheads are among the easiest reels in the world to service at home. The rest of this guide puts every series side by side so you can see the trade-offs in the numbers.",
    ],
    trademarks:
      "Penn, the Penn logo and all product and technology names (such as International, Torque, Fathom, Squall, Dura-Drag and Quick-Shift) are trademarks of Pure Fishing, Inc. or its affiliates.",
    sources: "Penn’s global product pages for the 2026 season, with US figures converted to metric",
  },
  {
    slug: "okuma",
    blurb: "Makaira, Alijos, Tesoro, Cavalla and Solterra",
    masterId: "okuma",
    file: "okuma-overhead-2026.csv",
    name: "Okuma",
    dot: "#1A5DB8",
    searchExample: "CAV-12II",
    markets: MY_MARKETS,
    aliases: {
      "SOLTERRA SLX": "Solterra SLX “b”",
    },
    logo: {
      path: "v1797134393/Okuma_transparent_gl089b.png",
      width: 2008,
      height: 440,
      white: true,
      heroClass: "relative w-[70%] sm:w-[55%] lg:w-full max-w-[30rem] h-auto",
      shareScale: 700,
      introClass: "h-9 md:h-12",
    },
    heroBackground:
      "bg-[linear-gradient(180deg,#143A78_0%,#0D2A5C_45%,#081C40_100%)] lg:bg-[linear-gradient(110deg,#071A3D_0%,#0D2A5C_50%,#174287_100%)]",
    shareBg: "0D2A5C",
    designs: [
      { feel: "Built smooth", uses: (s) => has(s, /Lever Drag|CRBB/) },
      { feel: "Built to stop fish", uses: (s) => has(s, /Lever Drag|Star Drag/) },
      { feel: "Built rigid", uses: (s) => /6061-T6/.test(s.body) },
      { feel: "Built to cast", uses: (s) => has(s, /Star Drag|Casting/) || /CS/.test(s.sizes.join(" ")) },
    ],
    intro: (n) => [
      `Okuma’s 2026/2027 overhead range in our factsheet runs to ${n.series} series and ${n.models} models, from the Makaira big-game lever drags down to the graphite Solterra SLX.`,
      "Okuma sells flagship features at mid-tier prices: frames machined from 6061-T6 aluminium bar, Carbonite dual-force drags and thrust bearings that keep the handle turning under a locked-down lever. The rest of this guide puts every series side by side so you can see the trade-offs in the numbers.",
    ],
    trademarks:
      "Okuma, the Okuma logo and all product and technology names (such as Makaira, Cavalla, Alijos, Tesoro, Komodo and Solterra) are trademarks of Okuma Fishing Tackle Co., Ltd.",
    sources: "Okuma’s global product pages for the 2026 season, with US figures converted to metric",
  },
  {
    slug: "accurate",
    blurb: "Valiant, Tern 2, Boss Extreme, Fury and ATD Platinum",
    masterId: "accurate",
    file: "accurate-overhead-2026.csv",
    name: "Accurate",
    dot: "#B30E26",
    searchExample: "BV2-500",
    markets: GLOBAL_MARKETS,
    global: true,
    aliases: {
      "BOSS VALIANT": "Valiant / Valiant SPJ",
      "BV2 VALIANT 2-SPEED": "Valiant / Valiant SPJ",
      "BX2 BOSS EXTREME": "Boss Extreme (BX / BX2)",
      "TERN 2": "Tern 2 (TX2)",
      "FX2 FURY": "Fury (FX / FX2)",
    },
    // The sheet splits the Valiant 2-speed into three series by model year (16, 17, 18); they're one series.
    fix: (r) => ({ ...r, Series: r.Series.replace(/^1[678] BV2 VALIANT/, "16 BV2 VALIANT") }),
    groups: {
      "BOSS VALIANT": "lever-drag",
      "BV2 VALIANT 2-SPEED": "lever-drag",
      "BX2 BOSS EXTREME": "lever-drag",
      "FX2 FURY": "lever-drag",
      "TERN 2": "offshore-star",
    },
    uses: {
      "BOSS VALIANT": ["Lever Drag", "Jigging"],
      "BV2 VALIANT 2-SPEED": ["Lever Drag"],
      "BX2 BOSS EXTREME": ["Lever Drag", "Bottom"],
      "FX2 FURY": ["Lever Drag"],
      "TERN 2": ["Star Drag", "Casting", "Jigging"],
      "ATD PLATINUM": ["Lever Drag"],
    },
    logo: {
      path: "v1797134391/Accurate_transparent_sszxrf.png",
      width: 2506,
      height: 560,
      white: true,
      heroClass: "relative w-[70%] sm:w-[55%] lg:w-full max-w-[30rem] h-auto drop-shadow-[0_8px_24px_rgba(60,0,0,0.25)]",
      shareScale: 700,
      introClass: "h-9 md:h-12",
    },
    heroBackground:
      "bg-[linear-gradient(180deg,#D11A33_0%,#B30E26_45%,#8E0A1D_100%)] lg:bg-[linear-gradient(110deg,#850A1B_0%,#A80D24_50%,#D11A33_100%)]",
    shareBg: "B30E26",
    designs: [
      { feel: "Built to stop fish", uses: (s) => has(s, /TwinDrag|TwinStar/) },
      { feel: "Built light", uses: (s) => /VALIANT|TERN/.test(s.name) },
      { feel: "Built for slow pitch", uses: (s) => /SPJ/.test(s.name) },
      { feel: "Built not to slip", uses: (s) => has(s, /ARB|AR Dogs/) },
    ],
    intro: (n) => [
      `Accurate’s 2026/2027 overhead range in our factsheet runs to ${n.series} series and ${n.models} models, every frame machined from 6061-T6 aluminium: the CVX-bodied Valiant and Tern 2, the solid-frame Boss Extreme, the single-drag Fury and the ATD Platinum for big game.`,
      "Its signature is TwinDrag: drag washers on both sides of the spool, so the load is shared, the curve stays smooth and heat sheds twice as fast on a long run. The rest of this guide puts every series side by side so you can see the trade-offs in the numbers.",
    ],
    trademarks:
      "Accurate, the Accurate logo and all product and technology names (such as Valiant, Tern, Boss Extreme, Fury, ATD and TwinDrag) are trademarks of their owner.",
    sources: "Accurate’s product pages for the 2026 season, with US figures converted to metric",
  },
  {
    slug: "alutecnos",
    blurb: "Gorilla jigging and Albacore trolling reels",
    masterId: null,
    file: "alutecnos-overhead-2026.csv",
    name: "Alutecnos",
    dot: "#2B3A7A",
    searchExample: "12V",
    markets: GLOBAL_MARKETS,
    global: true,
    aliases: {},
    groups: { GORILLA: "jigging", "GORILLA VELOCE": "jigging", "ALBACORE VELOCE": "lever-drag", ALBACORE: "big-game" },
    uses: { "ALBACORE VELOCE": ["Offshore"] },
    logo: {
      path: "v1797653488/Alutecnos-transparent_lyhjkb.png",
      width: 2277,
      height: 958,
      white: true,
      heroClass: "relative w-[60%] sm:w-[45%] lg:w-[85%] max-w-[26rem] h-auto",
      shareScale: 560,
      introClass: "h-14 md:h-20",
    },
    heroBackground:
      "bg-[linear-gradient(180deg,#26346B_0%,#1A2550_50%,#0F1733_100%)] lg:bg-[linear-gradient(110deg,#0F1733_0%,#1A2550_50%,#2C3C7A_100%)]",
    shareBg: "1A2550",
    designs: [
      { feel: "Built rigid", uses: (s) => /Alumin/i.test(s.body) },
      { feel: "Built to stop fish", uses: (s) => has(s, /Drag Discs|Carbon-Composite/) },
      { feel: "Built fast", uses: (s) => s.models.some((m) => /VELOCE|\d+V\b/.test(m.model)) },
      { feel: "Built to winch", uses: (s) => has(s, /2-Speed/) },
    ],
    intro: (n) => [
      `Alutecnos builds its overhead reels in Italy, machined from marine-grade aluminium. Our factsheet covers ${n.series} series and ${n.models} models: the Gorilla jigging reels and the Albacore trolling reels, each with a fast Veloce version.`,
      "The reels share carbon-composite multi-disc drags and big spools for their size: a Gorilla 20 holds 1000m of 50lb braid. The rest of this guide puts every series side by side so you can see the trade-offs in the numbers.",
    ],
    trademarks: "Alutecnos and all product names (such as Gorilla, Albacore and Veloce) are trademarks of their owner.",
    sources: "Alutecnos’s product pages for the 2026 season, with US figures converted to metric",
    guide: {
      philosophy: [
        { t: "Machined in Italy", d: "Frames and sideplates machined from marine-grade aluminium bar, for a rigid frame that keeps the gears aligned under heavy drag." },
        { t: "Multi-disc carbon drag", d: "A stack of carbon-composite drag discs rather than a single washer, so heat spreads across several surfaces. The Gorilla 20 locks up to 20.4kg." },
        { t: "Veloce gearing", d: "Veloce is Italian for fast: the V models turn 6.2–6.5:1, where the standard Gorilla 12C and 20 turn 4.4:1." },
        { t: "2-speed for the long fight", d: "The 2S models add a push-button low gear for winching: the Albacore 130 2S drops from 2.2:1 to 1.1:1." },
      ],
      suffix: [
        { k: "8 / 12 / 20", v: "Gorilla frame sizes: the bigger the number, the bigger the spool and the drag." },
        { k: "30 / 50 / 80 / 130", v: "Albacore sizes, named for the big-game line class in lb they're built around." },
        { k: "V / Veloce", v: "High-speed gearing, 6.2:1 or faster." },
        { k: "C", v: "The Gorilla 12C: the 12 frame with the standard 4.4:1 gear instead of the Veloce 6.2:1." },
        { k: "2S", v: "2-speed: a push-button low gear (Albacore 30–130 2S, Gorilla 20V Veloce 2S)." },
      ],
      capacity: [
        { sz: "Gorilla 8V", br: "30lb-1000m, 50lb-450m", mf: "12lb-503m, 20lb-302m", st: "Deep jigging and live baiting from a compact 690g frame, with 9.1kg of drag." },
        { sz: "Gorilla 12C / 12V", br: "50lb-700m", mf: "12lb-800m, 20lb-480m", st: "Heavy jigging and bottom dropping past 150m, with 18.1kg of drag." },
        { sz: "Gorilla 20 / 20V Veloce 2S", br: "50lb-1000m, 90lb-499m", mf: "20lb-901m, 30lb-400m", st: "The heaviest jigging and deep live baiting; the 2S adds a low gear for big Amberjack and Dogtooth." },
        { sz: "Albacore 30 / 50 2S", br: "–", mf: "30lb-800m, 50lb-800m", st: "Stand-up and chair trolling for Sailfish, Marlin and Tuna." },
        { sz: "Albacore 80 / 130 2S", br: "–", mf: "80lb-901m, 130lb-850m", st: "Chair fishing for the largest Marlin and Tuna." },
      ],
      maintenance: [
        { sv: "Full Service (single speed)", c: "RM 100 – 150", n: "Strip-down, degrease and re-lube. Use a workshop that knows multi-disc drags." },
        { sv: "Full Service (2-speed)", c: "RM 130 – 180", n: "The 2-speed hub takes longer to reassemble; labour reflects it." },
        { sv: "Carbon Drag Disc Refit", c: "RM 60 – 100", n: "Replacing worn discs and re-greasing with proper drag grease." },
        { sv: "Bearing Replacement", c: "RM 60 – 100", n: "Standard stainless bearings, usually available locally." },
        { sv: "Gear or Frame Parts", c: "RM 300+", n: "Ordered from Italy; expect a three to six week wait." },
      ],
      checklist: [
        { h: "Gorilla or Albacore?", pts: ["Gorilla for jigging and deep live baiting: compact frames, braid-heavy spools and up to 20.4kg of drag.", "Albacore for trolling: big mono spools sized to line class, from 30lb to 130lb."] },
        { h: "Standard or Veloce gearing?", pts: ["Veloce (V) at 6.2–6.5:1 for fast jigging and picking up slack on a fish running at the boat.", "The standard 4.4:1 Gorilla 12C and 20 winch harder, for slow work with heavy jigs and baits in deep water."] },
        { h: "Do you need 2-speed?", pts: ["Yes for fish over 30kg or water past 150m: the low gear does the lifting.", "No for most jigging: a single-speed Gorilla weighs 690–890g against 1239g for the 20V Veloce 2S, and is simpler to service."] },
      ],
      env: "Alutecnos reels are machined aluminium, but the drag stack and bearings still need fresh water after every trip: rinse with the drag done up, dry it, then back the drag off for storage. Multi-disc drags want genuine drag grease when serviced; cheap grease glazes the discs and the drag starts to stutter on a long run.",
      jdm: "Alutecnos is a small Italian maker sold through specialist offshore shops. Bearings are standard sizes and swap locally; drag discs, gears and frame parts come from Italy.",
      sizes: ["– (not offered)", "Gorilla 8V", "Gorilla 12C / 12V", "Gorilla 20 · 20V Veloce 2S", "Albacore 20V Veloce · 30 / 50 2S", "Albacore 80 / 130 2S"],
    },
    notes: {
      GORILLA: {
        tier: "Offshore Jigging",
        advantage: "Huge braid capacity for its size and up to 20.4kg of carbon multi-disc drag; the 8V weighs 690g.",
        weakness: "Single speed, and the 12C and 20 turn a slow 4.4:1.",
        bestFor: "Deep jigging and live baiting for Amberjack, Dogtooth and big Grouper.",
      },
      "GORILLA VELOCE": {
        tier: "Jigging 2-Speed",
        advantage: "The Gorilla 20 frame with a 6.5:1 high gear, a 3.4:1 low gear and 20.4kg of drag.",
        weakness: "At 1239g it's heavy to jig all day.",
        bestFor: "Heavy jigging and live baiting in deep water, when you want both speed and a low gear.",
      },
      "ALBACORE VELOCE": {
        tier: "Fast Lever Drag",
        advantage: "A 6.2:1 lever drag holding 800m of 20lb mono.",
        weakness: "10.2kg of drag is light for an 850g reel.",
        bestFor: "Trolling and live baiting for Sailfish and mid-size pelagics.",
      },
      ALBACORE: {
        tier: "Big Game 2-Speed",
        advantage: "Classic big-game sizes from 30 to 130, a low gear down to 1.1:1 and up to 29.5kg of drag.",
        weakness: "1.5–4.75kg: harness or chair reels. The sheet lists no drag for the 30 and 50.",
        bestFor: "Chair and stand-up trolling for Marlin and big Tuna.",
      },
    },
  },
  {
    slug: "avet",
    blurb: "every lever-drag frame from SX to EX, Classic, G2 and Raptor",
    masterId: null,
    file: "avet-overhead-2026.csv",
    name: "Avet",
    dot: "#1F5AA6",
    searchExample: "MXL",
    markets: GLOBAL_MARKETS,
    global: true,
    aliases: {},
    groups: { "SX RAPTOR": "lever-drag", "HX RAPTOR": "lever-drag" },
    uses: { "SX RAPTOR": ["Lever Drag"], "HX RAPTOR": ["Lever Drag"], "SXJ CLASSIC": ["Jigging"], "MXJ CLASSIC": ["Jigging"] },
    logo: {
      path: "v1797653488/AVET-Reels-transparent_dsnzxf.png",
      width: 1971,
      height: 871,
      white: true,
      heroClass: "relative w-[60%] sm:w-[45%] lg:w-[85%] max-w-[26rem] h-auto",
      shareScale: 560,
      introClass: "h-14 md:h-20",
    },
    heroBackground:
      "bg-[linear-gradient(180deg,#1A3354_0%,#0E2440_50%,#081628_100%)] lg:bg-[linear-gradient(110deg,#081628_0%,#0E2440_50%,#1D3B63_100%)]",
    shareBg: "0E2440",
    designs: [
      { feel: "Built to preset", uses: (s) => has(s, /Lever Drag|Raptor/) },
      { feel: "Built rigid", uses: (s) => /6061/.test(s.body) },
      { feel: "Built to stop fish", uses: (s) => has(s, /Raptor/) },
      { feel: "Built to winch", uses: (s) => has(s, /2-Speed/) },
    ],
    intro: (n) => [
      `Avet’s 2026/2027 overhead range in our factsheet runs to ${n.series} series and ${n.models} models, every one a lever drag machined from 6061-T6 aluminium, in six frame sizes from the 383g SXJ to the EX big-game reels.`,
      "The Classic reels are single speed; the G2, HX and EX add a low gear, and the Raptor models a dual drag that gets far more stopping power from the same frame. The rest of this guide puts every series side by side so you can see the trade-offs in the numbers.",
    ],
    trademarks: "Avet and all product names (such as SX, MXL, HX, EX, G2 and Raptor) are trademarks of their owner.",
    sources: "Avet’s product pages for the 2026 season, with US figures converted to metric",
    guide: {
      philosophy: [
        { t: "Lever drag, every reel", d: "Every Avet in our factsheet is a lever drag, down to the smallest SX: set the strike drag once, then push the lever forward to the same pressure every time." },
        { t: "Machined 6061-T6", d: "Frames and sideplates machined from 6061-T6 marine-grade aluminium, with eight stainless bearings in every model." },
        { t: "Raptor drag", d: "The Raptor models drive the drag from both sides of the spool (Avet calls it Dual Direct Drive): the HX Raptor reaches 22.7kg, against 12.7kg for the HX 2-Speed." },
        { t: "Two speeds", d: "The G2, Raptor, HX and EX add a push-button low gear: the HX 2-Speed drops from 5.4:1 to 2.4:1 to winch a big fish up." },
      ],
      suffix: [
        { k: "SX · MX · JX · LX · HX · EX", v: "Frame sizes, smallest to largest: from 383g for the SXJ to 1.9kg for the EXW 50/2." },
        { k: "J", v: "A narrower spool on the same frame, for jigging: the SXJ holds 265m of 50lb braid against 274–366m on the SX." },
        { k: "L", v: "A larger spool on the same frame: the MXL holds 549–567m of 50lb braid against 430m on the MXJ." },
        { k: "W", v: "Wide spool on the EX big-game reels (EXW 30/2, EXW 50/2)." },
        { k: "5.3 · 6/4 · 5/2", v: "The gear ratio, or for 2-speed reels the high and low gears rounded: the SX 6/4 turns 6.3:1 and 3.8:1." },
        { k: "30 / 50", v: "On the EX, the big-game line class in lb it's built around." },
        { k: "G2 / Raptor", v: "G2 is the second-generation SX 2-speed; Raptor adds the dual drag." },
      ],
      capacity: [
        { sz: "SX / SXJ", br: "50lb-265–366m", mf: "–", st: "Inshore and light offshore: casting baits, live baiting and light jigging." },
        { sz: "MX / MXJ / MXL", br: "50lb-430–567m", mf: "–", st: "Live baiting for Grouper and Snapper, Tenggiri trolling, deeper jigging." },
        { sz: "JX / LX", br: "65lb-366–549m", mf: "–", st: "Offshore live baiting and trolling for Sailfish and big pelagics." },
        { sz: "HX", br: "80lb-457m", mf: "–", st: "Deep dropping and big live baits; the Raptor reaches 22.7kg of drag." },
        { sz: "EX / EXW 30 · 50", br: "100lb-512–777m, 130lb-640–869m", mf: "–", st: "Big game: stand-up and chair trolling for Marlin and Tuna." },
      ],
      maintenance: [
        { sv: "Full Service (single speed)", c: "RM 80 – 120", n: "Strip-down, degrease and re-lube of a Classic lever drag." },
        { sv: "Full Service (2-speed / Raptor)", c: "RM 100 – 150", n: "The 2-speed hub and dual drag take longer to reassemble." },
        { sv: "Drag Washer Refit", c: "RM 50 – 80", n: "Replacing worn washers and re-greasing with proper drag grease." },
        { sv: "Bearing Replacement", c: "RM 40 – 80", n: "Standard stainless bearings, usually available locally." },
        { sv: "Gear or 2-Speed Parts", c: "RM 200+", n: "Ordered from the US; expect a three to six week wait." },
      ],
      checklist: [
        { h: "Which frame size?", pts: ["SX for inshore and light jigging on 50lb braid.", "MX, JX or LX for offshore live baiting and trolling.", "HX for heavy dropping; EX for big game."] },
        { h: "Classic, G2 or Raptor?", pts: ["Classic single speed for most bottom and live-bait fishing: the simplest and cheapest.", "G2 for a 2-speed SX.", "Raptor when you need far more drag from the same frame: 11.8kg on the SX, 22.7kg on the HX."] },
        { h: "Narrow (J) or large (L) spool?", pts: ["J for jigging: less line to lay evenly across the spool.", "L or the standard spool for trolling and live baiting, where capacity matters more."] },
      ],
      env: "Avets are machined aluminium with stainless bearings, but salt still finds the lever-drag cam and the bearings. Rinse with the lever at strike so water can't run past the drag, dry the reel, then push the lever back to free for storage so the washers don't stay compressed.",
      jdm: "Avet is a US brand sold through specialist offshore shops. Bearings are standard sizes and swap locally; drag washers, gears and 2-speed parts come from the US.",
      sizes: ["– (not offered)", "SX / SXJ", "MX / MXJ", "MXL · JX / LX", "HX", "EX / EXW 30 · 50"],
    },
    notes: {
      "SXJ CLASSIC": { tier: "Compact Lever Drag", advantage: "383g with 6.4kg of drag and a narrow spool for jigging.", weakness: "Single speed and modest capacity: 265m of 50lb braid.", bestFor: "Light jigging and inshore bottom fishing." },
      "SX CLASSIC": { tier: "Compact Lever Drag", advantage: "The classic small Avet: 397g, 274–366m of 50lb braid and 6.4kg of drag.", weakness: "Single speed; 5.3:1 is slow for fast jigging.", bestFor: "Inshore live baiting, light trolling and casting baits." },
      "SX G2": { tier: "Compact 2-Speed", advantage: "Adds a 3.8:1 low gear and 9.1kg of drag to the SX frame.", weakness: "Our factsheet lists no weight or retrieve.", bestFor: "Light offshore live baiting when fish run bigger than the reel." },
      "SX RAPTOR": { tier: "Compact Raptor 2-Speed", advantage: "The dual Raptor drag: 11.8kg max and 7.7kg at strike from the SX frame.", weakness: "Costs about twice an SX Classic.", bestFor: "Big fish on small reels: Tuna and Giant Trevally on light tackle." },
      "MXJ CLASSIC": { tier: "Mid-size Lever Drag", advantage: "482g, 9.1kg of drag and 430m of 50lb braid on a jigging-width spool.", weakness: "Single speed.", bestFor: "Jigging and bottom fishing in 60–150m." },
      "MXL CLASSIC": { tier: "Mid-size Lever Drag", advantage: "The MX frame with a large spool: 549–567m of 50lb braid.", weakness: "The wider spool needs more thumb to lay line evenly.", bestFor: "Live baiting and trolling where capacity matters." },
      "JX CLASSIC": { tier: "Offshore Lever Drag", advantage: "12.7kg of drag and 116.8cm per turn from 595g.", weakness: "Single speed.", bestFor: "Offshore live baiting and trolling on 65lb braid." },
      "LX CLASSIC": { tier: "Offshore Lever Drag", advantage: "The JX’s gearing and drag with more spool: 457–549m of 65lb braid.", weakness: "Single speed; 624g.", bestFor: "Trolling and long-running pelagics." },
      "HX 2-SPEED": { tier: "Heavy 2-Speed", advantage: "A 2.4:1 low gear and 10kg of drag at strike, with 457m of 80lb braid.", weakness: "765g, and 12.7kg max drag where the HX Raptor reaches 22.7kg.", bestFor: "Deep dropping and big live baits for Grouper and Amberjack." },
      "HX RAPTOR": { tier: "Heavy Raptor 2-Speed", advantage: "22.7kg of Raptor drag, 18.1kg at strike: the most of any Avet below the EX 50.", weakness: "Our factsheet lists no weight.", bestFor: "Heavy stand-up fishing for Tuna and big Dogtooth." },
      "EX 2-SPEED": { tier: "Big Game 2-Speed", advantage: "Up to 25.9kg of drag and 869m of 130lb braid on the EXW 50/2.", weakness: "1.3–1.9kg: harness or chair reels.", bestFor: "Marlin and big Tuna trolling." },
    },
  },
  {
    slug: "everol",
    blurb: "VJ jigging reels and the 4/0–12/0 big-game reels",
    masterId: null,
    file: "everol-overhead-2026.csv",
    name: "Everol",
    dot: "#22389A",
    searchExample: "9/0",
    markets: GLOBAL_MARKETS,
    global: true,
    aliases: {},
    groups: { "VJ VERTICAL JIGGING": "jigging" },
    uses: { "VJ VERTICAL JIGGING": ["Jigging"] },
    logo: {
      path: "v1797653488/Everol-transparent_av3mpm.png",
      width: 2088,
      height: 714,
      white: true,
      heroClass: "relative w-[70%] sm:w-[55%] lg:w-full max-w-[30rem] h-auto",
      shareScale: 640,
      introClass: "h-12 md:h-16",
    },
    heroBackground:
      "bg-[linear-gradient(180deg,#2E46B0_0%,#22389A_50%,#162670_100%)] lg:bg-[linear-gradient(110deg,#162670_0%,#22389A_50%,#3550C4_100%)]",
    shareBg: "22389A",
    designs: [
      { feel: "Built for salt", uses: (s) => /Anticorodal/i.test(s.body) },
      { feel: "Built to stay cool", uses: (s) => has(s, /Multi-Disc/i) },
      { feel: "Built sealed", uses: (s) => /Waterproof/i.test(s.water) },
      { feel: "Built to jig", uses: (s) => s.group === "jigging" },
    ],
    intro: (n) => [
      `Everol is an Italian maker of offshore reels, machined from Anticorodal marine aluminium. Our factsheet covers ${n.series} series and ${n.models} models: the VJ vertical jigging reels and the traditional 4/0 to 12/0 big-game reels.`,
      "The big-game reels are all 2-speed, with a floating, air-cooled multi-disc drag, and come as a Special or as a Waterproof with a sealed drag. The rest of this guide puts every series side by side so you can see the trade-offs in the numbers.",
    ],
    trademarks: "Everol and all product names (such as VJ, Special and Waterproof) are trademarks of their owner.",
    sources: "Everol’s product pages for the 2026 season, with US figures converted to metric",
    guide: {
      philosophy: [
        { t: "Anticorodal aluminium", d: "Frames machined from Anticorodal, a marine aluminium alloy chosen to resist salt corrosion." },
        { t: "Air-cooled multi-disc drag", d: "On the big-game reels, a floating stack of drag discs cooled by air, built to stay smooth through a long fight. The 12/0 reaches 45kg and more." },
        { t: "Waterproof series", d: "The Waterproof versions of the big-game reels seal the drag, so spray and rain stay off the discs." },
        { t: "Vertical jigging", d: "The VJ reels put a lever drag in a compact frame for deep jigging: 18.1kg from 590g on the VJ 12." },
      ],
      suffix: [
        { k: "4/0 · 6/0 · 9/0 · 12/0", v: "Traditional big-game frame sizes, from 30lb to 130lb line class." },
        { k: "VJ 6 / 12 / 20", v: "Vertical Jigging frame sizes: the bigger the number, the bigger the spool." },
        { k: "2-Speed", v: "Two gears, 3.0:1 and 1.6:1, on every Special and Waterproof reel." },
        { k: "Special / Waterproof", v: "The same big-game reel, with an open or a sealed drag." },
      ],
      capacity: [
        { sz: "VJ 6", br: "35lb-347m", mf: "0.50mm-350m", st: "Light to medium vertical jigging." },
        { sz: "VJ 12 / 20", br: "0.28mm-450–490m, 0.35mm-550m", mf: "–", st: "Deep jigging with up to 18.1kg of drag; Everol gives braid as line diameter." },
        { sz: "4/0 · 6/0", br: "30lb-2377m, 50lb-2377m", mf: "30lb-594–732m, 50lb-594m", st: "Stand-up and light chair trolling for Sailfish, Marlin and Tuna." },
        { sz: "9/0 · 12/0", br: "80lb-2652m, 150lb-2560m", mf: "80lb-640m, 130lb-640m", st: "Heavy chair fishing for the biggest Marlin and Tuna." },
      ],
      maintenance: [
        { sv: "Full Service (VJ lever drag)", c: "RM 100 – 150", n: "Strip-down, degrease and re-lube." },
        { sv: "Full Service (big-game 2-speed)", c: "RM 150 – 250", n: "Large reels with a 2-speed hub and multi-disc drag; best done once a season." },
        { sv: "Drag Disc Refit", c: "RM 80 – 150", n: "Replacing worn discs and re-greasing with proper drag grease." },
        { sv: "Gear or Frame Parts", c: "RM 300+", n: "Ordered from Italy; expect a three to six week wait." },
      ],
      checklist: [
        { h: "VJ or big game?", pts: ["VJ for vertical jigging: compact lever drags of 480–600g.", "Special or Waterproof 4/0–12/0 for trolling and chair fishing: 1.65–3.7kg reels."] },
        { h: "Special or Waterproof?", pts: ["Waterproof if the reel lives in spray on a trolling boat: the sealed drag keeps water off the discs.", "Special if you rinse and service it often and want the simpler reel."] },
        { h: "Which big-game size?", pts: ["4/0 and 6/0 for 30–50lb line: Sailfish, small Marlin and Tuna.", "9/0 and 12/0 for 80–130lb line, fished from a chair."] },
      ],
      env: "Anticorodal aluminium shrugs off salt, but the drag and bearings still need fresh water. Rinse with the drag done up, dry the reel, and back the drag off for storage. Big-game reels are best serviced every season by a workshop that knows multi-disc drags.",
      jdm: "Everol is a specialist Italian maker, and our factsheet has no Malaysian price for it: reels and parts are ordered from Italy. Bearings are standard sizes and swap locally.",
      sizes: ["– (not offered)", "VJ 6", "VJ 12", "VJ 20", "4/0 · 6/0", "9/0 · 12/0"],
    },
    notes: {
      "VJ VERTICAL JIGGING": {
        tier: "Jigging Lever Drag",
        advantage: "A lever drag in a compact jigging frame: 18.1kg from 590g on the VJ 12 and 20.",
        weakness: "6.2:1 only, and the sheet gives braid capacity as line diameter, not PE size.",
        bestFor: "Deep vertical jigging for Amberjack and Dogtooth.",
      },
      "SPECIAL / WATERPROOF": {
        tier: "Big Game 2-Speed",
        advantage: "Traditional 4/0–12/0 big-game reels with an air-cooled multi-disc drag, 45kg and more on the 12/0.",
        weakness: "Heavy: 1.65kg to 3.7kg.",
        bestFor: "Chair and stand-up trolling for Marlin and Tuna.",
      },
    },
  },
  {
    slug: "fin-nor",
    blurb: "Primal, Marquesa and Santiago",
    masterId: null,
    file: "fin-nor-overhead-2026.csv",
    name: "Fin-Nor",
    dot: "#7A5A0A",
    searchExample: "PR12HS",
    markets: GLOBAL_MARKETS,
    global: true,
    aliases: {},
    groups: { PRIMAL: "jigging" },
    uses: { PRIMAL: ["Jigging"] },
    logo: {
      path: "v1797653488/Fin-Nor-transparent_iqkq8n.png",
      width: 1755,
      height: 896,
      white: true,
      heroClass: "relative w-[60%] sm:w-[45%] lg:w-[85%] max-w-[26rem] h-auto",
      shareScale: 520,
      introClass: "h-16 md:h-24",
    },
    heroBackground:
      "bg-[linear-gradient(180deg,#232323_0%,#141414_50%,#050505_100%)] lg:bg-[linear-gradient(110deg,#050505_0%,#141414_50%,#2A2A2A_100%)]",
    shareBg: "141414",
    designs: [
      { feel: "Built rigid", uses: (s) => /Machined/i.test(s.body) },
      { feel: "Built to preset", uses: (s) => has(s, /Lever/) },
      { feel: "Built to winch", uses: (s) => has(s, /2-Speed/) },
      { feel: "Built to stop fish", uses: (s) => has(s, /Multi-Disk/i) },
    ],
    intro: (n) => [
      `Fin-Nor’s 2026/2027 overhead range in our factsheet runs to ${n.series} series and ${n.models} models, all lever drags on machined aluminium frames: the compact Primal, the Marquesa and the Santiago big-game reels.`,
      "The Marquesa 2-Speed and Santiago add a low gear, and the Santiago’s one-piece frame and carbon hybrid drag reach 49.9kg on the 130. The rest of this guide puts every series side by side so you can see the trade-offs in the numbers.",
    ],
    trademarks: "Fin-Nor and all product names (such as Primal, Marquesa and Santiago) are trademarks of their owner.",
    sources: "Fin-Nor’s product pages for the 2026 season, with US figures converted to metric",
    guide: {
      philosophy: [
        { t: "Machined aluminium", d: "Frames machined from aluminium, one piece on the Santiago, so the frame doesn't flex under big-game drag." },
        { t: "Lever drag throughout", d: "Every Fin-Nor in our factsheet is a lever drag, from the compact Primal to the Santiago 130: set the strike pressure once and it's the same every time." },
        { t: "Two speeds", d: "The Marquesa 2-Speed and Santiago add a push-button low gear: the Santiago 130 turns 2.4:1 and 1.0:1." },
        { t: "Carbon hybrid multi-disk", d: "The Santiago's drag stacks carbon and steel discs; the 130 reaches 49.9kg." },
      ],
      suffix: [
        { k: "LS / HS", v: "Primal gearing: low speed 5.8:1 or high speed 7.2:1." },
        { k: "10 / 12 / 20 / 40", v: "Frame size on the Primal and Marquesa: the bigger the number, the bigger the spool." },
        { k: "II / 2-Speed", v: "A push-button low gear (MA20II, MA40LD 2-Speed)." },
        { k: "30 / 50W / 130", v: "Santiago sizes, named for the big-game line class in lb; W is a wide spool." },
        { k: "LD", v: "Lever drag." },
      ],
      capacity: [
        { sz: "Primal 10", br: "30lb-379m", mf: "14lb-293m", st: "Slow pitch and fast jigging, inshore live baiting." },
        { sz: "Primal 12", br: "50lb-402m", mf: "14lb-411m", st: "Heavier jigging and live baiting with 50lb braid." },
        { sz: "Marquesa 12 / 20", br: "30lb-300m", mf: "15lb-245m, 25lb-275m", st: "Offshore live baiting and Sailfish trolling." },
        { sz: "Santiago 30 / 50W / 130", br: "–", mf: "–", st: "Big-game trolling from a harness or chair. Our factsheet has no capacity figures; check Fin-Nor’s spec." },
      ],
      maintenance: [
        { sv: "Full Service (single speed)", c: "RM 80 – 120", n: "Strip-down, degrease and re-lube of a Primal or Marquesa." },
        { sv: "Full Service (2-speed)", c: "RM 100 – 150", n: "The 2-speed hub takes longer to reassemble." },
        { sv: "Drag Washer Refit", c: "RM 50 – 90", n: "Replacing worn washers and re-greasing with proper drag grease." },
        { sv: "Bearing Replacement", c: "RM 40 – 80", n: "Standard stainless bearings, usually available locally." },
        { sv: "Gear or 2-Speed Parts", c: "RM 200+", n: "Ordered from the US; expect a three to six week wait." },
      ],
      checklist: [
        { h: "Primal, Marquesa or Santiago?", pts: ["Primal for jigging and inshore: 388–400g with 15kg of drag.", "Marquesa for offshore live baiting and trolling, in single or 2-speed.", "Santiago for big game: 2–5kg reels for the chair or harness."] },
        { h: "LS or HS?", pts: ["HS (7.2:1, 114cm a turn) for fast jigging and picking up slack.", "LS (5.8:1) for slow pitch and heavier jigs."] },
        { h: "Single or 2-speed?", pts: ["2-speed (Marquesa 2-Speed, Santiago) past 150m or for fish over 30kg.", "Single speed for everything lighter: simpler and lighter in the hand."] },
      ],
      env: "Machined aluminium frames stand up to salt, but the lever-drag cam and bearings still need fresh water. Rinse with the lever at strike, dry the reel, then push the lever back to free for storage so the washers don't stay compressed.",
      jdm: "Fin-Nor is a US brand sold through specialist shops. Bearings are standard sizes and swap locally; drag stacks, gears and 2-speed parts come from the US.",
      sizes: ["– (not offered)", "Primal 10", "Primal 12 · Marquesa 12", "Marquesa 20 / 40", "Santiago 30 / 50W", "Santiago 130"],
    },
    notes: {
      MARQUESA: { tier: "Offshore Lever Drag", advantage: "15kg of drag and 109cm a turn from a 560g machined frame.", weakness: "Single speed.", bestFor: "Offshore live baiting and Sailfish trolling." },
      "MARQUESA 2-SPEED": { tier: "Offshore 2-Speed", advantage: "A low gear and up to 24.9kg of drag on the MA40LD.", weakness: "Heavier: 760–947g.", bestFor: "Deep dropping and big Tuna." },
      SANTIAGO: { tier: "Big Game 2-Speed", advantage: "One-piece machined frame and a carbon hybrid drag reaching 49.9kg on the 130.", weakness: "1.99–5.18kg, and our factsheet lists no capacity for any size or drag for the SA30.", bestFor: "Chair fishing for Marlin and giant Tuna." },
      PRIMAL: { tier: "Compact Lever Drag", advantage: "15kg of lever drag from 388g, in low or high speed.", weakness: "Small spools: 379–402m of braid.", bestFor: "Slow pitch and fast jigging, inshore live baiting." },
    },
  },
  {
    slug: "maxel",
    blurb: "Ocean Max, Transformer, Hybrid, Rage and Armory",
    masterId: null,
    file: "maxel-overhead-2026.csv",
    name: "Maxel",
    dot: "#BC1A20",
    searchExample: "R60H",
    markets: GLOBAL_MARKETS,
    global: true,
    aliases: {},
    groups: { "OCEAN MAX": "lever-drag", TRANSFORMER: "jigging", HYBRID: "jigging", RAGE: "jigging", ARMORY: "jigging" },
    uses: { "OCEAN MAX": ["Jigging", "Big Game"], ARMORY: ["Levelwind"], TRANSFORMER: ["Casting"] },
    logo: {
      path: "v1797653947/Maxel-transparent_dbm7ug.png",
      width: 1354,
      height: 1102,
      white: false,
      plate: true,
      heroClass: "relative rounded-[1.75rem] bg-white px-8 py-6 lg:px-10 lg:py-8 shadow-2xl w-[55%] sm:w-[40%] lg:w-[80%] max-w-[18rem]",
      shareScale: 400,
      introClass: "h-24 md:h-32",
    },
    heroBackground:
      "bg-[linear-gradient(180deg,#D62A2F_0%,#BC1A20_50%,#8F1015_100%)] lg:bg-[linear-gradient(110deg,#8F1015_0%,#BC1A20_50%,#D93A3F_100%)]",
    shareBg: "BC1A20",
    designs: [
      { feel: "Built rigid", uses: (s) => /Alumin/i.test(s.body) },
      { feel: "Built to stop fish", uses: (s) => has(s, /Dual Carbon/) },
      { feel: "Built to preset", uses: (s) => has(s, /Karman/) },
      { feel: "Built to cast", uses: (s) => has(s, /Magnetic Cast/) },
    ],
    intro: (n) => [
      `Maxel’s 2026/2027 overhead range in our factsheet runs to ${n.series} series and ${n.models} models of machined-aluminium jigging and offshore reels: the big Ocean Max lever drags, the Transformer, the star-drag Hybrid and the Rage and Armory slow-pitch reels.`,
      "Most of the range runs a dual carbon drag, and the Rage and Armory use Maxel’s Karman lever system, which pairs a lever’s preset strike with fine adjustment for thin braid. The rest of this guide puts every series side by side so you can see the trade-offs in the numbers.",
    ],
    trademarks: "Maxel, the Maxel logo and all product and technology names (such as Ocean Max, Transformer, Hybrid, Rage, Armory and Karman) are trademarks of their owner.",
    sources: "Maxel’s product pages for the 2026 season, with US figures converted to metric",
    guide: {
      philosophy: [
        { t: "Machined aluminium", d: "Frames machined from aluminium, one piece on the Ocean Max and Armory, so the gears stay aligned under heavy drag." },
        { t: "Dual carbon drag", d: "Carbon drag washers on both sides of the spool on the Ocean Max and Transformer, sharing the load and the heat; the Transformer F40 and F50 reach 22kg." },
        { t: "Karman lever system", d: "The Rage and Armory lever drags: set the strike pressure once, then fine-tune it mid-fight, which matters on PE2 and lighter." },
        { t: "Magnetic Cast Assist", d: "A magnetic brake on the Transformer, so you can cast jigs and live baits without overruns." },
      ],
      suffix: [
        { k: "L", v: "Left-hand retrieve (OM05L, F30CHL)." },
        { k: "H / N", v: "On the Rage: H is the high-speed model, N the narrow spool." },
        { k: "C", v: "Casting: the Hybrid HY20C and Transformer F30CH are set up for casting." },
        { k: "05 · 08 · 10 · 12 · 16", v: "Ocean Max frame sizes: the 05 holds 302m of 50lb braid, the 16 732m of 130lb." },
        { k: "25 · 30 · 40 · 50 · 60", v: "Frame sizes on the Rage, Armory and Transformer; the bigger the number, the bigger the spool." },
      ],
      capacity: [
        { sz: "Hybrid 20 / Rage 25 / Armory 25", br: "PE1-600m, PE2-400m, PE3-300m", mf: "–", st: "Slow pitch and light jigging, 100–250g jigs in 40–120m." },
        { sz: "Transformer F30 / F40 / F50", br: "PE3-400m, PE4-400m, PE5-400m", mf: "–", st: "Medium to heavy jigging and casting live baits, with up to 22kg of drag." },
        { sz: "Rage 60", br: "PE2-1200m, PE5-600m", mf: "–", st: "Deep slow pitch past 200m, or heavy jigging on PE5." },
        { sz: "Ocean Max 05 / 08 / 10", br: "50lb-302–402m, 80lb-503m", mf: "–", st: "Heavy jigging and dropping big live baits for Amberjack and Dogtooth." },
        { sz: "Ocean Max 12 / 16", br: "130lb-503–732m", mf: "–", st: "Big-game trolling and the heaviest live baiting." },
      ],
      maintenance: [
        { sv: "Full Service (star drag / Hybrid)", c: "RM 70 – 110", n: "Strip-down, degrease and re-lube." },
        { sv: "Full Service (lever drag)", c: "RM 100 – 150", n: "Lever-drag cams and dual drags take longer to reassemble and shim." },
        { sv: "Carbon Drag Washer Refit", c: "RM 60 – 100", n: "Replacing worn washers and re-greasing with proper drag grease." },
        { sv: "Bearing Replacement", c: "RM 50 – 90", n: "Standard stainless bearings, usually available locally." },
        { sv: "Gear or Frame Parts", c: "RM 200+", n: "Ordered from the maker; expect a three to six week wait." },
      ],
      checklist: [
        { h: "Slow pitch or heavy jigging?", pts: ["Rage 25, Armory 25 or Hybrid 20 for slow pitch on PE1–3: 370–480g reels.", "Transformer or Ocean Max for heavy jigging and big live baits: 20–22kg of drag on the Transformer."] },
        { h: "Lever or star drag?", pts: ["Lever (Rage, Armory, Ocean Max) to preset strike drag and protect thin braid.", "Star (Hybrid) if you want simple, instant engagement and free-spool for casting."] },
        { h: "Do you want a levelwind?", pts: ["The Armory 25 lays line for you, handy on deep drops with thin PE.", "The rest are open spools: thumb the line on as you wind."] },
      ],
      env: "Maxel reels are machined aluminium, but the drag stack and bearings still need fresh water after every trip. Rinse with the drag done up, dry the reel, then back the drag off for storage so the washers don't stay compressed.",
      jdm: "Maxel is sold through specialist jigging shops. Bearings are standard sizes and swap locally; drag washers, gears and cams come from the maker.",
      sizes: ["– (not offered)", "Hybrid 20 · Rage 25 · Armory 25", "Transformer F30", "Transformer F40 / F50 · Rage 60", "Ocean Max 05 / 08 / 10", "Ocean Max 12 / 16"],
    },
    notes: {
      "OCEAN MAX": { tier: "Heavy Lever Drag", advantage: "One-piece frame and a dual carbon lever drag, in five sizes up to 732m of 130lb braid.", weakness: "Single 4.5:1 gear, 795g–1.5kg, and our factsheet lists no drag figures.", bestFor: "Heavy jigging, big live baits and light big-game trolling." },
      TRANSFORMER: { tier: "Heavy Jigging", advantage: "Up to 22kg of dual carbon drag with a magnetic cast brake, from 423g.", weakness: "Two gear options in each model; check which ratio you're buying.", bestFor: "Heavy jigging and casting baits or jigs at schooling fish." },
      HYBRID: { tier: "Slow Pitch Star Drag", advantage: "370g with 12.7kg of carbon star drag.", weakness: "A star drag has no preset strike position.", bestFor: "Slow pitch and light jigging, casting jigs inshore." },
      RAGE: { tier: "Slow Pitch Lever Drag", advantage: "Karman lever drag with a working drag figure: 5.1kg on the R25H, 10.5kg on the R60.", weakness: "7.6kg max on the R25H is light for bigger fish.", bestFor: "Slow pitch jigging on PE1–2 (R25H) or deep and heavy (R60)." },
      ARMORY: { tier: "Slow Pitch Levelwind", advantage: "A Karman lever drag with a levelwind and 13+2 bearings, 480g.", weakness: "A levelwind is a weak point under heavy drag.", bestFor: "Slow pitch jigging on thin PE, where even line lay matters." },
    },
  },
  {
    slug: "oceans-legacy",
    blurb: "the Elementus SPJ slow-pitch lever drags",
    masterId: null,
    file: "oceans-legacy-overhead-2026.csv",
    name: "Ocean’s Legacy",
    dot: "#0B5FA5",
    searchExample: "20R",
    markets: GLOBAL_MARKETS,
    global: true,
    aliases: {},
    groups: { "ELEMENTUS SPJ": "jigging" },
    uses: { "ELEMENTUS SPJ": ["Lever Drag", "Slow Jigging"] },
    logo: {
      path: "v1797653947/Oceans-Legacy-transparent_mxxkbi.png",
      width: 1996,
      height: 927,
      white: false,
      plate: true,
      heroClass: "relative rounded-[1.75rem] bg-white px-8 py-6 lg:px-10 lg:py-8 shadow-2xl w-[70%] sm:w-[50%] lg:w-full max-w-[24rem]",
      shareScale: 600,
      introClass: "h-16 md:h-24",
    },
    heroBackground:
      "bg-[linear-gradient(180deg,#1474C2_0%,#0B5FA5_50%,#073F70_100%)] lg:bg-[linear-gradient(110deg,#073F70_0%,#0B5FA5_50%,#1A85D6_100%)]",
    shareBg: "0B5FA5",
    designs: [
      { feel: "Built rigid", uses: (s) => /One-Piece/i.test(s.body) },
      { feel: "Built to stop fish", uses: (s) => has(s, /Carbontex/) },
      { feel: "Built smooth", uses: (s) => has(s, /Bronze/) },
    ],
    intro: (n) => [
      `Ocean’s Legacy’s overhead range in our factsheet is one series, the Elementus SPJ, in ${n.models} sizes: slow-pitch lever drags new for 2026.`,
      "Each is machined from one piece of tempered aluminium, with a dual Carbontex lever drag reaching 25kg and a helical bronze main gear. The rest of this guide sets out every spec so you can see where each size fits.",
    ],
    trademarks: "Ocean’s Legacy and all product names (such as Elementus) are trademarks of their owner.",
    sources: "Ocean’s Legacy’s product pages for the 2026 season",
    guide: {
      philosophy: [
        { t: "One-piece frame", d: "A frame CNC-machined from one piece of tempered aluminium, with no joins to flex under 25kg of drag." },
        { t: "Dual Carbontex lever drag", d: "Carbontex washers on both sides of the spool: 25kg max, with a 15–18kg working range on the 20R." },
        { t: "Helical bronze main gear", d: "Angled (helical) teeth on a bronze main gear mesh more smoothly and quietly than straight-cut gears under load." },
      ],
      suffix: [
        { k: "20 / 30", v: "Frame size: the 30 holds 540m of PE3 against 370m on the 20." },
        { k: "R", v: "Right-hand retrieve." },
        { k: "XN", v: "Extra narrow spool, for even line lay when jigging." },
        { k: "HG", v: "High gear: 6.2:1 on the 20, 5.8:1 on the 30." },
      ],
      capacity: [
        { sz: "Elementus 20", br: "PE2-540m, PE3-370m, PE4-270m", mf: "–", st: "Slow pitch in 60–150m with 150–300g jigs." },
        { sz: "Elementus 30", br: "PE2-800m, PE3-540m, PE4-390m", mf: "–", st: "Deep slow pitch past 150m and bigger fish." },
      ],
      maintenance: [
        { sv: "Full Service (lever drag)", c: "RM 100 – 150", n: "Strip-down, degrease and re-lube; the dual drag needs careful shimming." },
        { sv: "Carbontex Washer Refit", c: "RM 60 – 100", n: "Replacing worn washers and re-greasing with proper drag grease." },
        { sv: "Bearing Replacement", c: "RM 50 – 90", n: "Standard stainless bearings, usually available locally." },
        { sv: "Gear Parts", c: "RM 200+", n: "Ordered from the maker; expect a three to six week wait." },
      ],
      checklist: [
        { h: "Elementus 20 or 30?", pts: ["20 for most slow pitch: 464g, 6.2:1, 370m of PE3.", "30 for deeper water and bigger fish: 534g, 540m of PE3, and a longer 108cm retrieve."] },
        { h: "How much drag will you use?", pts: ["Both lock up to 25kg; the 20R lists 15–18kg as its working range.", "On PE2–3 you'll fish far below that: set strike to a third of the line's strength."] },
      ],
      env: "One-piece frames keep water out better than bolted ones, but the drag and bearings still need fresh water after every trip. Rinse with the lever at strike, dry the reel, then push the lever back to free for storage.",
      jdm: "Ocean’s Legacy sells worldwide and in Australia. Bearings are standard sizes and swap locally; drag washers and gears come from the maker.",
      sizes: ["– (not offered)", "Elementus 20", "Elementus 20 / 30", "Elementus 30", "– (not offered)", "– (not offered)"],
    },
    notes: {
      "ELEMENTUS SPJ": { tier: "Slow Pitch Lever Drag", advantage: "25kg of dual Carbontex drag from a one-piece frame, 464–534g.", weakness: "New for 2026, in two sizes only.", bestFor: "Slow pitch jigging for Grouper, Amberjack and Dogtooth." },
    },
  },
  {
    slug: "studio-ocean-mark",
    blurb: "the Blue Heaven L30 to L120 slow-pitch lever drags",
    masterId: "som",
    file: "studio-ocean-mark-overhead-2026.csv",
    name: "Studio Ocean Mark",
    dot: "#1C3F94",
    searchExample: "L50Hi",
    markets: GLOBAL_MARKETS,
    global: true,
    codeLabel: "JAN code / JDM list",
    aliases: {
      "BLUE HEAVEN L30": "Blue Heaven L30",
      "BLUE HEAVEN L50": "Blue Heaven L50",
      "BLUE HEAVEN L80": "Blue Heaven L80",
      "BLUE HEAVEN L120": "Blue Heaven L120",
    },
    groups: {
      "BLUE HEAVEN L30": "light-boat",
      "BLUE HEAVEN L50": "jigging",
      "BLUE HEAVEN L80": "jigging",
      "BLUE HEAVEN OGM L100": "jigging",
      "BLUE HEAVEN L120": "jigging",
    },
    uses: {
      "BLUE HEAVEN L30": ["Slow Jigging", "Lever Drag"],
      "BLUE HEAVEN L50": ["Slow Jigging", "Lever Drag"],
      "BLUE HEAVEN L80": ["Jigging", "Lever Drag"],
      "BLUE HEAVEN OGM L100": ["Jigging", "Lever Drag"],
      "BLUE HEAVEN L120": ["Jigging", "Lever Drag"],
    },
    notes: {
      "BLUE HEAVEN OGM L100": {
        tier: "Heavy Jigging (OGM)",
        advantage: "The L80’s 14kg drag on a bigger spool: 1000m of PE3 or 350m of PE8, with a second roller bearing.",
        weakness: "655g, and one of the dearest reels in our factsheet.",
        bestFor: "Deep, heavy jigging for big Dogtooth and Amberjack.",
      },
    },
    logo: {
      path: "v1797134393/Studio_Ocean_Mark_transparent_wu8sgr.png",
      width: 2284,
      height: 681,
      white: false,
      plate: true,
      heroClass: "relative rounded-[1.75rem] bg-white px-8 py-6 lg:px-10 lg:py-8 shadow-2xl w-[75%] sm:w-[55%] lg:w-full max-w-[28rem]",
      shareScale: 680,
      introClass: "h-12 md:h-16",
    },
    heroBackground:
      "bg-[linear-gradient(180deg,#2A52B0_0%,#1C3F94_50%,#112862_100%)] lg:bg-[linear-gradient(110deg,#112862_0%,#1C3F94_50%,#3262C8_100%)]",
    shareBg: "1C3F94",
    designs: [
      { feel: "Built to palm", uses: (s) => /BLUE HEAVEN/.test(s.name) },
      { feel: "Built for thin PE", uses: (s) => has(s, /Lever Drag/) },
      { feel: "Built to hold", uses: (s) => /BLUE HEAVEN/.test(s.name) },
      { feel: "Built to swap", uses: () => false },
    ],
    intro: (n) => [
      `Studio Ocean Mark’s overhead range in our factsheet is the Blue Heaven: ${n.series} series and ${n.models} models of slow-pitch lever drags, from the 400g L30 to the L120 and the OGM L100.`,
      "SOM started as a maker of aftermarket parts and builds in small batches in Japan, around an asymmetrical frame and a lever-drag cam tuned to apply pressure gradually on thin PE. The rest of this guide puts every series side by side so you can see the trade-offs in the numbers.",
    ],
    trademarks: "Studio Ocean Mark, the SOM logo and all product names (such as Blue Heaven and Blue Safari) are trademarks of their owner.",
    sources: "Studio Ocean Mark’s product pages for the 2026 season",
  },
];

/** What the share and tile images need from a brand's settings (the baitcasting guides reuse them). */
type BrandLook = Pick<OverheadBrandPage, "logo" | "shareBg" | "wordmark">;

/** Cloudinary text overlay of a wordmark on the brand colour, any size, built over a recoloured placeholder image. */
function wordmarkImage(cfg: BrandLook, w: number, h: number, maxSize: number, subtitle?: string): string {
  const bg = cfg.shareBg;
  const wm = cfg.wordmark!;
  // Shrink long names to fit 80% of the width: Arial Bold capitals run about 0.72em wide, plus 18px of spacing each.
  const n = wm.text.length;
  const size = Math.min(maxSize, Math.floor((0.8 * w - 18 * n) / (0.72 * n)));
  const text = encodeURIComponent(wm.text).replace(/%2F/g, "%252F");
  const sub = subtitle
    ? `/l_text:Arial_${Math.round(size * 0.23)}_bold_letter_spacing_10:${encodeURIComponent(subtitle).replace(/%2F/g, "%252F")},co_rgb:A9B0BA/fl_layer_apply,g_center,y_${Math.round(size * 0.6)}`
    : "";
  return `${CLD}/e_colorize:100,co_rgb:${bg}/c_lpad,w_${w},h_${h},b_rgb:${bg}/l_text:Arial_${size}_bold_letter_spacing_18:${text},co_rgb:${wm.color.slice(1)}/fl_layer_apply,g_center${subtitle ? `,y_-${Math.round(size * 0.15)}` : ""}${sub}/f_${subtitle ? "jpg" : "auto"},q_auto:best/v1797134391/Penn_transparent_inu7f1.png`;
}

/** The logo on the brand colour at w×h, scaled by `f` (1 = share-image size), on a white plate where the logo needs one. */
function logoOnColour(cfg: BrandLook, w: number, h: number, f: number, format: string): string {
  const logo = cfg.logo!;
  const scale = Math.round(logo.shareScale * f);
  const plate = logo.plate ? `/b_white,c_lpad,w_${Math.round(760 * f)},h_${Math.round(400 * f)}/r_${Math.round(28 * f)}` : "";
  return `${CLD}/${logo.white ? "e_colorize:100,co_white/" : ""}c_scale,w_${scale}${plate}/c_lpad,w_${w},h_${h},b_rgb:${cfg.shareBg}/${format},q_auto:best/${logo.path}`;
}

/** The 1200×630 link-preview image. */
export function shareImageOf(cfg: BrandLook, subtitle = "OVERHEAD REEL GUIDE 2026/2027"): string {
  if (!cfg.logo) return wordmarkImage(cfg, 1200, 630, 132, subtitle);
  return logoOnColour(cfg, 1200, 630, 1, "f_jpg");
}

/** A logo tile on the brand colour, for link cards (2:1 on the master guide, 4:3 on Resources). */
export function brandTile(cfg: BrandLook, w: number, h: number): string {
  if (!cfg.logo) return wordmarkImage(cfg, w, h, Math.round(w / 9));
  return logoOnColour(cfg, w, h, (w / 1200) * 0.9, "f_auto");
}

export function overheadBrandPage(slug: string): OverheadBrandPage | undefined {
  return OVERHEAD_BRAND_PAGES.find((b) => b.slug === slug);
}
