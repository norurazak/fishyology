/**
 * Jigging techniques, read from the player's own rhythm: how long they hold to lift, and how
 * long they let the jig drop. The jig and the technique each tilt the odds towards fast
 * predators or towards snappers and groupers. Nothing is ever ruled out, and how often fish
 * bite doesn't change, only which one it is.
 */
import type { GameLang } from "@/lib/game-i18n";

type Text = Record<GameLang, string>;
export type Suits = "fast" | "bottom" | "all";
export type TechniqueId = "yoyo" | "butterfly" | "speed" | "slow";

export interface Technique {
  id: TechniqueId;
  name: Text;
  rhythm: Text;
  suits: Suits;
  /** How far the jig darts to one side on each lift, as a fraction of the scene's unit width. */
  dart: number;
  /** The path it draws, in a 48 x 56 box. */
  path: string;
}

export const TECHNIQUES: Technique[] = [
  { id: "speed", name: { en: "Speed", ms: "Speed" }, rhythm: { en: "Long lift, short drop", ms: "Angkat lama, jatuh sekejap" }, suits: "fast", dart: 0.028, path: "M28 53L23 36H30L21 19H28L22 4" },
  { id: "slow", name: { en: "Slow-pitch", ms: "Slow-pitch" }, rhythm: { en: "Short lift, long drop", ms: "Angkat sekejap, jatuh lama" }, suits: "bottom", dart: 0.06, path: "M13 3Q22 12 36 14Q24 18 13 19Q22 28 36 30Q24 34 13 35Q22 44 36 46Q26 51 14 52" },
  { id: "butterfly", name: { en: "Butterfly", ms: "Butterfly" }, rhythm: { en: "Short lift, short drop", ms: "Angkat dan jatuh sekejap" }, suits: "all", dart: 0.055, path: "M31 53L24 38L33 43L20 26L29 31L16 14L25 19L17 4" },
  { id: "yoyo", name: { en: "Yo-yo", ms: "Yo-yo" }, rhythm: { en: "Long lift, long drop", ms: "Angkat dan jatuh lama" }, suits: "all", dart: 0.006, path: "M11 3V52L19 26L26 52L33 26L39 51" },
];
const byId = (id: TechniqueId) => TECHNIQUES.find((t) => t.id === id)!;

const LONG_LIFT = 1; // seconds
const LONG_DROP = 0.8;
const FORGET = 6; // left alone this long, the jig isn't being worked any more
const TAP = 0.05; // shorter than this is a slip of the finger

/** Watches the lifts and drops, and names the technique once there is a rhythm to go on. */
export function createTechniqueReader() {
  let lifts: number[] = [], drops: number[] = [];
  let lifting = false, held = 0, worked = false;
  const average = (list: number[], long: number) => list.reduce((sum, v) => sum + Math.min(v, long * 2), 0) / list.length;

  return {
    reset() { lifts = []; drops = []; lifting = false; held = 0; worked = false; },
    /** Call every frame while the jig is in the water. */
    tick(nowLifting: boolean, seconds: number): Technique | null {
      if (nowLifting !== lifting) {
        if (lifting && held >= TAP) { lifts = [...lifts, held].slice(-3); worked = true; }
        if (!lifting && worked) drops = [...drops, held].slice(-3);
        lifting = nowLifting;
        held = 0;
      }
      held += seconds;
      if (!lifting && held > FORGET) { lifts = []; drops = []; worked = false; }

      // A lift or drop still going counts as soon as it is long enough to be a long one.
      const up = lifting && held > LONG_LIFT ? [...lifts, held].slice(-3) : lifts;
      const down = !lifting && worked && held > LONG_DROP ? [...drops, held].slice(-3) : drops;
      if (up.length < 2 || !down.length) return null;
      const longLift = average(up, LONG_LIFT) > LONG_LIFT, longDrop = average(down, LONG_DROP) > LONG_DROP;
      return byId(longLift ? (longDrop ? "yoyo" : "speed") : longDrop ? "slow" : "butterfly");
    },
  };
}

/** What each fish hunts like. Fish not listed here take any jig, worked any way. */
const HUNTS: Record<string, "fast" | "bottom"> = {
  Queenfish: "fast", "Mahi-Mahi": "fast", "Great Barracuda": "fast", "Yellowfin Barracuda": "fast",
  "Narrow-barred Spanish Mackerel": "fast", "Spotted Mackerel": "fast", "Rainbow Runner": "fast", "Giant Trevally": "fast", "Bigeye Trevally": "fast",
  Sailfish: "fast", "Dogtooth Tuna": "fast", "Hardtail Scad": "fast", Houndfish: "fast",
  "Longtail Tuna": "fast", "Mackerel Tuna": "fast", "Yellowfin Tuna": "fast", "Bigeye Tuna": "fast", "Skipjack Tuna": "fast",
  Wahoo: "fast", "Bluefin Trevally": "fast",
  "Coral Trout": "bottom", "Common Grouper": "bottom", "Eightbar Grouper": "bottom", "Giant Grouper": "bottom",
  "Golden Snapper": "bottom", "Red Snapper": "bottom", "Ruby Snapper": "bottom", "Rosy Jobfish": "bottom", Oilfish: "bottom",
  "Mangrove Jack": "bottom", "Red Emperor": "bottom", "Longnose Emperor": "bottom", "Blue-lined Snapper": "bottom", "Pearl Perch": "bottom",
  "Rusty Jobfish": "bottom", "Painted Sweetlips": "bottom", "Starry Triggerfish": "bottom", Lizardfish: "bottom", Squirrelfish: "bottom",
};
const BETTER = 1.6, WORSE = 0.65;

/** How much likelier this fish is to be the one that bites. 1 = no change. */
export function favour(fish: string, ...choices: (Suits | undefined)[]) {
  const hunts = HUNTS[fish];
  return choices.reduce((odds, suits) => (!hunts || !suits || suits === "all" ? odds : odds * (suits === hunts ? BETTER : WORSE)), 1);
}

export const SUITS_TEXT: Record<Suits, Text> = {
  fast: { en: "Fast predators", ms: "Pemangsa laju" },
  bottom: { en: "Snappers & groupers", ms: "Jenahak & kerapu" },
  all: { en: "All-round", ms: "Serba boleh" },
};
export const SUITS_COLOR: Record<Suits, string> = { fast: "#FFC24D", bottom: "#FF9C8A", all: "#8FE3C0" };
