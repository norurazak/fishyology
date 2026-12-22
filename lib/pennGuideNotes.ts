// Editorial notes for the Penn brand guide. Where the master guide (lib/reelGuideData.ts, Penn tab)
// covers a series, its text is reused; where it disagrees with the 2026 factsheet, or the series is
// a variant the master guide folds in (Live Liner, Long Cast, DX), the note is written here.

import { BRANDS, ChecklistItem } from "@/lib/reelGuideData";
import type { SeriesNote } from "@/lib/reelFactsheetTypes";

const penn = BRANDS.find((b) => b.id === "penn")!;
const byName = Object.fromEntries(penn.lineup.map((l) => [l.s, l]));

const fromMaster = (name: string, override: Partial<SeriesNote> = {}): SeriesNote => {
  const l = byName[name];
  return { tier: l.t, advantage: l.a, weakness: l.k, bestFor: l.ap, ...override };
};

/** Factsheet series key → note. */
export const PENN_NOTES: Record<string, SeriesNote> = {
  "22 AUTHORITY": fromMaster("Authority", {
    weakness: "Heavy (405–1,057g in the Japanese sizes) and Penn’s most expensive spinning reel at US$609.95–719.95 list.",
  }),
  "22 SLAMMER IV DX": {
    tier: "JDM Heavy SW",
    advantage: "The Slammer IV with CNC stainless steel main and pinion gears and 9+1 bearings.",
    weakness: "Penn Japan only, ¥35,000–42,000 list, and no 2500 or 10500.",
    bestFor: "Heavy offshore pelagics and shore jigging where the gears take the most load.",
  },
  "21 SLAMMER IV": fromMaster("Slammer IV / IV DX", {
    advantage: "IPX6 sealed body and spool, CNC brass main gear and up to 27kg of Slammer Dura-Drag (10500).",
  }),
  "23 SPINFISHER VII": fromMaster("Spinfisher VII", {
    advantage: "IPX5 sealed body and spool, CNC brass main gear and HT-100 drag in sizes from 2500 to 10500, plus bail-less 4500 and 6500.",
  }),
  "23 SPINFISHER VII LIVE LINER": {
    tier: "SW Live Bait",
    advantage: "Live Liner free-spool on the Spinfisher VII’s IPX5 sealed metal body, 2500LL to 8500LL.",
    weakness: "5+1 bearings, and Penn USA lists no weights.",
    bestFor: "Live baiting from a boat or jetty, letting the fish run before you strike.",
  },
  "23 SPINFISHER VII LONG CAST": {
    tier: "Surf Casting",
    advantage: "Long-cast spools on the sealed Spinfisher VII body: the 7500LC holds 20lb braid–777m.",
    weakness: "Slow 4.3–4.8:1 gears and 9.1–11.3kg max drag.",
    bestFor: "Beach and surf casting with long rods.",
  },
  "20 CLASH II": fromMaster("Clash II", {
    advantage: "Clutch Armor, Leveline slow oscillation and 8+1 bearings, with 7.0:1 HS models in the 3000 and 4000.",
  }),
  "24 BATTLE IV": fromMaster("Battle IV"),
  "26 FIERCE V": fromMaster("Fierce V / Fierce V LL", {
    tier: "Entry Metal",
    advantage: "Full metal body and sideplate, CNC Gear and HT-100 drag from US$99.95.",
  }),
  "26 FIERCE V LIVE LINER": fromMaster("Fierce V / Fierce V LL", {
    tier: "Entry Live Bait",
    advantage: "The Fierce V’s metal body with a Live Liner free-spool, from US$144.95. New for 2026.",
  }),
  "25 PURSUIT V": fromMaster("Pursuit V"),
  "23 WRATH II": fromMaster("Wrath II", {
    weakness: "2+1 bearings, and Penn doesn’t list the body material or drag washers.",
  }),
};

export const PENN_CAPACITY = penn.capacity;
export const PENN_MAINTENANCE = penn.maintenance;

