// Editorial notes for the Shimano brand guide, reused from the Spinning Reel Master Guide's
// Shimano tab (lib/reelGuideData.ts) and keyed to the factsheet's series. Where the master text
// disagrees with the 2026 factsheet, the factsheet wins and the note is rewritten here.

import { BRANDS, ChecklistItem } from "@/lib/reelGuideData";
import type { SeriesNote } from "@/lib/reelFactsheetTypes";


const shimano = BRANDS.find((b) => b.id === "shimano")!;
const byName = Object.fromEntries(shimano.lineup.map((l) => [l.s, l]));

const fromMaster = (name: string, override: Partial<SeriesNote> = {}): SeriesNote => {
  const l = byName[name];
  return { tier: l.t, advantage: l.a, weakness: l.k, bestFor: l.ap, ...override };
};

/** Factsheet series key → note. Series without an entry simply show no note. */
export const SHIMANO_NOTES: Record<string, SeriesNote> = {
  "25-26 STELLA SW (SWD)": fromMaster("Stella SW"),
  "22 STELLA": fromMaster("Stella"),
  "23 VANQUISH": fromMaster("Vanquish"),
  "25 EXSENCE": fromMaster("Exsence", {
    advantage: "Stealth matte black finish, Rapid Fire Drag, X-Protect sealing with a DLC line roller, magnesium body.",
  }),
  "21 TWINPOWER SW": fromMaster("Twin Power SW"),
  "24-26 TWINPOWER FE": fromMaster("Twin Power / TP XD", { tier: "CoreSolid High-End" }),
  "25 TWINPOWER XD": fromMaster("Twin Power / TP XD", {
    tier: "CoreSolid High-End",
    advantage: "Aluminium and CI4+ HAGANE body with a second-generation MGL rotor: Twin Power gearing with a lighter start-up.",
    weakness: "Sizes stop at C3000, 4000 and C5000.",
  }),
  "25 SUSTAIN FK": fromMaster("Sustain"),
  "SARAGOSA SW": fromMaster("Saragosa SW"),
  "24 STRADIC SW (B)": fromMaster("Stradic SW"),
  "24 VANFORD FA": fromMaster("Vanford"),
  "23 STRADIC": fromMaster("Stradic"),
  "21 SPHEROS SW (5000~20000)": fromMaster("Spheros SW"),
  "19 SPHEROS SW (3000~4000)": fromMaster("Spheros SW"),
  "25 ULTEGRA FD": fromMaster("Ultegra"),
  "26 MIRAVEL": fromMaster("Miravel"),
  "26 NASCI FD": fromMaster("Nasci"),
  "27 SAHARA": fromMaster("Sahara", {
    advantage: "Adds X-Ship and InfinityDrive over the Sedona for smoother winding under load.",
  }),
  "23 SEDONA": fromMaster("Sedona"),
  "19 FX": fromMaster("FX / IX"),
  IX: fromMaster("FX / IX"),
  "25 COMPLEX XR": fromMaster("JDM XR Series"),
  "25 SEPHIA XR": fromMaster("JDM XR Series"),
  "25 SOARE XR": fromMaster("JDM XR Series"),
  "23 EXSENCE XR": fromMaster("JDM XR Series"),
  "24 EXSENCE BB": fromMaster("JDM BB Series"),
  "26 SEPHIA BB": fromMaster("JDM BB Series"),
  "26 SOARE BB": fromMaster("JDM BB Series"),
};

export const SHIMANO_PHILOSOPHY = shimano.philosophy;
export const SHIMANO_CAPACITY = shimano.capacity;
export const SHIMANO_MAINTENANCE = shimano.maintenance;


/**
 * The buyer's checklist as ten questions, shown as drop-downs and published as FAQ structured data.
 * Facts follow the 2026 factsheet where it disagrees with the master guide: the 26 Miravel has
 * X-Protect on the body, so only Sedona, Sahara and Nexave go without sealing.
 */
