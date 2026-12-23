/**
 * The jig types: how each one looks, how it falls, and the fish it suits. Sink speed and
 * fights depend on the jig's weight instead. To add one, add an entry to JIG_STYLES.
 */
import type { GameLang } from "@/lib/game-i18n";
import type { Suits } from "@/lib/game-technique";

type RGB = [number, number, number];
type Text = Record<GameLang, string>;
export type JigStyleId = "slide" | "spiral" | "irregular" | "wobble" | "leaf";

/** Where a falling jig is, `t` seconds after it was let go. Every fall starts at x = 0. */
export interface JigFall {
  /** Sideways drift, as a fraction of the scene's unit width. */
  x: number;
  /** Rise and dip on top of the steady sink, as a fraction of the scene's height. */
  y: number;
  /** 1 or -1 = wide face to the viewer, 0 = edge on. */
  roll: number;
}

export interface JigStyle {
  id: JigStyleId;
  name: Text;
  about: Text;
  suits: Suits;
  /** Length and width against the standard jig. */
  length: number;
  width: number;
  /** Right side then left side, as Bezier curves from nose (0, -0.5) to tail (0, 0.5) and back. */
  outline: number[][];
  /** Half the outline's real width, in the same units. */
  half: number;
  /** Colours across the body, left edge to right. */
  colors: [RGB, RGB, RGB, RGB];
  glow: "bars" | "stripe" | "dots" | "zebra" | "tail";
  fall: (t: number) => JigFall;
  /** How far it leans (radians) once it drifts at `lean.speed` or faster. */
  lean: { max: number; speed: number };
  /** Seconds of the fall shown on the setup screen. */
  preview: number;
}

const smooth = (t: number) => t * t * (3 - 2 * t);
const rnd = (i: number) => { const v = Math.sin(i * 91.7 + 4.3) * 43758.5453; return v - Math.floor(v); };

/** The irregular jig's resting places, always hopping to the other side. */
const hop = (k: number) => (k === 0 ? 0 : (k % 2 ? 1 : -1) * (0.035 + 0.065 * rnd(k)));

