// Editorial notes for the IRT Reels brand guide, written from the 2026 factsheet
// (data/reel-factsheets/irt-spinning-2026.csv). Prices and specs are the sheet's, not yet checked against
// IRT's shop. IRT rates braid only and lists total bearing counts.

import type { ChecklistItem } from "@/lib/reelGuideData";
import type { SeriesNote } from "@/lib/reelFactsheetTypes";
import type { CapacityRow } from "@/components/SheetBrandGuide";

/** Factsheet series key (upper case) → note. */
export const IRT_NOTES: Record<string, SeriesNote> = {
  "IRT 100": {
    tier: "Micro",
    advantage: "IRT’s smallest reel at 278g, with 6.8kg of drag and 8 bearings; limited-edition colours for US$50 more.",
    weakness: "Slow: 48cm a turn, the least in the range, and only 10–15lb braid.",
    bestFor: "Light lures and bait where a tough, compact reel matters more than speed.",
  },
  "IRT 100XL": {
    tier: "Micro",
    advantage: "The 100 with a deeper spool (10lb-183m) and a faster retrieve (58cm a turn), for US$24 more.",
    weakness: "5g heavier than the 100 and the same 6.8kg of drag.",
    bestFor: "Light inshore lure fishing with room for a long run.",
  },
  "IRT 200": {
    tier: "Small",
    advantage: "13.6kg of drag, double the 100s, with a stainless steel pinion and 9 bearings.",
    weakness: "360g, heavy for its line capacity (15–30lb braid).",
    bestFor: "Inshore fishing for Siakap and Kerapu where you need to stop a fish near structure.",
  },
  "IRT 300UL": {
    tier: "Small",
    advantage: "The 300 body with a shallower spool for lighter braid (15–30lb), 13.6kg of drag.",
    weakness: "Same price as the 300XL (US$699) with less line and a slower retrieve (79cm against 89cm).",
    bestFor: "Casting lighter braid on a mid-size reel.",
  },
  "IRT 300XL": {
    tier: "Small",
    advantage: "The deeper 300 spool (20–40lb braid, up to 320m) and the faster retrieve (89cm a turn).",
    weakness: "397g, and the same drag as the 200.",
    bestFor: "Inshore and surf casting with heavier braid.",
  },
  "IRT 400 DD": {
    tier: "Medium",
    advantage: "IRT’s dual drag and 411m of 20lb braid, with 13.6kg of drag.",
    weakness: "454g and US$769; no more drag than the 200 and 300s.",
    bestFor: "Surf and boat casting where line capacity matters.",
  },
  "IRT 500 DD": {
    tier: "Medium",
    advantage: "Dual drag, 15.9kg max and 30–50lb braid, for US$30 more than the 400.",
    weakness: "482g.",
    bestFor: "Bigger inshore fish and light offshore casting.",
  },
  "IRT 600 DD": {
    tier: "Large",
    advantage: "22.7kg of dual drag and 40–65lb braid at a 4.8:1 gear for cranking power.",
    weakness: "709g, and a big step up in weight from the 500.",
    bestFor: "Popping and jigging for GT and Tenggiri.",
  },
  "IRT 700 DD": {
    tier: "Large",
    advantage: "27.2kg of dual drag with 50–65lb braid.",
    weakness: "765g and US$909.",
    bestFor: "Heavy popping and jigging.",
  },
  "IRT 800 DD": {
    tier: "Large",
    advantage: "The flagship: 29.5kg of dual drag, 50lb braid at 480m and 102cm a turn, the fastest IRT.",
    weakness: "794g and US$989, the dearest IRT.",
    bestFor: "Big GT, tuna and long runs offshore.",
  },
  "IRT REEL DEALS (CLEARANCE)": {
    tier: "Clearance",
    advantage: "Older single-drag 300 and 400 reels from US$400, with 11.3kg of drag.",
    weakness: "One of each in stock per the factsheet; no bearing count is listed.",
    bestFor: "A cheaper way into an IRT if one is still available.",
  },
};

