// Editorial notes for the Abu Garcia brand guide. Where the master guide (lib/reelGuideData.ts, Abu
// Garcia tab) covers a series, its text is reused; where it disagrees with the 2026 factsheet, or the
// series is new, the note is written here from the factsheet.

import { BRANDS, ChecklistItem } from "@/lib/reelGuideData";
import type { SeriesNote } from "@/lib/reelFactsheetTypes";

const abu = BRANDS.find((b) => b.id === "abugarcia")!;
const byName = Object.fromEntries(abu.lineup.map((l) => [l.s, l]));

const fromMaster = (name: string, override: Partial<SeriesNote> = {}): SeriesNote => {
  const l = byName[name];
  return { tier: l.t, advantage: l.a, weakness: l.k, bestFor: l.ap, ...override };
};

/** Factsheet series key → note. */
export const ABU_NOTES: Record<string, SeriesNote> = {
  "26 ZENON CX": fromMaster("Zenon", {
    tier: "JDM Flagship",
    advantage: "One-piece X-Mag magnesium body and a forged-carbon rotor at 113–124g: the lightest reels in Abu’s lineup.",
    weakness: "Left-hand only, 2.3–5kg max drag and ¥75,000 list for every size.",
  }),
  "26 REVO MGX GANMA": fromMaster("Revo MGX Theta", {
    tier: "JDM Finesse",
    advantage: "One-piece MagAlloy magnesium body, C6 carbon rotor and 10+1 bearings at 150–185g.",
  }),
  "23 REVO SP ROCKET": fromMaster("Revo Rocket / SP Rocket", {
    advantage: "7.6:1 gear (7.0:1 on the 2000S) and up to 124cm of line per turn, on a one-piece aluminium body.",
  }),
  "24 ROXANI SP": fromMaster("Roxani", {
    advantage: "One-piece DuraMetal aluminium body, carbon handle and Salt Shield bearings at ¥26,000–27,500 list.",
    weakness: "6+1 bearings, and heavier than the Revo SP Rocket size for size (195–242g).",
  }),
  "26 RAYREX SP": {
    tier: "JDM Mid/Budget",
    advantage: "C6 carbon body, V-Rotor and 8+1 bearings from ¥16,500 list.",
    weakness: "Japan-only, with no Salt Shield bearings listed.",
    bestFor: "Light lure fishing on a budget, with shallow spools for thin braid.",
  },
  "25 BEAST SP": {
    tier: "JDM Shore Casting",
    advantage: "DuraMetal frame, GenIII Duragear (brass in the 5000) and Power Stack drag up to 11.8kg: Abu’s strongest spinning reels.",
    weakness: "Heavy for the size (260–414g), and Japan-only.",
    bestFor: "Shore casting and light shore jigging, the heaviest work in Abu’s spinning range.",
  },
  "24 MAX SX": fromMaster("Max Pro / Max STX / Max X", {
    tier: "Budget",
    advantage: "Spare aluminium spool, screw-in aluminium handle and 6+1 bearings from ¥8,100 list.",
    weakness: "Graphite body and felt drag.",
  }),
  "24 MAX X": fromMaster("Max Pro / Max STX / Max X", {
    tier: "Entry",
    advantage: "Comes spooled with nylon line, from ¥5,200 list.",
    weakness: "4+1 bearings, and Abu doesn’t list the body material.",
  }),
  "27 MAX SILVERMAX": fromMaster("Max Pro / Max STX / Max X", {
    tier: "Entry",
    advantage: "Aluminium spool, screw-in aluminium handle and 5+1 bearings from ¥6,600 list.",
    weakness: "Japan-only, and not out until late January 2027.",
  }),
  "26 506 MK II": {
    tier: "Closed-Face Classic",
    advantage: "Aluminium front cone, synchro drag and on/off anti-reverse in a closed-face underspin reel.",
    weakness: "3.9:1 gear, 295g, left-hand only, and rated for thin line (3lb-100m).",
    bestFor: "Light freshwater fishing with thin nylon.",
  },
  "26 ABUMATIC 276UI": {
    tier: "Closed-Face Entry",
    advantage: "Trigger-cast underspin that comes spooled with No.2 nylon, at ¥6,000 list.",
    weakness: "3.6:1 gear and 287g, with no bearings listed.",
    bestFor: "First reels and simple float or bait fishing.",
  },
};

export const ABU_CAPACITY = abu.capacity;
export const ABU_MAINTENANCE = abu.maintenance;

/**
 * The buyer's checklist as ten questions, shown as drop-downs and published as FAQ structured data.
 * Facts follow the 2026 factsheet.
 */
