// Editorial notes for the Pflueger brand guide. The master guide covers Pflueger baitcasters only, so
// every note is written here from the 2026 factsheet (data/reel-factsheets/pflueger-spinning-2026.csv)
// and Pflueger's US shop prices, checked 2026-12-18. Pflueger publishes no weights, so no note claims one.

import type { ChecklistItem } from "@/lib/reelGuideData";
import type { SeriesNote } from "@/lib/reelFactsheetTypes";

/** Factsheet series key (upper case) → note. */
export const PFLUEGER_NOTES: Record<string, SeriesNote> = {
  "16 PATRIARCH": {
    tier: "Flagship Finesse",
    advantage: "Magnesium body, titanium main shaft, a skeletonised spool and 10+1 XCR bearings: Pflueger’s top spinning reel.",
    weakness: "US$279.95, the most in the range, for 3.6–5.4kg of drag; made only in 25–35.",
    bestFor: "Light lure fishing for Sebarau, Tilapia and bass, where a light rod and reel make a day of casting easier.",
  },
  "26 SUPREME XT": {
    tier: "Magnesium",
    advantage: "Magnesium body, carbon rotor, sealed carbon drag and 10+1 bearings, now with a faster 6.2:1 gear.",
    weakness: "Drag tops out at 6.8kg on the 40: a freshwater reel, not one for salt-water brutes.",
    bestFor: "All-round freshwater lure fishing, from finesse plastics on the 25 to spoons and spinners on the 40.",
  },
  "23 SUPREME XT": {
    tier: "Magnesium (prior gen)",
    advantage: "The same magnesium body, carbon rotor and sealed carbon drag as the 2026 Supreme XT.",
    weakness: "A slower 5.2:1 gear, and US$10 more than the 2026 version at Pflueger’s own shop.",
    bestFor: "Anglers who prefer the slower gear for slow-rolled lures; otherwise buy the 2026 model.",
  },
  "26 SUPREME": {
    tier: "Magnesium",
    advantage: "The Supreme XT’s magnesium body and carbon rotor for US$50 less, with 9+1 bearings and a 6.2:1 gear.",
    weakness: "Aluminium handle instead of carbon, and a sealed drag Pflueger doesn’t call carbon.",
    bestFor: "A magnesium freshwater reel at a mid price.",
  },
  "23 SUPREME": {
    tier: "Magnesium (prior gen)",
    advantage: "The same magnesium body and carbon rotor as the 2026 Supreme.",
    weakness: "A slower 5.2:1 gear, and US$10 more than the 2026 version at Pflueger’s own shop.",
    bestFor: "Buy it only on a discount; the 2026 Supreme is cheaper and faster.",
  },
  "24 PRESIDENT XT": {
    tier: "Carbon Mid",
    advantage: "A carbon body, machined aluminium main gear and a cork knob for US$119.95, with 9+1 bearings and 6.2:1 on the 25–40.",
    weakness: "No sealing, and 6.4kg of drag on the 40 against the Supreme’s 6.8kg.",
    bestFor: "Freshwater lure fishing on a budget, with a nicer feel than the graphite President.",
  },
  "24 PRESIDENT": {
    tier: "Graphite Value",
    advantage: "Pflueger’s best-known spinning reel: 9+1 bearings, a braid-ready aluminium spool and slow oscillation for US$74.95.",
    weakness: "Graphite body and rotor, no sealing, and a 5.2:1 gear on every size. Also sold as a 2-pack (20 and 30).",
    bestFor: "General freshwater fishing, kids’ outfits and spare reels.",
  },
  "24 PRESIDENT LE": {
    tier: "Graphite Value",
    advantage: "The President in a Ladies Edition colourway, with the same specs.",
    weakness: "Only in 25–35; the 25 and 30 were sold out at Pflueger’s shop on 18 December 2026.",
    bestFor: "Anyone who wants a President in this colour; the specs are identical.",
  },
  "26 TRION": {
    tier: "Entry",
    advantage: "New for 2026: a braid-ready aluminium spool, slow oscillation and 6+1 bearings for US$64.99.",
    weakness: "Two fewer bearings than the President for US$10 less; 4+1 on the 20.",
    bestFor: "A first reel for light freshwater fishing.",
  },
  "26 MONARCH": {
    tier: "Entry",
    advantage: "Pflueger’s cheapest spinning reel at US$49.99, still with a braid-ready aluminium spool and slow oscillation.",
    weakness: "4+1 bearings and a graphite handle.",
    bestFor: "Beginners, kids and spare reels.",
  },
  "17 MONARCH ICE": {
    tier: "Ice",
    advantage: "A compact 20-size reel with a thick aluminium bail wire, built for ice fishing.",
    weakness: "Only 2.7kg of drag and a 4.2:1 gear; sold out at Pflueger’s shop on 18 December 2026.",
    bestFor: "Ice fishing; in Malaysia, at most a very light reel for small fish on short rods.",
  },
};

