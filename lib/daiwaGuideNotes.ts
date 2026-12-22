// Editorial notes for the Daiwa brand guide, reused from the Spinning Reel Master Guide's Daiwa tab
// (lib/reelGuideData.ts) and keyed to the factsheet's series. Where the master text disagrees with the
// 2026 factsheet, the factsheet wins and the note is rewritten here.

import { BRANDS, ChecklistItem } from "@/lib/reelGuideData";
import type { SeriesNote } from "@/lib/reelFactsheetTypes";

const daiwa = BRANDS.find((b) => b.id === "daiwa")!;
const byName = Object.fromEntries(daiwa.lineup.map((l) => [l.s, l]));

const fromMaster = (name: string, override: Partial<SeriesNote> = {}): SeriesNote => {
  const l = byName[name];
  return { tier: l.t, advantage: l.a, weakness: l.k, bestFor: l.ap, ...override };
};

const ST_NOTE: Partial<SeriesNote> = {
  weakness: "No Magsealed: oil-lubricated bearings instead, so rinse it after any salt spray and service it sooner.",
  bestFor: "Freshwater finesse and light lure fishing where the lightest possible winding matters most.",
};

/** Factsheet series key → note. Series without an entry simply show no note. */
export const DAIWA_NOTES: Record<string, SeriesNote> = {
  "25 SALTIGA": fromMaster("Saltiga"),
  "20 SALTIGA (G)": fromMaster("Saltiga"),
  "23 SALTIGA": fromMaster("Saltiga", {
    tier: "Light SW Flagship",
    advantage: "The Saltiga's aluminium MQ body, G1 Duralumin gear and Magsealed in 4000–6000 sizes, at 345–400g.",
    weakness: "The priciest reels in their sizes: ¥105,000–115,000 list, against ¥67,000–72,700 for the 24 Certate SW.",
    bestFor: "Light offshore and shore jigging, and casting metals and poppers for mid-size pelagics.",
  }),
  "27 EXIST": fromMaster("Exist"),
  "22 EXIST": fromMaster("Exist"),
  "26 CERTATE SW": fromMaster("Certate SW"),
  "24 CERTATE SW": fromMaster("Certate SW"),
  "21/22 CERTATE SW (G)": fromMaster("Certate SW"),
  "23 AIRITY": fromMaster("Airity"),
  "23 AIRITY ST": fromMaster("Airity", {
    advantage: "The Airity's magnesium MQ body and Airdrive rotor, with oil-lubricated bearings in place of Magsealed.",
    ...ST_NOTE,
  }),
  "24 CERTATE": fromMaster("Certate"),
  "26 CERTATE HD": fromMaster("Certate", {
    tier: "LT Core High-End (HD)",
    advantage: "The Certate's aluminium MQ body with ATD Tough drag on every model and 12+1 bearings, from LT3000 to LT5000.",
    weakness: "Heavier than the standard Certate size for size (225–305g) and Japan-only.",
  }),
  "25 EMERALDAS AIR": fromMaster("JDM EX Series", {
    advantage: "ZAION MQ body and Airdrive rotor at 155–185g, with shallow and double-handle spools made for eging.",
  }),
  "21 PRESSO": fromMaster("JDM EX Series", {
    advantage: "One-piece ZAION MQ body and ZAION rotor at 145–150g, built for area trout.",
    weakness: "No Magsealed, 5kg max drag, and only 1000 and 2000 sizes.",
  }),
  "24 LUVIAS": fromMaster("Luvias"),
  "24 LUVIAS ST": fromMaster("Luvias", {
    advantage: "The Luvias's ZAION MQ body and Airdrive rotor, with oil-lubricated bearings in place of Magsealed.",
    ...ST_NOTE,
  }),
  "25 CALDIA": fromMaster("Caldia / Caldia SW"),
  "21 CALDIA": fromMaster("Caldia / Caldia SW"),
  "22 CALDIA SW": fromMaster("Caldia / Caldia SW", {
    tier: "Mid SW",
    advantage: "Aluminium MQ body with Magsealed and a machine-cut Tough Digigear, from 4000 to 18000.",
    weakness: "Heavier than an LT reel of the same size (290g for the 4000), with 6+1 bearings.",
    bestFor: "Shore jigging and light to mid offshore jigging and casting.",
  }),
  "23 GEKKABIJIN": fromMaster("JDM MX Series"),
  "23 EMERALDAS RX": fromMaster("JDM MX Series"),
  "24 GEKKABIJIN X": fromMaster("JDM MX Series", { tier: "Entry Specialists (JDM)" }),
  "24 EMERALDAS X": fromMaster("JDM MX Series", { tier: "Entry Specialists (JDM)" }),
  "23 LEXA": fromMaster("Lexa"),
  "26 FREAMS": fromMaster("Fuego LT", {
    advantage: "Magsealed and a ZAION V body at one of the lowest list prices in the 2026 lineup (from ¥18,700).",
  }),
  "26 BG SW": fromMaster("BG MQ", {
    advantage: "Full aluminium body and an oversized gear at a budget price, from 5000 to 20000.",
    weakness: "Not Magsealed: waterproof gaskets instead. Heavier than MQ reels of the same size.",
  }),
  "23 BG SW": fromMaster("BG MQ", {
    advantage: "Full aluminium body, screw-in handle and Tough Digigear at a budget price, from 4000 to 18000.",
    weakness: "No Magsealed or gasket sealing listed. Heavier than MQ reels of the same size.",
  }),
  "23 EXCELER LT": fromMaster("Exceler LT"),
  "23 LEGALIS LT": fromMaster("Legalis LT"),
  "24 REVROS": fromMaster("Revros / Ninja"),
};

