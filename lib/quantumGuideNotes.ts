// Editorial notes for the Quantum brand guide. The master guide covers Quantum baitcasters only, so
// every note is written here from the 2026 factsheet (data/reel-factsheets/quantum-spinning-2026.csv),
// Quantum's own product descriptions and its list prices, checked 2026-12-18.

import type { ChecklistItem } from "@/lib/reelGuideData";
import type { SeriesNote } from "@/lib/reelFactsheetTypes";

/** Factsheet series key (upper case) → note. */
export const QUANTUM_NOTES: Record<string, SeriesNote> = {
  "26 EXCEED": {
    tier: "Sealed Flagship",
    advantage:
      "IPX8 sealing (SEALOQ 8) down to the line roller, a Cerakote-coated body and a carbon rotor on every size: the lightest Quantum at each size, from 269g.",
    weakness: "US$299.99–399.99, US$50–100 more than the Cabo for the same drag and line capacity.",
    bestFor: "Wading, surf and kayak fishing where the reel goes under, and inshore lure casting in salt.",
  },
  "25 CABO": {
    tier: "Sealed Saltwater",
    advantage: "IPX8 sealing, GEARTEQ machined gears and the Exceed’s 11.3–20.4kg of drag, for US$249.99–299.99.",
    weakness: "Heavier than the Exceed at every size (the 8000 is 737g to the Exceed’s 672g); Quantum doesn’t say what the rotor is made of.",
    bestFor: "Boat and shore fishing in salt water, light jigging and casting poppers on the 6000–8000.",
  },
  "24 BENCHMARK": {
    tier: "Aluminium Mid",
    advantage: "Aluminium body, GEARTEQ machined aluminium and brass gears, IPX6 sealing and 5+1 bearings.",
    weakness: "About 2.3kg less drag than the Cabo at each size (9.1–18.1kg), and IPX6 keeps out spray, not a dunking.",
    bestFor: "All-round inshore and estuary fishing, lure or bait.",
  },
  "24 STRIVE": {
    tier: "Aluminium Value",
    advantage: "An aluminium body and IPX6 sealing from US$129.99, with the Benchmark’s drag figures.",
    weakness: "4+1 bearings, and no GEARTEQ: Quantum doesn’t publish the gear material.",
    bestFor: "A budget saltwater all-rounder that still has a metal body.",
  },
  "25 MERIT FREE LINER": {
    tier: "Free-Liner",
    advantage: "A second, light rear drag for live bait, and IPX6 sealing: few bait-runner reels are sealed at all.",
    weakness: "The heaviest Quantum at each size (408–782g), made only in 4000–8000, with 9.1–15.9kg of drag.",
    bestFor: "Live and dead bait from a boat, kayak or beach, where a fish needs to run before you strike.",
  },
  "25 MERIT": {
    tier: "Graphite Value",
    advantage: "IPX6 sealing and the CFX200 carbon drag for US$99.99–149.99.",
    weakness: "Graphite body and rotor, and the least drag in the range with the Adapt (6.8–15.9kg).",
    bestFor: "A first saltwater reel, or a sealed backup.",
  },
  "25 ADAPT": {
    tier: "Entry Sealed",
    advantage: "IPX5 sealing (SEALOQ 5) from US$69.99: the cheapest sealed reel in the range.",
    weakness: "IPX5 is splash-proof only, and Quantum doesn’t say what the frame is made of.",
    bestFor: "Pier, jetty and surf fishing on a budget, and beginners.",
  },
};

/** Rated line capacity by size. Every Quantum series shares these figures size for size. */
export const QUANTUM_CAPACITY: { sz: string; br: string; mf: string; st: string }[] = [
  { sz: "2500", br: "10lb-251m", mf: "8lb-192m", st: "Light lures for Sebarau, Tilapia and small estuary fish." },
  { sz: "3000", br: "15lb-251m", mf: "10lb-197m", st: "The all-round size for estuary lures and light inshore casting." },
  { sz: "4000", br: "20lb-274m", mf: "12lb-201m", st: "Toman and Snakehead in cover, Siakap and inshore bait." },
  { sz: "5000", br: "30lb-366m", mf: "15lb-233m", st: "Heavier inshore casting and surf." },
  { sz: "6000", br: "50lb-343m", mf: "20lb-288m", st: "Light jigging, casting poppers and bottom fishing from a boat." },
  { sz: "8000", br: "65lb-375m", mf: "25lb-357m", st: "Jigging and popping for medium pelagics; the top of the range." },
];

