// Editorial notes for the 13 Fishing brand guide. The master guide doesn't cover 13 Fishing, so every note
// is written here from the 2026 factsheet (data/reel-factsheets/13-fishing-spinning-2026.csv), including
// its US list prices; Rapala’s US shop was too slow to check them against on 2026-12-18.

import type { ChecklistItem } from "@/lib/reelGuideData";
import type { SeriesNote } from "@/lib/reelFactsheetTypes";

/** Factsheet series key (upper case) → note. */
export const THIRTEEN_FISHING_NOTES: Record<string, SeriesNote> = {
  "26 SHYFT": {
    tier: "Open-Water Flagship",
    advantage: "The lightest 13 Fishing at every size (166–197g), the most drag (up to 6.8kg) and 8+1 bearings.",
    weakness: "US$99.99, double the STRYD, for the same gear ratio and line capacity; the factsheet lists the 1000 as sold out.",
    bestFor: "All-day finesse and light lure casting for bass, Sebarau and Tilapia.",
  },
  "26 SLATE": {
    tier: "Open-Water Mid",
    advantage: "A Cast Iron Carbon / HTS frame and rotor at 177–215g for US$79.99.",
    weakness: "11–18g heavier than the SHYFT with less drag on the 2500 and 3000 (6.4kg), and 7+1 bearings.",
    bestFor: "A light all-round freshwater reel at a mid price.",
  },
  "26 STRYD": {
    tier: "Open-Water Value",
    advantage: "The SHYFT’s hardened brass pinion and aluminium main shaft for half the price (US$49.99).",
    weakness: "The heaviest open-water 13 Fishing (202–242g), and the 1000 has only 4.1kg of drag. 13 Fishing’s spec table says 7+1 bearings, its bullet points 8+1.",
    bestFor: "A first good spinning reel or a spare.",
  },
  BAITSTRIKER: {
    tier: "Ice",
    advantage: "A carbon body and rotor and 7+1 bearings: the dearest 13 Fishing ice reel (US$74.99).",
    weakness: "13 Fishing publishes no weight, drag or line capacity.",
    bestFor: "Ice anglers who want the most bearings in a 13 Fishing ice reel.",
  },
  "26 CLOUT": {
    tier: "Ice",
    advantage: "New for 2026: 6+1 bearings, a cork knob and a 4.8:1 gear that picks up 38cm a turn, slow and steady for small jigs.",
    weakness: "No published weight or drag, and rated for 6lb mono only.",
    bestFor: "Jigging through the ice with light mono.",
  },
  WHITEOUT: {
    tier: "Ice",
    advantage: "6+1 bearings at 145g, the lightest 13 Fishing with a published weight.",
    weakness: "No line capacity or drag figure, and listed as sold out in the factsheet.",
    bestFor: "A light ice reel with an EVA knob for cold hands.",
  },
  WICKED: {
    tier: "Ice",
    advantage: "A composite body, folding aluminium handle and ported aluminium spool for US$43.99.",
    weakness: "4+1 bearings, and no published weight, drag or line capacity.",
    bestFor: "A budget ice reel.",
  },
  "WICKED LONG STEM": {
    tier: "Ice",
    advantage: "The Wicked on a longer stem, which sets the reel further from a short ice rod’s grip; US$4 cheaper than the Wicked.",
    weakness: "The same unknowns as the Wicked: no weight, drag or line capacity.",
    bestFor: "Short ice rods where a standard stem sits too close to the hand.",
  },
  THERMO: {
    tier: "Ice",
    advantage: "US$24.99, 161g and rated for 3–6lb mono; the only ice reel with a published retrieve (49cm a turn).",
    weakness: "1+1 bearings (the bullet points say two), and listed as sold out in the factsheet.",
    bestFor: "A cheap spare ice reel.",
  },
  HEATWAVE: {
    tier: "Ice",
    advantage: "The cheapest 13 Fishing reel at US$19.99, with a reversible handle.",
    weakness: "2+1 bearings, a graphite spool, and no published weight, drag or capacity.",
    bestFor: "A starter ice reel or a child’s first reel.",
  },
};

/** Rated mono capacity by size. 13 Fishing rates no braid, and the three open-water series match size for size. */
export const THIRTEEN_FISHING_CAPACITY: { sz: string; mf: string; st: string }[] = [
  { sz: "1000 (SHYFT, Slate, STRYD)", mf: "4lb-151m · 6lb-101m", st: "Finesse lures and light jigs for Tilapia, small Sebarau and stream fish." },
  { sz: "2500 (SHYFT, Slate, STRYD)", mf: "8lb-133m · 10lb-114m", st: "The all-round light size for bass and Sebarau." },
  { sz: "3000 (SHYFT, Slate, STRYD)", mf: "10lb-119m · 12lb-87m", st: "Heavier lures and light bait; the same body as the 2500 with a spool for heavier line." },
  { sz: "Clout ice reel", mf: "6lb-110m", st: "Small jigs and baits through the ice." },
  { sz: "Thermo ice reel", mf: "3lb-165m · 4lb-133m · 6lb-82m", st: "Very light line for small jigs." },
];

