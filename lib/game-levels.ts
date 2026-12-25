/**
 * Player levels. They come from how many species are in the log, so there is nothing extra
 * to save. Titles are in English in both languages.
 */
export type RankMetal = "steel" | "bronze" | "silver" | "gold" | "master";

export interface Level {
  /** 1 for the first level. */
  n: number;
  title: string;
  /** Species needed. */
  min: number;
  metal: RankMetal;
}

/** Species needed and title for each level but the last, which is always every species in the game. */
const STEPS: [number, string][] = [
  [0, "Deckhand"], [3, "Angler"], [5, "Keen Angler"],
  [10, "Skipper"], [15, "Tide Reader"], [20, "Reef Hunter"],
  [25, "Wreck Hunter"], [30, "Bluewater Angler"], [35, "Deep-sea Hunter"],
  [40, "Giant Tamer"], [45, "Sea Veteran"], [50, "Ocean Legend"],
];
const METALS: RankMetal[] = ["steel", "bronze", "silver", "gold"];

export const levelsFor = (totalSpecies: number): Level[] => [
  ...STEPS.map(([min, title], i) => ({ n: i + 1, title, min, metal: METALS[Math.floor(i / 3)] })),
  { n: STEPS.length + 1, title: "Jigging Master", min: totalSpecies, metal: "master" },
];

/** The words, bars and number plates that go with each metal's patches. */
export const METAL_COLORS: Record<RankMetal, { border: string; field: string }> = {
  steel: { border: "#8FA3B3", field: "#1B3A48" },
  bronze: { border: "#D9935A", field: "#45281A" },
  silver: { border: "#E3EAF0", field: "#1F4468" },
  gold: { border: "#FFC24D", field: "#123D3A" },
  master: { border: "#FFC24D", field: "#A31C30" },
};

/** The catch that completed a level: the fish, and when. */
export interface Earned { fish: string; at: string }

/**
 * When a level was reached: the first catch of the species that made up its number. Null if
 * that can't be known, because an old log on this device only kept each fish's best catch.
 */
export function earnedAt(level: Level, caught: { name: string; record: { count: number; bestAt: string; firstAt?: string } }[]): Earned | null {
  const firsts = caught.map(({ name, record: r }) => {
    const known = r.firstAt ?? (r.count === 1 ? r.bestAt : undefined);
    return { fish: name, at: known ?? r.bestAt, time: Date.parse(known ?? r.bestAt), known: known !== undefined };
  }).sort((a, b) => a.time - b.time);
  const last = firsts[level.min - 1];
  // A first catch is never later than the best one, so only an unknown date from here on could change the answer.
  if (!last || firsts.slice(level.min - 1).some((f) => !f.known)) return null;
  return { fish: last.fish, at: last.at };
}

/** The special patches: one per star rating, for landing every species in the game at that rating. */
export interface RatingPatch { stars: number; title: string; /** Species landed at this rating. */ count: number; total: number; earned: Earned | null }
const RATING_TITLES = ["One-Star Angler", "Two-Star Angler", "Three-Star Angler", "Four-Star Angler", "Five-Star Angler"];

/** Progress on each special patch. `earned` stays null once it is complete if an old log can't tell the date. */
export function ratingPatches(total: number, caught: { name: string; record: { count: number; firstAt?: string; stars?: Partial<Record<number, string>> }; best: { stars: number; at: string } }[]): RatingPatch[] {
  const known = caught.every(({ record: r }) => r.firstAt !== undefined || r.count === 1);
  return RATING_TITLES.map((title, i) => {
    const stars = i + 1;
    const firsts = caught.flatMap(({ name, record, best }): Earned[] => {
      const at = record.stars ? record.stars[stars] : best.stars === stars ? best.at : undefined;
      return at ? [{ fish: name, at }] : [];
    });
    const last = firsts.length >= total && known ? firsts.reduce((a, b) => (Date.parse(b.at) > Date.parse(a.at) ? b : a)) : null;
    return { stars, title, count: firsts.length, total, earned: last };
  });
}
