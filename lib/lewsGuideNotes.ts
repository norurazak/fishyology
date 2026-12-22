// Editorial notes for the Lew's brand guide. The master guide doesn't cover Lew's, so every note is
// written here from the 2026 factsheet (data/reel-factsheets/lews-spinning-2026.csv), Lew's own product
// descriptions and its list prices, checked 2026-12-18.

import type { ChecklistItem } from "@/lib/reelGuideData";
import type { SeriesNote } from "@/lib/reelFactsheetTypes";

/** Factsheet series key (upper case) → note. */
export const LEWS_NOTES: Record<string, SeriesNote> = {
  "21 HYPERMAG": {
    tier: "Magnesium Flagship",
    advantage:
      "A magnesium frame and sideplate, AccuGear machined gearing and 9.1kg of drag on the 200 and 300 at 193–198g: the most drag for the weight in the range.",
    weakness: "US$219.99–229.99, and the 100 has only 3.6kg of drag. Only the clutch is sealed (ClutchGuard).",
    bestFor: "All-day lure casting for bass, Sebarau and Toman where every gram counts.",
  },
  "25 HYPERMAG SHALLOW SPOOL": {
    tier: "Magnesium Flagship",
    advantage: "The HyperMag 300 with a shallow spool and a 7.0:1 gear: 102cm a turn, the fastest Lew’s spinning reel.",
    weakness: "One size only, US$229.99, and sold out on Lew’s site in December 2026.",
    bestFor: "Light braid straight to the spool, with no backing, for fast finesse and topwater work.",
  },
  "22 CUSTOM LITE": {
    tier: "Tanso Tech Carbon",
    advantage: "A Tanso Tech carbon frame and AccuGear gearing: the 100 is 147g, the lightest 100 Lew’s makes.",
    weakness: "Less drag than the HyperMag at the 200 and 300 (7.3 and 8.2kg against 9.1kg), for about the same price.",
    bestFor: "Finesse and light lure fishing where you want the lightest reel in the hand.",
  },
  "24 CUSTOM LITE SHALLOW SPOOL": {
    tier: "Tanso Tech Carbon",
    advantage: "The Custom Lite frame with a shallow 200 spool, rated for 15lb braid at 101m.",
    weakness: "One size only, and 6.4kg of drag, the least of the shallow-spool reels.",
    bestFor: "Finesse rigs on light braid, filled without backing.",
  },
  "24 CUSTOM PRO": {
    tier: "Aluminium",
    advantage: "An aluminium body with AccuGear machined gearing and 10+1 bearings; the 400 has 10.9kg of drag, the joint most in the range.",
    weakness: "Heavier than the carbon reels: the 300 is 235g against the Custom Lite’s 196g.",
    bestFor: "A rigid all-rounder for heavier lures, Toman in cover and light estuary work.",
  },
  CUSTOM: {
    tier: "Aluminium",
    advantage: "The Custom Pro’s drag and line capacity, size for size, for US$40 less (US$119.99–129.99).",
    weakness: "A plain aluminium gear rather than AccuGear, 9+1 bearings and 8–9g more weight per size.",
    bestFor: "The best value metal-bodied Lew’s for heavier freshwater and light salt.",
  },
  "23 MACH 2": {
    tier: "Aluminium",
    advantage: "An aluminium frame, C40 carbon rotor and DuraMax drag for US$119.99.",
    weakness: "Heavier than the Custom at the 200 (247g against 230g) with less drag, and every size was sold out in December 2026.",
    bestFor: "Anglers who want the MACH look on an aluminium reel.",
  },
  "KVD ELITE": {
    tier: "Carbon Frame",
    advantage: "A C40 carbon frame: the 100 weighs 164g, the same as the HyperMag 100 at half the price.",
    weakness: "6+1 bearings, and Lew’s doesn’t say what the rotor or gear is made of.",
    bestFor: "Finesse bass fishing on a budget.",
  },
  "KVD ELITE SHALLOW SPOOL": {
    tier: "Carbon Frame",
    advantage: "A shallow-spool 300 for US$119.99, US$110 less than the HyperMag Shallow Spool, with 8.2kg of drag.",
    weakness: "20g heavier than the HyperMag Shallow Spool, with a 6.2:1 gear rather than 7.0:1.",
    bestFor: "Light braid without backing, at a mid-range price.",
  },
  "23 MACH 1": {
    tier: "Graphite",
    advantage: "A C40 carbon rotor and 9+1 bearings, on sale at US$79.96 in December 2026 (list US$99.99).",
    weakness: "5.9kg of drag on the 200 and 300, no more than the US$39.99 Accel 300.",
    bestFor: "Light lure fishing where drag strength matters less than price.",
  },
  "SPEED SPIN CRX": {
    tier: "Graphite",
    advantage: "A C40 carbon rotor on a graphite body, from 139g for the 75; up to 7.7kg of drag on the 400.",
    weakness: "Only US$30 more than the Speed Spin for 6–12g less weight and a little more drag.",
    bestFor: "An all-round graphite reel with a lighter rotor.",
  },
  "SPEED SPIN": {
    tier: "Value",
    advantage: "Five sizes from 75 to 400 and 8+1 or 9+1 bearings for US$59.99–69.99.",
    weakness: "Plain multi-disc drag and a graphite rotor; up to 6.8kg of drag.",
    bestFor: "A first good reel for bass, Tilapia and Sebarau.",
  },
  "AMERICAN HERO CAMO": {
    tier: "Value",
    advantage: "The American Hero 300 in Lew’s HeroCam finish, with one more bearing (5+1).",
    weakness: "US$10 more than the plain American Hero 300 and 23g heavier; sold out in December 2026.",
    bestFor: "Anglers who want the camo finish; a share of profits goes to US veterans’ programmes.",
  },
  "AMERICAN HERO": {
    tier: "Value",
    advantage: "Solid brass Hamai CNC gears and up to 8.2kg of drag for US$49.99–54.99.",
    weakness: "4+1 bearings, and every size was sold out on Lew’s site in December 2026.",
    bestFor: "A cheap, strong reel for general freshwater fishing.",
  },
  "LASER SG": {
    tier: "Value",
    advantage: "Solid brass Hamai CNC gears, 7+1 bearings and up to 8.2kg of drag for US$49.99–54.99.",
    weakness: "5.2:1 on every size, so the 400 picks up only 76cm a turn against 79–97cm on the other 400s.",
    bestFor: "Bait and slow lures where cranking power matters more than speed.",
  },
  "LASER LITE": {
    tier: "Ultralight",
    advantage: "Sizes 50, 75 and 100, from 139g, with 6+1 bearings.",
    weakness: "3–4kg of drag and an oiled felt drag; light line only.",
    bestFor: "Ultralight lures for small Sebarau, Tilapia and stream fish.",
  },
  "26 ACCEL": {
    tier: "Entry",
    advantage: "New for 2026 and the cheapest Lew’s with a published drag: US$34.99–39.99.",
    weakness: "The heaviest Lew’s at the 100 (232g), with 3+1 bearings and 5.2:1 on every size.",
    bestFor: "A first reel or a spare.",
  },
  "WALLY MARSHALL PRO TARGET": {
    tier: "Crappie",
    advantage: "10+1 bearings and a carbon fibre drag in a 173g 100, built for 1/32–1/8oz jigs.",
    weakness: "One size only, and US$109.99 for a specialist reel.",
    bestFor: "Very light jigs around cover and docks for small fish.",
  },
  "WALLY MARSHALL SIGNATURE SERIES": {
    tier: "Crappie",
    advantage: "Sizes 50–100 from 136g, with a folding handle.",
    weakness: "The same weight, drag and capacity as the Laser Lite, with one bearing fewer.",
    bestFor: "Ultralight jigging and float fishing.",
  },
  "WALLY MARSHALL SPEED SHOOTER": {
    tier: "Crappie",
    advantage: "The Signature Series 75 and 100’s drag and line capacity for US$5 less.",
    weakness: "3+1 bearings, and only two sizes.",
    bestFor: "Ultralight jigs on a budget.",
  },
  "CRAPPIE THUNDER": {
    tier: "Crappie",
    advantage: "US$24.99 and spooled with 6lb mono, ready to fish.",
    weakness: "1+1 bearings, no published drag figure and no braid rating.",
    bestFor: "Children, beginners and a spare ultralight.",
  },
};