/** Rated braid capacity (PowerPro) by model. IRT rates no mono. */
export const IRT_CAPACITY: CapacityRow[] = [
  { sz: "100", br: "10lb-137m · 15lb-110m", st: "Light lures and bait; close to a Japanese 2500." },
  { sz: "100XL", br: "10lb-183m · 15lb-133m · 20lb-110m", st: "Light inshore lures; close to a 3000." },
  { sz: "200", br: "15lb-210m · 20lb-183m · 30lb-165m", st: "Inshore lures and bait; close to a 4000." },
  { sz: "300UL", br: "15lb-256m · 20lb-229m · 30lb-210m", st: "Lighter braid on a mid-size reel." },
  { sz: "300XL", br: "20lb-320m · 30lb-274m · 40lb-210m", st: "Inshore and surf casting; close to a 5000." },
  { sz: "400 DD", br: "20lb-411m · 30lb-343m · 40lb-251m", st: "Surf and boat casting with long runs." },
  { sz: "500 DD", br: "30lb-411m · 40lb-320m · 50lb-256m", st: "Bigger inshore fish; close to an 8000." },
  { sz: "600 DD", br: "40lb-411m · 50lb-366m · 65lb-297m", st: "Popping and jigging; close to a 10000." },
  { sz: "700 DD", br: "50lb-389m · 65lb-311m", st: "Heavy popping and jigging." },
  { sz: "800 DD", br: "50lb-480m · 65lb-411m", st: "Big GT and tuna; close to a 14000." },
];

/** Malaysian workshop rates. IRT reels are rare here, so parts and know-how come from the US. */
export const IRT_MAINTENANCE: { sv: string; c: string; n: string }[] = [
  { sv: "Basic Full Service (Labor Only)", c: "RM 60 – 100", n: "Strip-down, clean and re-grease; few local workshops have opened one." },
  { sv: "Single Bearing (Standard)", c: "RM 15 – 25", n: "Standard stainless sizes swap locally." },
  { sv: "Single Bearing (Corrosion-Resistant)", c: "RM 35 – 60+", n: "Worth it on the line roller after salt-water use." },
  { sv: "Drag Washers", c: "RM 40 – 80", n: "IRT-specific; ordered from the US." },
  { sv: "Gear Set Replacement", c: "RM 200 – 500+", n: "Parts come from the US, usually a three to five week wait." },
];

/** The buyer's checklist as ten questions, shown as drop-downs and published as FAQ structured data. */
export const IRT_FAQ: ChecklistItem[] = [
  {
    h: "Which IRT spinning reel should I buy?",
    pts: [
      "100 or 100XL (US$475–549) for light inshore fishing.",
      "200 or 300XL (US$599–699) for Siakap, Kerapu and surf casting, with 13.6kg of drag.",
      "400 DD or 500 DD (US$769–799) for long runs and bigger fish.",
      "600–800 DD (US$869–989) for popping and jigging for GT and tuna.",
    ],
  },
  {
    h: "What does DD mean on an IRT reel?",
    pts: [
      "Dual Drag. IRT uses it on the 400 to 800, its biggest reels. The smaller reels and the clearance reels have a single drag.",
    ],
  },
  {
    h: "300UL or 300XL?",
    pts: [
      "Same price, drag and gear ratio. The XL has the deeper spool (20–40lb braid, up to 320m) and picks up more line per turn (89cm against 79cm).",
      "The UL is for lighter braid (15–30lb) and is 14g lighter.",
    ],
  },
  {
    h: "How do IRT sizes compare with Shimano and Daiwa?",
    pts: [
      "By braid capacity, roughly: 100 ≈ 2500, 100XL ≈ 3000, 200 ≈ 4000, 300XL ≈ 5000, 500 DD ≈ 8000, 600 DD ≈ 10000, 800 DD ≈ 14000.",
    ],
  },
  {
    h: "Why are IRT reels so heavy?",
    pts: [
      "They’re built for strength rather than weight: the 200 is 360g and the 800 DD 794g.",
      "The factsheet doesn’t list the body material, but the drag figures (13.6–29.5kg) are high for each size.",
    ],
  },
  {
    h: "Can I use mono on an IRT reel?",
    pts: ["Yes, but IRT rates its spools for PowerPro braid only, so there’s no published mono capacity."],
  },
  {
    h: "What are the limited-edition IRT reels?",
    pts: ["The 100 and 100XL in silver, lime, gold or blue, for US$50 more than the standard colours. The specs are the same."],
  },
  {
    h: "What are IRT Reel Deals?",
    pts: [
      "Clearance reels: an older single-drag 300 Power Grip (US$400) and a 400 The Hunter (US$650), one of each in stock when the factsheet was made.",
    ],
  },
  {
    h: "Can I buy IRT reels in Malaysia?",
    pts: [
      "IRT isn’t sold through Malaysian shops; you import direct from the US. Our factsheet puts the landed cost at about RM2,300–4,200+.",
      "Parts and servicing know-how come from the US too.",
    ],
  },
  {
    h: "How should I look after an IRT reel?",
    pts: [
      "Rinse after every salt-water trip with the drag done up, dry it, then back the drag off for storage.",
      "Have it serviced once a season by someone who has opened one before.",
    ],
  },
];
