// Editorial notes for the Van Staal brand guide. The master guide doesn't cover Van Staal, so every note
// is written here from the 2026 factsheet (data/reel-factsheets/van-staal-spinning-2026.csv), Van Staal's
// own product descriptions and its US shop prices, checked 2026-12-18. Van Staal publishes no weights or
// bearing counts, so no note claims one.

import type { ChecklistItem } from "@/lib/reelGuideData";
import type { SeriesNote } from "@/lib/reelFactsheetTypes";

/** Factsheet series key (upper case) → note. */
export const VAN_STAAL_NOTES: Record<string, SeriesNote> = {
  "22 VSX2 BAIL-LESS": {
    tier: "Bail-less Flagship",
    advantage:
      "A sealed unibody, an oversized clutch on the pinion side for instant hook sets, and 11.3–19.1kg of drag in six sizes, 50 to 300.",
    weakness:
      "US$949.95–1,099.95 and a special order in Malaysia. With no bail you pick the line up with a finger after every cast, which takes practice.",
    bestFor: "Surf and rock casting in rough water, where a bail can snap or flip shut mid-cast, up to tuna on the 250–300.",
  },
  "23 VSX2 BAIL-LESS FAST": {
    tier: "Bail-less, Fast",
    advantage: "Faster gears than the standard VSX2 (5.4:1 on the 150, 5.1:1 on the 200–250), and each lists the line capacity of the next size up.",
    weakness: "The same price as the standard VSX2 at each size; the 250 was sold out on 18 December 2026.",
    bestFor: "Casting poppers and stickbaits from rocks or surf, where line has to come back fast.",
  },
  "VSX2 BAIL-LESS LE": {
    tier: "Limited Edition",
    advantage: "The VSX2 Bail-less 150 in a red (2026) or gold (2022) finish; Van Staal calls the gold clutch re-engineered.",
    weakness: "US$20 more than the standard 150, and both finishes were sold out on 18 December 2026.",
    bestFor: "Collectors; the standard 150 fishes the same.",
  },
  "22 VSX2 BAILED": {
    tier: "Bailed Flagship",
    advantage: "The VSX2’s unibody and pinion-side clutch with a conventional bail, for anglers who don’t want to learn bail-less.",
    weakness: "Van Staal’s most expensive reel at US$1,059.95–1,129.95, US$110–120 more than the bail-less version, in only three sizes.",
    bestFor: "Boat and shore casting where you want VSX2 toughness and a familiar bail.",
  },
  "26 VR II": {
    tier: "Sealed Aluminium",
    advantage: "New for 2026: fully sealed 6061 aluminium with a waterproof drag, in seven sizes from 25 to 200, for US$639.95–749.95.",
    weakness: "Bailed only, and lighter-built than the VSX2: no unibody, and up to 18.1kg of drag against the VSX2’s 19.1kg.",
    bestFor: "Surf, wading and inshore fishing where the reel gets soaked, at US$380–420 less than a VSX2 Bailed of the same size.",
  },
  "16 VR": {
    tier: "Prior Gen",
    advantage: "Comes with both a bail and a bail-less conversion kit, and was on sale at US$543.99–599.99 on 18 December 2026.",
    weakness: "The 2016 design, right-hand only, and in only two sizes (150 and 200).",
    bestFor: "Trying bail-less fishing without committing to it, at the lowest Van Staal price.",
  },
};

/** Rated capacity by Van Staal size, from the factsheet, with a rough Japanese-size match by braid capacity. */
export const VAN_STAAL_CAPACITY: { sz: string; br: string; mf: string; st: string }[] = [
  { sz: "25 (VR II)", br: "20lb-238m", mf: "10lb-155m", st: "About a 4000 by capacity: inshore lures and light surf." },
  { sz: "50", br: "20lb-329m", mf: "10lb-219m", st: "About a 5000–6000: surf casting and inshore casting for Siakap and GT juveniles." },
  { sz: "75 (VR II) · 100 (VSX2)", br: "20lb-393m to 20lb-421m", mf: "10lb-256m to 10lb-274m", st: "About a 6000: heavier surf and light popping." },
  { sz: "125 · 150", br: "20lb-475m to 30lb-411m", mf: "10lb-311m to 12lb-329m", st: "About an 8000: shore popping and casting for medium pelagics." },
  { sz: "175 · 200", br: "30lb-485m to 40lb-457m", mf: "15lb-329m to 15lb-366m", st: "About a 10000: heavy surf, rock fishing and boat casting." },
  { sz: "250 (VSX2)", br: "50lb-549m", mf: "20lb-320m", st: "About a 14000: popping and jigging for GT and tuna." },
  { sz: "300 (VSX2)", br: "80lb-439m", mf: "25lb-430m", st: "About an 18000–20000: the heaviest offshore work." },
];