export const DAIWA_PHILOSOPHY = daiwa.philosophy;
export const DAIWA_CAPACITY = daiwa.capacity;
export const DAIWA_MAINTENANCE = daiwa.maintenance;

/**
 * The buyer's checklist as ten questions, shown as drop-downs and published as FAQ structured data.
 * Facts follow the 2026 factsheet: which series are Magsealed, what each body is made of, list prices.
 */
export const DAIWA_FAQ: ChecklistItem[] = [
  {
    h: "Which Daiwa body should I buy: magnesium, aluminium or ZAION?",
    pts: [
      "Magnesium MQ (Exist, Airity) is the lightest: the 23 Airity starts at 130g. Rinse it well, as scratched magnesium corrodes in salt.",
      "Aluminium MQ (Certate, Certate HD, Saltiga, Certate SW) is the stiffest under load, for cranking deep divers or turning a Toman away from timber.",
      "ZAION carbon (Luvias) and ZAION V (Caldia, Freams, Legalis) trade a little stiffness for less weight and a lower price.",
    ],
  },
  {
    h: "What size Daiwa spinning reel do I need?",
    pts: [
      "LT1000–2000S for finesse and micro lures; LT2500 for light all-round fishing.",
      "LT3000 or LT4000-C is the standard mid size; LT5000-C and LT6000 for heavy estuary work.",
      "SW 8000–10000 for light offshore, and SW 14000–20000 and up for heavy saltwater and GT.",
    ],
  },
  {
    h: "What do LT, SF, C, S, D, PC, P, H, XH and DH mean in a model name?",
    pts: [
      "LT is Daiwa's Light & Tough sizing; SF is a super-finesse body for the thinnest lines.",
      "C is a compact body (a bigger spool on the next size down's body); S and SS are shallow and super-shallow spools; D is a deep spool.",
      "PC puts a smaller spool on a larger body for more cranking power. P, H and XH are power, high and extra-high gear; DH is a double handle.",
    ],
  },
  {
    h: "Which gear ratio should I choose: P, H or XH?",
    pts: [
      "H or XH for topwater lures and fast jungle rivers: they pick up slack line quickly.",
      "P or the standard ratio for slow-rolled crankbaits, deep jigging and heavy winching, where torque matters more than speed.",
    ],
  },
  {
    h: "Do I need a Magsealed reel for saltwater?",
    pts: [
      "For brackish estuaries, surf or offshore it helps: Magsealed keeps water out of the main shaft and line roller. It starts at the 26 Freams and 24 Gekkabijin X (¥18,700 list).",
      "Legalis, Exceler, Revros, Crest, Tatula and the 23 BG SW list no Magsealed; the 26 BG SW uses waterproof gaskets.",
      "The ST versions of the Airity and Luvias, and the Presso, swap Magsealed for oil-lubricated bearings for lighter winding in freshwater.",
    ],
  },
  {
    h: "Should I buy the international or the JDM version?",
    pts: [
      "International models are listed by Daiwa Malaysia, so parts and warranty are local. (U) and (G) mark international versions.",
      "JDM models are made for Japan and bought as imports. They add specialist series (Emeraldas, Gekkabijin, Presso, lever-brake and surf reels) and extra spool sizes.",
      "Some series are sold under the same name in both markets but in different generations: Malaysia lists the 21 Caldia while Japan sells the 25 Caldia, and the 22 Exist sold in Malaysia is due to be replaced in Japan by the 27 Exist in February 2027.",
    ],
  },
  {
    h: "Is a JDM-only reel worth importing?",
    pts: [
      "Yes if you have a backup reel and want a reel tuned for one technique, such as eging or area trout.",
      "Parts for JDM specialist models usually come from Japan via Plat or Digitaka; expect 2–4 weeks off the water for a blown bearing or spool.",
      "If it will be your only reel, pick one Daiwa Malaysia lists, such as the Caldia, Luvias or Certate SW.",
    ],
  },
  {
    h: "How much drag do I need?",
    pts: [
      "Daiwa lists max drag only: the most the drag can lock up to, not a working setting. Fish at roughly a third of it.",
      "Shallow-spool LT1000S–2500S reels stop at 3–5kg; LT3000 to LT6000 at 10–12kg; the 8000-and-up Saltiga and Certate SW reach 30kg.",
      "Lever-brake reels add a brake on top of the drag, so compare them with each other rather than with front-drag reels.",
    ],
  },
  {
    h: "Shallow or standard spool: how much line do I need?",
    pts: [
      "A standard LT3000 spool holds 200m of PE 1.0 and an LT2500 200m of PE 0.8: the universal choice for lure fishing.",
      "Shallow (S) spools hold thin braid without backing, e.g. an LT2500S takes 200m of PE 0.6.",
      "Super-shallow (SS) spools on SF bodies are for PE 0.3 to 0.4 on Ajing and trout setups; deep (D) spools take thicker line or more of it.",
    ],
  },
  {
    h: "How should I look after a Daiwa reel in tropical conditions?",
    pts: [
      "Rinse after every brackish trip, and don't open a Magsealed reel yourself: it breaks the seal, and Daiwa's Mag oil isn't sold over the counter.",
      "MQ bodies need Daiwa's MQ tool to open, so most owners leave servicing to a workshop.",
      "A Magsealed service costs about US$14–24 (RM 60–100+) at Malaysian workshops; a basic service on a non-Magsealed reel about US$7–12 (RM 30–50).",
    ],
  },
];
