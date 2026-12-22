// Editorial notes for the Okuma brand guide. The master guide has no Okuma tab, so every note is written
// here from the 2026 factsheet (data/reel-factsheets/okuma-spinning-2026.csv) and its checked prices.
// Series the notes don't cover show their factsheet category instead.

import type { ChecklistItem } from "@/lib/reelGuideData";
import type { SeriesNote } from "@/lib/reelFactsheetTypes";

/** Factsheet series key (the adapter's English name, upper case) → note. */
export const OKUMA_NOTES: Record<string, SeriesNote> = {
  "16 MAKAIRA": {
    tier: "Offshore Flagship",
    advantage: "Forged, machined aluminium body and rotor, a forged stainless main gear and 25–30kg of sealed drag.",
    weakness: "810–1,107g, and a special order in Malaysia at RM2,500–3,800+.",
    bestFor: "GT popping, heavy jigging and tuna, where the drag has to hold for a long fight.",
  },
  "23 TESORO": {
    tier: "Offshore Sealed",
    advantage: "IPX-7 waterproof body, 12+1 bearings and sizes from 4000 to 20000.",
    weakness: "Okuma publishes weight and drag for only one size (the 10000PA: 714g, 25kg).",
    bestFor: "Boat casting and jigging where the reel gets soaked: a sealed reel below Makaira money.",
  },
  "23 SALINA": {
    tier: "Offshore Mid",
    advantage: "LITECAST aluminium body and aluminium rotor with 15–20kg drag at US$249.99–269.99.",
    weakness: "6+1 bearings and no body sealing listed, only a greased drag.",
    bestFor: "Inshore and light offshore casting from 4000 to 14000.",
  },
  "20 CEDROS": {
    tier: "Offshore Value",
    advantage: "Diecast aluminium body and rotor with CRC-coated gears and 15–20kg drag, from RM205 in Malaysia.",
    weakness: "The US version drops to 4+1 bearings, and the 8000 and up weigh 624–643g.",
    bestFor: "A first aluminium saltwater reel for jigging and bottom fishing.",
  },
  "21 AZORES XP": {
    tier: "Offshore Value",
    advantage: "Diecast aluminium with a Hydro Block drag seal, and P power-gear models down to 3.8:1 for jigging.",
    weakness: "Heavy for the size (335g for the 4000, 720–740g from 8000) with 6+1 bearings.",
    bestFor: "Bottom fishing and slow jigging on a budget, sold across South East Asia.",
  },
  "20 AZORES BLUE": {
    tier: "Offshore Value",
    advantage: "Diecast aluminium body and rotor, Hydro Block seal and dual anti-reverse.",
    weakness: "US only, and Okuma USA lists no weights or drag figures.",
    bestFor: "Anglers who can buy in the US and want an aluminium saltwater reel under US$200.",
  },
  "24 ITX CB": {
    tier: "Carbon Lightweight",
    advantage: "C-40X carbon body, sideplate and rotor at 187–268g, with 7+1 bearings.",
    weakness: "3kg max drag on the 1000 and no sealing listed.",
    bestFor: "Light lure casting in fresh and brackish water.",
  },
  "24 INSPIRA ISX": {
    tier: "All-round Workhorse",
    advantage: "Aluminium TCA body in the US (C-40X carbon elsewhere), Hydro Block and shallow S spools for thin PE.",
    weakness: "The US models have 7+1 bearings against 8+1 elsewhere, and body material differs by market.",
    bestFor: "One reel for river lures and light estuary work: 2000 to C5000, 202–286g.",
  },
  "26 ZYROS": {
    tier: "New for 2026",
    advantage: "Composite body and CFR rotor at 169–248g, Okuma’s lightest 2026 reel size for size.",
    weakness: "6+1 bearings, no sealing listed, and no US price yet.",
    bestFor: "Ultralight and light lure fishing, from C2000 to C5000.",
  },
  "25 SAFYRE": {
    tier: "Graphite Mid",
    advantage: "Hydro Block drag seal, oversized HDG+ gearing and 7+1 bearings from US$84.99.",
    weakness: "Okuma lists no weight, drag or gear ratio for any size yet.",
    bestFor: "Everyday fresh and inshore fishing on a graphite reel that shrugs off splashes.",
  },
  "23 CEYMAR HD": {
    tier: "Graphite Mid",
    advantage: "Graphite frame with oversized HDG-II gearing and 7+1 bearings, 196–276g.",
    weakness: "Oiled felt drag and 5–9kg max: it is a light-duty reel.",
    bestFor: "River and lake lure fishing, and a C5000XA (6.2:1) for fast retrieves.",
  },
  "23 CEYMAR A": {
    tier: "Graphite Budget",
    advantage: "7+1 bearings and Flite Drive from US$68.99, in sizes up to 8000.",
    weakness: "Oiled felt drag, and Okuma USA lists no weights.",
    bestFor: "Bait and lure fishing on a tight budget.",
  },
  "25 AVENGER B": {
    tier: "Entry",
    advantage: "Graphite body, metal handle and multi-disc drag from US$54.99, sizes 500 to 10000.",
    weakness: "4+1 bearings outside the US (6+1 in the US).",
    bestFor: "A first reel or a spare, with -PK and -SF colourways in the 3000 and 4000.",
  },
  "X-SERIES": {
    tier: "US Aluminium",
    advantage: "Aluminium body with a C-40X carbon rotor and 10+1 bearings.",
    weakness: "US only, US$229.99 for every size, and Okuma lists no weights.",
    bestFor: "Bass and inshore lure fishing if you buy in the US.",
  },
  HELIOS: {
    tier: "Carbon Lightweight",
    advantage: "C-40X carbon frame and rotor with 8+1 bearings at 202–260g.",
    weakness: "Sold in Europe only, in two sizes.",
    bestFor: "Light lure and float fishing.",
  },
  "ROCKAWAY SI": {
    tier: "Inshore Carbon",
    advantage: "Carbon TCA body, sealed protection and 7+1 bearings at US$99.99–109.99.",
    weakness: "US only, with no weights or drag published.",
    bestFor: "Surf and inshore lure casting.",
  },
  "SURF 8K": {
    tier: "Long-cast Surf",
    advantage: "Tapered long-cast spool holding 0.35mm–550m, slow oscillation and Hydro Block, 18kg drag.",
    weakness: "750g.",
    bestFor: "Beach casting with long rods.",
  },
  "FLITE SURF": {
    tier: "Long-cast Surf",
    advantage: "C-40X carbon body and rotor on a 12000 long-cast spool.",
    weakness: "One size, and no weight or drag published.",
    bestFor: "Surf casting where the reel needs to stay light on a long rod.",
  },
  "CORONADO CDX BAITFEEDER": {
    tier: "Baitfeeder",
    advantage: "Micro-adjustable second drag lets a fish run with the bait before you strike.",
    weakness: "Graphite body, and no weights published.",
    bestFor: "Live and dead bait fishing from boat or shore.",
  },
  OBSIDIAN: {
    tier: "Carp Big Pit",
    advantage: "C-40X carbon big-pit body at 520g with 8+1 bearings and a worm-shaft drive.",
    weakness: "One size, sold in Europe and South East Asia only.",
    bestFor: "Long-range carp fishing.",
  },
  "ARIA A": {
    tier: "Entry",
    advantage: "Aluminium spool and oiled felt drag from US$19.99: the cheapest reel in the range.",
    weakness: "1+0 bearings and no anti-reverse bearing.",
    bestFor: "Kids, spares and casual bait fishing.",
  },
};