export const SHIMANO_FAQ: ChecklistItem[] = [
  {
    h: "MGL or CoreSolid: which Shimano design should I buy?",
    pts: [
      "MGL (Vanquish, Vanford, Sustain) if you cast and twitch lures all day: the light rotor starts and stops easily and spares your wrist on Haruan and Sebarau sessions.",
      "CoreSolid (Stella, Twin Power, Stradic) if you crank deep divers or need torque to turn a Toman away from timber.",
    ],
  },
  {
    h: "What size Shimano spinning reel do I need?",
    pts: [
      "500 / 1000 for finesse and micro lures; C2000 / 2500 for light all-round fishing.",
      "C3000 / 3000 is the standard mid size; 4000 / C5000 for heavier estuary work.",
      "SW 4000–6000 for light offshore, and SW 14000–30000 for heavy saltwater and GT.",
    ],
  },
  {
    h: "What do C, S, M, DH, HG and XG mean in a model name?",
    pts: [
      "C is a compact body: the next size down's body with this size's spool, e.g. C3000.",
      "S and SS are shallow and super-shallow spools for thin line; M is a medium-depth spool; DH is a double handle.",
      "PG, HG, XG and XXG are power, high, extra-high and extra-extra-high gear. No letter means the standard ratio.",
    ],
  },
  {
    h: "Which gear ratio should I choose: HG, XG or PG?",
    pts: [
      "HG or XG for topwater lures and fast current: they pick up slack line quickly.",
      "PG or the standard ratio for slow-rolled crankbaits, deep jigging and heavy winching, where torque matters more than speed.",
    ],
  },
  {
    h: "Do I need a sealed reel for saltwater?",
    pts: [
      "For brackish estuaries, surf or offshore, yes: Ultegra and every series above it seal both the body and the line roller with X-Protect.",
      "Miravel (X-Protect) and Nasci (CoreProtect) seal the body only; the Nasci 500 has no CoreProtect.",
      "Sedona, Sahara and Nexave have no internal sealing. They are fine in freshwater if you dry them and service them sooner after a downpour.",
    ],
  },
  {
    h: "Should I buy the international or the JDM version?",
    pts: [
      "International models are sold through Shimano's distributors outside Japan, so parts and warranty are local.",
      "JDM models are made for Japan and bought as imports. They add specialist series (Exsence, Complex, Sephia, Soare) and extra spool sizes.",
      "A JDM reel can differ in spool or drag from the international reel with the same name, so compare the model tables before you buy.",
    ],
  },
  {
    h: "Is a JDM-only reel worth importing?",
    pts: [
      "Yes if you have a backup reel and want a reel tuned for one technique.",
      "Parts for JDM specialist models usually come from Japan via Plat or Digitaka; a blown gear or seized bearing can mean 2–4 weeks off the water.",
      "If it will be your only reel, pick a global model such as the Stradic, Twin Power or Stella.",
    ],
  },
  {
    h: "How much drag do I need?",
    pts: [
      "Look at practical drag first: it is the setting the reel is designed to fish at. Only Shimano Japan lists it.",
      "Max drag is the most the drag can lock up to, not a working setting. Shimano's international site lists max drag only.",
      "Lever-brake and surf reels list brake or allowable drag instead, so compare them with each other rather than with front-drag reels.",
    ],
  },
  {
    h: "Shallow or standard spool: how much line do I need?",
    pts: [
      "A standard 2500 or C3000 spool holds about 270 m of PE 1.2 to 1.5: the universal choice for lure fishing.",
      "Shallow (S) spools hold thin braid without backing, e.g. a 2500S takes 150 m of PE 0.8.",
      "Super-shallow (SS) spools are for PE 0.3 to 0.4 on Ajing and trout setups.",
    ],
  },
  {
    h: "How should I look after a reel in tropical conditions?",
    pts: [
      "Heat above 30°C thins light grease; many anglers switch to tropical-rated grease such as Shimano DG06 or DG13.",
      "Rinse after every brackish trip: salt crystals can seize even premium S A-RB bearings.",
      "A basic full service (strip, clean and re-grease) costs about US$7–12 (RM 30–50) in labour at Malaysian workshops.",
    ],
  },
];