/** Rated line capacity by size. Unlike most brands, Lew's capacities vary by series at the same size. */
export const LEWS_CAPACITY: { sz: string; br: string; mf: string; st: string }[] = [
  { sz: "50", br: "8lb-101m", mf: "4lb-110m", st: "Ultralight jigs and floats for small fish." },
  { sz: "75", br: "6–8lb, 123–137m", mf: "4–6lb, 59–146m", st: "Ultralight lures for Tilapia, small Sebarau and stream fish." },
  { sz: "100", br: "8–10lb, 91–183m", mf: "4–6lb, 82–146m", st: "Finesse lures and light jigs; close to a Japanese 1000." },
  { sz: "200", br: "8–20lb, 146–320m", mf: "6–8lb, 110–210m", st: "The light all-round size for bass and Sebarau; close to a 2000–2500." },
  { sz: "300", br: "10–30lb, 146–274m", mf: "8–10lb, 133–187m", st: "The all-round size for heavier lures and Toman; close to a 2500–3000." },
  { sz: "400", br: "15–30lb, 183–274m", mf: "10–12lb, 169–233m", st: "Heavier lures, bait and light estuary work; close to a 3000–4000. (The American Hero 400 is rated for 50lb braid, 174m.)" },
  { sz: "Shallow 200 / 300", br: "10–15lb, 101–165m", mf: "8lb, 82–110m", st: "Light braid filled to the lip with no backing." },
];