/** Typical mono capacity by Okuma size, from the factsheet's own figures. */
export const OKUMA_CAPACITY: { sz: string; mf: string; st: string }[] = [
  { sz: "1000 / C2000 · old size 20", mf: "0.20mm-140m to 0.20mm-210m", st: "Ultralight lures, trout and small river fish." },
  { sz: "2500 · old size 30", mf: "0.25mm-165m (Zyros 2500)", st: "Light lures and finesse; the shallow 2500S holds PE0.8-150m." },
  { sz: "3000 · old size 35–40", mf: "0.25mm-200m (Zyros 3000, Ceymar HD 3000)", st: "The all-round size for Sebarau, Tilapia and estuary lures." },
  { sz: "4000 / C5000 · old size 45–55", mf: "0.30mm-185m to 0.35mm-180m", st: "Toman and Snakehead in cover, light inshore casting." },
  { sz: "6000–8000 · old size 65", mf: "0.35mm-220m to 0.45mm-200m", st: "Inshore bait, light jigging and shore casting." },
  { sz: "10000–16000", mf: "0.45mm-220m to 0.45mm-335m", st: "Bottom fishing and jigging offshore." },
  { sz: "18000–30000 (Tesoro, Makaira)", mf: "Up to 0.60mm-450m (Makaira 30000)", st: "GT, tuna and heavy offshore work." },
];

/** Malaysian workshop rates. Okuma reels are conventional to service; no magnetic oil or special tools. */
export const OKUMA_MAINTENANCE: { sv: string; c: string; n: string }[] = [
  { sv: "Basic Full Service (Labor Only)", c: "RM 30 – 50", n: "Strip-down, clean and re-grease. Larger saltwater reels cost more." },
  { sv: "Single Bearing (Standard)", c: "RM 15 – 25", n: "Stainless bearing for the line roller or handle knob." },
  { sv: "Single Bearing (Corrosion-Resistant)", c: "RM 35 – 60+", n: "Worth it on the line roller for reels used in salt and brackish water." },
  { sv: "Carbonite Drag Washers", c: "RM 25 – 45", n: "Replacing worn drag washers, common on reels fished with a locked drag." },
  { sv: "Gear Set Replacement", c: "RM 90 – 250+", n: "Global models get parts through local dealers; Europe-only and US-only models take longer." },
];