/**
 * The buyer's checklist as ten questions, shown as drop-downs and published as FAQ structured data.
 * Facts follow the 2026 factsheet and Penn USA's shop prices.
 */
export const PENN_FAQ: ChecklistItem[] = [
  {
    h: "Which Penn sealing level do I need: IPX8, IPX6 or IPX5?",
    pts: [
      "IPX8 (Authority) is rated for full submersion: buy it if you wade deep or the reel goes under.",
      "IPX6 (Slammer IV and IV DX) and IPX5 (Spinfisher VII) handle heavy spray and surf.",
      "The Battle IV uses Hydro Armor sealing; the Fierce V and Pursuit V have sealed bearings only, so rinse them after salt.",
    ],
  },
  {
    h: "Slammer IV or Slammer IV DX?",
    pts: [
      "The DX swaps the brass main gear for CNC stainless steel main and pinion gears and adds a bearing (9+1 against 8+1).",
      "It is sold by Penn Japan only, at ¥35,000–42,000 list against ¥28,000–40,000 for the standard Slammer IV.",
      "For the heaviest offshore loads the stainless gears last longer; for most anglers the standard reel is enough.",
    ],
  },
  {
    h: "Which Penn spinning reel should I use for GT and tuna?",
    pts: [
      "The Authority 10500 and Slammer IV 10500 both reach 27kg of drag; the Authority adds IPX8 sealing and stainless gears.",
      "The Spinfisher VII 10500 (22.7kg) and Battle IV 10000 (18.1kg) cost far less.",
    ],
  },
  {
    h: "How do Penn sizes compare with Shimano and Daiwa?",
    pts: [
      "Penn sizes run a step larger than Japanese ones: the Battle IV 2500 holds PE1.2–300m.",
      "Compare line capacity in the model tables rather than the size number.",
    ],
  },
  {
    h: "What is the lightest Penn spinning reel?",
    pts: [
      "Of the weights Penn Japan publishes, the Battle IV 2500 is lightest at 280g, then the Slammer IV 2500 at 312g.",
      "Penn USA doesn’t list weights for the Clash II, Fierce V, Pursuit V or Wrath II in our factsheet.",
    ],
  },
  {
    h: "What is a Live Liner reel?",
    pts: [
      "A second, light rear drag you switch on so a live bait can swim and a fish can take line; flipping the lever back returns to the main drag.",
      "Penn makes it on the Spinfisher VII (2500LL–8500LL) and, new for 2026, the Fierce V (2500LL–8000LL).",
    ],
  },
  {
    h: "What does BLS (bail-less) mean?",
    pts: [
      "The Spinfisher VII 4500BLS and 6500BLS have no bail arm: you pick up the line with your finger after the cast.",
      "With no bail to snap shut mid-cast, they suit hard surf casting and heavy lines.",
    ],
  },
  {
    h: "What do HS, DX, LL and LC mean in a Penn model code?",
    pts: [
      "HS is high speed: 7.0:1 on the 2500–4500 sizes, 6.2:1 on the 6000/6500 and 5.3:1 on the 8000/8500.",
      "DX is the stainless-geared Slammer IV, LL a Live Liner and LC a Long Cast spool.",
    ],
  },
  {
    h: "What are the cheapest Penn spinning reels?",
    pts: [
      "The Wrath II costs US$59.99–79.99 and the Pursuit V US$79.99–114.99.",
      "The Fierce V, from US$99.95, is the cheapest Penn with a full metal body.",
    ],
  },
  {
    h: "Can I get Penn parts and servicing in Malaysia?",
    pts: [
      "Penn is distributed by Pure Fishing Malaysia, and basic parts (drag washers, bails, standard bearings) are easy to source locally.",
      "Penn reels strip with standard tools. The Slammer IV DX and Slammer IV 2500HS are sold in Japan only, so their parts come from Japan.",
    ],
  },
];
