// Per-brand settings for the baitcasting reel brand guides (/resources/baitcasting-reel-guide/<slug>), rendered by
// app/resources/baitcasting-reel-guide/[brand]/page.tsx. The factsheet supplies the specs; the Baitcasting Reel
// Master Guide (lib/baitcastGuideData.ts) supplies design ideas, code key, capacity, servicing and checklists.
// Logos, colours and share images follow the brand's overhead guide (lib/overheadBrandPages.ts).

import type { Row } from "@/lib/reelFactsheet";
import type { FactsheetSeries, SeriesGroup, SeriesNote } from "@/lib/reelFactsheetTypes";
import { overheadBrandPage, type OverheadBrandPage } from "@/lib/overheadBrandPages";
import type { Brand as MasterBrand } from "@/lib/baitcastGuideData";
import { OTHER_BAITCAST_BRAND_PAGES } from "@/lib/baitcastBrandPagesOther";

/** Editorial content for a brand the Baitcasting Reel Master Guide doesn't cover, in the master guide's shape. */
export type BaitcastGuide = Pick<MasterBrand, "philosophy" | "suffix" | "capacity" | "maintenance" | "checklist" | "env" | "logistics"> & {
  /** One cell per size-ruler column (lib/baitcastGuideData.ts RULER_COLS). */
  sizes: string[];
};

export interface BaitcastBrandPage extends Pick<OverheadBrandPage, "slug" | "name" | "dot" | "searchExample" | "codeLabel" | "logo" | "heroBackground" | "shareBg" | "wordmark"> {
  /** The brand's id in the Baitcasting Reel Master Guide, or null when the guide doesn't cover it (then `guide` is required). */
  masterId: string | null;
  guide?: BaitcastGuide;
  file: string;
  /** Series name without its year → master-guide entry name, where the names don't line up. */
  aliases: Record<string, string>;
  /**
   * Notes by series name without its year: for series the master guide doesn't cover, and for new generations
   * whose master-guide entry describes an older or different reel. These win over the master guide's notes.
   */
  notes: Record<string, SeriesNote>;
  groups?: Record<string, SeriesGroup>;
  uses?: Record<string, string[]>;
  fix?: (r: Row) => Row;
  /**
   * Positioning-map size class (1 BFS … 6 extra heavy) by series name without its year, for series whose model
   * codes don't carry a frame size. `sizeCodes: false` stops the map reading numbers in model codes as sizes
   * (Megabass IP68, Tailwalk 71BR are gear ratios); the series' group then sets the class.
   */
  mapSizes?: Record<string, number>;
  sizeCodes?: false;
  /** One line on what the lineup covers, for the Resources card. */
  blurb: string;
  /** One per master-guide philosophy item, in order: a short line and the series that use the idea. */
  designs: { feel: string; uses: (s: FactsheetSeries) => boolean }[];
  intro: (n: { series: number; models: number }) => string[];
  trademarks: string;
  sources: string;
}

const has = (s: FactsheetSeries, re: RegExp) => s.tech.some((t) => re.test(t)) || re.test(s.name);

/** The brand's overhead guide settings, for the logo and colours. */
function look(slug: string) {
  const o = overheadBrandPage(slug);
  if (!o) throw new Error(`No overhead guide "${slug}" to take the logo from`);
  return { logo: o.logo, heroBackground: o.heroBackground, shareBg: o.shareBg, dot: o.dot };
}

/** A note for a new series the factsheet lists before its full specs. */
const SPECS_TO_FOLLOW = "The factsheet has no weight, gear or drag figures yet; check the maker’s page before you buy.";