/** The buyer's checklist as ten questions, shown as drop-downs and published as FAQ structured data. */
export const OKUMA_FAQ: ChecklistItem[] = [
  {
    h: "Which Okuma body should I buy: aluminium, C-40X carbon or graphite?",
    pts: [
      "Aluminium (Makaira, Tesoro, Salina, Cedros, Azores) stays rigid under heavy drag, for offshore work at 15–30kg.",
      "C-40X carbon (ITX CB, Helios, Flite Surf, Obsidian) is light and doesn’t corrode: the ITX CB weighs 187–268g.",
      "Graphite (Ceymar, Safyre, Avenger, Zyros) costs least and suits fresh water and light inshore fishing.",
    ],
  },
  {
    h: "Which Okuma reels are sold in Malaysia?",
    pts: [
      "The factsheet lists most of the range for South East Asia, including the Makaira, Tesoro, Salina, Cedros, Azores XP, ITX CB, Inspira ISX, Zyros, Ceymar HD and Avenger B.",
      "Some series are sold only in the US (Azores Blue, X-Series, Rockaway SI, Ceymar ODT) or only in Europe (Helios, Ceymar SW-X and many carp and feeder reels).",
      "Use the market filter in section 03 to see only reels sold in Malaysia and South East Asia.",
    ],
  },
  {
    h: "What is the lightest Okuma spinning reel?",
    pts: [
      "The new 26 Zyros C2000 weighs 169g.",
      "Next come the Europe-only Inspira ISX-20B at 182g, then the ITX CB 1000 and Azaki-20 at 187g.",
    ],
  },
  {
    h: "Which Okuma reel should I use for GT popping or offshore jigging?",
    pts: [
      "The 16 Makaira: forged aluminium with 25–30kg of drag, at 810–1,107g.",
      "The 23 Tesoro runs from 4000 to 20000 with an IPX-7 waterproof body and 12+1 bearings.",
      "For less money, the Azores XP, Salina and Cedros reach 20kg of drag in their 8000-and-up sizes.",
    ],
  },
  {
    h: "What do IPX-7, Hydro Block and CRC mean on an Okuma reel?",
    pts: [
      "IPX-7 (Tesoro) is a waterproof rating: the body is sealed against a short dunking.",
      "Hydro Block is a seal over the drag, on the Azores, Inspira ISX, Safyre, Ceymar SW-X, Surf 8K and others, to keep water out of the drag washers.",
      "CRC is a corrosion-resistant coating on the gears and parts of the Makaira, Cedros and Azores XP. None of these replaces a rinse after salt.",
    ],
  },
  {
    h: "What do the letters in an Okuma model code mean?",
    pts: [
      "The prefix is the series (ICB is ITX CB, ISX is Inspira, ZRS is Zyros); the number is the size; A or B at the end marks the generation.",
      "H is a high gear (5.8–6.0:1), X a faster one on smaller reels (6.2:1 on the Inspira and Ceymar HD C5000XA) and P a power gear for jigging (3.8–4.8:1).",
      "S is a shallow spool for thin PE. A C before the size (C2000, C5000) marks a separate size step; check its line capacity in the model table.",
    ],
  },
  {
    h: "Why do some Okuma reels use sizes like 30, 40 and 55?",
    pts: [
      "Older and Europe-only series (Ceymar XT, Jaw, Azaki, Altera, Safina) keep Okuma’s two-digit sizes. Roughly, 20 is a 1000–2000, 30 a 2500–3000, 40 a 4000, and 55 a 5000–6000.",
      "Newer series use four-digit sizes like Shimano and Daiwa. Compare line capacity in the model tables rather than the size number.",
    ],
  },
  {
    h: "What is an Okuma baitfeeder reel?",
    pts: [
      "A reel with a second, light drag you switch on so a fish can take line with the bait; flipping the lever back (or, on the auto-switch Carbonite B-Feeder, turning the handle) returns to the main drag.",
      "Okuma makes them for salt (Coronado CDX, Avenger ABF, Rockaway Baitfeeder) and for carp and catfish (Aventa, LS, Pulzar, Cat Slayer Custom).",
    ],
  },
  {
    h: "What are the cheapest Okuma spinning reels?",
    pts: [
      "The Aria A starts at US$19.99, then the Acuador at US$38.99 and the Rox at US$44.99.",
      "The 25 Avenger B starts at US$54.99 and sells in Malaysia for an estimated RM100–160.",
      "Below about US$60 expect few bearings and a graphite body: fine for bait and casual fishing.",
    ],
  },
  {
    h: "Can I get Okuma parts and servicing in Malaysia?",
    pts: [
      "Okuma reels use conventional parts and strip with standard tools, so most workshops can service them.",
      "Parts for South East Asia models come through local dealers; parts for US-only and Europe-only series have to be ordered from abroad and take longer.",
    ],
  },
];
