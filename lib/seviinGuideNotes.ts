// Editorial notes for the Seviin brand guide, written from the 2026 factsheet
// (data/reel-factsheets/seviin-spinning-2026.csv). Prices and specs are the sheet's, not yet checked
// against Seviin's shop.

import type { ChecklistItem } from "@/lib/reelGuideData";
import type { SeriesNote } from "@/lib/reelFactsheetTypes";
import type { CapacityRow } from "@/components/SheetBrandGuide";

/** Factsheet series key (upper case) → note. */
export const SEVIIN_NOTES: Record<string, SeriesNote> = {
  "23 GX": {
    tier: "Freshwater Flagship",
    advantage: "10+1 bearings, the lightest G-series reel at 2000–3000 (213–218g) and up to 10kg of drag.",
    weakness: "US$205, US$50 more than the GS for the same drag, gearing and line capacity.",
    bestFor: "All-day lure casting where smoothness matters most.",
  },
  "23 GS": {
    tier: "Freshwater Mid",
    advantage: "The GX’s specs size for size with 6+1 bearings, for US$155.",
    weakness: "3–6g heavier than the GX, and four fewer bearings.",
    bestFor: "A smooth all-rounder for Sebarau, Toman and Tilapia.",
  },
  "23 GW": {
    tier: "Saltwater",
    advantage: "A die-cast aluminium body, IPX5 rating and up to 15.9kg of drag, in sizes up to 6000.",
    weakness: "The heaviest Seviin by far (315–550g), with 5+1 bearings.",
    bestFor: "Inshore and nearshore salt water: Siakap, Tenggiri and light jigging on the 5000–6000.",
  },
  "26 GF COLOR RUSH": {
    tier: "Freshwater Value",
    advantage: "The GF in new colours for 2026, in 1000 and 2500.",
    weakness: "US$10 more than the plain GF for the same specs, and only two sizes.",
    bestFor: "Anglers who want the GF in a brighter finish.",
  },
  "24 GF": {
    tier: "Freshwater Value",
    advantage: "The G-series drag, gearing and line capacity for US$125, in 750–3000.",
    weakness: "5+1 bearings; the factsheet lists the 2500 as out of stock.",
    bestFor: "The cheapest way into the G-series.",
  },
  "26 NAUTREX": {
    tier: "Saltwater Value",
    advantage: "A graphite saltwater reel from US$95, 2500–5000, at 241–272g: about half the GW’s weight at the 5000.",
    weakness: "Less drag than the GW at each size (4.5–9.1kg), no IPX rating listed, and the spools hold less line.",
    bestFor: "Light inshore lures and bait on a budget.",
  },
  "27 VELTRIX": {
    tier: "New for 2027",
    advantage: "Seviin’s cheapest spinning reel (US$90) with 8+1 bearings, a machined aluminium drive gear and a one-piece carbon handle.",
    weakness: "Slow gears (4.8–5.1:1, 56–71cm a turn), and the 2500 and 3000 weigh 252g, more than any G-series reel.",
    bestFor: "Slow-rolled lures and finesse fishing where cranking power matters more than speed.",
  },
};

/** Rated line capacity. The GX, GS, GF and GF Color Rush list the same figures size for size. */
export const SEVIIN_CAPACITY: CapacityRow[] = [
  { sz: "750 (GX, GS, GF)", br: "6lb-183m", mf: "4lb-101m", st: "Ultralight lures for Tilapia, Lampam and stream fish." },
  { sz: "1000 (GX, GS, GF, Color Rush)", br: "8lb-169m", mf: "6lb-114m", st: "Light finesse lures; the same body as the 750 with a bigger spool." },
  { sz: "2000 (GX, GS, GF)", br: "10lb-110m", mf: "8lb-105m", st: "Light all-round lure fishing." },
  { sz: "2500 (GX, GS, GF, Color Rush)", br: "15lb-169m", mf: "10lb-137m", st: "The all-rounder for Sebarau and small Toman." },
  { sz: "3000 (GX, GS, GF)", br: "20lb-197m", mf: "12lb-151m", st: "Heavier lures and Toman in cover." },
  { sz: "GW 2500–4000", br: "15–30lb, 210–238m", mf: "8–12lb, 183–229m", st: "Inshore lures and bait in salt water." },
  { sz: "GW 5000–6000", br: "40–50lb, 210–219m", mf: "20–25lb, 146–183m", st: "Nearshore casting and light jigging." },
  { sz: "Nautrex 2500–5000", br: "15–40lb, 128–174m", mf: "8–20lb, 119–165m", st: "Light inshore fishing; shallower spools than the GW." },
  { sz: "Veltrix 1000–3000", br: "8–20lb, 91–183m", mf: "6–12lb, 91–110m", st: "Freshwater lures; the 3000 takes the heaviest braid (20lb-183m)." },
];