/** Typical capacity by Pflueger size, from the factsheet. The Patriarch's spools are smaller; see section 03. */
export const PFLUEGER_CAPACITY: { sz: string; br: string; mf: string; st: string }[] = [
  { sz: "20", br: "4lb-165m, 8lb-91m", mf: "2lb-183m, 6lb-73m", st: "Ultralight lures for small fish: Lampam, Tilapia and stream fishing." },
  { sz: "25", br: "4lb-183m, 8lb-101m", mf: "2lb-201m, 6lb-82m", st: "Finesse lures for Sebarau and bass with light braid." },
  { sz: "30", br: "6lb-251m, 10lb-146m", mf: "4lb-233m, 8lb-119m", st: "The all-round freshwater size for lures and light bait." },
  { sz: "35", br: "8lb-229m, 14lb-146m", mf: "6lb-210m, 10lb-142m", st: "Heavier lures, Toman in open water, and light estuary work." },
  { sz: "40", br: "10lb-293m, 20lb-183m", mf: "8lb-261m, 12lb-178m", st: "The largest Pflueger spinning size: spoons, jigs and bait in fresh water." },
];

/** Malaysian workshop rates. Pflueger reels are conventional to service. */
export const PFLUEGER_MAINTENANCE: { sv: string; c: string; n: string }[] = [
  { sv: "Basic Full Service (Labor Only)", c: "RM 30 – 50", n: "Strip-down, clean and re-grease; small freshwater reels are quick to service." },
  { sv: "Single Bearing (Standard)", c: "RM 15 – 25", n: "Standard stainless sizes swap locally." },
  { sv: "Single Bearing (Corrosion-Resistant)", c: "RM 35 – 60+", n: "Worth it on the line roller if the reel sees brackish water." },
  { sv: "Drag Washers (Carbon)", c: "RM 25 – 45", n: "The Supreme and Patriarch drags are sealed; reseal after changing washers." },
  { sv: "Gear Set Replacement", c: "RM 80 – 200+", n: "Pure Fishing Malaysia distributes Pflueger; model-specific parts can take a few weeks." },
];

/** The buyer's checklist as ten questions, shown as drop-downs and published as FAQ structured data. */
export const PFLUEGER_FAQ: ChecklistItem[] = [
  {
    h: "Which Pflueger spinning reel should I buy?",
    pts: [
      "Supreme XT (US$199.95) or Supreme (US$149.95) for a magnesium body, carbon rotor and sealed drag.",
      "President XT (US$119.95) for a carbon body at a mid price.",
      "President (US$74.95), Trion (US$64.99) or Monarch (US$49.99) for a budget or first reel.",
      "Patriarch (US$279.95) for Pflueger’s top reel, with a titanium shaft and a skeletonised spool.",
    ],
  },
  {
    h: "Should I buy the 2026 Supreme XT or the prior generation?",
    pts: [
      "The 2026 version: Pflueger lists the same body, rotor, drag, bearings and line capacity, with a faster 6.2:1 gear instead of 5.2:1.",
      "At Pflueger’s own shop it also costs US$10 less (US$199.95 against US$209.95). The same goes for the Supreme.",
    ],
  },
  {
    h: "Are Pflueger spinning reels sold in Malaysia?",
    pts: [
      "Yes: Pflueger is a Pure Fishing brand, and Pure Fishing distributes it in Malaysia.",
      "This guide shows a Malaysian estimate where we have a believable one (President, President XT, Trion, Monarch). For the Supreme and Patriarch, check with a dealer.",
    ],
  },
  {
    h: "What do Pflueger’s sizes mean?",
    pts: [
      "Pflueger uses two-digit sizes: 20 is close to a 1000, 25 to a 2000, 30 to a 2500, 35 to a 3000 and 40 to a 4000.",
      "The drag is lighter than a Japanese reel of the same size: the 40 tops out at 6.4–6.8kg.",
    ],
  },
  {
    h: "How heavy are Pflueger spinning reels?",
    pts: [
      "Pflueger’s US site doesn’t publish weights, so this guide can’t compare them.",
      "The bodies are magnesium (Patriarch, Supreme XT, Supreme), carbon (President XT) or graphite (the rest).",
    ],
  },
  {
    h: "What is the difference between the Supreme XT and the Supreme?",
    pts: [
      "Both have a magnesium body, carbon rotor, machined aluminium gear and slow oscillation.",
      "The XT adds a sealed carbon drag, a carbon handle and a tenth bearing, for US$50 more.",
    ],
  },
  {
    h: "Can I use a Pflueger spinning reel in salt water?",
    pts: [
      "For light estuary fishing, yes, if you rinse it after every trip. These are freshwater reels with at most 6.8kg of drag.",
      "None has an IPX rating; the Supreme and Patriarch drags are sealed, but the gearbox isn’t.",
    ],
  },
  {
    h: "What is Total Line Control and slow oscillation?",
    pts: [
      "Slow oscillation lays line on the spool in tighter, flatter wraps, which helps braid and reduces wind knots.",
      "Total Line Control is Pflueger’s name for its line-management system, paired with the braid-ready spool and slow oscillation to cut tangles.",
    ],
  },
  {
    h: "Which Pflueger size should I use in Malaysia?",
    pts: [
      "25–30 for Sebarau, Tilapia and light lures.",
      "35–40 for Toman, Snakehead in open water and light estuary fishing.",
      "For heavier fishing, step up to a saltwater brand’s 4000–5000.",
    ],
  },
  {
    h: "How should I look after a Pflueger reel?",
    pts: [
      "Rinse it in fresh water after any brackish or salt trip, with the drag done up.",
      "Back the drag off when you store it, and have it serviced once a season if you fish often.",
    ],
  },
];