export const BAITCAST_BRAND_PAGES: BaitcastBrandPage[] = [
  {
    slug: "shimano",
    blurb: "DC and SVS low-profiles, the Calcutta Conquest rounds and Aldebaran BFS",
    masterId: "shimano",
    file: "shimano-baitcast-2026.csv",
    name: "Shimano",
    ...look("shimano"),
    searchExample: "70HG",
    codeLabel: "JDM list",
    aliases: { "ALDEBARAN BFS": "Aldebaran MGL / BFS" },
    notes: {
      "ANTARES (B)": {
        tier: "Low-Profile Flagship",
        advantage: "MGL Spool IV in ultra-duralumin on a HAGANE magnesium body, with SVS Infinity centrifugal braking, MicroModule gearing and Silent Tune.",
        weakness: "Centrifugal braking asks for more thumb control than DC; magnesium needs care in salt. " + SPECS_TO_FOLLOW,
        bestFor: "Long-distance casting with 14lb line: crankbaits, spinnerbaits and topwater over open water.",
      },
      "CALCUTTA CONQUEST BFS": {
        tier: "Round BFS",
        advantage: "A machined HAGANE aluminium round body with FTB finesse braking and an MGL Spool III, light enough to cast small lures.",
        weakness: "At 195g it is heavier than a low-profile BFS reel such as the Aldebaran, and drag tops out at 3.5kg.",
        bestFor: "Light lures for jungle-stream fish where you want a round reel’s rigidity: Sebarau, Tengas and small Haruan.",
      },
      "CALCUTTA CONQUEST DC": {
        tier: "Round DC Flagship",
        advantage: "The machined HAGANE round body with I-DC5 digital braking in 15 levels and the new MGL Spool IV.",
        weakness: "The most expensive Calcutta Conquest by the Japanese list price. " + SPECS_TO_FOLLOW,
        bestFor: "Cranking and casting heavier lures into wind without backlashes, with round-reel torque.",
      },
      "CALCUTTA CONQUEST BFS LTD": {
        tier: "Round BFS Limited",
        advantage: "A limited Calcutta Conquest BFS with FTB braking and Yumeya aluminium sensitive knobs.",
        weakness: "A limited run, so stock and spare parts are harder to find. " + SPECS_TO_FOLLOW,
        bestFor: "Finesse casting with a round reel, for collectors and stream anglers.",
      },
      "SCORPION DC MD": {
        tier: "Big Bait DC",
        advantage: "Brings the Antares DC MD’s Monster Drive layout to the Scorpion, with I-DC5 braking and an MGL Spool IV.",
        weakness: "A Japan-market reel, so you buy it as an import. " + SPECS_TO_FOLLOW,
        bestFor: "Heavy lines and big lures for Toman and other hard-pulling fish, at a lower price than the Antares DC MD.",
      },
    },
    designs: [
      { feel: "Built to think", uses: (s) => has(s, /\bDC\b|I-DC/) },
      { feel: "Built for distance", uses: (s) => has(s, /SVS/) },
      { feel: "Built to start fast", uses: (s) => has(s, /MGL/) },
      { feel: "Built for 1 gram", uses: (s) => has(s, /FTB|BFS/) },
    ],
    intro: (n) => [
      `Shimano’s 2026/2027 baitcasting range in our factsheet runs to ${n.series} series and ${n.models} models: DC and SVS low-profiles from the SLX to the Antares, the round Calcutta Conquest, BFS finesse reels and the Tranx for heavy saltwater.`,
      "Its signature is DC, a self-powered microcomputer that brakes the spool for you; the rest of the range uses SVS Infinity centrifugal brakes or FTB magnets on MGL spools. The rest of this guide puts every series side by side so you can see the trade-offs in the numbers.",
    ],
    trademarks:
      "Shimano, the Shimano logo and all product and technology names (such as Antares, Calcutta Conquest, Metanium, Curado, DC, SVS Infinity, MGL, MicroModule and HAGANE) are trademarks of Shimano Inc.",
    sources: "Shimano’s Japanese and international product pages for the 2026 season",
  },
  {
    slug: "daiwa",
    blurb: "Steez, Zillion and Tatula with SV and T-Wing, plus Air BFS reels",
    masterId: "daiwa",
    file: "daiwa-baitcast-2026.csv",
    name: "Daiwa",
    ...look("daiwa"),
    searchExample: "100XH",
    codeLabel: "JDM list",
    aliases: {},
    // The Alphas Air TW row names its models by gear ratio alone; Daiwa sells them as 7.1R and 8.6R.
    fix: (r) => (/ALPHAS AIR TW/.test(r.Series) && r.Model === "7.1 / 8.6" ? { ...r, Model: "7.1R / 8.6R" } : r),
    notes: {
      "SS AIR TW": {
        tier: "BFS Specialist",
        advantage: "A 145g magnesium-frame BFS reel with SS Magforce braking, a drag clicker and the T-Wing line guide.",
        weakness: "3.5kg of drag and a Japan-market listing; magnesium needs care in salt.",
        bestFor: "Casting small lures in streams and small rivers: Tengas, Sebarau and trout.",
      },
      "GEKKABIJIN AIR TW": {
        tier: "Saltwater BFS",
        advantage: "A saltwater-tuned BFS reel with a PE Special Air spool, corrosion-resistant bearings (CRBB) and the T-Wing guide.",
        weakness: "Built for light PE and small lures only; 3.5kg of drag.",
        bestFor: "Light saltwater lure fishing from the shore or a boat: small jigheads and plugs for estuary fish.",
      },
      "STEEZ LIMITED CT SV TW": {
        tier: "Compact Flagship",
        advantage: "A limited compact (CT) Steez with an SV spool, T-Wing and HyperDrive Design.",
        weakness: "A limited run at Steez prices. " + SPECS_TO_FOLLOW,
        bestFor: "Light-to-medium lure casting and skipping, in a smaller frame that sits low in the hand.",
      },
      "STEEZ SV LIGHT TW 100": {
        tier: "Low-Profile Flagship",
        advantage: "A Steez with a shallow SV spool tuned for casting, under the HyperDrive Design banner.",
        weakness: "A shallow spool holds less line than the standard Steez SV TW. " + SPECS_TO_FOLLOW,
        bestFor: "Light-to-medium lures cast all day, where a light spool starts and stops faster.",
      },
      "STEEZ BF TW 100": {
        tier: "BFS Flagship",
        advantage: "Daiwa’s flagship bait-finesse reel, with a power-tuned BF magnetic brake and HyperDrive Design.",
        weakness: "Due in 2027, at the top of Daiwa’s BFS prices. " + SPECS_TO_FOLLOW,
        bestFor: "The lightest lures a baitcaster can throw, for stream and finesse fishing.",
      },
      "ZILLION TW 150": {
        tier: "Heavy / Long Cast",
        advantage: "A 150-size Zillion with LC Magforce-Z Boost braking for distance, an ATD carbon drag at 6kg and T-Wing.",
        weakness: "The factsheet lists drag but no weight or gear figures yet.",
        bestFor: "Long casts with heavier lures and thicker lines: frogs, swimbaits and Toman from cover.",
      },
      "ZILLION SV TW 100": {
        tier: "Core High-End",
        advantage: "The next Zillion SV TW, with a next-generation SV concept, T-Wing and HyperDrive Design.",
        weakness: "Due in 2027. " + SPECS_TO_FOLLOW,
        bestFor: "An all-round lure reel for Haruan, Sebarau and medium Toman, as the Zillion SV TW is now.",
      },
      "TATULA BF TW": {
        tier: "Mid-Range BFS",
        advantage: "Brings Daiwa’s bait-finesse spool to the Tatula, with T-Wing and HyperDrive Design.",
        weakness: SPECS_TO_FOLLOW,
        bestFor: "A lower-priced route into BFS for small lures in streams.",
      },
      "ALPHAS BF TW": {
        tier: "Compact BFS",
        advantage: "An aluminium Hyper Armed housing with SS Magforce braking and T-Wing on a bait-finesse spool.",
        weakness: SPECS_TO_FOLLOW,
        bestFor: "Light lures and light lines in a compact, sturdy frame.",
      },
    },
    designs: [
      { feel: "Built to cast free", uses: (s) => has(s, /TWS|T-Wing|\bTW\b/) },
      { feel: "Built to skip", uses: (s) => has(s, /\bSV\b/) },
      { feel: "Built for distance", uses: (s) => has(s, /Mag ?force|MAG-Z|Boost/i) },
      { feel: "Built strong", uses: (s) => has(s, /HYPERDRIVE|Hyper ?Drive/i) || /Hyper Armed/.test(s.body) },
    ],
    intro: (n) => [
      `Daiwa’s 2026/2027 baitcasting range in our factsheet runs to ${n.series} series and ${n.models} models: the Steez, Zillion and Tatula low-profiles, Air and BF finesse reels, the round Ryoga and the Lexa for heavy saltwater.`,
      "Almost every reel carries the T-Wing line guide, and the SV spools are built to skip lures under cover without backlash. The rest of this guide puts every series side by side so you can see the trade-offs in the numbers.",
    ],
    trademarks:
      "Daiwa, the Daiwa logo and all product and technology names (such as Steez, Zillion, Tatula, Alphas, Ryoga, SV, T-Wing, Magforce and HyperDrive) are trademarks of Globeride, Inc.",
    sources: "Daiwa Japan and Daiwa’s international product pages for the 2026 season",
  },
  {
    slug: "abu-garcia",
    blurb: "Revo5, Zenon, VoltiQ digital brakes and the round Ambassadeurs",
    masterId: "abugarcia",
    file: "abu-garcia-baitcast-2026.csv",
    name: "Abu Garcia",
    ...look("abu-garcia"),
    searchExample: "STX-HS",
    codeLabel: "JDM list",
    aliases: {
      "AMBASSADEUR C4": "Ambassadeur C3 / C4 / Pro Rocket",
    },
    notes: {
      "REVO5 BEAST": {
        tier: "Heavy Low-Profile",
        advantage: "The asymmetric Revo5 body with Power Stack Carbon Matrix drag at 14kg, the most of any Abu baitcaster here, and HPCR corrosion-resistant bearings.",
        weakness: "The factsheet gives no weight; expect a bigger, heavier reel than the standard Revo5.",
        bestFor: "Big swimbaits and heavy lines: dragging Toman out of cover and coastal casting for bigger fish.",
      },
      "REVO SX VOLTIQ": {
        tier: "Digital Brake LP",
        advantage: "The Revo SX with VoltiQ, a battery-free electronic brake rated IPX8, on an X2-Craftic alloy frame with C6 carbon sideplates.",
        weakness: "At 221g it is a little heavier than the standard Revo5 SX.",
        bestFor: "Anglers who want electronic braking without charging a battery: casting into wind and at night.",
      },
      "REVO X VOLTIQ": {
        tier: "Digital Brake LP",
        advantage: "VoltiQ’s battery-free IPX8 electronic brake on the Revo X’s C6 carbon frame and sideplates.",
        weakness: "Carbon frame and 9.1kg of drag, against the alloy SX VoltiQ’s 11.3kg.",
        bestFor: "Beginners and all-round lure casting where backlashes cost the most time.",
      },
      "AMBASSADEUR 1700 VOLTIQ": {
        tier: "Round BFS Digital",
        advantage: "A classic round Ambassadeur at 157g with a 30mm spool and the VoltiQ battery-free electronic brake.",
        weakness: "Sold in Japan only; 4kg of drag and about 50m of 8lb line.",
        bestFor: "Finesse casting with a round reel: small plugs and spinners in streams.",
      },
      "AMBASSADEUR 3700 VOLTIQ": {
        tier: "Round Digital",
        advantage: "A 177g round Ambassadeur with a 34mm spool, 7kg of drag and the VoltiQ battery-free electronic brake.",
        weakness: "Sold in Japan only, and the factsheet has no gear ratio for it yet.",
        bestFor: "General lure casting with 12lb line from a round reel.",
      },
    },
    designs: [
      { feel: "Built to palm", uses: (s) => /REVO5|ZENON/.test(s.name) || has(s, /Asymmetric/) },
      { feel: "Built to dial in", uses: (s) => has(s, /IVCB/) },
      { feel: "Built two ways", uses: (s) => has(s, /Infini/) },
      { feel: "Built to fly", uses: (s) => has(s, /EXD/) },
    ],
    intro: (n) => [
      `Abu Garcia’s 2026/2027 baitcasting range in our factsheet runs to ${n.series} series and ${n.models} models: the Revo5 low-profiles from the X to the Rocket and Beast, the magnesium Zenon, the round Ambassadeurs, and the new VoltiQ digital-brake reels.`,
      "The Revo5 and Zenon sit on Abu’s asymmetrical body, which lets the reel sit lower in the palm, and the Ambassadeur C3 and C4 are still the round reels anglers strip and rebuild at home. The rest of this guide puts every series side by side so you can see the trade-offs in the numbers.",
    ],
    trademarks:
      "Abu Garcia, the Abu Garcia logo and all product and technology names (such as Revo, Zenon, Ambassadeur, VoltiQ, IVCB, MagTrax and Carbon Matrix) are trademarks of Pure Fishing, Inc. or its affiliates.",
    sources: "Abu Garcia’s international product pages and Abu Garcia Japan for the 2026 season",
  },
  {
    slug: "okuma",
    blurb: "the Komodo SS, Hakai DT, Helios SX and the new carbon Eminent",
    masterId: "okuma",
    file: "okuma-baitcast-2026.csv",
    name: "Okuma",
    ...look("okuma"),
    searchExample: "KDS-364",
    aliases: {},
    // The Eminent row lists four codes at three ratios: 100HLA is the left-hand 100HA.
    fix: (r) =>
      /EMINENT/.test(r.Series) && /100HLA/.test(r.Model) ? { ...r, Model: "EMT-100A / EMT-100HA / EMT-100XA" } : r,
    notes: {
      "HELIOS SX": {
        tier: "Lightweight Mid-Range",
        advantage: "A 178g low-profile with 10+1 bearings, ABEC-5 Japanese spool bearings and a carbon drag.",
        weakness: "6.8kg of drag, against the Hakai DT’s 9kg.",
        bestFor: "All-day casting of light-to-medium lures in fresh water: Sebarau, Haruan and bass.",
      },
      EMINENT: {
        tier: "Lightweight Carbon",
        advantage: "A C-40X carbon frame and sideplates at about 160g, an external magnetic brake, a CNC aluminium drive gear, and a carbon drag with a clicker.",
        weakness: "Five bearings, and aluminium gears wear faster than brass under heavy cranking. The left-hand 100HLA matches the 100HA.",
        bestFor: "A light reel for casting and pitching small-to-medium lures, with the brake set from outside.",
      },
    },
    designs: [
      { feel: "Built light", uses: (s) => has(s, /Magnesium|Litecast/i) || /C-40X|Carbon/i.test(s.body) },
      { feel: "Built strong", uses: (s) => /ALC|Aluminum/i.test(s.body) || has(s, /Stainless Steel/) },
      { feel: "Built to spin", uses: (s) => has(s, /ABEC|Flite/i) },
      { feel: "Built to set and forget", uses: (s) => has(s, /Magnetic|Quick-Set/i) },
    ],
    intro: (n) => [
      `Okuma’s 2026/2027 baitcasting range in our factsheet runs to ${n.series} series and ${n.models} models: the heavy stainless-geared Komodo SS, the magnesium Hakai DT, the Helios SX, the budget Ceymar and the new carbon Eminent.`,
      "Okuma spans both ends: light frames for all-day casting and the Komodo’s die-cast aluminium and stainless gears for big fish and salt. The rest of this guide puts every series side by side so you can see the trade-offs in the numbers.",
    ],
    trademarks: "Okuma, the Okuma logo and all product names (such as Komodo, Hakai, Helios, Ceymar and Eminent) are trademarks of Okuma Fishing Tackle Co., Ltd.",
    sources: "Okuma’s international product pages for the 2026 season",
  },
  {
    slug: "pflueger",
    blurb: "Patriarch XT, President, President XT and Supreme low-profiles",
    masterId: "pflueger",
    file: "pflueger-baitcast-2026.csv",
    name: "Pflueger",
    dot: "#1B3A6B",
    logo: {
      path: "v1797134391/Pflueger_transparent_ylzay2.png",
      width: 2537,
      height: 640,
      white: false,
      plate: true,
      heroClass: "relative w-[80%] sm:w-[60%] lg:w-full max-w-[30rem] bg-white rounded-2xl px-6 py-5 md:px-8 md:py-7 shadow-[0_12px_40px_rgba(0,0,20,0.35)]",
      shareScale: 760,
      introClass: "h-9 md:h-12",
    },
    heroBackground:
      "bg-[linear-gradient(180deg,#1E3866_0%,#14284B_45%,#0C1A33_100%)] lg:bg-[linear-gradient(110deg,#0B1830_0%,#14284B_50%,#223F72_100%)]",
    shareBg: "14284B",
    searchExample: "6.4:1",
    aliases: {},
    notes: {},
    designs: [
      { feel: "Built light", uses: (s) => (s.weightMin ?? 999) < 200 },
      { feel: "Built smooth", uses: (s) => has(s, /Bearings/) },
      { feel: "Built to hold", uses: (s) => has(s, /Carbon Matrix|Anti-Reverse/) },
      { feel: "Built to last", uses: () => true },
    ],
    intro: (n) => [
      `Pflueger’s 2026/2027 baitcasting range in our factsheet runs to ${n.series} series and ${n.models} models: the lightweight Patriarch XT, the President and President XT, and the Supreme.`,
      "Every one is a low-profile with two gear ratios, aimed at freshwater lure fishing at a lower price than the flagship Japanese brands. The rest of this guide puts every series side by side so you can see the trade-offs in the numbers.",
    ],
    trademarks: "Pflueger, the Pflueger logo and all product names (such as Patriarch, President and Supreme) are trademarks of Pure Fishing, Inc. or its affiliates.",
    sources: "Pflueger’s product pages for the 2026 season",
  },
  {
    slug: "quantum",
    blurb: "the Smoke S3, Energy S3 and Accurist S3 PT low-profiles",
    masterId: "quantum",
    file: "quantum-baitcast-2026.csv",
    name: "Quantum",
    dot: "#0B5CAD",
    logo: {
      path: "v1797134392/Quantum_transparent_gifqzv.png",
      width: 2576,
      height: 559,
      white: true,
      heroClass: "relative w-[70%] sm:w-[55%] lg:w-full max-w-[30rem] h-auto",
      shareScale: 760,
      introClass: "h-9 md:h-12",
    },
    heroBackground:
      "bg-[linear-gradient(180deg,#125CAB_0%,#0B4F96_45%,#073A72_100%)] lg:bg-[linear-gradient(110deg,#06336A_0%,#0B4F96_50%,#1466BA_100%)]",
    shareBg: "0B4F96",
    searchExample: "100SZ",
    aliases: {},
    notes: {},
    designs: [
      { feel: "Built smooth", uses: (s) => has(s, /\bPT\b/) },
      { feel: "Built strong", uses: (s) => /Aluminum/i.test(s.body) || has(s, /CSC/) },
      { feel: "Built to flip", uses: (s) => has(s, /Flipping/) },
      { feel: "Built to last", uses: () => true },
    ],
    intro: (n) => [
      `Quantum’s 2026/2027 baitcasting range in our factsheet runs to ${n.series} series and ${n.models} models: the Smoke S3, Energy S3 and Accurist S3 PT, all standard-size low-profiles.`,
      "They run from the aluminium-framed Smoke with its CSC drag to the Accurist with a flipping switch. The rest of this guide puts every series side by side so you can see the trade-offs in the numbers.",
    ],
    trademarks: "Quantum, the Quantum logo and all product names (such as Smoke, Energy and Accurist) are trademarks of Zebco Brands.",
    sources: "Quantum’s product pages for the 2026 season",
  },
  {
    slug: "13-fishing",
    blurb: "the Concept Gen II reels, Origin, Inception and the new SHYFT",
    masterId: null,
    file: "13-fishing-baitcast-2026.csv",
    name: "13 Fishing",
    dot: "#2B2B2B",
    logo: {
      path: "v1797598039/13-Fishing-transparent_p0igjz.png",
      width: 2151,
      height: 864,
      white: true,
      heroClass: "relative w-[70%] sm:w-[55%] lg:w-full max-w-[30rem] h-auto",
      shareScale: 820,
      introClass: "h-12 md:h-16",
    },
    heroBackground:
      "bg-[linear-gradient(180deg,#262626_0%,#111111_45%,#050505_100%)] lg:bg-[linear-gradient(110deg,#050505_0%,#111111_50%,#2A2A2A_100%)]",
    shareBg: "111111",
    searchExample: "8.3:1",
    aliases: {},
    guide: {
      philosophy: [
        { t: "The Concept platform", d: "One low-profile family in four builds: Z (zero-bearing spool), A (aluminium), C (carbon, the lightest) and TX (inshore saltwater)." },
        { t: "6-Way brake", d: "A centrifugal brake with six pins you switch on or off, on the Origin C and Concept C2; the Concept Z adds SLIDE magnetic braking on top." },
        { t: "Hardened brass gears (H.A.M.)", d: "Hardened brass main gears on the Concept A2, TX2 and Inception G2, for cranking and pulling fish out of cover." },
        { t: "Zero-bearing spool (CZB)", d: "The Concept Z and TX2 run the spool on CZB bushings rather than ball bearings, so there’s less to rust or wear out." },
      ],
      suffix: [
        { k: "Z / A / C / TX", v: "The Concept build: zero-bearing, aluminium, carbon and inshore saltwater." },
        { k: "Gen II / G2", v: "Second generation." },
        { k: "Gear ratios", v: "Most models come in several of 5.3, 5.6, 6.6, 6.8, 7.1, 7.3, 7.5, 8.1 and 8.3:1; each is a row in section 03." },
        { k: "150", v: "The SHYFT 150: a standard bass-size frame." },
      ],
      capacity: [
        { sz: "Standard (Concept, Origin, Inception, SHYFT)", br: "", mf: "", st: "Topwater, spinnerbaits, crankbaits and soft plastics for Sebarau, Haruan and bass. The Concept A2 and TX2 take heavier lines for cover and salt." },
      ],
      maintenance: [
        { sv: "Basic Full Service (Labor Only)", c: "RM 35 – 50", n: "Strip-down, degrease and re-lube." },
        { sv: "Spool Bearing Upgrade (Ceramic)", c: "RM 60 – 120", n: "Not needed on the Concept Z and TX2, whose spools run on bushings." },
        { sv: "Carbon Drag Washers", c: "RM 25 – 40", n: "For the Bulldog carbon drag on the Concept A2, C2 and Inception." },
        { sv: "Brass Gear Set", c: "RM 100 – 180", n: "Parts come from the US, so allow time for shipping." },
      ],
      checklist: [
        { h: "Carbon or aluminium?", pts: ["The Concept C2 is the lightest at 167g, yet locks up to 11.3kg.", "The Concept A2’s aluminium body weighs 211g but stands up to heavy cover and brackish water."] },
        { h: "Which brake?", pts: ["The 6-Way centrifugal brake suits anglers who throw one weight of lure most of the time.", "The Concept Z adds SLIDE magnetic braking for those who switch lures often; the SHYFT has a magnetic control system."] },
        { h: "Saltwater?", pts: ["The Concept TX2 is the one built for it: a CZB spool, Black Seal bearings and a brass gear.", "Rinse any of them in fresh water after a trip to the estuary."] },
      ],
      env: "Carbon frames (Concept Z, C2, TX2, SHYFT) don’t corrode, but their screws, gears and bearings do: rinse in fresh water after salt or brackish trips and dry with the drag backed off.",
      logistics: "13 Fishing is a US brand, so outside the US its reels and parts come through specialist shops or as imports. Ask the seller how they handle warranty before you buy.",
      sizes: ["–", "–", "100 / 150 (every 13 Fishing baitcaster)", "–", "–", "–"],
    },
    notes: {
      "CONCEPT Z SLD": {
        tier: "Zero-Bearing Flagship",
        advantage: "A spool on CZB zero-ball bushings and two brakes, SLIDE magnetic plus the 6-Way centrifugal, on a carbon body.",
        weakness: "190g, heavier than the Concept C2, with a polymer drag rather than carbon.",
        bestFor: "Anglers who change lures often and want to tune both brakes; long casts with light-to-medium lures.",
      },
      "CONCEPT A2": {
        tier: "Heavy-Duty Aluminium",
        advantage: "An HD aluminium Ocean Armor 2 body, Bulldog carbon drag at 11kg and a hardened H.A.M. brass gear.",
        weakness: "At 211g the heaviest Concept.",
        bestFor: "Pulling fish out of heavy cover and fishing brackish water.",
      },
      "CONCEPT C2": {
        tier: "Lightweight Carbon",
        advantage: "The lightest Concept at 167g, with a Bulldog carbon drag at 11.3kg, 7+2 bearings and the 6-Way brake.",
        weakness: "Ti-Armor aluminium gears are lighter than brass but wear faster under heavy cranking.",
        bestFor: "All-day casting and pitching for Sebarau, Haruan and bass.",
      },
      "CONCEPT TX2": {
        tier: "Inshore Saltwater",
        advantage: "A CZB spool with Black Seal bearings, a Boss H.A.M. brass gear and a drag clicker, at 174g and 10kg of drag.",
        weakness: "The factsheet gives a retrieve for the 6.8:1 only.",
        bestFor: "Casting lures inshore and in estuaries.",
      },
      "ORIGIN C": {
        tier: "Entry Aluminium",
        advantage: "An HD aluminium body with the 6-Way centrifugal brake and the Arrowhead line guide.",
        weakness: "207g and 8kg of drag: heavier and weaker than the Concepts.",
        bestFor: "A first baitcaster for general lure fishing.",
      },
      "INCEPTION G2": {
        tier: "Mid-Range Aluminium",
        advantage: "An HD aluminium body, Bulldog drag at 10kg, a drag clicker and an H.A.M. brass gear, with a 90–95mm handle.",
        weakness: "196g; the factsheet gives no retrieve figures.",
        bestFor: "General lure fishing where the reel takes knocks: cranking and cover.",
      },
      SHYFT: {
        tier: "New Lightweight",
        advantage: "A carbon frame and sideplates at 192g, the MCS magnetic control system, a ceramic line guide and a brass main gear.",
        weakness: "6.8kg of drag, the least of the 13 Fishing range.",
        bestFor: "Light-to-medium lures for anglers moving up from an entry reel.",
      },
    },
    designs: [
      { feel: "Built four ways", uses: (s) => /CONCEPT/.test(s.name) },
      { feel: "Built to tune", uses: (s) => has(s, /6-Way/) },
      { feel: "Built to pull", uses: (s) => has(s, /H\.A\.M|Brass/) },
      { feel: "Built bearing-free", uses: (s) => has(s, /CZB/) },
    ],
    intro: (n) => [
      `13 Fishing’s 2026/2027 baitcasting range in our factsheet runs to ${n.series} series and ${n.models} models: the four Concept Gen II reels, the Origin C, the Inception G2 and the new SHYFT.`,
      "Its centre is the Concept platform, one low-profile in zero-bearing, aluminium, carbon and saltwater builds, most of them in several gear ratios. The rest of this guide puts every series side by side so you can see the trade-offs in the numbers.",
    ],
    trademarks: "13 Fishing, the 13 Fishing logo and all product and technology names (such as Concept, Origin, Inception, SHYFT, CZB and H.A.M.) are trademarks of their owner.",
    sources: "13 Fishing’s product pages for the 2026 season",
  },
  {
    slug: "lews",
    blurb: "Team Lew's, HyperMag, Custom Pro, BB1 Pro, SuperDuty and the new Accel DB",
    masterId: null,
    file: "lews-baitcast-2026.csv",
    name: "Lew’s",
    dot: "#B5121B",
    logo: {
      path: "v1797598041/Lews-transparent_qdfbis.png",
      width: 1710,
      height: 1024,
      white: false,
      heroClass: "relative w-[60%] sm:w-[45%] lg:w-full max-w-[26rem] h-auto",
      shareScale: 820,
      introClass: "h-16 md:h-20",
    },
    heroBackground:
      "bg-[linear-gradient(180deg,#262626_0%,#121212_45%,#050505_100%)] lg:bg-[linear-gradient(110deg,#050505_0%,#121212_50%,#2A2A2A_100%)]",
    shareBg: "121212",
    searchExample: "SD300",
    aliases: {},
    guide: {
      philosophy: [
        { t: "Zero Reverse", d: "A one-way clutch that stops the handle turning back the moment you set the hook; the SuperDuty adds ZRXtra, a backup anti-reverse." },
        { t: "ParaMag braking", d: "Lew’s magnetic brakes: ParaMag ITB (Inertia Transfer Braking) on the HyperMag and Custom Pro, ParaMag RX on the Custom TLX and Speed Spool RX." },
        { t: "Dual and multi-setting brakes", d: "Dual Cast Control on the Tournament MP pairs two brake systems; the SuperDuty and Mach Crush use a multi-setting brake." },
        { t: "Digital braking", d: "The new Accel DB 150 brings a digital braking system to Lew’s range." },
      ],
      suffix: [
        { k: "150 / 200 / 300", v: "Frame size: 150 is the standard bass size, 200 a step up in capacity, 300 the SuperDuty big-bait frame." },
        { k: "Gen 2 / Gen 3", v: "Generation of a long-running series." },
        { k: "ITB / RX", v: "Which ParaMag magnetic brake the reel uses." },
        { k: "DB", v: "Digital Braking." },
        { k: "Gear ratios", v: "Most models come in several of 5.6, 6.2, 6.5, 6.8, 7.2, 7.5 and 8.3:1; each is a row in section 03." },
      ],
      capacity: [
        { sz: "150 / standard", br: "", mf: "", st: "Topwater, spinnerbaits, crankbaits, jigs and soft plastics: the bass-size reel for Sebarau, Haruan and Toman in open water." },
        { sz: "200 (Speed Spool RX)", br: "", mf: "", st: "A deeper spool for heavier line and bigger lures." },
        { sz: "300 (SuperDuty)", br: "", mf: "", st: "Swimbaits and big lures on heavy line, and fish pulled out of cover." },
      ],
      maintenance: [
        { sv: "Basic Full Service (Labor Only)", c: "RM 35 – 50", n: "Strip-down, degrease and re-lube." },
        { sv: "Spool Bearing Upgrade (Ceramic)", c: "RM 60 – 120", n: "The quickest way to longer casts on the BB1 Pro and Mach Crush." },
        { sv: "Carbon Fiber Drag Washers", c: "RM 25 – 40", n: "Replace when the drag starts to jerk." },
        { sv: "Gear Set", c: "RM 100 – 200", n: "Parts come from the US, so allow time for shipping." },
      ],
      checklist: [
        { h: "How light do you need it?", pts: ["The Team Lew’s HyperMag is the lightest at 147g, and the new HyperMag ITB 150 has a magnesium frame at 153g.", "The SuperDuty 300 at 261g is for big baits, not all-day casting."] },
        { h: "Which brake?", pts: ["ParaMag ITB or RX: magnetic, set from outside, forgiving when you switch lures.", "The Accel DB’s digital brake does the work for you; the Tournament MP’s Dual Cast Control gives two systems to tune."] },
        { h: "Skipping and pitching", pts: ["The Team Lew’s Pro-SP has a Knot Slot spool, built for skipping lures under cover and pitching."] },
      ],
      env: "Rinse the reel in fresh water after brackish or salt trips and dry it with the drag backed off. Magnesium frames (HyperMag ITB) corrode fastest where the paint is chipped.",
      logistics: "Lew’s is a US brand, so outside the US its reels and parts come through specialist shops or as imports. Ask the seller how they handle warranty before you buy.",
      sizes: ["–", "–", "150 (most Lew’s)", "200 (Speed Spool RX)", "300 (SuperDuty)", "–"],
    },
    notes: {
      "TEAM LEW'S PRO TI": {
        tier: "Flagship",
        advantage: "A 176g flagship with 10+1 bearings, Zero Reverse, a carbon fibre drag at 9.1kg and the QuietCast ACB brake.",
        weakness: "One gear ratio (7.5:1) and an older design than the Gen 2 HyperMag.",
        bestFor: "All-round tournament lure fishing.",
      },
      "TEAM LEW'S HYPERMAG": {
        tier: "Ultra-Light Flagship",
        advantage: "The lightest Lew’s at 147g, with ParaMag ITB braking, 10+1 bearings and 9.1kg of carbon fibre drag.",
        weakness: "Two fast ratios only (7.5 and 8.3:1); not a cranking reel.",
        bestFor: "Light lures and all-day casting, pitching and skipping.",
      },
      "TEAM LEW'S PRO-SP": {
        tier: "Skipping & Pitching",
        advantage: "A Knot Slot spool and QuietCast ACB brake, tuned for skipping lures under cover; 170g.",
        weakness: "8+1 bearings and two fast ratios (7.5 and 8.3:1).",
        bestFor: "Skipping soft plastics and jigs under overhanging trees and docks.",
      },
      "CUSTOM PRO": {
        tier: "Lightweight Mid-Range",
        advantage: "A 159g Gen 3 reel with ParaMag ITB braking, 10+1 bearings and three ratios from 6.8 to 8.3:1.",
        weakness: "9.1kg of drag, like most of the range; not a heavy-cover reel.",
        bestFor: "General lure fishing where weight matters.",
      },
      "TOURNAMENT MP": {
        tier: "Core Mid-Range",
        advantage: "Dual Cast Control braking, Zero Reverse and the widest choice of ratios in the range, 5.6 to 8.3:1.",
        weakness: "218g, heavier than the Custom Pro and HyperMag.",
        bestFor: "Anglers who want one model in a slow cranking ratio and a fast one.",
      },
      "BB1 PRO": {
        tier: "Classic Mid-Range",
        advantage: "The Gen 3 BB1 Pro: a 35mm spool, QuietCast ACB brake and three ratios from 6.2 to 8.3:1.",
        weakness: "190g, mid-weight for the range.",
        bestFor: "Cranking and general lure fishing.",
      },
      "SUPERDUTY 300": {
        tier: "Big Bait",
        advantage: "A 300-size frame with 10.9kg of drag, the most in the range, and ZRXtra backup anti-reverse.",
        weakness: "261g and 6+1 bearings: built for strength, not light casting.",
        bestFor: "Swimbaits, big lures and heavy line for Toman and other hard-pulling fish.",
      },
      "MACH CRUSH": {
        tier: "Entry Mid-Range",
        advantage: "Zero Reverse and a multi-setting brake on a 207g reel with 9+1 bearings.",
        weakness: "One ratio (7.5:1).",
        bestFor: "A step up from a first baitcaster.",
      },
      "HYPERMAG ITB 150": {
        tier: "Ultra-Light Magnesium",
        advantage: "A magnesium frame with C45 carbon sideplates at 153g, ParaMag ITB braking, Hamai CNC aluminium gears and a P2 Super Pinion.",
        weakness: "Magnesium needs care in salt and brackish water.",
        bestFor: "Light, fast lure fishing all day in fresh water.",
      },
      "CUSTOM TLX 150": {
        tier: "Lightweight",
        advantage: "ParaMag RX magnetic braking, a two-stage titanium-coated line guide and a braid-ready knurled spool, at 159g.",
        weakness: "4+1 bearings and one ratio (7.5:1).",
        bestFor: "Braid fishing with light-to-medium lures.",
      },
      "SPEED SPOOL RX 200": {
        tier: "Mid-Range 200",
        advantage: "A 200-size aluminium frame with graphite sideplates, ParaMag RX braking, hard-anodised aluminium gears and four ratios from 5.6 to 8.3:1.",
        weakness: "The factsheet gives no retrieve figures.",
        bestFor: "Heavier line and bigger lures than the 150-size reels.",
      },
      "ACCEL DB 150": {
        tier: "Digital Brake",
        advantage: "Lew’s DB digital braking system on a 204g graphite reel.",
        weakness: "6.8kg of drag and a graphite frame; the factsheet lists no bearing count.",
        bestFor: "Beginners and anyone tired of backlashes: casting into wind and at night.",
      },
    },
    designs: [
      { feel: "Built to hold", uses: (s) => has(s, /Zero Reverse|ZRX/) },
      { feel: "Built to set", uses: (s) => has(s, /ParaMag/) },
      { feel: "Built two ways", uses: (s) => has(s, /Dual Cast|Multi-Setting/) },
      { feel: "Built to think", uses: (s) => has(s, /Digital/) },
    ],
    intro: (n) => [
      `Lew’s 2026/2027 baitcasting range in our factsheet runs to ${n.series} series and ${n.models} models: Team Lew’s flagships, the HyperMag and Custom Pro, the BB1 Pro, the SuperDuty 300, and four new reels for 2026 including the digital-brake Accel DB.`,
      "Almost every Lew’s carries Zero Reverse anti-reverse, and the lighter reels use ParaMag magnetic brakes. The rest of this guide puts every series side by side so you can see the trade-offs in the numbers.",
    ],
    trademarks: "Lew’s, the Lew’s logo and all product and technology names (such as Team Lew’s, HyperMag, Custom Pro, BB1, SuperDuty, Zero Reverse and ParaMag) are trademarks of Lew’s.",
    sources: "Lew’s product pages for the 2026 season",
  },
  // Brands outside the master guide, added later: lib/baitcastBrandPagesOther.ts.
  ...OTHER_BAITCAST_BRAND_PAGES,
];

export function baitcastBrandPage(slug: string): BaitcastBrandPage | undefined {
  return BAITCAST_BRAND_PAGES.find((b) => b.slug === slug);
}