export const ABU_FAQ: ChecklistItem[] = [
  {
    h: "Which Abu Garcia body should I buy: magnesium, aluminium or carbon?",
    pts: [
      "Magnesium (Zenon CX, Revo MGX Ganma) is the lightest: the Zenon CX weighs 113–124g and the Revo MGX Ganma 150–185g.",
      "DuraMetal aluminium (Revo SP Rocket, Roxani SP, Beast SP) is stiffer under load, for cranking hardbodies or turning a Toman away from timber.",
      "C6 carbon (Rayrex SP) and graphite (Max SX) bodies cost less and weigh more size for size.",
    ],
  },
  {
    h: "What size Abu Garcia spinning reel do I need?",
    pts: [
      "1000S–2000SH for finesse and micro lures; 2500SH for light all-round lure fishing.",
      "3000SH is the standard size for rivers and Sebarau; 4000SH for heavier braid and Snakehead in cover.",
      "Abu’s spinning range stops at 5000 (the Beast SP). For heavy offshore work, look at Shimano or Daiwa.",
    ],
  },
  {
    h: "What do S, SH, MSH, H and D mean in a model name?",
    pts: [
      "S is a shallow spool for thin braid without backing; MS is medium-shallow.",
      "H is the high gear, so SH is a shallow spool with high gear and MSH a medium-shallow spool with high gear. D is a deep spool.",
      "Abu’s US range uses two-digit sizes instead: roughly 20 is a 2500, 30 a 3000 and 40 a 4000.",
    ],
  },
  {
    h: "Which gear ratio should I choose?",
    pts: [
      "The Revo SP Rocket’s 7.6:1 (7.0:1 on the 2000S) picks up up to 124cm per turn, for topwater frogs and fast slack-line pickup.",
      "6.1–6.2:1 (SH, H) is the all-round choice; 5.2:1 gives more torque for slow-rolled lures and the Beast SP’s heavier work.",
    ],
  },
  {
    h: "Are Abu Garcia spinning reels saltwater-safe?",
    pts: [
      "None has fully sealed waterproofing like Daiwa’s Magsealed. The Zenon CX, Revo SP Rocket and Roxani SP use Salt Shield bearings on the pinion and line roller, and the Beast SP has three Salt Shield bearings.",
      "Abu rates the Revo MGX Ganma for saltwater use and salt-treats the Zenon CX body.",
      "Whichever you buy, rinse it after every brackish or salt trip.",
    ],
  },
  {
    h: "How much drag do I need?",
    pts: [
      "Abu lists max drag only: the most the drag can lock up to. Fish at roughly a third of it.",
      "Finesse sizes stop at 2.3–3kg, most 2500–3000 sizes at 5kg, 4000s at 5–10kg, and the Beast SP 5000 at 11.8kg.",
      "That is lighter than Shimano or Daiwa reels of the same size, so for big fish choose the Beast SP or a larger reel.",
    ],
  },
  {
    h: "Which Abu Garcia spinning reels are sold in Malaysia?",
    pts: [
      "The Zenon CX, Revo MGX Ganma, Revo SP Rocket, Roxani SP, Max SX and Max X are listed for Malaysia and South East Asia as well as Japan.",
      "The Rayrex SP, Beast SP, Max Silvermax and the two underspin reels are Japan-only and bought as imports.",
    ],
  },
  {
    h: "Is a JDM-only Abu Garcia reel worth importing?",
    pts: [
      "Yes for the Beast SP if you need more drag than the rest of the range offers.",
      "Parts for global models come through local Pure Fishing dealers such as TCE Tackles. JDM parts such as spools and carbon handles usually come from Japan via Plat or Digitaka, with a 2–4 week wait.",
    ],
  },
  {
    h: "How much line does each spool hold?",
    pts: [
      "A 2500SH holds 100m of 6lb nylon or 150m of PE 0.8; a 3000SH 150m of PE 1.2; a 4000SH 220m of PE 2.",
      "The Max X comes spooled with nylon, so it is ready to fish out of the box.",
      "The Max SX comes with a spare aluminium spool, so you can carry braid on one and nylon on the other.",
    ],
  },
  {
    h: "How should I look after an Abu Garcia reel in tropical conditions?",
    pts: [
      "Abu reels use no magnetic oil or special tools, so they are easy to strip, clean and re-grease at home.",
      "Salt Shield bearings resist brackish water well but will still seize if the reel is dunked and left uncleaned.",
      "A full service costs about US$7–12 (RM 30–50) at Malaysian workshops, and new Carbon Matrix drag washers about US$6–11 (RM 25–45).",
    ],
  },
];