/** Malaysian workshop rates. Van Staal reels are sealed; parts come from the US. */
export const VAN_STAAL_MAINTENANCE: { sv: string; c: string; n: string }[] = [
  { sv: "Basic Full Service (Labor Only)", c: "RM 60 – 120", n: "Sealed reels take longer to open and reseal; few local workshops know them." },
  { sv: "Seals & Gaskets", c: "RM 60 – 150", n: "Ordered from the US; replace them whenever the reel is opened." },
  { sv: "Drag Washers", c: "RM 50 – 120", n: "Van Staal parts, ordered from the US." },
  { sv: "Factory Service (US)", c: "RM 600 – 1,200+", n: "Shipping both ways plus Van Staal’s own service; allow six weeks or more." },
];

/** The buyer's checklist as ten questions, shown as drop-downs and published as FAQ structured data. */
export const VAN_STAAL_FAQ: ChecklistItem[] = [
  {
    h: "Which Van Staal spinning reel should I buy?",
    pts: [
      "VR II (US$639.95–749.95) for a fully sealed aluminium reel with a bail, in sizes 25 to 200.",
      "VSX2 Bail-less (US$949.95–1,099.95) for the toughest reel Van Staal makes, if you will learn to fish without a bail.",
      "VSX2 Bailed (US$1,059.95–1,129.95) for the same reel with a bail.",
      "VR (on sale from US$543.99) to try bail-less with a conversion kit, in sizes 150 and 200.",
    ],
  },
  {
    h: "What is a bail-less spinning reel?",
    pts: [
      "It has no bail arm: after each cast you hook the line with a finger and lay it over the line roller before you wind.",
      "With no bail there is nothing to snap, bend or flip shut mid-cast, which is why surf and rock anglers use them.",
      "It takes practice, especially at night or in wind.",
    ],
  },
  {
    h: "What is the difference between the VR II and the VSX2?",
    pts: [
      "Both are sealed. The VSX2 has a one-piece unibody, an oversized pinion-side clutch, a longer handle and up to 19.1kg of drag.",
      "The VR II is 6061 aluminium, bailed only, with up to 18.1kg of drag, and costs US$380–420 less than a VSX2 Bailed of the same size.",
    ],
  },
  {
    h: "Can I buy Van Staal reels in Malaysia?",
    pts: [
      "Only as a special order or import. Our factsheet estimates a landed cost of about RM3,500–4,500+ for the VR and VR II, and RM5,500–6,500+ for the VSX2.",
      "Parts and factory service come from the US, so allow weeks for any repair.",
    ],
  },
  {
    h: "What do Van Staal sizes mean?",
    pts: [
      "Van Staal sizes run 25 to 300. By braid capacity, a 50 is about a Japanese 5000–6000, a 150 about an 8000, a 200 about a 10000 and a 300 about an 18000–20000.",
      "Section 04 lists the capacity of every size.",
    ],
  },
  {
    h: "What is the VSX2 Fast?",
    pts: [
      "A VSX2 Bail-less with faster gears: 5.4:1 on the 150 and 5.1:1 on the 200 and 250, against 4.25–4.75:1 on the standard reels.",
      "Each lists the line capacity of the next size up: the Fast 150 holds 40lb-457m of braid, like a standard 200.",
    ],
  },
  {
    h: "What do the black, silver and 51, 151 and 201 codes mean?",
    pts: [
      "Black and silver are finishes with identical specs; this guide lists each size once.",
      "A model code ending in 1 (51, 151, 201) is the right-hand version. The VR is sold right-hand only.",
    ],
  },
  {
    h: "How heavy are Van Staal reels?",
    pts: [
      "Van Staal doesn’t publish weights or bearing counts, so this guide can’t compare them.",
      "The map in section 02 compares the range on price, drag and line capacity instead.",
    ],
  },
  {
    h: "How strong is the drag on a Van Staal?",
    pts: [
      "Max drag runs from 11.3kg (25lb) on the 25–75 sizes to 19.1kg (42lb) on the VSX2 200–300.",
      "That is the most the drag locks up to; fish at roughly a third of it.",
    ],
  },
  {
    h: "How should I look after a Van Staal reel?",
    pts: [
      "The reels are fully sealed, but still rinse them in fresh water after every salt trip.",
      "Don’t open a sealed reel unless it needs a service: the seals must be refitted properly, and parts come from the US.",
    ],
  },
];