/** Malaysian workshop rates. */
export const SEVIIN_MAINTENANCE: { sv: string; c: string; n: string }[] = [
  { sv: "Basic Full Service (Labor Only)", c: "RM 40 – 70", n: "Strip-down, clean and re-grease." },
  { sv: "Single Bearing (Standard)", c: "RM 15 – 25", n: "Standard stainless sizes swap locally." },
  { sv: "Single Bearing (Corrosion-Resistant)", c: "RM 35 – 60+", n: "Worth it on the line roller after salt-water use." },
  { sv: "Drag Washers", c: "RM 25 – 45", n: "Replacing washers worn by a locked drag." },
  { sv: "Gear Set Replacement", c: "RM 120 – 300+", n: "Parts come from the US, usually a three to five week wait." },
];

/** The buyer's checklist as ten questions, shown as drop-downs and published as FAQ structured data. */
export const SEVIIN_FAQ: ChecklistItem[] = [
  {
    h: "Which Seviin spinning reel should I buy?",
    pts: [
      "GS (US$155) for the best balance: the GX’s specs with 6+1 bearings.",
      "GX (US$205) for the smoothest, with 10+1 bearings.",
      "GF (US$125) for the same drag and capacity on a budget.",
      "GW (US$140–170) for salt water, with an aluminium body and IPX5 rating.",
    ],
  },
  {
    h: "GX, GS or GF: what’s the difference?",
    pts: [
      "Bearings and price. All three share sizes 750–3000, gear ratios, drag (4.1–10kg) and line capacity.",
      "The GX has 10+1 bearings (US$205), the GS 6+1 (US$155) and the GF 5+1 (US$125). Weights differ by only a few grams.",
    ],
  },
  {
    h: "GW or Nautrex for salt water?",
    pts: [
      "The GW has a die-cast aluminium body, an IPX5 rating, up to 15.9kg of drag and sizes to 6000.",
      "The Nautrex is graphite, US$45–50 cheaper and much lighter at the big sizes (272g against 539g at the 5000), but has half to three-fifths of the drag at each size.",
    ],
  },
  {
    h: "What’s the Veltrix?",
    pts: [
      "Seviin’s new reel for 2027, and its cheapest at US$90: 8+1 bearings, a machined aluminium drive gear and a long-strand carbon body.",
      "It uses slower gears than the G-series (4.8–5.1:1), so it picks up less line per turn.",
    ],
  },
  {
    h: "What do the Seviin size names mean?",
    pts: [
      "Seviin labels sizes by job: 750 Ultralight, 1000 Light, 2000 and 2500 Medium Light, 3000 Medium. The saltwater reels go up to 6000.",
      "They’re close to Shimano and Daiwa sizes of the same number.",
    ],
  },
  {
    h: "Is the 750 different from the 1000?",
    pts: ["Only in the spool: the 750 and 1000 weigh the same and share drag and gearing. The 750 is rated for lighter line (4lb mono, 6lb braid)."],
  },
  {
    h: "Which Seviin is best for Toman and Sebarau?",
    pts: [
      "A 2500 or 3000 in the GX, GS or GF with 15–20lb braid: 10kg of drag and 6.0:1 gearing for working lures around cover.",
    ],
  },
  {
    h: "Are Seviin reels sealed?",
    pts: [
      "Only the GW lists a rating: IPX5, which keeps out splashes and rain but not a dunking.",
      "Rinse any Seviin after brackish or salt water with the drag done up.",
    ],
  },
  {
    h: "Can I buy Seviin reels in Malaysia?",
    pts: [
      "Seviin isn’t sold through Malaysian shops; reels come in cross-border. Our factsheet puts the cost at about RM400–850+.",
      "Parts come from the US.",
    ],
  },
  {
    h: "What’s new from Seviin for 2026 and 2027?",
    pts: [
      "For 2026, the Nautrex saltwater reel and the GF Color Rush.",
      "For 2027, the Veltrix, published in September 2026.",
    ],
  },
];