/** Malaysian workshop rates. Lew's reels are conventional to service; few parts are stocked locally. */
export const LEWS_MAINTENANCE: { sv: string; c: string; n: string }[] = [
  { sv: "Basic Full Service (Labor Only)", c: "RM 40 – 70", n: "Strip-down, clean and re-grease." },
  { sv: "Single Bearing (Standard)", c: "RM 15 – 25", n: "Standard stainless sizes swap locally." },
  { sv: "Single Bearing (Corrosion-Resistant)", c: "RM 35 – 60+", n: "Worth it on the line roller if you fish brackish water." },
  { sv: "Drag Washers (Carbon)", c: "RM 25 – 45", n: "Replacing hybrid carbon or felt washers worn by a locked drag." },
  { sv: "Gear Set Replacement", c: "RM 120 – 300+", n: "Parts come from the US, usually a three to five week wait." },
];

/** The buyer's checklist as ten questions, shown as drop-downs and published as FAQ structured data. */
export const LEWS_FAQ: ChecklistItem[] = [
  {
    h: "Which Lew’s spinning reel should I buy?",
    pts: [
      "HyperMag (US$219.99–229.99) for the most drag for the weight: magnesium frame, 9.1kg from 193g.",
      "Custom Lite (US$189.99–199.99) for the lightest small reel: the 100 is 147g.",
      "Custom (US$119.99–129.99) for the best-value aluminium body, with the Custom Pro’s drag and capacity.",
      "Speed Spin (US$59.99–69.99) or Laser SG (US$49.99–54.99) for a good reel on a budget.",
    ],
  },
  {
    h: "What do Lew’s spinning reel sizes mean?",
    pts: [
      "Lew’s sizes run 50, 75, 100, 200, 300 and 400. By line capacity a 100 is close to a Japanese 1000, a 200 to a 2000–2500, a 300 to a 2500–3000 and a 400 to a 3000–4000.",
      "Lew’s makes nothing bigger than a 400, so it has no reel for offshore jigging or surf.",
    ],
  },
  {
    h: "What is a shallow spool reel?",
    pts: [
      "A spool that holds less line, so light braid fills it to the lip without backing. Line lays more evenly and casts further, and there’s no wasted line.",
      "Lew’s makes three: the HyperMag Shallow Spool 300, the Custom Lite Shallow Spool 200 and the KVD Elite Shallow Spool 300.",
    ],
  },
  {
    h: "HyperMag or Custom Lite?",
    pts: [
      "The HyperMag has the stronger drag (9.1kg against 7.3–8.2kg on the 200 and 300) and EvenLay slow oscillation.",
      "The Custom Lite is lighter at the 100 (147g against 164g) and costs US$30 less.",
      "Neither is fully sealed; the HyperMag seals only its clutch.",
    ],
  },
  {
    h: "Custom Pro or Custom?",
    pts: [
      "Both have an aluminium body, C60 carbon rotor and the same drag and line capacity size for size.",
      "The Custom Pro adds AccuGear machined gearing and one more bearing, and is 8–9g lighter, for US$40 more.",
    ],
  },
  {
    h: "Are Lew’s spinning reels good for salt water?",
    pts: [
      "Lew’s builds its spinning reels for freshwater bass, crappie and panfish. None is sealed against salt, and the largest size is a 400.",
      "For estuary fishing, rinse after every trip and pick an aluminium-bodied Custom or Custom Pro.",
    ],
  },
  {
    h: "Can I buy Lew’s spinning reels in Malaysia?",
    pts: [
      "Lew’s lists no Malaysian models or prices. Some tackle shops import Lew’s; otherwise you buy from the US and pay shipping and import costs.",
      "Parts such as gears and drag washers come from the US.",
    ],
  },
  {
    h: "Which Lew’s reels are built for crappie and panfish?",
    pts: [
      "The Wally Marshall Pro Target, Signature Series and Speed Shooter, named for the crappie angler Wally Marshall, and the Crappie Thunder.",
      "In Malaysia they suit Tilapia, Lampam and small Sebarau on ultralight jigs and floats.",
    ],
  },
  {
    h: "Which Lew’s reel has the most drag?",
    pts: [
      "The Custom Pro 400 and Custom 400, with 10.9kg (24lb).",
      "At the 200 and 300 sizes the HyperMag leads with 9.1kg.",
    ],
  },
  {
    h: "Which Lew’s reels are new for 2026?",
    pts: [
      "The Accel, Lew’s cheapest spinning reel with a published drag figure (US$34.99–39.99).",
      "The HyperMag Shallow Spool arrived in 2025 and the Custom Pro and Custom Lite Shallow Spool in 2024.",
    ],
  },
];