/** Malaysian workshop rates. Quantum reels are conventional to service, but sealed reels need care to reseal. */
export const QUANTUM_MAINTENANCE: { sv: string; c: string; n: string }[] = [
  { sv: "Basic Full Service (Labor Only)", c: "RM 40 – 70", n: "Strip-down, clean and re-grease; sealed reels take longer to open and reseal." },
  { sv: "Single Bearing (Standard)", c: "RM 15 – 25", n: "Standard stainless sizes swap locally." },
  { sv: "Single Bearing (Corrosion-Resistant)", c: "RM 35 – 60+", n: "Worth it on the line roller of an unsealed reel." },
  { sv: "Drag Washers (Carbon)", c: "RM 25 – 45", n: "Replacing CFX200 or carbon composite washers worn by a locked drag." },
  { sv: "Seals & Gaskets", c: "RM 30 – 80", n: "Proprietary SEALOQ parts, ordered from the US." },
  { sv: "Gear Set Replacement", c: "RM 120 – 300+", n: "Parts come from the US, usually a three to five week wait." },
];

/** The buyer's checklist as ten questions, shown as drop-downs and published as FAQ structured data. */
export const QUANTUM_FAQ: ChecklistItem[] = [
  {
    h: "Which Quantum spinning reel should I buy?",
    pts: [
      "Exceed (US$299.99–399.99) if the reel will go under water: IPX8, a carbon rotor and the lightest weights.",
      "Cabo (US$249.99–299.99) for the same sealing and drag for less, at a few grams more.",
      "Benchmark or Strive (US$129.99–239.99) for an aluminium body with IPX6 sealing.",
      "Merit or Adapt (US$69.99–149.99) for a sealed reel on a budget; the Merit Free Liner for live bait.",
    ],
  },
  {
    h: "Are Quantum spinning reels sold in Malaysia?",
    pts: [
      "None of the seven series is listed for Malaysia: all are Quantum USA models, bought as imports.",
      "Standard bearings swap locally, but seals, drag parts and gears come from the US, usually a three to five week wait.",
    ],
  },
  {
    h: "What do IPX5, IPX6 and IPX8 mean on a Quantum reel?",
    pts: [
      "They are ratings on the international IPX scale for Quantum’s SEALOQ sealing.",
      "IPX5 (Adapt) keeps out splashes; IPX6 (Strive, Benchmark, Merit, Merit Free Liner) keeps out heavy spray.",
      "IPX8 (Cabo, Exceed) survives full submersion; the Exceed’s line roller is sealed to IPX8 too.",
    ],
  },
  {
    h: "What is the difference between the Exceed and the Cabo?",
    pts: [
      "Both are sealed to IPX8 and have the same drag (11.3–20.4kg), gears, ratios and line capacity.",
      "The Exceed adds a Cerakote-coated body, a carbon rotor, a sealed line roller and a carbon knob, and is 9–65g lighter.",
      "It costs US$50–100 more, size for size.",
    ],
  },
  {
    h: "What is the lightest Quantum spinning reel?",
    pts: [
      "The 26 Exceed 2500 at 269g.",
      "Next come the Cabo 2500 at 281g and the Benchmark and Adapt 2500 at 295g.",
    ],
  },
  {
    h: "Do all Quantum spinning reels share the same spool?",
    pts: [
      "Size for size, all seven series list the same gear ratio, retrieve and line capacity: a 4000 is 6.2:1, 94cm per turn and 20lb-274m of braid in every series.",
      "What you pay more for is sealing, drag, gears and weight, not capacity.",
    ],
  },
  {
    h: "What is a Free-Liner reel?",
    pts: [
      "A second, light drag at the back of the Merit Free Liner lets a live bait swim and a fish run without feeling resistance.",
      "Turning the handle switches back to the main front drag.",
    ],
  },
  {
    h: "How strong is the drag on a Quantum spinning reel?",
    pts: [
      "Max drag runs from 6.8kg (Merit and Adapt 2500) to 20.4kg (Exceed and Cabo 8000).",
      "That is the most the drag locks up to; fish at roughly a third of it.",
    ],
  },
  {
    h: "Which Quantum size should I use in Malaysia?",
    pts: [
      "2500–3000 for light lures and estuary fishing.",
      "4000 as the all-round size for Toman, Snakehead and Siakap.",
      "5000–6000 for heavier inshore work and light jigging; 8000 for jigging and popping.",
    ],
  },
  {
    h: "How should I look after a sealed Quantum reel?",
    pts: [
      "Rinse it in fresh water with the drag done up after every salt trip; don’t soak it or spray it hard.",
      "Leave the sealed gearbox shut unless it needs a service: the seals have to be refitted properly.",
      "Quantum’s Hot Sauce grease copes well with tropical heat.",
    ],
  },
];