export const JIG_STYLES: JigStyle[] = [
  {
    id: "slide",
    name: { en: "Slide", ms: "Luncur" },
    about: { en: "Darts aside, then glides slowly back.", ms: "Meluncur ke sisi, lalu melayang balik." },
    suits: "fast",
    length: 1.3, width: 0.82, half: 0.46,
    outline: [[0.52, -0.42, 0.5, -0.1, 0.44, 0.1], [0.38, 0.32, 0.2, 0.45, 0, 0.5], [-0.2, 0.45, -0.38, 0.32, -0.44, 0.1], [-0.5, -0.1, -0.52, -0.42, 0, -0.5]],
    colors: [[34, 62, 96], [226, 238, 244], [150, 176, 194], [58, 84, 112]],
    glow: "stripe",
    fall: (t) => {
      const p = (t / 5.6 + 0.1) % 1; // out quickly, back slowly
      const x = p < 0.2 ? -1 + 2 * smooth(p / 0.2) : 1 - 2 * smooth((p - 0.2) / 0.8);
      return { x: x * 0.15, y: 0, roll: 0.72 + 0.28 * Math.cos(t * 2.4) };
    },
    lean: { max: 1.12, speed: 0.07 },
    preview: 5,
  },
  {
    id: "spiral",
    name: { en: "Spiral", ms: "Pusar" },
    about: { en: "Corkscrews down, flashing as it turns.", ms: "Berpusar turun sambil berkilau." },
    suits: "bottom",
    length: 1.06, width: 0.98, half: 0.5,
    outline: [[0.75, -0.4, 0.8, -0.08, 0.42, 0.12], [0.18, 0.25, 0.26, 0.42, 0, 0.5], [-0.5, 0.42, -0.85, 0.2, -0.5, -0.06], [-0.28, -0.2, -0.3, -0.4, 0, -0.5]],
    colors: [[206, 92, 32], [255, 226, 150], [246, 178, 66], [150, 62, 30]],
    glow: "zebra",
    fall: (t) => ({ x: Math.sin(t * 3.6) * 0.045, y: 0, roll: Math.cos(t * 7.2) }),
    lean: { max: 0.42, speed: 0.16 },
    preview: 5.6,
  },
  {
    id: "irregular",
    name: { en: "Irregular", ms: "Rawak" },
    about: { en: "Shivers, then kicks off somewhere new.", ms: "Menggeletar, lalu tiba-tiba beralih arah." },
    suits: "all",
    length: 0.96, width: 1, half: 0.6,
    outline: [[0.3, -0.42, 0.4, -0.1, 0.4, 0.1], [0.4, 0.3, 0.26, 0.46, 0, 0.5], [-0.5, 0.43, -0.95, 0.27, -0.84, 0.03], [-0.74, -0.2, -0.32, -0.4, 0, -0.5]],
    colors: [[196, 206, 74], [246, 252, 214], [112, 190, 122], [22, 92, 84]],
    glow: "dots",
    fall: (t) => {
      const i = Math.floor(t / 1.25), p = t / 1.25 - i;
      if (i % 2) return { x: hop((i - 1) / 2) + (hop((i + 1) / 2) - hop((i - 1) / 2)) * smooth(p), y: 0, roll: Math.cos(p * Math.PI * 2) };
      return { x: hop(i / 2) + Math.sin(p * Math.PI) * Math.sin(t * 17) * 0.016, y: 0, roll: 0.6 + 0.4 * Math.cos(t * 17) };
    },
    lean: { max: 0.95, speed: 0.2 },
    preview: 6.1,
  },
  {
    id: "wobble",
    name: { en: "Wobble", ms: "Goyang" },
    about: { en: "Shakes fast, dropping almost straight.", ms: "Bergoyang laju, jatuh hampir tegak." },
    suits: "all",
    length: 0.8, width: 1.12, half: 0.62,
    outline: [[0.4, -0.43, 0.56, -0.1, 0.7, 0.1], [0.86, 0.32, 0.5, 0.5, 0, 0.5], [-0.5, 0.5, -0.86, 0.32, -0.7, 0.1], [-0.56, -0.1, -0.4, -0.43, 0, -0.5]],
    colors: [[104, 44, 140], [244, 232, 255], [198, 158, 228], [66, 34, 104]],
    glow: "tail",
    fall: (t) => ({ x: Math.sin(t * 11) * 0.017, y: 0, roll: 0.55 + 0.45 * Math.cos(t * 11) }),
    lean: { max: 0.5, speed: 0.18 },
    preview: 5,
  },
  {
    id: "leaf",
    name: { en: "Leaf", ms: "Daun" },
    about: { en: "Swings wide, like a falling leaf.", ms: "Berayun lebar seperti daun gugur." },
    suits: "bottom",
    length: 1, width: 1, half: 0.54,
    outline: [[0.7, -0.3, 0.75, 0.2, 0, 0.5], [-0.75, 0.2, -0.7, -0.3, 0, -0.5]],
    colors: [[27, 109, 140], [244, 251, 255], [159, 216, 228], [214, 74, 123]],
    glow: "bars",
    fall: (t) => ({ x: Math.sin(t * 4.2) * 0.085, y: (Math.cos(t * 8.4) - 1) * 0.009, roll: Math.cos(t * 7) }),
    lean: { max: 1.25, speed: 0.357 },
    preview: 3.3,
  },
];

/** The jig the game started with. */
export const DEFAULT_JIG_STYLE = JIG_STYLES[4];

/** Sideways speed at `t`, in the same units as `fall().x` per second. */
export const fallSpeed = (style: JigStyle, t: number) => (style.fall(t + 0.02).x - style.fall(Math.max(0, t - 0.02)).x) / (t < 0.02 ? 0.02 + t : 0.04);