/** Malaysian workshop rates. 13 Fishing reels are conventional to service; parts come from the US. */
export const THIRTEEN_FISHING_MAINTENANCE: { sv: string; c: string; n: string }[] = [
  { sv: "Basic Full Service (Labor Only)", c: "RM 40 – 70", n: "Strip-down, clean and re-grease." },
  { sv: "Single Bearing (Standard)", c: "RM 15 – 25", n: "Standard stainless sizes swap locally." },
  { sv: "Single Bearing (Corrosion-Resistant)", c: "RM 35 – 60+", n: "Worth it on the line roller if you fish brackish water." },
  { sv: "Drag Washers", c: "RM 25 – 45", n: "Replacing washers worn by a locked drag." },
  { sv: "Gear Set Replacement", c: "RM 120 – 300+", n: "Parts come from the US, usually a three to five week wait." },
];

/** The buyer's checklist as ten questions, shown as drop-downs and published as FAQ structured data. */
export const THIRTEEN_FISHING_FAQ: ChecklistItem[] = [
  {
    h: "Which 13 Fishing spinning reel should I buy?",
    pts: [
      "SHYFT (US$99.99) for the lightest reel and the most drag: 166g for the 1000, up to 6.8kg.",
      "Slate (US$79.99) for a lighter reel than the STRYD at a mid price.",
      "STRYD (US$49.99) for the lowest price; it is the heaviest of the three.",
      "The seven ice reels are built for ice fishing on short rods.",
    ],
  },
  {
    h: "What’s new from 13 Fishing for 2026?",
    pts: [
      "Four series: the SHYFT, Slate and STRYD open-water reels and the Clout ice reel.",
      "All three open-water series share one size range (1000, 2500, 3000), one 5.2:1 gear ratio and the same line capacity size for size.",
    ],
  },
  {
    h: "SHYFT, Slate or STRYD: what’s the difference?",
    pts: [
      "Weight and drag. At the 2500 the SHYFT is 196g with 6.8kg of drag, the Slate 207g with 6.4kg and the STRYD 236g with 6.4kg.",
      "The SHYFT has 8+1 bearings, the Slate and STRYD 7+1. The SHYFT is the only one 13 Fishing lists with a reversible handle.",
    ],
  },
  {
    h: "What is Cast Iron Carbon?",
    pts: [
      "13 Fishing’s name for the carbon material of the frame, rotor and handle on the SHYFT, Slate and STRYD. Despite the name, it is a carbon material; 13 Fishing doesn’t publish what goes into it.",
      "The Slate pairs it with HTS (high tensile strength) material.",
    ],
  },
  {
    h: "What size 13 Fishing reel do I need?",
    pts: [
      "1000 for 4–6lb line and finesse lures, 2500 for 8–10lb and all-round light fishing, 3000 for 10–12lb and heavier lures.",
      "There’s nothing bigger than a 3000, so 13 Fishing’s 2026 spinning range isn’t for heavy salt water.",
    ],
  },
  {
    h: "Can I use braid on a 13 Fishing spinning reel?",
    pts: [
      "Yes, but 13 Fishing rates the spools for mono only. Add a mono backing under braid so it doesn’t slip on the spool.",
    ],
  },
  {
    h: "What is an ice reel, and is it any use in Malaysia?",
    pts: [
      "A small spinning reel for the short rods used to fish through holes in lake ice, often with a folding handle for transport.",
      "There’s no ice fishing in Malaysia; the open-water SHYFT, Slate or STRYD 1000 is the better small reel here.",
    ],
  },
  {
    h: "Are 13 Fishing reels good for salt water?",
    pts: [
      "13 Fishing doesn’t list any sealing on these reels, and the largest is a 3000.",
      "For estuary fishing, rinse after every trip with the drag done up and let the reel dry before storing.",
    ],
  },
  {
    h: "Can I buy 13 Fishing reels in Malaysia?",
    pts: [
      "Older 13 Fishing models such as the Kalon and Architect sell here for about RM180–280, but the 2026 reels aren’t listed in Malaysia yet.",
      "Until they are, you buy from the US and pay shipping and import costs.",
    ],
  },
  {
    h: "Which 13 Fishing reels are sold out?",
    pts: [
      "Our factsheet lists the SHYFT 1000, Slate 1000, Thermo and Whiteout as sold out. Check Rapala’s US site for current stock.",
    ],
  },
];
