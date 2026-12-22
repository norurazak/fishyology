// Editorial notes for the Toadfish brand guide, written from the 2026 factsheet
// (data/reel-factsheets/toadfish-spinning-2026.csv). Prices and specs are the sheet's, not yet checked
// against Toadfish's shop.

import type { ChecklistItem } from "@/lib/reelGuideData";
import type { SeriesNote } from "@/lib/reelFactsheetTypes";
import type { CapacityRow } from "@/components/SheetBrandGuide";

/** Factsheet series key (upper case) → note. */
export const TOADFISH_NOTES: Record<string, SeriesNote> = {
  "22 CARBON ELITE NEARSHORE/OFFSHORE": {
    tier: "Nearshore / Offshore",
    advantage: "An aluminium body with a carbon rotor, sealed drag and 11.3kg of max drag, in 5000 and 6000.",
    weakness: "482–510g, and only two sizes; Toadfish doesn’t publish the gear material.",
    bestFor: "Casting and light jigging from a boat for Tenggiri, small GT and Queenfish.",
  },
  "25 CARBON ELITE II": {
    tier: "Inshore Flagship",
    advantage: "A carbon body and rotor, a machined aluminium main gear and a triple-carbon sealed drag, from 181g; 7+1 sealed bearings.",
    weakness: "US$198 at every size, double the Stono, for the same drag and line capacity.",
    bestFor: "Light inshore lure fishing for Siakap, Jenahak and Kerapu around mangroves and jetties.",
  },
  "26 STONO": {
    tier: "Inshore Value",
    advantage: "New for 2026: the Carbon Elite II’s sizes, gear ratios, drag and line capacity, sealed, for US$100.",
    weakness: "3+1 bearings and 17–37g heavier than the Carbon Elite II at each size (198–286g).",
    bestFor: "A sealed inshore reel at half the price of the Carbon Elite II.",
  },
};

/** Rated line capacity by size, as Toadfish lists it: three line classes per size. */
export const TOADFISH_CAPACITY: CapacityRow[] = [
  { sz: "2000", br: "8lb-123m · 10lb-105m · 15lb-78m", mf: "4lb-160m · 6lb-101m · 8lb-82m", st: "Light lures in estuaries and ponds. The Stono 2000 holds a little less braid (8lb-110m, 10lb-91m)." },
  { sz: "2500", br: "8lb-183m · 10lb-151m · 15lb-110m", mf: "4lb-219m · 6lb-146m · 8lb-114m", st: "The light inshore all-rounder for soft plastics and small hard baits." },
  { sz: "3000", br: "15lb-183m · 20lb-151m · 30lb-110m", mf: "8lb-165m · 10lb-137m · 12lb-101m", st: "Siakap and Jenahak on lures around structure." },
  { sz: "4000", br: "15lb-283m · 20lb-238m · 30lb-169m", mf: "8lb-247m · 10lb-201m · 12lb-146m", st: "Heavier inshore casting and bait, with room for longer runs." },
  { sz: "5000", br: "20lb-384m · 30lb-274m · 40lb-219m", mf: "12lb-206m · 15lb-183m · 20lb-123m", st: "Nearshore casting and light jigging." },
  { sz: "6000", br: "30lb-448m · 40lb-357m · 50lb-306m", mf: "15lb-306m · 20lb-210m · 25lb-192m", st: "Bigger nearshore fish and heavier jigs." },
];

/** Malaysian workshop rates. Toadfish reels are sealed, so a service takes longer to open and reseal. */
export const TOADFISH_MAINTENANCE: { sv: string; c: string; n: string }[] = [
  { sv: "Basic Full Service (Labor Only)", c: "RM 40 – 70", n: "Strip-down, clean and re-grease; sealed reels take longer to open and reseal." },
  { sv: "Single Bearing (Standard)", c: "RM 15 – 25", n: "Standard stainless sizes swap locally." },
  { sv: "Single Bearing (Corrosion-Resistant)", c: "RM 35 – 60+", n: "Worth it on the line roller after salt-water use." },
  { sv: "Drag Washers (Carbon)", c: "RM 25 – 45", n: "Replacing carbon washers worn by a locked drag." },
  { sv: "Seals & Gaskets", c: "RM 30 – 80", n: "Proprietary parts, ordered from the US." },
  { sv: "Gear Set Replacement", c: "RM 120 – 300+", n: "Parts come from the US, usually a three to five week wait." },
];

/** The buyer's checklist as ten questions, shown as drop-downs and published as FAQ structured data. */
export const TOADFISH_FAQ: ChecklistItem[] = [
  {
    h: "Which Toadfish spinning reel should I buy?",
    pts: [
      "Carbon Elite II (US$198) for the lightest inshore reel: 181–249g with a machined aluminium main gear and 7+1 bearings.",
      "Stono (US$100) for the same sizes, drag and line capacity at half the price, with 3+1 bearings and a little more weight.",
      "Carbon Elite Nearshore/Offshore (US$225) for 5000 and 6000 sizes with 11.3kg of drag.",
    ],
  },
  {
    h: "Carbon Elite II or Stono?",
    pts: [
      "Both come in 2000–4000 with the same gear ratios (5.2:1 on the 2000, 6.2:1 above), the same 5–7.3kg of drag and the same mono capacity.",
      "The Carbon Elite II is 17–37g lighter, has 7+1 bearings to the Stono’s 3+1 and a machined aluminium main gear, and costs US$98 more.",
    ],
  },
  {
    h: "Are Toadfish reels sealed?",
    pts: [
      "Toadfish lists sealed drags and sealed stainless bearings on all three series, and a sealed handle on the Stono.",
      "It doesn’t give an IPX rating, so treat them as splash-proof: rinse after salt water, don’t soak them.",
    ],
  },
  {
    h: "What sizes does Toadfish make?",
    pts: [
      "2000, 2500, 3000 and 4000 in the Carbon Elite II and Stono, and 5000 and 6000 in the Carbon Elite Nearshore/Offshore.",
      "They’re close to Shimano and Daiwa sizes of the same number.",
    ],
  },
  {
    h: "What is the triple-carbon sealed drag?",
    pts: [
      "The Carbon Elite II’s drag: three carbon washers in a sealed stack. It gives 5kg on the 2000 and 7.3kg on the 2500–4000.",
    ],
  },
  {
    h: "Which Toadfish reel is best for Siakap and Jenahak?",
    pts: [
      "A 3000 or 4000 in the Carbon Elite II or Stono, with 15–20lb braid and a fluorocarbon leader for casting lures around mangroves and jetty pilings.",
    ],
  },
  {
    h: "Is the Carbon Elite Nearshore/Offshore a jigging reel?",
    pts: [
      "It suits light jigging and casting from a boat: 11.3kg of max drag and up to 50lb braid on the 6000.",
      "For heavy jigging or big GT you’d want a reel with more drag and a bigger spool.",
    ],
  },
  {
    h: "Can I buy Toadfish reels in Malaysia?",
    pts: [
      "Toadfish isn’t sold through Malaysian shops; reels come in as imports. Our factsheet puts the landed cost at about RM700–950+.",
      "Parts come from the US.",
    ],
  },
  {
    h: "What’s new from Toadfish for 2026?",
    pts: ["The Stono, a sealed inshore reel at US$100. The Carbon Elite II arrived in 2025 and the Nearshore/Offshore in 2022."],
  },
  {
    h: "How should I look after a Toadfish reel?",
    pts: [
      "Rinse with fresh water after every salt-water trip with the drag done up, dry it, then back the drag off for storage.",
      "Have it serviced once a season; sealed reels take longer to open and need their seals refitted properly.",
    ],
  },
];
