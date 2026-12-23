/**
 * The Jigging Master picture: everything drawn on the game canvas. The game page owns the
 * rules and passes in one SceneFrame per tick; nothing here changes the outcome of a fight.
 *
 * The camera follows the jig. It starts as a split shot (sky above, water below), then
 * sinks with the jig to the seabed. The spot being fished sets the depth, water and coast.
 */
import { fishImageUrl } from "@/lib/fish-images";
import { fallSpeed, type JigStyle } from "@/lib/game-jigs";
import type { Place } from "@/lib/game-places";

export type SceneMode = "cover" | "surface" | "sink" | "strike" | "fight" | "landed" | "lost";

export interface SceneFrame {
  W: number;
  H: number;
  /** performance.now() in ms, and the frame length in 60ths of a second. */
  now: number;
  dt: number;
  /** Malaysia time, 0-24. */
  hour: number;
  reducedMotion: boolean;
  mode: SceneMode;
  place: Place;
  depth: number;
  tension: number;
  /** -1 to 1. The fish and the rod share one scale, so a straight line means "aligned". */
  fishX: number;
  rodX: number;
  running: boolean;
  lifting: boolean;
  spoolEmpty: boolean;
  currentFactor: number;
  jigWeight: number;
  jigStyle: JigStyle;
  /** How far the jig darts aside on each lift; depends on the technique. */
  dart: number;
  fish: { name: string; weightKg: number } | null;
}

const TAU = Math.PI * 2;
const HORIZON = 0.3; // the horizon, as a fraction of the canvas height
const WATERLINE = 0.42; // where the water meets the lens, just below it
const FOLLOW = 0.62; // the jig sinks to here, then the camera follows
const METRE = 0.045; // height of one metre, as a fraction of the canvas height

type RGB = [number, number, number];
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (k: number, dt: number) => 1 - Math.pow(1 - k, dt);
const mix = (a: RGB, b: RGB, t: number): RGB => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const css = (c: RGB, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const wrap = (v: number, n: number) => ((v % n) + n) % n;
/** A fixed pseudo-random 0-1 for index i, so scenery stays put between frames. */
const rnd = (i: number) => wrap(Math.sin(i * 127.1 + 11.7) * 43758.5453, 1);
const WHITE: RGB = [255, 255, 255];
/**
 * The width things are sized by. On a tall screen it is the screen's own width; on a wide
 * one it stops growing, so the fish and jig keep their size and there is more sea instead.
 */
const unitOf = (W: number, H: number) => Math.min(W, H * 0.8);
/** How heavily a fish is built: grams per 100 cubic centimetres of length. Slim fish score low. */
const BUILD: Record<string, number> = {
  Houndfish: 0.2, Sailfish: 0.45, "Yellowfin Barracuda": 0.6, "Great Barracuda": 0.65, "Narrow-barred Spanish Mackerel": 0.75,
  "Spotted Mackerel": 0.8, Oilfish: 0.8, Queenfish: 0.8, Cobia: 0.8, "Mahi-Mahi": 0.85, "Rainbow Runner": 0.95,
  "Hardtail Scad": 1, "Yellowtail Scad": 1.1, "Bigeye Trevally": 1.3, "Fourfinger Threadfin": 1.1, "Golden Trevally": 1.6, "Giant Trevally": 1.7,
  "Longfin Trevally": 1.7, "Crescent Grunter": 1.6, "Golden Snapper": 1.5, "Red Snapper": 1.6, "Eightbar Grouper": 1.6, "Giant Grouper": 1.8,
  "Longtail Tuna": 1.4, "Mackerel Tuna": 1.45, "Yellowfin Tuna": 1.7, "Bigeye Tuna": 1.8, "Skipjack Tuna": 1.6, Wahoo: 0.6,
  "Diamond Trevally": 1.4, "Bluefin Trevally": 1.6, "Mangrove Jack": 1.5, "Red Emperor": 1.8, "Longnose Emperor": 1.25, "Blue-lined Snapper": 1.4,
  "Pearl Perch": 1.7, "Rusty Jobfish": 1.05, "Painted Sweetlips": 1.4, "Starry Triggerfish": 1.9, Lizardfish: 0.75, Squirrelfish: 1.8,
  "Blacktip Reef Shark": 0.6,
};
/** How many of something to draw, so a wide scene is as full as a tall one. */
const fill = (n: number, W: number, H: number) => Math.round((n * W) / unitOf(W, H));

// --- LIGHT ---------------------------------------------------------------------------
interface SkyStop { h: number; top: RGB; hor: RGB; sea: RGB; sun: RGB; light: number }
const SKY: SkyStop[] = [
  { h: 0.0, top: [6, 10, 20], hor: [14, 26, 42], sea: [7, 22, 32], sun: [70, 90, 120], light: 0.1 },
  { h: 5.0, top: [10, 20, 42], hor: [46, 54, 86], sea: [10, 28, 44], sun: [120, 130, 160], light: 0.18 },
  { h: 6.4, top: [36, 70, 116], hor: [233, 150, 96], sea: [26, 72, 92], sun: [255, 214, 170], light: 0.55 },
  { h: 8.0, top: [26, 104, 170], hor: [150, 200, 214], sea: [16, 116, 146], sun: [255, 240, 214], light: 0.86 },
  { h: 12.0, top: [30, 120, 190], hor: [168, 214, 226], sea: [16, 130, 160], sun: [255, 250, 236], light: 1.0 },
  { h: 16.0, top: [40, 116, 172], hor: [206, 200, 172], sea: [18, 112, 138], sun: [255, 238, 200], light: 0.86 },
  { h: 17.6, top: [54, 86, 140], hor: [246, 160, 88], sea: [34, 90, 112], sun: [255, 196, 132], light: 0.6 },
  { h: 18.8, top: [52, 48, 96], hor: [250, 108, 66], sea: [36, 60, 86], sun: [255, 150, 96], light: 0.4 },
  { h: 19.7, top: [26, 30, 66], hor: [126, 72, 112], sea: [20, 38, 62], sun: [150, 110, 150], light: 0.22 },
  { h: 21.0, top: [10, 16, 36], hor: [30, 34, 64], sea: [11, 26, 40], sun: [90, 100, 130], light: 0.12 },
  { h: 24.0, top: [6, 10, 20], hor: [14, 26, 42], sea: [7, 22, 32], sun: [70, 90, 120], light: 0.1 },
];

function paletteAt(h: number): SkyStop {
  let i = 0;
  while (i < SKY.length - 2 && h > SKY[i + 1].h) i++;
  const a = SKY[i], b = SKY[i + 1];
  const t = clamp((h - a.h) / (b.h - a.h), 0, 1);
  return { h, top: mix(a.top, b.top, t), hor: mix(a.hor, b.hor, t), sea: mix(a.sea, b.sea, t), sun: mix(a.sun, b.sun, t), light: lerp(a.light, b.light, t) };
}

/** Sun by day, moon by night, both on the same arc. y is height above the horizon. */
function celestialAt(h: number) {
  const RISE = 6.2, SET = 19.0;
  const isMoon = h < RISE || h > SET;
  const f = isMoon ? wrap(h - SET, 24) / (RISE + 24 - SET) : (h - RISE) / (SET - RISE);
  return { x: 0.1 + 0.8 * f, up: Math.sin(Math.PI * f) * (isMoon ? 0.2 : 0.24), isMoon };
}

let WATER: Place["look"]["water"] = []; // the current spot's, set at the start of each frame
function waterAt(d: number, pal: SkyStop): RGB {
  let i = 0;
  while (i < WATER.length - 2 && d > WATER[i + 1].d) i++;
  const a = WATER[i], b = WATER[i + 1];
  const day = mix(a.c, b.c, clamp((d - a.d) / (b.d - a.d), 0, 1));
  const tinted = mix(day, pal.sea, 0.35 * clamp(1 - d / 60, 0, 1));
  const lit = 0.45 + 0.55 * pal.light; // nights stay moonlit, never too dark to play
  return [tinted[0] * lit, tinted[1] * lit, tinted[2] * (lit * 0.9 + 0.1)];
}

// --- FISH SPRITES --------------------------------------------------------------------
interface Sprite { art: HTMLCanvasElement; shade: HTMLCanvasElement; rim: HTMLCanvasElement; w: number; h: number; mouthY: number; blend: HTMLCanvasElement; blendAt: number }
const sprites = new Map<string, Sprite | null>();

function newCanvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

function tinted(src: HTMLCanvasElement, colour: string) {
  const c = newCanvas(src.width, src.height);
  const g = c.getContext("2d")!;
  g.drawImage(src, 0, 0);
  g.globalCompositeOperation = "source-in";
  g.fillStyle = colour;
  g.fillRect(0, 0, c.width, c.height);
  return c;
}

/**
 * Light and shadow for a flat picture, as if it were a rounded body lit from above. The
 * outline is blurred into a height map (thick in the middle, thin at the fins), and each
 * point is lit by the way that surface faces. Worked out once per species, at 1/3 size.
 */
function volumeOf(art: HTMLCanvasElement) {
  const Q = 3, w = Math.ceil(art.width / Q), h = Math.ceil(art.height / Q);
  const c = newCanvas(w, h);
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.drawImage(art, 0, 0, w, h);
  const data = g.getImageData(0, 0, w, h);
  const mask = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) mask[i] = data.data[i * 4 + 3] / 255;

  const R = Math.max(3, Math.round(h * 0.11));
  let a = mask, b = new Float32Array(w * h);
  const blur = (n: number, lines: number, step: number, jump: number) => {
    for (let l = 0; l < lines; l++) {
      let sum = 0;
      const at = (i: number) => (i < 0 || i >= n ? 0 : a[l * jump + i * step]);
      for (let i = -R; i <= R; i++) sum += at(i);
      for (let i = 0; i < n; i++) {
        b[l * jump + i * step] = sum / (2 * R + 1);
        sum += at(i + R + 1) - at(i - R);
      }
    }
    const t = a === mask ? new Float32Array(w * h) : a;
    a = b;
    b = t;
  };
  for (let k = 0; k < 2; k++) { blur(w, h, 1, w); blur(h, w, w, 1); }

  const high = (x: number, y: number) => Math.sqrt(clamp((a[clamp(y, 0, h - 1) * w + clamp(x, 0, w - 1)] - 0.2) / 0.8, 0, 1)) * R * 1.9;
  const L = [-0.3, -0.76, 0.58]; // from above, a little ahead of the fish
  const half = [-0.17, -0.43, 0.89]; // halfway between the light and the viewer
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const nx = (high(x - 1, y) - high(x + 1, y)) / 2, ny = (high(x, y - 1) - high(x, y + 1)) / 2;
    const len = Math.hypot(nx, ny, 1);
    const lit = (nx * L[0] + ny * L[1] + L[2]) / len - L[2];
    const shine = Math.pow(Math.max(0, (nx * half[0] + ny * half[1] + half[2]) / len), 40) * 0.3;
    const light = Math.max(0, lit) * 0.5 + (lit > -0.05 ? shine : 0);
    const dark = Math.max(0, -lit) * 0.72;
    const o = (y * w + x) * 4, on = light > dark;
    data.data[o] = on ? 255 : 3;
    data.data[o + 1] = on ? 255 : 14;
    data.data[o + 2] = on ? 250 : 30;
    data.data[o + 3] = clamp(on ? light : dark, 0, 0.8) * 255;
  }
  g.putImageData(data, 0, 0);
  return c;
}

function shadeWith(target: HTMLCanvasElement, volume: HTMLCanvasElement, strength: number) {
  const g = target.getContext("2d")!;
  g.save();
  g.globalCompositeOperation = "source-atop";
  g.globalAlpha = strength;
  g.imageSmoothingQuality = "high";
  g.drawImage(volume, 0, 0, target.width, target.height);
  g.restore();
  return target;
}

/**
 * Lifts the fish off its plain background: flood-fills the background inwards from the
 * edges, then keeps only the biggest shape left, which also drops the small web address.
 */
function cutOut(img: HTMLImageElement): Sprite | null {
  const w = img.naturalWidth, h = img.naturalHeight;
  const c = newCanvas(w, h);
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.drawImage(img, 0, 0);
  const data = g.getImageData(0, 0, w, h);
  const px = data.data;
  const bg = [px[0], px[1], px[2]];
  const isBg = (p: number) =>
    Math.abs(px[p * 4] - bg[0]) + Math.abs(px[p * 4 + 1] - bg[1]) + Math.abs(px[p * 4 + 2] - bg[2]) < 54;

  // 0 = unvisited, 1 = background, 2+ = a separate shape
  const label = new Uint16Array(w * h);
  const stack: number[] = [];
  const fill = (start: number, id: number, match: (p: number) => boolean) => {
    let size = 0;
    label[start] = id;
    stack.push(start);
    while (stack.length) {
      const p = stack.pop()!;
      size++;
      const x = p % w;
      const visit = (q: number) => { if (!label[q] && match(q)) { label[q] = id; stack.push(q); } };
      if (x > 0) visit(p - 1);
      if (x < w - 1) visit(p + 1);
      if (p >= w) visit(p - w);
      if (p < w * (h - 1)) visit(p + w);
    }
    return size;
  };
  for (let x = 0; x < w; x++) for (const p of [x, w * (h - 1) + x]) if (!label[p] && isBg(p)) fill(p, 1, isBg);
  for (let y = 0; y < h; y++) for (const p of [y * w, y * w + w - 1]) if (!label[p] && isBg(p)) fill(p, 1, isBg);

  let best = 0, bestSize = 0, next = 2;
  for (let p = 0; p < w * h && next < 65000; p++) {
    if (label[p]) continue;
    const size = fill(p, next, () => true);
    if (size > bestSize) { bestSize = size; best = next; }
    next++;
  }
  // Nothing fish-sized, or the background never cleared: use the drawn shape instead.
  if (bestSize < w * h * 0.03 || bestSize > w * h * 0.8) return null;

  let x0 = w, x1 = 0, y0 = h, y1 = 0;
  for (let p = 0; p < w * h; p++) {
    const x = p % w, y = (p / w) | 0;
    if (label[p] !== best) { px[p * 4 + 3] = 0; continue; }
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
    // Soften the outline so no white fringe shows against dark water.
    const edge = +(label[p - 1] !== best) + +(label[p + 1] !== best) + +(label[p - w] !== best) + +(label[p + w] !== best);
    if (edge) px[p * 4 + 3] = edge > 1 ? 70 : 150;
  }
  g.putImageData(data, 0, 0);

  const sw = x1 - x0 + 1, sh = y1 - y0 + 1;
  // The art always faces left, so the mouth is the height of its leftmost few columns.
  let sum = 0, n = 0;
  for (let y = y0; y <= y1; y++) for (let x = x0; x < x0 + 5; x++) if (label[y * w + x] === best) { sum += y - y0; n++; }
  const art = newCanvas(sw, sh);
  art.getContext("2d")!.drawImage(c, x0, y0, sw, sh, 0, 0, sw, sh);
  const volume = volumeOf(art);
  const shade = shadeWith(tinted(art, "#062033"), volume, 0.4);
  const rim = tinted(art, "#7fe3f0");
  shadeWith(art, volume, 1);
  return { art, shade, rim, w: sw, h: sh, mouthY: n ? sum / n / sh : 0.5, blend: newCanvas(sw, sh), blendAt: -1 };
}

/** Dark shape and artwork mixed into one picture, so the swimming slices can overlap cleanly. */
function blended(sp: Sprite, reveal: number) {
  if (reveal >= 1) return sp.art;
  if (reveal <= 0) return sp.shade;
  const step = Math.round(reveal * 40) / 40;
  if (sp.blendAt !== step) {
    const g = sp.blend.getContext("2d")!;
    g.globalCompositeOperation = "copy";
    g.globalAlpha = 1;
    g.drawImage(sp.shade, 0, 0);
    g.globalCompositeOperation = "source-atop";
    g.globalAlpha = step;
    g.drawImage(sp.art, 0, 0);
    sp.blendAt = step;
  }
  return sp.blend;
}

/** The species' cut-out, or null while it loads (or if it can't be loaded). */
function spriteFor(name: string): Sprite | null {
  const known = sprites.get(name);
  if (known !== undefined) return known;
  sprites.set(name, null);
  const url = fishImageUrl(name);
  if (url) {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => { try { sprites.set(name, cutOut(img)); } catch { /* keep the drawn shape */ } };
    img.src = url;
  }
  return null;
}

export interface FishCutout { art: HTMLCanvasElement; shade: HTMLCanvasElement }
const cutouts = new Map<string, Promise<FishCutout | null>>();
let cutQueue: Promise<unknown> = Promise.resolve();

/**
 * The species' picture without its background, and the same shape as a dark silhouette, for
 * the menus. Fish are cut one at a time with a pause between, so a page of them doesn't
 * freeze the screen. Null when there is no picture, or it couldn't be cut out.
 */
export function fishCutout(name: string): Promise<FishCutout | null> {
  const known = cutouts.get(name);
  if (known) return known;
  const url = fishImageUrl(name)?.replace("w_720", "w_480");
  if (!url) return Promise.resolve(null);
  const made = new Promise<HTMLImageElement>((done, fail) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => done(img);
    img.onerror = fail;
    img.src = url;
  })
    .then((img) => {
      const cut = cutQueue.then(() => new Promise((r) => setTimeout(r, 0))).then(() => cutOut(img));
      cutQueue = cut.catch(() => null);
      return cut;
    })
    .catch(() => {
      cutouts.delete(name); // a dropped connection: try again next time
      return null;
    });
  cutouts.set(name, made);
  return made;
}

let stage: HTMLCanvasElement | null = null; // where a fish is bent and lit before it's drawn
let genericFish: Path2D | null = null;
/** A plain fish, one unit long, facing left with its mouth at the origin. */
function genericPath() {
  genericFish ??= new Path2D(
    "M0 0C.12 -.13 .32 -.2 .52 -.14L.6 -.19L.64 -.1C.72 -.06 .78 -.03 .84 -.02L1 -.17L.94 0L1 .17L.84 .02C.76 .05 .68 .09 .6 .11L.55 .18L.48 .13C.3 .17 .12 .12 0 0Z",
  );
  return genericFish;
}

// --- BACKGROUND FISH -------------------------------------------------------------------
/**
 * Dark outlines for the fish passing in the distance: the kinds that live at the spot, but
 * never which species. Like genericPath, each is one unit long and faces left, mouth at the
 * origin. `size` is a fraction of the scene unit, `deep` the depth in metres they stop at.
 */
interface Shape { d: string; size: number; count: number; deep: number; low?: boolean; path?: Path2D }
const SHAPES = {
  scad: { d: "M0 0C.12 -.13 .32 -.2 .52 -.14L.6 -.19L.64 -.1C.72 -.06 .78 -.03 .84 -.02L1 -.17L.94 0L1 .17L.84 .02C.76 .05 .68 .09 .6 .11L.55 .18L.48 .13C.3 .17 .12 .12 0 0Z", size: 0.024, count: 14, deep: 90 },
  tuna: { d: "M0 0C.1 -.1 .28 -.145 .45 -.13L.5 -.2L.56 -.115L.62 -.2L.66 -.09C.76 -.05 .82 -.025 .88 -.018L1 -.19L.935 0L1 .19L.88 .018C.8 .04 .74 .06 .66 .085L.64 .19L.57 .11C.4 .15 .15 .12 0 0Z", size: 0.085, count: 4, deep: 250 },
  trevally: { d: "M0 .02C.03 -.1 .12 -.2 .3 -.215C.36 -.22 .42 -.21 .46 -.2L.55 -.34L.58 -.17C.7 -.1 .78 -.05 .86 -.02L1 -.21L.93 0L1 .21L.86 .02C.78 .06 .7 .1 .58 .155L.55 .3L.46 .19C.3 .22 .1 .16 0 .02Z", size: 0.062, count: 6, deep: 190 },
  mackerel: { d: "M0 0C.12 -.06 .28 -.09 .42 -.085L.5 -.13L.56 -.085L.62 -.14L.65 -.07C.76 -.045 .84 -.02 .9 -.012L1 -.15L.945 0L1 .15L.9 .012C.84 .025 .76 .045 .66 .065L.63 .13L.57 .08C.4 .1 .15 .08 0 0Z", size: 0.08, count: 5, deep: 110 },
  barracuda: { d: "M0 -.005L.2 -.045C.3 -.055 .38 -.055 .42 -.055L.46 -.11L.5 -.055L.7 -.05L.74 -.11L.78 -.04L.89 -.02L1 -.12L.95 0L1 .12L.89 .02L.79 .04L.75 .1L.71 .05C.5 .065 .3 .065 .18 .045L0 .02Z", size: 0.095, count: 6, deep: 100 },
  snapper: { d: "M0 .04C.06 -.06 .16 -.15 .28 -.17L.34 -.25L.4 -.225L.46 -.24L.54 -.2L.66 -.2L.7 -.1C.76 -.06 .8 -.05 .85 -.045L1 -.17L.95 0L1 .17L.85 .045C.78 .06 .74 .08 .7 .1L.66 .19L.57 .145C.5 .165 .44 .17 .38 .17L.36 .27L.28 .165C.16 .15 .06 .11 0 .04Z", size: 0.048, count: 7, deep: 300 },
  grouper: { d: "M0 .03C.08 -.08 .2 -.15 .32 -.16L.38 -.22L.5 -.19L.64 -.21L.72 -.1L.82 -.07C.9 -.14 .98 -.12 1 0C.98 .12 .9 .14 .82 .07L.73 .1L.66 .19L.57 .15C.5 .18 .44 .18 .38 .175L.34 .27L.27 .165C.15 .16 .05 .11 0 .03Z", size: 0.1, count: 1, deep: 300, low: true },
  shark: { d: "M0 -.01C.1 -.06 .22 -.085 .34 -.085L.44 -.21L.47 -.075C.58 -.06 .66 -.045 .7 -.04L.74 -.085L.765 -.03L.84 -.02L1 -.19L.92 .01L.96 .08L.84 .02L.72 .035L.7 .075L.66 .04C.55 .05 .45 .06 .38 .065L.42 .2L.28 .065C.16 .06 .06 .04 0 -.01Z", size: 0.17, count: 1, deep: 75 },
  sail: { d: "M0 0L.24 -.025C.28 -.05 .3 -.06 .33 -.065L.36 -.24C.45 -.3 .6 -.25 .68 -.06C.78 -.035 .84 -.02 .89 -.012L1 -.17L.94 0L1 .17L.89 .012C.8 .035 .72 .05 .66 .055L.64 .1L.6 .06C.5 .075 .42 .075 .38 .07L.42 .2L.34 .065C.3 .05 .27 .035 .24 .015Z", size: 0.18, count: 1, deep: 100 },
  mahi: { d: "M0 .05C0 -.06 .03 -.14 .1 -.17L.14 -.24C.3 -.26 .5 -.2 .74 -.1L.78 -.045L.88 -.02L1 -.2L.93 0L1 .2L.88 .02L.76 .04L.72 .09C.5 .12 .25 .13 .12 .12C.05 .11 0 .1 0 .05Z", size: 0.085, count: 3, deep: 85 },
  trigger: { d: "M0 .02C.1 -.1 .22 -.19 .34 -.22L.37 -.34L.42 -.22L.56 -.2L.64 -.33L.76 -.09L.85 -.05L1 -.17L.95 0L1 .17L.85 .05L.77 .1L.66 .34L.55 .2C.4 .25 .15 .17 0 .02Z", size: 0.045, count: 4, deep: 150, low: true },
} satisfies Record<string, Shape>;
type Kind = keyof typeof SHAPES;
/** Which outline each species has; the reef fish not listed are all "snapper". */
const KIND: Record<string, Kind> = {
  Kembong: "scad", "Hardtail Scad": "scad", "Yellowtail Scad": "scad",
  "Dogtooth Tuna": "tuna", "Longtail Tuna": "tuna", "Mackerel Tuna": "tuna", "Yellowfin Tuna": "tuna", "Bigeye Tuna": "tuna", "Skipjack Tuna": "tuna",
  "Giant Trevally": "trevally", "Bigeye Trevally": "trevally", "Golden Trevally": "trevally", "Longfin Trevally": "trevally", "Diamond Trevally": "trevally",
  "Bluefin Trevally": "trevally", Amberjack: "trevally", "Almaco Jack": "trevally",
  "Narrow-barred Spanish Mackerel": "mackerel", "Spotted Mackerel": "mackerel", Wahoo: "mackerel", "Rainbow Runner": "mackerel", Queenfish: "mackerel", Cobia: "mackerel", Oilfish: "mackerel",
  "Great Barracuda": "barracuda", "Yellowfin Barracuda": "barracuda", Houndfish: "barracuda",
  "Common Grouper": "grouper", "Giant Grouper": "grouper", "Eightbar Grouper": "grouper", "Coral Trout": "grouper",
  "Blacktip Reef Shark": "shark", Sailfish: "sail", "Mahi-Mahi": "mahi", "Starry Triggerfish": "trigger",
};
const kindsAt = new Map<string, Kind[]>();
function kindsFor(place: Place) {
  let kinds = kindsAt.get(place.id);
  if (!kinds) kindsAt.set(place.id, (kinds = [...new Set(Object.keys(place.fish).map((n) => KIND[n] ?? "snapper"))].sort()));
  return kinds;
}

// --- REEF --------------------------------------------------------------------------------
const CORAL: RGB[] = [[206, 116, 122], [214, 144, 92], [200, 174, 106], [146, 116, 172], [96, 158, 164], [184, 92, 82], [188, 170, 140]];
type Coral = "staghorn" | "table" | "brain" | "tubes" | "fingers" | "plates";
const CORALS: Coral[] = ["staghorn", "table", "brain", "fingers", "plates", "tubes"];
const LOW_CORALS: Coral[] = ["brain", "fingers", "brain", "plates"]; // small heads, for a mostly sandy bed

/** One coral growing up from (x, y), about s tall, lit from above. */
function drawCoral(c: CanvasRenderingContext2D, kind: Coral, x: number, y: number, s: number, col: RGB, seed: number) {
  const light = mix(col, WHITE, 0.28), dark = mix(col, [3, 12, 24], 0.55);
  const shade = (top: number, bottom: number) => {
    const g = c.createLinearGradient(0, top, 0, bottom);
    g.addColorStop(0, css(light));
    g.addColorStop(0.35, css(col));
    g.addColorStop(1, css(dark));
    return g;
  };
  c.save();
  c.translate(x, y);
  c.lineCap = c.lineJoin = "round";
  if (kind === "staghorn") {
    // Stubby antlers: thick, forked and stiff.
    const limb = (x0: number, y0: number, a: number, len: number, w: number, depth: number, i: number) => {
      const x1 = x0 + Math.sin(a) * len, y1 = y0 - Math.cos(a) * len;
      c.lineWidth = w;
      c.beginPath();
      c.moveTo(x0, y0);
      c.lineTo(x1, y1);
      c.stroke();
      if (depth) for (const k of [-1, 1]) limb(x1, y1, a + k * (0.32 + 0.3 * rnd(i + k)), len * 0.72, w * 0.76, depth - 1, i * 2 + k + 3);
    };
    for (const [dx, tint] of [[0, css(dark)], [-s * 0.018, shade(-s, 0)]] as const) { // shadow, then the limb
      c.strokeStyle = tint;
      for (let k = -2; k <= 2; k++) limb(k * s * 0.09 + dx, s * 0.04 + dx, k * 0.36 + (rnd(seed + k) - 0.5) * 0.2, s * 0.36, s * 0.1, 2, seed + k * 7);
    }
  } else if (kind === "table") {
    const w = s * 1.05, top = -s * 0.52;
    c.fillStyle = css(dark);
    c.beginPath(); // stalk, spreading into the underside
    c.moveTo(-s * 0.16, s * 0.05);
    c.quadraticCurveTo(-s * 0.1, top * 0.6, -w * 0.86, top);
    c.lineTo(w * 0.86, top);
    c.quadraticCurveTo(s * 0.1, top * 0.6, s * 0.16, s * 0.05);
    c.fill();
    c.fillStyle = shade(top - s * 0.14, top + s * 0.12);
    c.beginPath();
    c.ellipse(0, top, w, s * 0.11, 0, 0, TAU);
    c.fill();
    c.strokeStyle = css(light, 0.6);
    c.lineWidth = s * 0.035;
    c.beginPath(); // knobbly growing edge
    for (let k = 0; k <= 18; k++) {
      const a = Math.PI + (Math.PI * k) / 18;
      c.moveTo(Math.cos(a) * w * 0.94, top + Math.sin(a) * s * 0.09);
      c.lineTo(Math.cos(a) * w * 0.95, top + Math.sin(a) * s * 0.09 - s * (0.03 + 0.04 * rnd(seed + k)));
    }
    c.stroke();
  } else if (kind === "brain") {
    const w = s * 0.62, h = s * 0.58;
    c.beginPath();
    c.ellipse(0, s * 0.04, w, h, 0, Math.PI, TAU);
    c.closePath();
    c.fillStyle = shade(-h, s * 0.04);
    c.fill();
    c.clip();
    c.strokeStyle = css(dark, 0.55);
    c.lineWidth = s * 0.028;
    for (let r = 1; r < 7; r++) { // winding grooves over the dome
      c.beginPath();
      for (let k = 0; k <= 26; k++) {
        const a = Math.PI + (Math.PI * k) / 26, q = r / 7 + 0.035 * Math.sin(k * 1.7 + r * 2 + seed);
        c.lineTo(Math.cos(a) * w * q, s * 0.04 + Math.sin(a) * h * q);
      }
      c.stroke();
    }
  } else if (kind === "tubes") {
    for (const k of [-2, 2, -1, 1, 0]) { // the outer ones stand behind
      const h = s * (0.86 - Math.abs(k) * 0.17 + 0.16 * rnd(seed + k)), w = s * 0.095;
      c.save();
      c.translate(k * s * 0.15, s * 0.05);
      c.rotate(k * 0.13);
      c.fillStyle = shade(-h, 0);
      c.beginPath();
      c.moveTo(-w * 0.75, 0);
      c.lineTo(-w, -h);
      c.lineTo(w, -h);
      c.lineTo(w * 0.75, 0);
      c.fill();
      c.fillStyle = css(light);
      c.beginPath();
      c.ellipse(0, -h, w, w * 0.42, 0, 0, TAU);
      c.fill();
      c.fillStyle = css(dark);
      c.beginPath();
      c.ellipse(0, -h, w * 0.66, w * 0.25, 0, 0, TAU);
      c.fill();
      c.restore();
    }
  } else if (kind === "fingers") {
    for (const k of [-3, 3, -2, 2, -1, 1, 0]) {
      const h = s * (0.7 - Math.abs(k) * 0.12 + 0.16 * rnd(seed + k));
      const bx = k * s * 0.13, tx = bx * 1.35;
      c.lineWidth = s * 0.15;
      c.strokeStyle = css(dark);
      c.beginPath();
      c.moveTo(bx, 0);
      c.lineTo(tx, -h);
      c.stroke();
      c.lineWidth = s * 0.115;
      c.strokeStyle = shade(-h, s * 0.05);
      c.beginPath();
      c.moveTo(bx - s * 0.008, 0);
      c.lineTo(tx - s * 0.008, -h);
      c.stroke();
    }
  } else {
    for (let k = 0; k < 4; k++) { // shelves stacked up the rock, widest at the bottom
      const top = -s * (0.1 + k * 0.15), w = s * (0.72 - k * 0.13), off = (rnd(seed + k) - 0.5) * s * 0.22;
      c.fillStyle = css(dark);
      c.beginPath();
      c.ellipse(off, top + s * 0.035, w, s * 0.1, 0, 0, Math.PI);
      c.fill();
      c.fillStyle = shade(top - s * 0.08, top + s * 0.1);
      c.beginPath();
      c.ellipse(off, top, w, s * 0.065, (rnd(seed + k + 9) - 0.5) * 0.12, 0, TAU);
      c.fill();
    }
  }
  c.restore();
}

const REEF_UP = 0.2, REEF_DOWN = 0.37; // how far the picture reaches above and below the bed line, in canvas heights
let reef: { key: string; art: HTMLCanvasElement } | null = null;
/** The whole seabed as one picture. Coral doesn't move, so it is drawn once and kept. */
function reefFor(place: Place, W: number, H: number, scale: number, pal: SkyStop) {
  const key = [place.id, W, H, scale, Math.round(pal.light * 16)].join();
  if (reef?.key === key) return reef.art;
  const art = newCanvas(Math.ceil((W + 24) * scale), Math.ceil(H * (REEF_UP + REEF_DOWN) * scale));
  const c = art.getContext("2d")!;
  c.scale(scale, scale);
  c.translate(12, H * REEF_UP); // y = 0 is the bed line; 12 px spare each side for the shake
  const U = unitOf(W, H);
  const { rock: rocky, reef: cover } = place.look;
  const water = waterAt(place.depth, pal);
  const lit = 0.55 + 0.45 * pal.light;
  const sandy = cover < 0.5;
  const bed = place.look.bed.map((hex) => { // darker at night, like the water over it
    const n = parseInt(hex.slice(1), 16), k = 0.35 + 0.65 * pal.light;
    return css([(n >> 16) * k, ((n >> 8) & 255) * k, (n & 255) * k]);
  });
  const own = [...place.id].reduce((n, ch) => n + ch.charCodeAt(0), 0) * 1.37; // each spot grows its own reef
  /** Height of the ground at x. Layer 0 is the far ridge, 1 the near one. */
  const ground = (x: number, l: number) => {
    const t = x / U;
    const lump = rocky * (Math.pow(Math.abs(Math.sin(t * 7 + l * 1.3)), 2) * 0.05 + Math.abs(Math.sin(t * 19 + l)) * 0.014) + (1 - rocky) * 0.006 * Math.sin(t * 4 + l);
    return (l ? 0.045 - lump * 0.7 : -lump - 0.01) * H;
  };
  const land = (l: number) => {
    c.fillStyle = bed[l];
    c.beginPath();
    c.moveTo(-12, H);
    for (let x = -12; x <= W + 12; x += U / 60) c.lineTo(x, ground(x, l));
    c.lineTo(W + 12, ground(W + 12, l));
    c.lineTo(W + 12, H);
    c.fill();
  };
  // Rows of coral from the far ridge to the front, each nearer, bigger and clearer.
  const row = (n: number, size: number, haze: number, seed: number, base: (x: number) => number, clear: number) => {
    const count = Math.round((n * W) / U);
    for (let i = 0; i < count; i++) {
      const r = own + seed + i * 3;
      if (rnd(r) > cover) continue;
      const x = ((i + 0.15 + 0.7 * rnd(r + 1)) / count) * W;
      if (Math.abs(x - W / 2) < clear * U) continue; // open ground behind the jig
      const s = U * size * (0.65 + 0.7 * rnd(r + 2)) * (sandy ? 0.7 : 1);
      const fade = clamp(haze + (0.3 * place.depth) / 300, 0, 0.86);
      const hue = mix(CORAL[Math.floor(rnd(r * 7 + 5) * CORAL.length)], [20, 60, 84], 0.16);
      const col = mix([hue[0] * lit, hue[1] * lit, hue[2] * lit], water, fade);
      const kinds = sandy ? LOW_CORALS : CORALS;
      const foot = base(x);
      const half = s * (0.75 + 0.3 * rnd(r + 6)), stone = mix(mix(col, [58, 78, 82], 0.8), water, 0.25);
      const rock = c.createLinearGradient(0, foot - s * 0.12, 0, foot + s * 0.22); // the rock it grows on
      rock.addColorStop(0, css(mix(stone, [4, 14, 24], 0.25)));
      rock.addColorStop(1, css(mix(stone, [4, 14, 24], 0.75)));
      c.fillStyle = rock;
      c.beginPath();
      c.moveTo(x - half, foot + s * 0.2);
      for (let k = 1; k < 8; k++) c.lineTo(x - half + (half * k) / 4, foot + s * (0.2 - Math.sin((Math.PI * k) / 8) * (0.2 + 0.12 * rnd(r + k + 30))));
      c.lineTo(x + half, foot + s * 0.2);
      c.quadraticCurveTo(x, foot + s * 0.27, x - half, foot + s * 0.2);
      c.fill();
      drawCoral(c, kinds[Math.floor(rnd(r * 5 + 3) * kinds.length)], x, foot + s * 0.05, s, col, r);
    }
  };
  land(0);
  row(13, 0.075, 0.7, 100, (x) => ground(x, 0), 0.05);
  land(1);
  if (sandy) { // ripples in the open sand
    c.strokeStyle = bed[0];
    c.lineWidth = 1.5;
    for (let i = 0; i < Math.round((34 * W) / U); i++) {
      const x = rnd(own + i) * W, y = H * (0.07 + 0.24 * rnd(own + i + 50)), w = U * (0.05 + 0.1 * rnd(own + i + 90)) * (0.6 + (3 * y) / H);
      c.globalAlpha = 0.35 + 0.3 * rnd(own + i + 20);
      c.beginPath();
      c.moveTo(x - w, y);
      c.bezierCurveTo(x - w * 0.4, y - H * 0.006, x + w * 0.3, y + H * 0.006, x + w, y - H * 0.001);
      c.stroke();
    }
    c.globalAlpha = 1;
  }
  row(12, 0.105, 0.5, 300, (x) => ground(x, 1), 0.07);
  row(9, 0.135, 0.42, 500, (x) => ground(x, 1) + H * (0.07 + 0.03 * rnd(x)), 0);
  row(7, 0.17, 0.36, 700, (x) => H * (0.2 + 0.03 * rnd(x)), 0);
  row(6, 0.2, 0.4, 900, (x) => H * (0.31 + 0.03 * rnd(x)), 0);
  // The front falls into shadow, so the buttons over it stay easy to read.
  const dim = c.createLinearGradient(0, H * 0.08, 0, H * 0.34);
  dim.addColorStop(0, css([2, 10, 18], 0));
  dim.addColorStop(1, css([2, 10, 18], 0.72));
  c.globalCompositeOperation = "source-atop";
  c.fillStyle = dim;
  c.fillRect(-12, H * 0.08, W + 24, H);
  reef = { key, art };
  return art;
}

// --- THE SCENE -----------------------------------------------------------------------
interface Bubble { x: number; y: number; r: number; vx: number; vy: number; life: number; drop: boolean }

const COVER_FISH = ["Giant Trevally", "Sailfish", "Dogtooth Tuna", "Mahi-Mahi"];

export function createScene() {
  let mode: SceneMode | null = null;
  let modeT = 0; // seconds in this mode
  let clock = 0; // animation seconds; stays at 0 with reduced motion
  let drift = 0; // how far the current has carried the plankton, px
  let shake = 0;
  let load = 0; // rod bend, 0-1
  let tipX = 0.5;
  let facing = 1; // 1 = facing left, -1 = facing right
  let pitch = 0; // nose up is positive, radians
  let lastFishX = 0;
  let lift = 0;
  let flutter = 0; // 0 = hanging straight, 1 = falling with its full action
  let flutterT = 0; // seconds since the last release
  let fresh = true; // a first drop, not yet jigged
  let liftSide = 1; // which way this lift darts; the next goes the other way
  let dart = 0; // how far aside the lift has carried the jig
  let fallSide = 1; // which way the fall sets off
  let trail: { x: number; y: number; at: number }[] = []; // fizz left behind, y from the waterline
  let wasLifting = false;
  let assist = 0.3; // angle of the assist hook, which trails behind the jig
  let hookSide = -1; // which way the hook opens; eased, so it swings round
  let hang = 1; // 1 = jig held above the water, 0 = in it
  let restY = 0; // rod tip height while the camera is at the surface
  let lostY = 0; // where the line parted
  let wasRunning = false;
  let mouth = { x: 0, y: 0 };
  let bubbles: Bubble[] = [];

  function burst(x: number, y: number, n: number, power: number, drop = false) {
    for (let i = 0; i < n && bubbles.length < 160; i++) {
      const a = drop ? -Math.PI / 2 + (Math.random() - 0.5) * 1.7 : Math.random() * TAU;
      const v = power * (0.3 + Math.random() * 0.7);
      bubbles.push({ x, y, r: 1 + Math.random() * 3, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, drop });
    }
  }

  function drawSky(g: CanvasRenderingContext2D, f: SceneFrame, pal: SkyStop, horizonY: number) {
    const { W, H } = f;
    const top = horizonY - H * HORIZON;
    const sky = g.createLinearGradient(0, top, 0, horizonY);
    sky.addColorStop(0, css(pal.top));
    sky.addColorStop(0.65, css(mix(pal.top, pal.hor, 0.55)));
    sky.addColorStop(1, css(pal.hor));
    g.fillStyle = sky;
    g.fillRect(0, 0, W, horizonY + 1);

    if (pal.light < 0.3) {
      const a = (0.3 - pal.light) / 0.3;
      for (let i = 0; i < fill(60, W, H); i++) {
        const s = 0.7 + rnd(i + 90) * 1.3;
        g.fillStyle = css([230, 240, 255], a * (0.35 + 0.45 * Math.abs(Math.sin(clock * 0.9 + i))));
        g.fillRect(rnd(i) * W, top + rnd(i + 40) * H * HORIZON * 0.9, s, s);
      }
    }

    const cel = celestialAt(f.hour);
    const cx = cel.x * W, cy = horizonY - cel.up * H;
    const glowR = H * (cel.isMoon ? 0.14 : 0.26);
    const glow = g.createRadialGradient(cx, cy, 0, cx, cy, glowR);
    glow.addColorStop(0, css(pal.sun, 0.75 * clamp(pal.light + 0.3, 0, 1)));
    glow.addColorStop(0.35, css(pal.sun, 0.22));
    glow.addColorStop(1, css(pal.sun, 0));
    g.fillStyle = glow;
    g.fillRect(cx - glowR, cy - glowR, glowR * 2, Math.min(glowR * 2, horizonY - cy + glowR));
    g.fillStyle = cel.isMoon ? "rgba(222,230,244,.95)" : css(mix(pal.sun, WHITE, 0.4));
    g.beginPath();
    g.arc(cx, cy, H * (cel.isMoon ? 0.017 : 0.024), 0, TAU);
    g.fill();

    // Clouds: overlapping puffs with a flat, shaded base.
    for (let i = 0; i < 4; i++) {
      const size = unitOf(W, H) * (0.09 + 0.05 * rnd(i + 7));
      const x = wrap(rnd(i + 3) * W * 1.6 + clock * (2 + i), W * 1.6) - W * 0.3;
      const y = top + H * HORIZON * (0.42 + 0.13 * i);
      const cloud = g.createLinearGradient(0, y - size * 0.5, 0, y + size * 0.16);
      cloud.addColorStop(0, css(mix(pal.hor, WHITE, 0.6 * pal.light), 0.1 + 0.5 * pal.light));
      cloud.addColorStop(1, css(mix(pal.hor, pal.top, 0.35), 0));
      g.fillStyle = cloud;
      g.beginPath();
      for (let j = 0; j < 5; j++) {
        const r = size * (0.2 + 0.2 * rnd(i * 9 + j));
        const px = x + (j - 2) * size * 0.4;
        g.moveTo(px + r, y);
        g.ellipse(px, y, r * 1.3, r, 0, Math.PI, TAU);
      }
      g.fill();
    }

    drawCoast(g, f, pal, horizonY);
  }

  let stamped: { key: string; canvas: HTMLCanvasElement } | null = null;

  /** Paints a coast that stays still once, then reuses the picture until its size or the light changes. */
  function stamp(g: CanvasRenderingContext2D, f: SceneFrame, name: string, wide: number, above: number, below: number, horizonY: number, paint: (c: CanvasRenderingContext2D) => void) {
    const dpr = g.getTransform().a || 1;
    const key = [name, f.W, f.H, dpr, Math.round(f.hour * 6)].join();
    if (stamped?.key !== key) {
      const canvas = document.createElement("canvas");
      canvas.width = Math.ceil(wide * dpr);
      canvas.height = Math.ceil((above + below) * dpr);
      const c = canvas.getContext("2d");
      if (!c) return;
      c.setTransform(dpr, 0, 0, dpr, 0, above * dpr); // y = 0 is the horizon
      paint(c);
      stamped = { key, canvas };
    }
    g.drawImage(stamped.canvas, 0, horizonY - above, stamped.canvas.width / dpr, stamped.canvas.height / dpr);
  }

  /** A lighthouse lamp after dark, with a slow flash. */
  function lampGlow(g: CanvasRenderingContext2D, x: number, y: number, H: number, night: number) {
    const flash = Math.pow(Math.max(0, Math.sin(clock * 1.1)), 6) * night, r = H * (0.04 + 0.08 * flash);
    const lamp = g.createRadialGradient(x, y, 0, x, y, r);
    lamp.addColorStop(0, css([255, 244, 206], 0.5 + 0.5 * flash));
    lamp.addColorStop(1, css([255, 244, 206], 0));
    g.fillStyle = lamp;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }

  /** A treetop seen from the side, lit from the upper right. */
  function crown(c: CanvasRenderingContext2D, tone: (c: RGB) => string, x: number, y: number, r: number, seed: number, col: RGB) {
    const lumps = (n: number, spread: number, size: number, dx: number, dy: number, fill: string) => {
      c.fillStyle = fill;
      c.beginPath();
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU + rnd(seed + i) * 1.1, d = r * spread * (0.6 + 0.5 * rnd(seed + i + 40)), s = r * size * (0.75 + 0.5 * rnd(seed + i + 80));
        const px = x + Math.cos(a) * d + dx * r, py = y + Math.sin(a) * d * 0.72 + dy * r;
        c.moveTo(px + s, py);
        c.arc(px, py, s, 0, TAU);
      }
      c.fill();
    };
    lumps(8, 0.72, 0.44, 0, 0.2, tone(mix(col, [12, 38, 36], 0.42)));
    lumps(8, 0.6, 0.4, 0.05, -0.02, tone(col));
    lumps(6, 0.5, 0.25, 0.16, -0.26, tone(mix(col, [190, 204, 104], 0.22)));
    lumps(5, 0.52, 0.11, 0.2, -0.36, tone(mix(col, [226, 226, 140], 0.34)));
    lumps(4, 0.6, 0.09, -0.1, 0.12, tone(mix(col, [12, 38, 36], 0.4)));
  }

  /** A boulder at the waterline, its colour somewhere between the two given. */
  function boulder(c: CanvasRenderingContext2D, tone: (c: RGB, haze?: number, a?: number) => string, x: number, y: number, w: number, h: number, seed: number, crack: number, from: RGB, to: RGB) {
    const poly = (pts: number[][]) => {
      c.beginPath();
      for (const [px, py] of pts) c.lineTo(px, py);
      c.closePath();
      c.fill();
    };
    const col = mix(from, to, rnd(seed));
    const a = 0.12 * rnd(seed + 1), b = 0.2 * rnd(seed + 2);
    c.fillStyle = tone(mix(col, [44, 36, 40], 0.3));
    poly([[x - w, y], [x - w * (0.86 - a), y - h * (0.5 + b)], [x - w * 0.4, y - h * (0.88 + a)], [x + w * (0.1 + a), y - h], [x + w * 0.66, y - h * (0.72 - b)], [x + w * 0.96, y - h * 0.3], [x + w, y]]);
    c.fillStyle = tone(col);
    poly([[x - w * 0.42, y - h * 0.86], [x + w * (0.1 + a), y - h], [x + w * 0.66, y - h * (0.72 - b)], [x + w * 0.96, y - h * 0.3], [x + w * 0.9, y - h * 0.06], [x + w * 0.1, y - h * 0.24], [x - w * 0.2, y - h * 0.5]]);
    c.fillStyle = tone(mix(col, [244, 222, 190], 0.45));
    poly([[x - w * 0.4, y - h * 0.86], [x + w * (0.1 + a), y - h * 0.99], [x + w * 0.64, y - h * (0.71 - b)], [x + w * 0.3, y - h * 0.62], [x - w * 0.06, y - h * 0.7]]);
    c.strokeStyle = tone([62, 44, 42], 0.05, 0.6);
    c.lineWidth = crack;
    c.beginPath();
    c.moveTo(x - w * 0.06, y - h * 0.7);
    c.lineTo(x + w * 0.1, y - h * 0.24);
    c.moveTo(x + w * 0.3, y - h * 0.62);
    c.lineTo(x + w * 0.5, y - h * 0.15);
    c.stroke();
    c.fillStyle = tone([48, 42, 44], 0.05, 0.75); // wet at the waterline
    c.fillRect(x - w * 0.98, y - h * 0.09, w * 1.96, h * 0.1);
  }

  /**
   * Cape Rachado (Tanjung Tuan) from a boat: a big forested headland with a small white
   * lighthouse, its house and radar tower on top, rocks at the point and a pocket of beach.
   * It stands on the left, clear of the rod. The land is painted once and reused; only the
   * scanner, eagles, foam and lamp are drawn live.
   */
  function drawCapeRachado(g: CanvasRenderingContext2D, f: SceneFrame, pal: SkyStop, horizonY: number) {
    const { W, H } = f;
    const foot = Math.min(W * 0.46, H * 0.85); // where the cape ends
    const lx = foot * 0.52; // the lighthouse
    const u = H * 0.00044; // buildings are measured in this
    const rise = H * 0.3, wide = foot * 1.1 + H * 0.03, high = rise + H * 0.09;
    const night = 1 - clamp(pal.light, 0, 1), lit = night > 0.5;
    const tone = (c: RGB, haze = 0.06, a = 1) => css(mix(mix(c, [10, 24, 40], night * 0.74), pal.hor, haze), a);
    const hill = (x: number) => {
      const t = clamp(x / foot, 0, 1);
      return H * (t < 0.5 ? lerp(0.108, 0.13, Math.sin(t * Math.PI)) : 0.13 * (1 - 0.72 * Math.pow((t - 0.5) * 2, 2.1)));
    };
    const shore = (x: number) => H * lerp(0.044, 0.01, clamp(x / foot, 0, 1));
    const ground = -hill(lx) + 4 * u;
    const towerTop = ground - 92 * u, glassTop = towerTop - 34 * u;
    const rx = lx + 47 * u, radarTop = ground - 82 * u;

    stamp(g, f, "cape", wide, rise, high - rise, horizonY, paint);
    g.save();
    g.translate(0, horizonY);

    // The radar scanner, turning.
    g.fillStyle = tone([232, 236, 236], 0.03);
    g.fillRect(rx - 1.5 * u, radarTop - 34 * u, 3 * u, 8 * u);
    const arm = (6 + 20 * Math.abs(Math.cos(clock * 0.8))) * u;
    g.fillRect(rx - arm, radarTop - 39 * u, arm * 2, 6 * u);

    // Foam washing along the rocks and beach.
    g.lineCap = "round";
    for (let i = 0; i < 22; i++) {
      const x = (i / 21) * foot * 1.03, wash = Math.sin(clock * 0.9 + i * 1.9);
      const w = H * (0.008 + 0.012 * rnd(i + 810));
      g.strokeStyle = tone([246, 252, 250], 0.05, 0.3 + 0.3 * wash);
      g.lineWidth = H * 0.0018;
      g.beginPath();
      g.moveTo(x - w, shore(x) + H * (0.005 + 0.002 * wash));
      g.quadraticCurveTo(x, shore(x) + H * (0.008 + 0.002 * wash), x + w, shore(x) + H * (0.005 + 0.002 * wash));
      g.stroke();
    }

    // Eagles riding the wind: the cape is where they cross the Straits each year.
    if (!lit) {
      for (let i = 0; i < 3; i++) {
        const a = clock * (0.16 + 0.04 * i) + i * 2.4, s = H * (0.015 - 0.0035 * i);
        const x = lerp(lx, foot, 0.55 + 0.22 * i) + Math.cos(a) * foot * 0.09, y = -H * (0.185 + 0.022 * (i % 2)) + Math.sin(a) * H * 0.012;
        const flap = Math.sin(clock * 5 + i) * Math.max(0, Math.sin(clock * 0.5 + i * 2)) * 0.35;
        g.save();
        g.translate(x, y);
        g.rotate(Math.sin(a) * 0.28);
        g.fillStyle = tone([92, 58, 38], 0.08);
        g.beginPath();
        for (const d of [-1, 1]) {
          g.moveTo(0, -s * 0.1);
          g.quadraticCurveTo(d * s * 0.55, -s * (0.5 + flap), d * s * 1.15, -s * (0.2 + flap));
          g.lineTo(d * s * 1.02, -s * (0.08 + flap * 0.8));
          g.quadraticCurveTo(d * s * 0.5, -s * 0.02, 0, s * 0.16);
        }
        g.fill();
        g.beginPath();
        g.ellipse(0, s * 0.06, s * 0.12, s * 0.3, 0, 0, TAU);
        g.fill();
        g.fillStyle = tone([240, 236, 226], 0.05);
        g.beginPath();
        g.arc(0, -s * 0.2, s * 0.1, 0, TAU);
        g.fill();
        g.restore();
      }
    }

    if (lit) lampGlow(g, lx, glassTop + 12 * u, H, night);
    g.restore();

    /** Everything that stays still. Here y = 0 is the horizon. */
    function paint(c: CanvasRenderingContext2D) {
      const poly = (pts: number[][]) => {
        c.beginPath();
        for (const [x, y] of pts) c.lineTo(x, y);
        c.closePath();
        c.fill();
      };
      const box = (x: number, top: number, half: number, h: number) => c.fillRect(x - half, top, half * 2, h);

      const palm = (x: number, y: number, tall: number, lean: number, seed: number) => {
        const tx = x + lean, ty = y - tall, reach = H * 0.0165;
        c.strokeStyle = tone([124, 104, 80]);
        c.lineWidth = H * 0.0022;
        c.beginPath();
        c.moveTo(x, y);
        c.quadraticCurveTo(x + lean * 0.15, y - tall * 0.55, tx, ty);
        c.stroke();
        for (let i = 0; i < 12; i++) {
          const a = -Math.PI * (-0.12 + ((i * 5) % 12) / 11 * 1.24), r = reach * (0.8 + 0.35 * rnd(seed + i));
          const ex = tx + Math.cos(a) * r, ey = ty + Math.sin(a) * r * 0.62 + r * 0.42 * Math.abs(Math.cos(a));
          const mx = tx + Math.cos(a) * r * 0.55, my = ty + Math.sin(a) * r * 0.75 - r * 0.12;
          c.fillStyle = tone(i % 3 === 0 ? [38, 80, 48] : i % 3 === 1 ? [70, 122, 58] : [116, 154, 74]);
          c.beginPath();
          c.moveTo(tx, ty);
          c.quadraticCurveTo(mx, my - r * 0.1, ex, ey);
          c.quadraticCurveTo(mx, my + r * 0.17, tx, ty);
          c.fill();
        }
      };

      // Green water close in, fading out to sea.
      for (let i = 0; i < 12; i++) {
        const d = H * 0.0035 * (i + 1);
        c.fillStyle = tone(mix([38, 96, 84], [72, 164, 142], i / 11), 0.05, 0.13);
        c.beginPath();
        c.moveTo(0, shore(0) - H * 0.004);
        c.lineTo(foot * 1.02, shore(foot) - H * 0.004);
        c.quadraticCurveTo(foot * 1.02 + d * 1.5, shore(foot), foot * 0.98, shore(foot) + d * 0.35);
        c.quadraticCurveTo(foot * 0.5, shore(foot * 0.5) + d * 0.9, 0, shore(0) + d);
        c.fill();
      }

      // The land itself: dark under the trees, ochre cliff at the point.
      const end = foot * 0.94;
      const land: number[][] = [];
      for (let i = 0; i <= 40; i++) { const x = (i / 40) * end; land.push([x, -hill(x)]); }
      c.fillStyle = tone([26, 56, 42]);
      poly([[0, shore(0)], ...land, [end, shore(end)]]);
      const cliff = foot * 0.72;
      const face = (x: number) => -Math.max(H * 0.016, hill(x) * 0.5);
      const rock: number[][] = [];
      for (let i = 0; i <= 12; i++) { const x = lerp(cliff, foot * 0.965, i / 12); rock.push([x, face(x)]); }
      const stone = c.createLinearGradient(cliff, 0, foot, 0);
      stone.addColorStop(0, tone([146, 106, 76]));
      stone.addColorStop(1, tone([206, 168, 118]));
      c.fillStyle = stone;
      poly([[cliff, shore(cliff)], ...rock, [foot * 0.985, -H * 0.006], [foot, shore(foot)]]);
      for (let i = 0; i < 30; i++) { // broken faces, some in shade and some catching the sun
        const x = lerp(cliff, foot * 0.97, rnd(i + 860)), t = rnd(i + 870), h = shore(x) - face(x);
        const y = face(x) + h * t, w = H * (0.005 + 0.008 * rnd(i + 880)), d = Math.min(h * (0.2 + 0.4 * rnd(i + 890)), shore(x) - y);
        c.fillStyle = tone(i % 3 ? [112, 80, 62] : [232, 200, 150], 0.06, i % 3 ? 0.42 : 0.5);
        poly([[x - w * 0.6, y], [x + w * 0.5, y + d * 0.12], [x + w * 0.9, y + d * 0.7], [x + w * 0.1, y + d], [x - w * 0.5, y + d * 0.6]]);
      }

      const stretch = (col: RGB, x: number, y: number) => {
        const s = Math.sin(x / (H * 0.055) + 0.6) + Math.sin(y / (H * 0.022) - x / (H * 0.09));
        return s > 0 ? mix(col, [158, 176, 82], s * 0.16) : mix(col, [20, 58, 50], -s * 0.24);
      };

      // Trees on the skyline behind the buildings.
      const greens: RGB[] = [[62, 108, 62], [84, 130, 62], [104, 144, 66], [54, 98, 70], [122, 148, 72]];
      const step = H * 0.0165, terrace = 88 * u;
      const pick = (seed: number, row: number) => mix(greens[Math.floor(rnd(seed) * 5) % 5], [48, 98, 84], 0.42 - row * 0.07);
      for (const [dx, tall, lean] of [[-128, 74, -8], [-104, 88, 7], [-84, 70, -5], [-70, 80, 5], [96, 76, 8], [120, 62, -6]])
        palm(lx + dx * u, -hill(lx + dx * u) + 6 * u, tall * u, lean * u, dx + 900);
      for (let x = -step * 0.3, i = 0; x < end; x += step * 0.8, i++) {
        const near = Math.abs(x - lx) < terrace;
        const r = step * (near ? 0.5 : 0.62 + 0.45 * rnd(i + 20));
        crown(c, tone, x, -hill(x) + (near ? r * 0.5 : -r * 0.1), r, i * 97, pick(i + 5, 0));
      }

      paintBuildings();

      // The forest, from the ridge down to the shore.
      const rows = 7;
      for (let row = 1; row < rows; row++) {
        for (let x = -step * rnd(row), i = 0; x < end; x += step * 0.92, i++) {
          const seed = row * 1000 + i * 17, n = rnd(seed);
          const px = x + (rnd(seed + 3) - 0.5) * step * 1.4, r = step * (0.45 + 0.95 * n * n);
          const low = px > cliff ? -Math.max(H * 0.022, hill(px) * (0.42 + 0.2 * rnd(seed + 11))) : shore(px) - H * 0.012;
          const y = lerp(-hill(px), low, (row - 0.25 + 0.5 * (rnd(seed + 7) - 0.5)) / (rows - 1.2));
          if (y > low + r * 0.2) continue;
          // Keep the terrace wall in view: treetops only just reach it.
          const wall = ground + 13 * u;
          crown(c, tone, px, Math.abs(px - lx) < terrace * 0.95 ? Math.max(y, wall + r * 0.75) : y, r, seed, stretch(pick(seed + 9, row), px, y));
        }
      }
      for (const [t, up, tall, lean] of [[0.09, 0.42, 0.036, -0.004], [0.2, 0.3, 0.04, 0.005], [0.3, 0.55, 0.034, -0.005], [0.7, 0.62, 0.036, 0.006], [0.76, 0.66, 0.032, -0.003], [0.83, 0.75, 0.028, 0.005]])
        palm(foot * t, -hill(foot * t) * up, H * tall, H * lean, t * 900);

      // A pocket of beach.
      const sand = (x: number) => shore(x) + H * 0.002;
      const b0 = foot * 0.2, b1 = foot * 0.56;
      c.fillStyle = tone([232, 208, 158]);
      c.beginPath();
      c.moveTo(b0, sand(b0));
      c.quadraticCurveTo(lerp(b0, b1, 0.45), sand(lerp(b0, b1, 0.5)) - H * 0.03, b1, sand(b1));
      c.quadraticCurveTo(lerp(b0, b1, 0.5), sand(lerp(b0, b1, 0.5)) + H * 0.007, b0, sand(b0));
      c.fill();
      c.strokeStyle = tone([250, 252, 246], 0.03, 0.85);
      c.lineWidth = H * 0.0018;
      c.beginPath();
      c.moveTo(b0, sand(b0) + H * 0.001);
      c.quadraticCurveTo(lerp(b0, b1, 0.5), sand(lerp(b0, b1, 0.5)) + H * 0.009, b1, sand(b1) + H * 0.001);
      c.stroke();
      for (const [t, tall, lean] of [[0.27, 0.036, 0.006], [0.44, 0.042, -0.006]])
        palm(foot * t, sand(foot * t) - H * 0.009, H * tall, H * lean, t * 700);

      // Granite boulders at both ends of the beach and out past the point.
      for (let i = 0; i < 34; i++) {
        const t = i < 12 ? (i / 12) * 0.22 : lerp(0.55, 1.05, (i - 12) / 21);
        const big = i < 12 ? 0.8 : 1.15 - 0.6 * Math.abs(t - 0.72) * 2;
        const x = foot * t + (rnd(i + 910) - 0.5) * H * 0.008, s = H * 0.0155 * big * (0.6 + 0.7 * rnd(i + 930));
        boulder(c, tone, x, shore(x) + H * 0.005 * rnd(i + 950), s, s * (0.85 + 0.4 * rnd(i + 970)), i + 990, H * 0.0008, [138, 92, 72], [172, 138, 112]);
      }

      function paintBuildings() {
        const white = (x: number, half: number) => { // lit from the right, where the sun is
          const shade = c.createLinearGradient(x - half, 0, x + half, 0);
          shade.addColorStop(0, tone([170, 184, 200], 0.04));
          shade.addColorStop(0.6, tone([252, 252, 248], 0.02));
          shade.addColorStop(1, tone([238, 238, 232], 0.02));
          return shade;
        };
        const glass = lit ? css([255, 226, 158], 0.95) : tone([66, 88, 106]);

        // The keeper's house: low wing, two-storey block, blue hipped roof, terracotta awning.
        const hx = lx - 42 * u;
        c.fillStyle = white(hx - 24 * u, 26 * u);
        c.fillRect(hx - 40 * u, ground - 24 * u, 62 * u, 26 * u);
        c.fillStyle = tone([246, 246, 242], 0.02);
        c.fillRect(hx - 42 * u, ground - 27 * u, 64 * u, 4 * u);
        c.fillStyle = white(hx + 2 * u, 20 * u);
        c.fillRect(hx - 17 * u, ground - 46 * u, 40 * u, 46 * u);
        c.fillStyle = tone([52, 92, 158]);
        poly([[hx - 21 * u, ground - 45 * u], [hx - 4 * u, ground - 60 * u], [hx + 10 * u, ground - 60 * u], [hx + 27 * u, ground - 45 * u]]);
        c.fillStyle = tone([92, 134, 196]);
        poly([[hx + 10 * u, ground - 60 * u], [hx + 27 * u, ground - 45 * u], [hx + 8 * u, ground - 45 * u]]);
        c.fillStyle = tone([196, 104, 70]);
        poly([[hx - 20 * u, ground - 21 * u], [hx - 15 * u, ground - 27 * u], [hx + 26 * u, ground - 27 * u], [hx + 30 * u, ground - 21 * u]]);
        c.fillStyle = glass;
        for (const x of [-11, 1, 13]) c.fillRect(hx + x * u, ground - 39 * u, 6 * u, 8 * u);
        for (const x of [-36, -27, -10, 2, 14]) c.fillRect(hx + x * u, ground - 17 * u, 6 * u, 9 * u);

        // The radar tower: plain shaft, gallery and drum.
        c.fillStyle = white(rx, 13 * u);
        poly([[rx - 13 * u, ground], [rx - 11 * u, radarTop], [rx + 11 * u, radarTop], [rx + 13 * u, ground]]);
        c.fillStyle = white(rx, 17 * u);
        poly([[rx - 11 * u, radarTop + 6 * u], [rx - 17 * u, radarTop - 2 * u], [rx - 17 * u, radarTop - 8 * u], [rx + 17 * u, radarTop - 8 * u], [rx + 17 * u, radarTop - 2 * u], [rx + 11 * u, radarTop + 6 * u]]);
        box(rx, radarTop - 21 * u, 11 * u, 14 * u);
        box(rx, radarTop - 27 * u, 15 * u, 7 * u);
        c.fillStyle = tone([118, 134, 150]);
        box(rx, radarTop - 1.5 * u, 14 * u, 2 * u);
        box(rx, radarTop - 20 * u, 11 * u, 2 * u);
        c.fillStyle = glass;
        box(rx - 1 * u, ground - 62 * u, 2 * u, 7 * u);
        box(rx + 3 * u, ground - 36 * u, 2 * u, 7 * u);
        box(rx + 3 * u, radarTop - 16 * u, 2 * u, 6 * u);

        // The lighthouse: tapering tower, gallery, glass lantern, dome and mast.
        c.fillStyle = white(lx, 15 * u);
        poly([[lx - 14 * u, ground + 2 * u], [lx - 10.5 * u, towerTop], [lx - 15 * u, towerTop - 7 * u], [lx + 15 * u, towerTop - 7 * u], [lx + 10.5 * u, towerTop], [lx + 14 * u, ground + 2 * u]]);
        c.fillStyle = tone([142, 158, 174]);
        box(lx, towerTop - 1 * u, 11.5 * u, 2 * u);
        c.fillStyle = glass;
        box(lx + 2 * u, ground - 70 * u, 2.2 * u, 8 * u);
        box(lx - 2 * u, ground - 40 * u, 2.2 * u, 8 * u);
        c.fillStyle = white(lx, 17 * u);
        box(lx, towerTop - 11 * u, 17 * u, 4 * u);
        box(lx, towerTop - 19 * u, 17 * u, 1.6 * u);
        for (let i = -3; i <= 3; i++) box(lx + i * 5.4 * u, towerTop - 18 * u, 0.8 * u, 8 * u);
        c.fillStyle = lit ? css([255, 232, 170], 0.95) : tone([112, 152, 158]);
        box(lx, glassTop, 9.5 * u, 23 * u);
        c.strokeStyle = tone([240, 244, 242], 0.02);
        c.lineWidth = 1.5 * u;
        c.beginPath();
        for (const x of [-4.75, 4.75]) {
          c.moveTo(lx + (x - 4.75) * u, glassTop); c.lineTo(lx + (x + 4.75) * u, glassTop + 15 * u);
          c.moveTo(lx + (x + 4.75) * u, glassTop); c.lineTo(lx + (x - 4.75) * u, glassTop + 15 * u);
        }
        c.stroke();
        c.fillStyle = white(lx, 11 * u);
        box(lx, glassTop - 2.5 * u, 11.5 * u, 3.5 * u);
        c.beginPath();
        c.ellipse(lx, glassTop - 2 * u, 9.6 * u, 12 * u, 0, Math.PI, TAU);
        c.fill();
        box(lx, glassTop - 18 * u, 2 * u, 6 * u);
        box(lx, glassTop - 34 * u, 0.9 * u, 18 * u);

        // The curved terrace: stone wall under a white balustrade.
        const rim = (x: number) => ground + 5 * u - 5 * u * x * x;
        const band = (from: number, to: number) => {
          const pts: number[][] = [];
          for (let i = 0; i <= 20; i++) { const x = i / 10 - 1; pts.push([lx + x * terrace, rim(x) + from * u]); }
          for (let i = 20; i >= 0; i--) { const x = i / 10 - 1; pts.push([lx + x * terrace, rim(x) + to * u]); }
          poly(pts);
        };
        c.fillStyle = tone([140, 126, 112]);
        band(0, 24);
        c.fillStyle = tone([104, 94, 88]);
        band(9, 10.5);
        c.fillStyle = tone([252, 252, 248], 0.02);
        band(-9, -6.5);
        band(-1.5, 1.5);
        for (let i = 0; i <= 36; i++) {
          const x = i / 18 - 1, post = i % 6 === 0;
          box(lx + x * terrace, rim(x) - (post ? 11 : 9) * u, (post ? 2 : 0.9) * u, (post ? 12 : 9) * u);
        }
      }
    }
  }

  /**
   * Off Pulau Sembilan: a bare granite islet with a white lighthouse at its seaward end. The
   * shapes are laid out on a 600-wide sheet (0 = left, 300 = the waterline), then scaled.
   */
  function drawLighthouseRock(g: CanvasRenderingContext2D, f: SceneFrame, pal: SkyStop, horizonY: number) {
    const { W, H } = f;
    const u = Math.min(H * 0.00082, (W * 0.5) / 590);
    const left = Math.max(0, W * 0.25 - 290 * u);
    const base = H * 0.034; // how far below the horizon it meets the sea
    const X = (x: number) => left + x * u, Y = (y: number) => base + (y - 300) * u;
    const night = 1 - clamp(pal.light, 0, 1), lit = night > 0.5;
    const tone = (c: RGB, haze = 0.05, a = 1) => css(mix(mix(c, [10, 24, 40], night * 0.74), pal.hor, haze), a);

    stamp(g, f, "rock", X(600), H * 0.3, H * 0.09, horizonY, paint);
    g.save();
    g.translate(0, horizonY);

    // Swell breaking along the foot of the rock.
    g.lineCap = "round";
    for (let i = 0; i < 20; i++) {
      const t = i / 19, wash = Math.sin(clock * 1.1 + i * 2.1), x = X(lerp(14, 566, t)), y = Y(302 + 10 * Math.sin(t * Math.PI) + 3 * wash);
      const w = (12 + 16 * rnd(i + 1210)) * u;
      g.strokeStyle = tone([246, 252, 250], 0.04, 0.38 + 0.32 * wash);
      g.lineWidth = Math.max(0.8, 2.6 * u);
      g.beginPath();
      g.moveTo(x - w, y);
      g.quadraticCurveTo(x, y + 4 * u, x + w, y);
      g.stroke();
    }
    g.fillStyle = tone([250, 253, 252], 0.03, 0.7);
    g.beginPath();
    for (const [at, from] of [[128, 0], [398, 1.7], [548, 3.1]]) { // a burst of spray now and then
      const p = wrap(clock * 0.22 + from, 1) / 0.3;
      if (p > 1) continue;
      for (let i = 0; i < 9; i++) {
        const x = X(at + (rnd(at + i) - 0.5) * 34 * (0.6 + p)), y = Y(300 - Math.sin(p * Math.PI) * (8 + 26 * rnd(at + i + 20)));
        const r = u * (1 + 2 * rnd(at + i + 40)) * (1 - p * 0.6);
        g.moveTo(x + r, y);
        g.arc(x, y, r, 0, TAU);
      }
    }
    g.fill();

    // Terns over the rock.
    if (!lit) {
      g.strokeStyle = tone([250, 252, 252], 0.04);
      g.lineWidth = Math.max(1, H * 0.0018);
      g.beginPath();
      for (let i = 0; i < 5; i++) {
        const a = clock * (0.24 + 0.05 * i) + i * 1.9, s = H * (0.0085 - 0.0008 * i), flap = Math.sin(clock * 7 + i * 2) * 0.35;
        const x = X(200 + 34 * i) + Math.cos(a) * 80 * u, y = Y(112 - 13 * (i % 3)) + Math.sin(a) * 16 * u;
        g.moveTo(x - s, y - s * (0.25 + flap));
        g.quadraticCurveTo(x - s * 0.4, y - s * (0.5 + flap * 0.4), x, y);
        g.quadraticCurveTo(x + s * 0.4, y - s * (0.5 + flap * 0.4), x + s, y - s * (0.25 + flap));
      }
      g.stroke();
    }
    if (lit) lampGlow(g, X(455), Y(84), H, night);
    g.restore();

    /** Everything that stays still. Here y = 0 is the horizon. */
    function paint(c: CanvasRenderingContext2D) {
      const path = (pts: number[][]) => {
        c.beginPath();
        for (const [x, y] of pts) c.lineTo(X(x), Y(y));
        c.closePath();
      };
      const poly = (pts: number[][], fill: string | CanvasGradient) => { path(pts); c.fillStyle = fill; c.fill(); };

      // The rock's dark reflection.
      for (let i = 0; i < 9; i++) {
        const d = 7 * (i + 1);
        c.fillStyle = tone([30, 58, 66], 0.03, 0.1);
        c.beginPath();
        c.moveTo(X(10), Y(294));
        c.lineTo(X(566), Y(300));
        c.quadraticCurveTo(X(480), Y(306) + d * 0.8 * u, X(250), Y(306) + d * u);
        c.quadraticCurveTo(X(90), Y(302) + d * 0.7 * u, X(10), Y(294));
        c.fill();
      }

      /** One slab: lit from the upper right, cracked along `lean`, stained near the water. */
      const slab = (pts: number[][], col: RGB, lean: number, seed: number) => {
        const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
        const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), w = x1 - x0, h = y1 - y0;
        const light = c.createLinearGradient(X(x1), Y(y0), X(x0), Y(y1));
        light.addColorStop(0, tone(mix(col, [250, 238, 218], 0.5)));
        light.addColorStop(0.45, tone(col));
        light.addColorStop(1, tone(mix(col, [58, 52, 58], 0.62)));
        poly(pts, light);
        c.save();
        path(pts);
        c.clip();
        for (let i = 0; i < 9; i++) { // broken planes
          const x = x0 + w * rnd(seed + i), y = y0 + h * rnd(seed + i + 20), a = w * (0.12 + 0.2 * rnd(seed + i + 40)), b = h * (0.18 + 0.3 * rnd(seed + i + 60));
          poly([[x, y], [x + a, y + b * 0.15], [x + a * 0.8 + lean * b, y + b], [x - a * 0.2 + lean * b, y + b * 0.8]],
            i % 2 ? tone([84, 74, 76], 0.05, 0.2) : tone([255, 244, 226], 0.03, 0.2));
        }
        const rust = c.createLinearGradient(0, Y(246), 0, Y(304)); // rust, then the black tide line
        rust.addColorStop(0, tone([176, 108, 60], 0.05, 0));
        rust.addColorStop(0.62, tone([158, 98, 58], 0.05, 0.34));
        rust.addColorStop(0.82, tone([92, 66, 50], 0.05, 0.5));
        rust.addColorStop(1, tone([50, 42, 40], 0.04, 0.8));
        c.fillStyle = rust;
        c.fillRect(X(x0), Y(238), w * u, 80 * u);
        c.strokeStyle = tone([62, 52, 54], 0.05, 0.6);
        c.lineWidth = Math.max(0.5, 1.1 * u);
        c.beginPath();
        for (let i = 0; i < 3; i++) {
          const x = x0 + w * (0.2 + 0.3 * i + 0.1 * rnd(seed + i + 80)), k = h * (0.4 + 0.5 * rnd(seed + i + 90)), y = y0 + h * 0.3 * rnd(seed + i + 95);
          c.moveTo(X(x), Y(y));
          c.lineTo(X(x + lean * k * 0.5 + 3), Y(y + k * 0.5));
          c.lineTo(X(x + lean * k), Y(y + k));
        }
        c.stroke();
        c.restore();
        path(pts);
        c.strokeStyle = tone([54, 46, 50], 0.05, 0.75);
        c.lineWidth = Math.max(0.6, 1.4 * u);
        c.lineJoin = "round";
        c.stroke();
      };

      const grey: RGB = [184, 172, 164], buff: RGB = [206, 180, 150], dark: RGB = [112, 94, 84];
      slab([[86, 296], [96, 266], [118, 246], [130, 262], [122, 298]], dark, -0.3, 1300);
      slab([[272, 236], [276, 206], [291, 203], [292, 240]], dark, 0.1, 1310);
      slab([[326, 268], [328, 213], [337, 197], [346, 190], [360, 206], [386, 236], [413, 244], [418, 260], [402, 298], [350, 300]], buff, 0.35, 1320); // the right-hand peak
      slab([[106, 300], [112, 262], [128, 235], [150, 208], [183, 187], [190, 200], [184, 262], [172, 302]], grey, -0.25, 1330);
      slab([[166, 302], [178, 222], [196, 181], [222, 163], [247, 180], [268, 194], [274, 214], [262, 246], [236, 290], [214, 304]], grey, -0.22, 1340); // the summit
      slab([[188, 304], [204, 264], [238, 230], [268, 204], [276, 224], [264, 252], [240, 290], [222, 304]], buff, -0.55, 1350);
      slab([[276, 232], [298, 205], [313, 198], [331, 216], [347, 242], [345, 264], [312, 256], [286, 246]], grey, 0.4, 1360);
      poly([[226, 300], [250, 250], [278, 226], [346, 246], [372, 300]], tone([84, 72, 68])); // shadow between the boulders
      for (let i = 0; i < 17; i++) { // tumbled boulders in the gully
        const x = 236 + 118 * rnd(i + 1400), y = 250 + i * 3.1, s = 14 + 14 * rnd(i + 1430), k = 0.5 * rnd(i + 1450);
        slab([[x - s, y + s * 0.35], [x - s * (0.9 - k), y - s * (0.3 + k)], [x + s * (k - 0.1), y - s * 0.85], [x + s * 0.95, y - s * (0.55 - k)], [x + s * (1.1 - k), y + s * 0.6], [x - s * 0.5, y + s * 0.7]], i % 3 ? mix(buff, dark, 0.35) : grey, 0.2, i * 31 + 1460);
      }
      slab([[404, 302], [410, 276], [430, 262], [470, 253], [500, 266], [512, 284], [514, 306]], buff, 0.3, 1370); // under the lighthouse
      slab([[482, 268], [486, 253], [493, 254], [496, 268]], dark, 0, 1375);
      for (const [x, y, s] of [[420, 296, 15], [446, 294, 19], [476, 298, 17], [505, 290, 16], [392, 300, 14], [368, 302, 13]])
        slab([[x - s, y + 8], [x - s * 0.7, y - s * 0.6], [x + s * 0.1, y - s], [x + s * 0.8, y - s * 0.5], [x + s, y + 8]], mix(buff, dark, 0.3), 0.2, x * 3 + 1500);
      // Low black ledges running into the sea at each end.
      slab([[8, 300], [20, 284], [40, 277], [66, 276], [94, 283], [120, 302]], [88, 74, 66], 0.8, 1380);
      slab([[498, 312], [512, 292], [524, 288], [546, 298], [568, 316]], [74, 64, 60], 0.6, 1390);

      // The lighthouse, all white: steps, block, tower, open gallery with its rail, lamp and mast.
      const white = (a: number, b: number) => { // lit from the right, where the sun is
        const shade = c.createLinearGradient(X(a), 0, X(b), 0);
        shade.addColorStop(0, tone([172, 188, 204], 0.04));
        shade.addColorStop(0.55, tone([248, 250, 250], 0.02));
        shade.addColorStop(1, tone([255, 253, 246], 0.02));
        return shade;
      };
      const rail = (pts: number[][], w: number, col: RGB) => {
        c.strokeStyle = tone(col, 0.04);
        c.lineWidth = Math.max(0.6, w * u);
        c.beginPath();
        pts.forEach(([x, y], i) => (i % 2 ? c.lineTo(X(x), Y(y)) : c.moveTo(X(x), Y(y))));
        c.stroke();
      };
      poly([[392, 290], [400, 268], [416, 262], [424, 256], [424, 288]], white(380, 430));
      poly([[414, 262], [417, 208], [480, 210], [478, 256], [448, 262]], white(408, 474));
      poly([[414, 262], [417, 208], [426, 208], [424, 262]], tone([150, 168, 188], 0.04, 0.6));
      const metal: RGB = [70, 84, 98];
      rail([[404, 200], [430, 202], [404, 214], [430, 214], [405, 200], [405, 214], [417, 200], [417, 214], [429, 202], [429, 214], [417, 214], [428, 252], [424, 214], [433, 250], [419, 224], [426, 223], [422, 234], [429, 233], [425, 244], [431, 243]], 1.8, metal);
      poly([[436, 209], [440, 108], [469, 108], [467, 209]], white(436, 466));
      for (let y = 122; y < 208; y += 14) rail([[439.4 - (y - 108) * 0.03, y], [468.6 - (y - 108) * 0.02, y]], 0.7, [204, 214, 222]);
      poly([[449, 132], [454, 132], [454, 142], [449, 142]], lit ? css([255, 226, 158], 0.95) : tone(metal));
      poly([[440, 112], [434, 104], [434, 100], [476, 100], [476, 104], [469, 112]], white(434, 474));
      if (lit) { c.fillStyle = css([255, 236, 180], 1); c.fillRect(X(451), Y(88), 8 * u, 12 * u); }
      else poly([[451, 100], [451, 90], [455, 86], [459, 90], [459, 100]], tone([112, 152, 158]));
      const cage: number[][] = [[432, 90], [478, 90], [433, 95], [477, 95]];
      for (let i = 0; i <= 8; i++) cage.push([435 + i * 5, 101], [432 + i * 5.75, 89]);
      rail(cage, 1.4, [232, 236, 236]);
      rail([[455, 88], [455, 70]], 1.6, metal);
    }
  }

  /** What stands on the horizon, hazed by distance. */
  function drawCoast(g: CanvasRenderingContext2D, f: SceneFrame, pal: SkyStop, horizonY: number) {
    const { W, H } = f;
    const U = unitOf(W, H);
    const haze = (k: number) => css(mix(pal.hor, mix(pal.top, [8, 34, 32], 0.75), k));
    const y = horizonY + 1;

    // Port Dickson: the low mainland and passing ships. Cape Rachado is drawn after the sea.
    if (f.place.look.coast === "headland") {
      g.fillStyle = haze(0.38);
      g.beginPath();
      g.moveTo(0, y);
      for (let i = 0; i <= 60; i++) {
        const x = (i / 60) * W;
        g.lineTo(x, horizonY - H * (0.009 + 0.004 * Math.sin((x / U) * 9) + 0.002 * Math.sin((x / U) * 31)));
      }
      g.lineTo(W, y);
      g.fill();
      // Ships on their way through the Straits.
      const night = 1 - clamp(pal.light, 0, 1);
      const paint = (c: RGB) => css(mix(mix(c, [10, 24, 40], night * 0.74), pal.hor, 0.28));
      for (const [start, speed, size] of [[0.7, 1.6, 0.085], [0.9, -1.1, 0.045]]) {
        const s = U * size, sx = wrap(W * start + clock * speed, W + s * 2) - s, sy = horizonY, d = Math.sign(speed);
        const part = (x: number, top: number, w: number, h: number, c: RGB) => {
          g.fillStyle = paint(c);
          g.fillRect(d > 0 ? sx + x * s : sx + (1 - x - w) * s, sy - top * s, w * s, h * s);
        };
        g.fillStyle = paint([52, 66, 86]);
        g.beginPath();
        g.moveTo(sx, sy - s * 0.11);
        g.lineTo(sx + s, sy - s * 0.11);
        g.lineTo(sx + s * 0.95, sy + 1);
        g.lineTo(sx + s * 0.05, sy + 1);
        g.fill();
        part(0.05, 0.025, 0.9, 0.035, [170, 62, 54]);
        part(0.07, 0.27, 0.13, 0.16, [240, 240, 234]);
        part(0.1, 0.35, 0.05, 0.08, [186, 74, 58]);
        const cargo: RGB[] = [[176, 88, 66], [84, 116, 140], [190, 158, 96], [96, 128, 108], [150, 82, 72]];
        for (let i = 0; i < 5; i++) part(0.26 + i * 0.13, 0.17 + 0.04 * (i % 2), 0.12, 0.06 + 0.04 * (i % 2), cargo[i]);
      }
      return;
    }

    // Pulau Sembilan: nine steep, forested islands, the far ones paler.
    if (f.place.look.coast === "islands") {
      for (let i = 0; i < 9; i++) {
        const near = i / 8;
        const w = U * (0.13 + 0.17 * near * (0.6 + 0.4 * rnd(i + 410)));
        const h = H * (0.018 + 0.05 * near * (0.55 + 0.45 * rnd(i + 420)));
        const x = W * (((i * 5) % 9) / 9 + 0.06) + (rnd(i + 430) - 0.5) * W * 0.05;
        const night = 1 - clamp(pal.light, 0, 1);
        const forest = mix(mix([66, 112, 66], [10, 24, 40], night * 0.74), mix(pal.hor, pal.top, 0.3), 0.72 - near * 0.42);
        const shade = g.createLinearGradient(0, horizonY - h, 0, horizonY);
        shade.addColorStop(0, css(forest));
        shade.addColorStop(1, css(mix(forest, [14, 44, 48], 0.4 * near)));
        g.fillStyle = shade;
        g.beginPath();
        g.moveTo(x - w / 2, y);
        for (let k = 0; k <= 26; k++) {
          const t = k / 26;
          const dome = Math.pow(Math.sin(t * Math.PI), 0.62) * (0.82 + 0.18 * Math.sin(t * 7 + i * 2));
          g.lineTo(x + (t - 0.5) * w, horizonY - h * dome - H * 0.0018 * Math.abs(Math.sin(k * 2.3 + i)));
        }
        g.lineTo(x + w / 2, y);
        g.fill();
        if (near > 0.5) { // pale rock at the waterline
          g.fillStyle = css(mix(pal.hor, [196, 184, 160], 0.45), 0.55);
          g.fillRect(x - w * 0.46, y - H * 0.003, w * 0.92, H * 0.003);
        }
      }
      return;
    }

    if (f.place.look.coast !== "distant") return; // the rest are drawn after the sea

    // Open sea: two layers of far-off land.
    for (let l = 0; l < 2; l++) {
      g.fillStyle = css(mix(pal.hor, mix(pal.top, [8, 30, 34], 0.75), 0.4 + l * 0.35));
      g.beginPath();
      g.moveTo(0, horizonY + 1);
      const span = l ? 0.46 : 0.62, x0 = l ? 0.62 : -0.12;
      for (let i = 0; i <= 40; i++) {
        const t = i / 40;
        const ridge = Math.sin(t * Math.PI) * (0.55 + 0.3 * Math.sin(t * 9 + l * 2) + 0.12 * Math.sin(t * 23 + l));
        g.lineTo((x0 + t * span) * W, horizonY - Math.max(0, ridge) * H * (l ? 0.036 : 0.052));
      }
      g.lineTo(W, horizonY + 1);
      g.fill();
    }
  }

  /**
   * The place you'd know each offshore spot by, drawn after the player's photos and standing
   * just this side of the horizon. Shapes are laid out on a 1000-wide sheet, with heights
   * measured up from the waterline, then scaled. The still parts are painted once and reused;
   * foam, birds, boats, the flare and the lights are drawn live.
   */
  function drawLandmark(g: CanvasRenderingContext2D, f: SceneFrame, pal: SkyStop, horizonY: number) {
    const { W, H } = f, kind = f.place.look.coast;
    const wide = W > H * 1.3; // then it stands clear of the setup panel
    const tall = { island: 320, rock: 245, peaks: 200, platform: 275, stilts: 175 }[kind as string];
    const u = tall ? Math.min((H * 0.18) / tall, (W * (wide ? 0.4 : 0.74)) / 1000) : (W * (wide ? 0.5 : 0.8)) / 1000;
    const left = Math.max(0, W * (wide ? 0.45 : 0.38) - 500 * u);
    const base = H * 0.022; // how far below the horizon it meets the sea
    const X = (x: number) => left + x * u, Y = (h: number) => base - h * u;
    const night = 1 - clamp(pal.light, 0, 1), lit = night > 0.35;
    const tone = (c: RGB, haze = 0.06, a = 1) => css(mix(mix(c, [10, 24, 40], night * 0.74), pal.hor, haze), a);

    /** A skyline through these points: gives its height at any x. */
    const skyline = (pts: number[][]) => (x: number) => {
      for (let i = 1; i < pts.length; i++) {
        const [x0, h0] = pts[i - 1], [x1, h1] = pts[i];
        if (x <= x1) return lerp(h0, h1, (1 - Math.cos(clamp((x - x0) / (x1 - x0), 0, 1) * Math.PI)) / 2);
      }
      return pts[pts.length - 1][1];
    };

    // The reef at Layang-Layang lies flat, so it is seen from above: down is nearer.
    const RY = (d: number) => H * (0.007 + 0.077 * Math.pow(d, 1.15));
    const RIM = [[0, 0.9], [20, 0.8], [90, 0.68], [168, 0.58], [308, 0.39], [432, 0.21], [481, 0.155], [567, 0.1], [760, 0.034], [894, 0], [971, 0.034], [933, 0.09], [975, 0.17], [1000, 0.27], [933, 0.41], [856, 0.58], [740, 0.85], [625, 0.97], [433, 1], [279, 0.99], [87, 0.97]];

    const tower = Math.min(H * 0.05, 90 * u); // its white light tower

    const PLATFORMS = [{ x: 0, w: 77, b: 24, n: 2, fh: 14 }, { x: 210, w: 136, b: 28, n: 5, fh: 19 }, { x: 446, w: 212, b: 28, n: 5, fh: 19 }, { x: 792, w: 190, b: 24, n: 6, fh: 16 }];
    const TIP = [688, 238]; // the end of the flare boom

    stamp(g, f, kind, Math.min(W, X(1120)), H * 0.3, H * 0.1, horizonY, paint);
    g.save();
    g.translate(0, horizonY);

    const foam = (x0: number, x1: number, n: number) => {
      g.lineCap = "round";
      g.lineWidth = Math.max(0.8, H * 0.0018);
      for (let i = 0; i < n; i++) {
        const wash = Math.sin(clock * 1 + i * 2.1), x = X(lerp(x0, x1, i / (n - 1))), w = H * (0.006 + 0.011 * rnd(i + 1610));
        g.strokeStyle = tone([246, 252, 250], 0.04, 0.34 + 0.3 * wash);
        g.beginPath();
        g.moveTo(x - w, base + H * 0.002);
        g.quadraticCurveTo(x, base + H * (0.005 + 0.0015 * wash), x + w, base + H * 0.002);
        g.stroke();
      }
    };
    const birds = (x: number, h: number, spread: number, col: RGB) => {
      if (lit) return;
      g.strokeStyle = tone(col, 0.1);
      g.lineWidth = Math.max(1, H * 0.0016);
      g.beginPath();
      for (let i = 0; i < 5; i++) {
        const a = clock * (0.2 + 0.05 * i) + i * 1.9, s = H * (0.0085 - 0.0008 * i), flap = Math.sin(clock * 6 + i * 2) * 0.35;
        const bx = X(x + Math.cos(a) * spread), by = Y(h + 14 * (i % 3) + Math.sin(a) * 14);
        g.moveTo(bx - s, by - s * (0.25 + flap));
        g.quadraticCurveTo(bx - s * 0.4, by - s * (0.5 + flap * 0.4), bx, by);
        g.quadraticCurveTo(bx + s * 0.4, by - s * (0.5 + flap * 0.4), bx + s, by - s * (0.25 + flap));
      }
      g.stroke();
    };
    /** A small boat, rocking. Drawn 40 wide, bow to the left. */
    const boat = (x: number, down: number, size: number, body: (part: (pts: number[][], c: RGB) => void) => void) => {
      g.save();
      g.translate(X(x), base + H * down + Math.sin(clock * 1.3 + x) * H * 0.0012);
      g.rotate(Math.sin(clock * 1.1 + x) * 0.035);
      const k = (H * size) / 40;
      g.fillStyle = tone([246, 252, 250], 0.04, 0.45);
      g.fillRect(-22 * k, -0.8 * k, 50 * k, 1.8 * k);
      body((pts, c) => {
        g.fillStyle = tone(c, 0.05);
        g.beginPath();
        for (const [px, py] of pts) g.lineTo(px * k, -py * k);
        g.fill();
      });
      g.restore();
    };

    if (kind === "island") {
      foam(0, 1000, 20);
      birds(250, 270, 120, [60, 70, 80]);
      if (lit) lampGlow(g, X(543), Y(312), H, night);
      boat(1080, 0.012, 0.03, (part) => { // a wooden fishing boat
        part([[-20, 9], [-15, 0], [15, 0], [19, 7], [8, 5], [-8, 5]], [38, 84, 132]);
        part([[-19, 7.4], [-18, 5.6], [17, 4.4], [19, 6]], [214, 70, 54]);
        part([[1, 5], [1, 15], [12, 15], [12, 5]], [240, 236, 222]);
        part([[-1, 15], [-1, 17], [14, 17], [14, 15]], [190, 72, 56]);
        part([[-9, 5], [-9, 22], [-8, 22], [-8, 5]], [92, 72, 56]);
      });
    } else if (kind === "rock") {
      foam(0, 1000, 22);
      birds(300, 190, 150, [250, 252, 252]);
      if (lit) lampGlow(g, X(528), Y(238), H, night);
      boat(1075, 0.008, 0.03, (part) => { // a yacht with its sails down
        part([[-20, 7], [-14, 0], [15, 0], [18, 6]], [246, 246, 242]);
        part([[-6, 6], [-3, 10], [9, 10], [12, 6]], [206, 214, 220]);
        part([[-1, 8], [-1, 48], [0.4, 48], [0.4, 8]], [120, 128, 134]);
        part([[0, 11], [0, 13.5], [15, 12.5], [15, 11]], [52, 78, 118]);
      });
    } else if (kind === "peaks") {
      foam(20, 980, 20);
      boat(-60 + ((clock * 3) % 180), 0.024, 0.02, (part) => { // a speedboat off the village
        part([[-20, 8], [-13, 0], [17, 0], [19, 6]], [248, 248, 244]);
        part([[-4, 7], [-1, 13], [9, 13], [9, 7]], [70, 128, 168]);
      });
    } else if (kind === "stilts") {
      foam(480, 1000, 12);
      boat(430, 0.03, 0.022, (part) => { // a lepa, the boat of the Bajau Laut
        part([[-22, 11], [-14, 0], [15, 0], [21, 9], [9, 5], [-9, 5]], [152, 96, 58]);
        part([[-1, 5], [-1, 34], [0.6, 34], [0.6, 5]], [92, 66, 48]);
        part([[1.5, 9], [1.5, 33], [17, 27], [15, 9]], [226, 74, 58]);
        part([[1.5, 17], [1.5, 24], [16.3, 21], [15.7, 16]], [250, 206, 86]);
      });
    } else if (kind === "atoll") {
      g.lineCap = "round";
      for (let i = 0; i < 44; i++) { // rollers breaking on the outer reef
        const at = (i / 44) * 9.4 + 12, k = Math.floor(at) % RIM.length, a = RIM[k], b = RIM[(k + 1) % RIM.length], t = at % 1;
        const near = lerp(a[1], b[1], t), wash = Math.sin(clock * 1.1 + i * 1.7);
        const x = X(lerp(a[0], b[0], t)) + (rnd(i + 1650) - 0.5) * H * 0.01, y = RY(near) + (rnd(i + 1660) - 0.6) * H * 0.004, w = H * (0.004 + 0.01 * near * rnd(i + 1670));
        g.strokeStyle = tone([252, 255, 254], 0.02, 0.5 + 0.4 * wash);
        g.lineWidth = H * (0.0012 + 0.0022 * near);
        g.beginPath();
        g.moveTo(x - w, y);
        g.quadraticCurveTo(x, y + H * 0.002 * wash, x + w, y);
        g.stroke();
      }
      if (lit) lampGlow(g, X(330), RY(0.42) - tower * 0.87, H, night);
    } else if (kind === "platform") {
      const glint = 0.25 + 0.75 * Math.min(1, night * 1.5);
      for (let i = 0; i < 26; i++) { // the flare on the water
        const d = rnd(i + 1700), sway = Math.sin(clock * 1.6 + i * 2.3), w = H * (0.006 + 0.016 * d) * (0.6 + 0.4 * sway);
        g.fillStyle = css([255, 150, 76], (0.95 - 0.5 * d) * glint * (0.6 + 0.4 * sway));
        g.fillRect(X(TIP[0]) + (rnd(i + 1720) - 0.5) * H * (0.02 + 0.07 * d) - w / 2, base + H * (0.006 + 0.07 * d), w, H * 0.0016);
      }
      for (const p of PLATFORMS) for (let i = 0; i < p.n * p.w * 0.075; i++) { // deck lamps
        const x = X(p.x + p.w * (0.03 + 0.94 * rnd(i + p.x + 1740))), y = Y(p.b + p.fh * (Math.floor(rnd(i + p.x + 1760) * p.n) + 0.72));
        const r = Math.max(0.6, 1.7 * u) * (1 + 0.6 * night), a = 0.55 + 0.4 * night + 0.05 * Math.sin(clock * 3 + i);
        if (lit) { g.fillStyle = css([255, 196, 96], 0.2 * night); g.beginPath(); g.arc(x, y, r * 3.4, 0, TAU); g.fill(); }
        g.fillStyle = css([255, 232, 168], a);
        g.beginPath();
        g.arc(x, y, r, 0, TAU);
        g.fill();
      }
      const fx = X(TIP[0]), fy = Y(TIP[1]), s = 74 * u, lick = 1 + 0.12 * Math.sin(clock * 9) + 0.07 * Math.sin(clock * 23);
      const glow = g.createRadialGradient(fx - s * 0.2, fy - s * 0.4, 0, fx - s * 0.2, fy - s * 0.4, s * (1.5 + 1.6 * night));
      glow.addColorStop(0, css([255, 176, 84], 0.5 + 0.35 * night));
      glow.addColorStop(1, css([255, 140, 60], 0));
      g.fillStyle = glow;
      g.fillRect(fx - s * 3.4, fy - s * 3.5, s * 6.4, s * 6.2);
      for (const [k, c] of [[1, [255, 128, 40]], [0.72, [255, 190, 84]], [0.42, [255, 246, 206]]] as [number, RGB][]) { // blown to the left
        const sway = Math.sin(clock * 4.3 + k) * 0.06;
        g.fillStyle = css(c, 0.95);
        g.beginPath();
        g.moveTo(fx + s * 0.07 * k, fy);
        g.quadraticCurveTo(fx + s * 0.16 * k, fy - s * 0.42 * k, fx - s * (0.16 - sway) * k, fy - s * 0.66 * k);
        g.quadraticCurveTo(fx - s * 0.3 * k, fy - s * 0.74 * k, fx - s * (0.62 + sway) * k, fy - s * 0.98 * k * lick);
        g.quadraticCurveTo(fx - s * 0.52 * k, fy - s * 0.62 * k, fx - s * 0.36 * k, fy - s * 0.42 * k);
        g.quadraticCurveTo(fx - s * 0.2 * k, fy - s * 0.2 * k, fx - s * 0.06 * k, fy);
        g.fill();
      }
    }
    g.restore();

    /** Everything that stays still. Here y = 0 is the horizon. */
    function paint(c: CanvasRenderingContext2D) {
      const poly = (pts: number[][], fill: string | CanvasGradient) => { // on the sheet
        c.fillStyle = fill;
        c.beginPath();
        for (const [x, h] of pts) c.lineTo(X(x), Y(h));
        c.closePath();
        c.fill();
      };
      const box = (x: number, h: number, w: number, high: number, col: RGB, haze?: number) => { c.fillStyle = tone(col, haze); c.fillRect(X(x), Y(h + high), w * u, high * u); };
      const rail = (pts: number[][], w: number, col: RGB, haze?: number) => { // pairs of points
        c.strokeStyle = tone(col, haze);
        c.lineWidth = Math.max(0.5, w * u);
        c.beginPath();
        pts.forEach(([x, h], i) => (i % 2 ? c.lineTo(X(x), Y(h)) : c.moveTo(X(x), Y(h))));
        c.stroke();
      };
      const under = (top: (x: number) => number, x0: number, x1: number, bottom = 0) => {
        const pts = [[x0, bottom]];
        for (let i = 0; i <= 90; i++) { const x = lerp(x0, x1, i / 90); pts.push([x, top(x)]); }
        return [...pts, [x1, bottom]];
      };
      /** Colour in the water around the land, fading outwards. */
      const shallows = (x0: number, x1: number, reach: number, col: RGB, a: number) => {
        for (let i = 0; i < 10; i++) {
          c.fillStyle = tone(col, 0.03, a);
          c.beginPath();
          c.ellipse(X((x0 + x1) / 2), base, ((x1 - x0) / 2) * u * (1 + 0.012 * i), H * reach * ((i + 1) / 10), 0, 0, TAU);
          c.fill();
        }
      };
      /** Trees over everything under `top`, the lower ones in front. */
      const forest = (top: (x: number) => number, x0: number, x1: number, size: number, greens: RGB[], haze: number, seed: number, grows: (x: number, h: number, n: number) => boolean = () => true) => {
        const s = H * size, leaf = (col: RGB) => tone(col, haze), px0 = X(x0), px1 = X(x1);
        const tree = (px: number, h: number, r: number, n: number) => {
          const x = (px - left) / u, up = clamp(h / Math.max(1, top(x)), 0, 1);
          const patch = Math.sin(px / (H * 0.05) + seed) + Math.sin((h * u) / (H * 0.02) - px / (H * 0.08));
          let col = greens[Math.floor(rnd(n + 9) * greens.length) % greens.length];
          col = patch > 0 ? mix(col, [172, 184, 84], patch * 0.13) : mix(col, [14, 48, 40], -patch * 0.2);
          crown(c, leaf, px, Y(h), r, n, mix(col, [14, 46, 38], 0.34 * (1 - up) + 0.16 * (1 - (x - x0) / (x1 - x0))));
        };
        let most = 0;
        for (let i = 0; i <= 60; i++) most = Math.max(most, top(lerp(x0, x1, i / 60)));
        for (let px = px0, i = 0; px < px1; px += s * 0.72, i++) { // the ridge, a little ragged
          const h = top((px - left) / u), n = seed + i * 13;
          if (h * u > s * 0.5 && grows((px - left) / u, h, rnd(n + 5))) tree(px, h - (s * 0.25) / u, s * (0.5 + 0.45 * rnd(n)), n);
        }
        for (let up = most * u - s * 0.7, row = 1; up > s * 0.35; up -= s * 0.6, row++) {
          for (let px = px0 + s * rnd(row + seed), i = 0; px < px1; px += s * 0.95, i++) {
            const n = seed + row * 1000 + i * 17, x = (px + (rnd(n + 3) - 0.5) * s - left) / u, h = (up + (rnd(n + 7) - 0.5) * s * 0.5) / u;
            const r = s * (0.45 + 0.6 * rnd(n) * rnd(n + 1));
            if (h < top(x) - r / u && h * u > r * 0.9 && x > x0 && x < x1 && grows(x, h, rnd(n + 5))) tree(X(x), h, r, n);
          }
        }
      };
      /** Broken stone inside a shape: sunlit planes, shade and cracks running down. */
      const crags = (shape: number[][], n: number, seed: number, light: RGB, shade: RGB, crack: RGB) => {
        const xs = shape.map((p) => p[0]), hs = shape.map((p) => p[1]);
        const x0 = Math.min(...xs), w = Math.max(...xs) - x0, h0 = Math.min(...hs), high = Math.max(...hs) - h0;
        c.save();
        c.beginPath();
        for (const [x, h] of shape) c.lineTo(X(x), Y(h));
        c.clip();
        for (let i = 0; i < n; i++) {
          const x = x0 + w * rnd(seed + i), h = h0 + high * rnd(seed + i + 500), a = 7 + 15 * rnd(seed + i + 1000), b = 14 + 34 * rnd(seed + i + 1500), lean = (rnd(seed + i + 2000) - 0.5) * 12;
          if (i % 4 === 3) rail([[x, h], [x + lean * 0.4, h - b * 0.5], [x + lean * 0.4, h - b * 0.5], [x + lean, h - b]], 2, crack);
          else poly([[x, h], [x + a, h - b * 0.12], [x + a * 0.8 + lean, h - b], [x - a * 0.25 + lean, h - b * 0.78]], i % 4 === 1 ? tone(shade, 0.08, 0.5) : tone(light, 0.04, 0.62));
        }
        c.restore();
      };
      const lighthouse = (x: number, h: number, high: number, half: number, cap: RGB) => {
        const shade = c.createLinearGradient(X(x - half), 0, X(x + half), 0); // lit from the right, where the sun is
        shade.addColorStop(0, tone([166, 180, 196], 0.04));
        shade.addColorStop(0.6, tone([252, 252, 248], 0.02));
        poly([[x - half, h], [x - half * 0.74, h + high * 0.76], [x + half * 0.74, h + high * 0.76], [x + half, h]], shade);
        poly([[x - half * 1.25, h + high * 0.8], [x - half * 0.8, h + high * 0.72], [x + half * 0.8, h + high * 0.72], [x + half * 1.25, h + high * 0.8]], shade);
        box(x - half * 0.7, h + high * 0.8, half * 1.4, high * 0.13, lit ? [255, 236, 180] : [92, 112, 122]);
        poly([[x - half * 1.05, h + high * 0.93], [x, h + high * 1.02], [x + half * 1.05, h + high * 0.93]], tone(cap));
        rail([[x, h + high], [x, h + high * 1.14]], 1.4, cap);
      };
      const boulders = (x0: number, x1: number, n: number, size: number, seed: number, from: RGB, to: RGB) => {
        for (let i = 0; i < n; i++) {
          const s = H * size * (0.55 + 0.75 * rnd(seed + i));
          boulder(c, tone, X(lerp(x0, x1, (i + 0.8 * rnd(seed + i + 50)) / n)), base + H * 0.003 * rnd(seed + i + 90), s, s * (0.6 + 0.35 * rnd(seed + i + 130)), i + seed, H * 0.0008, from, to);
        }
      };

      if (kind === "island") { // Jarak: a steep jungle dome, pale boulders all round, the light on top
        const top = skyline([[0, 34], [12, 58], [84, 115], [167, 160], [254, 206], [322, 250], [380, 270], [477, 300], [535, 292], [622, 277], [690, 243], [767, 215], [826, 184], [884, 160], [922, 120], [985, 82], [1000, 28]]);
        shallows(30, 960, 0.034, [16, 74, 62], 0.09);
        shallows(150, 900, 0.018, [34, 146, 124], 0.06);
        lighthouse(543, 296, 46, 9, [70, 60, 62]);
        poly(under(top, 0, 1000), tone([20, 46, 30]));
        forest(top, 4, 996, 0.0145, [[56, 98, 46], [72, 116, 50], [92, 134, 56], [46, 86, 50], [112, 140, 64]], 0.05, 2100);
        boulders(-12, 1040, 58, 0.0085, 2300, [198, 168, 132], [226, 212, 190]);
      } else if (kind === "rock") { // Perak: white limestone crags under scrub, the light on the summit
        const top = skyline([[0, 2], [42, 36], [99, 70], [161, 110], [203, 138], [276, 156], [380, 168], [422, 182], [484, 193], [578, 199], [672, 195], [724, 182], [797, 148], [859, 115], [922, 75], [964, 45], [1000, 3]]);
        const cliff = (x: number) => 34 + 74 * Math.exp(-Math.pow((x - 560) / 190, 2)) + 9 * Math.sin(x / 21) + 6 * Math.sin(x / 8.3);
        const shape = under(top, 0, 1000);
        shallows(50, 940, 0.03, [16, 52, 72], 0.08);
        shallows(290, 760, 0.012, [44, 176, 174], 0.09);
        lighthouse(528, 194, 44, 7, [84, 92, 100]);
        const stone = c.createLinearGradient(0, Y(190), 0, Y(0));
        stone.addColorStop(0, tone([196, 192, 180]));
        stone.addColorStop(0.7, tone([176, 170, 162]));
        stone.addColorStop(1, tone([112, 104, 100]));
        poly(shape, stone);
        crags(shape, 420, 2500, [240, 237, 228], [104, 100, 100], [58, 56, 58]);
        const greens: RGB[] = [[86, 108, 48], [116, 132, 56], [60, 90, 44], [76, 102, 46], [142, 148, 70]];
        forest(top, 6, 994, 0.0095, greens, 0.06, 2700, (x, h, n) => {
          if (h < cliff(x)) return n < 0.1 && h > 16; // a few shrubs hold on to the face
          return n < (x > 235 && x < 400 && h > 84 ? 0.3 : 0.86); // the bare streak on the left shoulder
        });
        poly([[-4, 0], [0, 5], ...Array.from({ length: 40 }, (_, i) => [i * 25, 5 + 5 * rnd(i + 2900)]), [1000, 4], [1004, 0]], tone([48, 44, 46], 0.05, 0.85));
      } else if (kind === "peaks") { // Tioman: jungle mountains, the twin horns behind, beach and village
        const far = skyline([[-160, 0], [-110, 14], [-50, 26], [0, 22], [40, 30], [100, 24], [170, 0]]);
        const horns = skyline([[600, 60], [700, 122], [742, 112], [772, 118], [790, 140], [803, 122], [818, 143], [840, 116], [890, 96], [960, 40]]);
        const main = skyline([[0, 4], [60, 40], [130, 84], [230, 142], [300, 170], [344, 174], [400, 154], [440, 166], [495, 194], [540, 184], [575, 188], [625, 160], [700, 124], [780, 96], [850, 82], [920, 62], [970, 34], [1000, 3]]);
        const front = skyline([[70, 4], [150, 34], [260, 70], [350, 94], [410, 98], [500, 84], [600, 62], [700, 40], [790, 22], [860, 5]]);
        const pale = (t: (x: number) => number, x0: number, x1: number, col: RGB, haze: number) => poly(under(t, x0, x1, 4), tone(col, haze));
        shallows(-40, 1050, 0.05, [24, 150, 160], 0.05);
        shallows(420, 1030, 0.024, [116, 226, 206], 0.08);
        shallows(-20, 160, 0.016, [116, 226, 206], 0.08);
        pale(far, -160, 170, [70, 104, 122], 0.45);
        pale(horns, 600, 960, [62, 92, 112], 0.36);
        poly(under(main, 0, 1000), tone([26, 58, 48], 0.16));
        forest(main, 4, 996, 0.0105, [[48, 88, 62], [58, 102, 64], [72, 116, 66], [42, 80, 60]], 0.2, 3000);
        const face = [[426, 122], [440, 148], [452, 156], [466, 136], [478, 116], [456, 108], [440, 112]]; // the bare rock above the village
        poly(face, tone([136, 104, 90], 0.24));
        crags(face, 22, 3200, [176, 146, 126], [102, 82, 76], [84, 68, 64]);
        for (let i = 0; i < 6; i++) crown(c, (col) => tone(col, 0.2), X(424 + i * 11), Y(111 - 4 * Math.sin(i)), H * 0.0055, i * 29 + 3250, [58, 102, 64]);
        poly(under(front, 70, 860), tone([28, 62, 32]));
        forest(front, 74, 852, 0.0135, [[66, 112, 46], [86, 132, 52], [108, 148, 60], [54, 98, 48], [128, 158, 70]], 0.05, 3300);
        for (const [x0, x1] of [[-6, 150], [560, 1004]]) { // sand
          poly([[x0, 0], [lerp(x0, x1, 0.2), 9], [lerp(x0, x1, 0.7), 8], [x1, 0], [lerp(x0, x1, 0.5), -5]], tone([240, 222, 180], 0.03));
        }
        for (let i = 0; i < 13; i++) { // the village
          const x = 22 + i * 9.5 + 4 * rnd(i + 3500), h = 5 + 9 * rnd(i + 3520), w = 9 + 5 * rnd(i + 3540);
          box(x, h, w, 7, [240, 234, 220]);
          poly([[x - 2, h + 7], [x + w * 0.5, h + 13], [x + w + 2, h + 7]], tone(i % 4 ? [196, 82, 58] : [104, 126, 140]));
        }
        rail([[84, -1], [84, -9], [84, -1], [40, -8]], 2, [150, 126, 100]); // its jetty
        boulders(150, 560, 26, 0.0062, 3600, [150, 118, 92], [198, 176, 148]);
      } else if (kind === "stilts") { // Semporna: Bohey Dulang's peaks over the lagoon, and a village on the reef
        const isle = skyline([[10, 0], [70, 34], [140, 62], [190, 88], [214, 96], [250, 80], [280, 74], [312, 94], [334, 96], [372, 80], [410, 46], [440, 0]]);
        const bluff = skyline([[448, 4], [478, 26], [502, 46], [522, 78], [546, 100], [566, 104], [596, 88], [630, 64], [690, 40]]);
        const hill = skyline([[494, 3], [560, 44], [620, 92], [680, 126], [718, 140], [748, 136], [790, 142], [840, 122], [900, 84], [960, 46], [1004, 4]]);
        const sheet = (x0: number, x1: number, y: number, thick: number, col: RGB, a: number) => { c.fillStyle = tone(col, 0.03, a); c.beginPath(); c.ellipse(X((x0 + x1) / 2), H * y, ((x1 - x0) / 2) * u, H * thick, 0, 0, TAU); c.fill(); };
        const off = (H * 0.013) / u; // the far island sits nearer the horizon
        poly([[-220, off], [-180, off + 9], [-150, off + 14], [-110, off + 8], [-70, off]], tone([84, 118, 132], 0.5));
        const near = (H * 0.01) / u;
        poly(under((x) => Math.max(near, isle(x)), 10, 440, near), tone([40, 78, 76], 0.3));
        forest(isle, 16, 434, 0.0085, [[62, 104, 84], [74, 116, 84], [54, 92, 80]], 0.3, 4000, (_, h) => h * u > H * 0.0155);
        crags([[196, 70], [214, 94], [232, 82], [226, 58], [204, 54]], 16, 4100, [150, 160, 156], [70, 84, 92], [60, 72, 80]);
        const cliff = [[462, 6], [486, 32], [504, 48], [522, 78], [546, 100], [566, 104], [584, 94], [590, 60], [584, 22], [560, 6]];
        poly(under(bluff, 448, 690), tone([38, 74, 46], 0.12));
        forest(bluff, 540, 690, 0.0095, [[70, 116, 58], [88, 130, 62], [56, 98, 54]], 0.12, 4200);
        poly(cliff, tone([84, 90, 94], 0.12));
        crags(cliff, 70, 4300, [146, 150, 148], [52, 58, 66], [40, 44, 52]);
        for (let i = 0; i < 9; i++) crown(c, (col) => tone(col, 0.12), X(462 + i * 14), Y(9 + 5 * rnd(i + 4400)), H * 0.006, i * 31 + 4400, [62, 106, 54]);
        poly(under(hill, 494, 1004), tone([44, 86, 38]));
        forest(hill, 500, 998, 0.0115, [[88, 132, 50], [108, 150, 58], [128, 164, 66], [72, 114, 48], [146, 172, 78]], 0.05, 4500);
        // The lagoon: turquoise shelves and pale sandbars, with deep blue between them.
        for (let i = 0; i < 7; i++) sheet(420 - i * 12, 1040 + i * 14, 0.024 + i * 0.0008, 0.005 + i * 0.0018, [58, 206, 204], 0.13);
        sheet(520, 1000, 0.0245, 0.0032, [238, 224, 184], 0.95);
        sheet(20, 430, 0.0135, 0.0026, [104, 218, 212], 0.6);
        sheet(250, 420, 0.0215, 0.0017, [186, 238, 218], 0.75);
                for (let i = 0; i < 8; i++) sheet(-60 - i * 9, 400 + i * 9, 0.039, 0.004 + i * 0.0014, [66, 210, 206], 0.12);
        sheet(-10, 350, 0.04, 0.004, [206, 214, 170], 0.55);
        const down = (H * 0.04 - base) / u; // the village stands on the nearer reef
        const S = Math.max(46, (H * 0.022) / u); // one house
        box(-16, 0.3 * S - down, S * 1.16 * 5 + 50, S * 0.05, [150, 118, 86]);
        for (let i = 0; i < 26; i++) box(-10 + i * S * 0.24, -down, S * 0.03, S * 0.3, [92, 72, 56]);
        const roofs: RGB[] = [[196, 84, 62], [206, 214, 220], [178, 74, 58], [120, 132, 140], [204, 104, 74]], walls: RGB[] = [[226, 200, 160], [190, 148, 108], [236, 226, 206], [206, 172, 128], [162, 186, 184]];
        for (let i = 0; i < 5; i++) {
          const x = i * S * 1.16, h = S * (0.3 + 0.03 * (i % 2)) - down;
          for (const k of [0.06, 0.34, 0.62, 0.9]) box(x + S * k, -down, S * 0.045, S * 0.32, [84, 66, 52]);
          box(x, h, S, S * 0.36, walls[i]);
          box(x, h, S * 0.3, S * 0.36, mix(walls[i], [70, 66, 80], 0.3));
          box(x + S * 0.42, h, S * 0.17, S * 0.27, lit ? [255, 214, 130] : [88, 66, 52]);
          box(x + S * 0.7, h + S * 0.13, S * 0.17, S * 0.13, lit ? [255, 214, 130] : [70, 88, 100]);
          poly([[x - S * 0.12, h + S * 0.33], [x + S * 0.16, h + S * 0.64], [x + S * 0.84, h + S * 0.64], [x + S * 1.12, h + S * 0.33]], tone(roofs[i]));
          poly([[x - S * 0.12, h + S * 0.33], [x + S * 0.16, h + S * 0.64], [x + S * 0.3, h + S * 0.64], [x + S * 0.24, h + S * 0.33]], tone(mix(roofs[i], [40, 40, 60], 0.35)));
        }
      } else if (kind === "atoll") { // Layang-Layang: the whole reef, with its airstrip island
        const reef = (pts: number[][], fill: string | CanvasGradient, grow = 0) => {
          c.fillStyle = fill;
          c.beginPath();
          const at = (i: number) => { const [x, d] = pts[(i + pts.length) % pts.length]; return [X(x + (x - 500) * grow), RY(d) + (d - 0.5) * grow * H * 0.08]; };
          const mid = (i: number) => { const a = at(i), b = at(i + 1); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
          c.moveTo(mid(-1)[0], mid(-1)[1]);
          pts.forEach((_, i) => { const a = at(i), b = mid(i); c.quadraticCurveTo(a[0], a[1], b[0], b[1]); });
          c.fill();
        };
        for (let i = 5; i > 0; i--) reef(RIM, tone([22, 118, 136], 0.02, 0.12), i * 0.014);
        reef(RIM, tone([250, 254, 252], 0.02, 0.9), 0.006); // surf all the way round
        const flat = c.createLinearGradient(0, RY(0), 0, RY(1));
        flat.addColorStop(0, tone([92, 206, 196], 0.03));
        flat.addColorStop(0.45, tone([84, 200, 184], 0.03));
        flat.addColorStop(0.75, tone([104, 186, 158], 0.03));
        flat.addColorStop(1, tone([150, 178, 138], 0.03));
        reef(RIM, flat, -0.02);
        c.save(); // coral heads, sand and turquoise pools on the flat
        c.beginPath();
        for (const [x, d] of RIM) c.lineTo(X(x + (500 - x) * 0.05), lerp(RY(0.5), RY(d), 0.93));
        c.clip();
        for (let i = 0; i < 150; i++) {
          const d = 0.12 + 0.88 * rnd(i + 5000), x = 1000 * rnd(i + 5200), k = rnd(i + 5400);
          c.fillStyle = tone(k < 0.4 ? [70, 122, 92] : k < 0.7 ? [146, 232, 214] : [202, 196, 148], 0.03, 0.4);
          c.beginPath();
          c.ellipse(X(x), RY(d), (10 + 34 * rnd(i + 5600)) * u, H * (0.0006 + 0.0026 * d * rnd(i + 5800)), 0, 0, TAU);
          c.fill();
        }
        c.restore();
        reef([[380, 0.58], [470, 0.6], [560, 0.56], [680, 0.5], [800, 0.36], [780, 0.43], [700, 0.56], [560, 0.66], [430, 0.66]], tone([22, 78, 72], 0.03, 0.85));
        reef([[460, 0.24], [560, 0.14], [710, 0.075], [820, 0.055], [862, 0.1], [850, 0.21], [800, 0.33], [712, 0.43], [570, 0.5], [450, 0.49], [408, 0.41], [430, 0.31]], tone([70, 210, 206], 0.03));
        const deep = c.createLinearGradient(0, RY(0.06), 0, RY(0.48));
        deep.addColorStop(0, tone([14, 92, 146], 0.03));
        deep.addColorStop(1, tone([16, 128, 164], 0.03));
        reef([[478, 0.25], [570, 0.155], [710, 0.09], [810, 0.075], [838, 0.11], [826, 0.2], [776, 0.31], [700, 0.4], [570, 0.465], [466, 0.45], [432, 0.39], [448, 0.32]], deep);
        const island = [[168, 0.59], [305, 0.4], [430, 0.215], [482, 0.215], [476, 0.26], [414, 0.35], [396, 0.45], [308, 0.55], [212, 0.605]];
        reef(island.map(([x, d]) => [x, d + 0.022]), tone([112, 88, 66], 0.03));
        reef(island, tone([206, 176, 134], 0.03));
        reef([[196, 0.572], [430, 0.238], [446, 0.238], [226, 0.576]], tone([226, 218, 204], 0.03)); // the runway
        const stand = (x: number, d: number, w: number, high: number, col: RGB) => { c.fillStyle = tone(col, 0.04); c.fillRect(X(x), RY(d) - H * high, w * u, H * high); };
        for (let i = 0; i < 15; i++) {
          const t = rnd(i + 6000);
          crown(c, (col) => tone(col, 0.05), X(lerp(300, 440, t) + 16 * rnd(i + 6050)), RY(lerp(0.5, 0.3, t)) - H * 0.004, H * (0.0055 + 0.002 * rnd(i + 6100)), i * 37 + 6000, [70, 116, 58]);
        }
        for (const [x, d, w] of [[262, 0.53, 26], [356, 0.44, 30], [398, 0.37, 24], [436, 0.29, 20]]) { stand(x, d, w, 0.0095, [238, 232, 218]); stand(x - 3, d - 0.13, w + 6, 0.0028, [186, 86, 64]); }
        lighthouse(330, (base - RY(0.42)) / u, tower / u, (tower * 0.13) / u, [120, 130, 138]);
      } else if (kind === "platform") { // Cakerawala: four platforms joined by bridges, the flare and a supply ship
        const steel: RGB = [196, 164, 84], dim: RGB = [116, 100, 66], iron: RGB = [74, 72, 70];
        const truss = (x0: number, h0: number, x1: number, h1: number, deep: number, n: number, w: number, col: RGB, end = deep) => { // a lattice beam
          const pts: number[][] = [[x0, h0], [x1, h1], [x0, h0 + deep], [x1, h1 + end]];
          for (let i = 0; i < n; i++) {
            const a = i / n, b = (i + 1) / n, lo = (t: number) => [lerp(x0, x1, t), lerp(h0, h1, t)], hi = (t: number) => [lerp(x0, x1, t), lerp(h0 + deep, h1 + end, t)];
            pts.push(lo(a), hi(b), hi(a), lo(b));
          }
          rail(pts, w, col, 0.1);
        };
        for (const q of PLATFORMS) shallows(q.x, q.x + q.w, 0.012, [14, 40, 60], 0.06);
        truss(77, 34, 210, 34, 11, 12, 1.5, dim);
        truss(346, 54, 446, 54, 20, 9, 1.8, steel);
        truss(650, 66, 800, 66, 17, 13, 1.8, steel);
        for (const p of PLATFORMS) {
          const legs = p.w > 100 ? 4 : 3, a = p.x + p.w * 0.14, b = p.x + p.w * 0.86;
          const frame: number[][] = [];
          for (let i = 0; i < legs; i++) {
            const x = lerp(a, b, i / (legs - 1)), next = lerp(a, b, (i + 1) / (legs - 1));
            box(x - 2.5, -3, 5, p.b + 3, dim);
            if (i < legs - 1) frame.push([x, 0], [next, p.b], [x, p.b], [next, 0]);
          }
          rail(frame, 1.6, dim, 0.1);
          for (let k = 0; k < p.n; k++) {
            const h = p.b + k * p.fh, inset = k === p.n - 1 ? p.w * 0.1 : (k % 2) * 4;
            box(p.x + inset, h, p.w - inset * 2, p.fh, [62, 56, 48], 0.1);
            for (let i = 0, x = p.x + inset + 2; x < p.x + p.w - inset - 6; i++) { // tanks, pipes and cabins
              const n = p.x + k * 40 + i + 6500, w = 5 + 15 * rnd(n), high = p.fh * (0.45 + 0.45 * rnd(n + 200));
              box(x, h, Math.min(w, p.x + p.w - inset - x), high, ([[206, 176, 100], [136, 120, 88], [222, 214, 190], [158, 92, 64], [100, 104, 106], [180, 146, 72]] as RGB[])[Math.floor(rnd(n + 400) * 6) % 6], 0.08);
              x += w + 2 + 4 * rnd(n + 600);
            }
            box(p.x + inset - 3, h - 1.6, p.w - inset * 2 + 6, 3.4, steel);
            rail([[p.x + inset - 3, h + 6], [p.x + p.w - inset + 3, h + 6]], 0.8, [232, 204, 120]);
          }
          box(p.x + p.w * 0.1, p.b + p.n * p.fh - 1, p.w * 0.8, 3, steel);
        }
        const crane = (x: number, h: number, high: number, tx: number, th: number) => { box(x - 3, h, 6, high, [184, 96, 58]); truss(x, h + high, tx, th, 5, 8, 1.2, [186, 104, 62], 1); rail([[x, h + high + 14], [tx, th], [x, h + high], [x, h + high + 14]], 1, iron); };
        truss(16, 52, 18, 86, 0, 1, 2.2, steel);
        rail([[8, 52], [15, 84], [26, 52], [19, 84], [11, 64], [23, 64], [13, 74], [21, 74]], 1.4, steel);
        crane(246, 122, 16, 334, 140);
        crane(858, 120, 20, 800, 130);
        crane(972, 58, 10, 1004, 104);
        for (const [x, high] of [[884, 26], [898, 22], [912, 28], [926, 24], [494, 20], [508, 22], [522, 18]]) { box(x, 119, 7, high, [168, 160, 146]); box(x - 1, 117 + high, 9, 3, iron); }
        truss(470, 122, 560, 122, 10, 8, 1.2, dim);
        // The flare boom: two sides of a lattice leaning out to the right.
        const side = (t: number, r: number) => [lerp(lerp(588, 650, r), TIP[0] + (r - 0.5) * 9, t), lerp(74, TIP[1], t)];
        const boom: number[][] = [];
        for (let i = 0; i < 13; i++) { const a = i / 13, b = (i + 1) / 13; boom.push(side(a, 0), side(b, 0), side(a, 1), side(b, 1), side(a, 0), side(b, 1), side(a, 1), side(b, 0), side(a, 0), side(a, 1)); }
        rail(boom, 2.3, [92, 82, 66], 0.08);
        box(TIP[0] - 5, TIP[1] - 3, 10, 7, iron);
        // The supply ship, red below and white above.
        poly([[664, 24], [676, -3], [828, -3], [832, 11], [742, 11], [730, 22]], tone([178, 46, 42]));
        poly([[670, 10], [676, -3], [828, -3], [830, 3]], tone([112, 30, 34]));
        poly([[682, 23], [686, 46], [694, 58], [722, 58], [728, 23]], tone([242, 244, 244]));
        poly([[700, 24], [712, 48], [726, 24]], tone([70, 122, 158]));
        box(690, 47, 32, 5, lit ? [255, 232, 170] : [58, 74, 88]);
        rail([[706, 58], [706, 78], [699, 68], [713, 68]], 1.6, iron);
        for (const [x, w, col] of [[742, 18, [224, 158, 60]], [764, 14, [232, 232, 226]], [782, 20, [196, 84, 54]], [806, 12, [90, 112, 128]]] as [number, number, RGB][]) box(x, 11, w, 10, col);
      }
    }
  }

  /** The surface seen from above, between the horizon and the lens. */
  function drawSurface(g: CanvasRenderingContext2D, f: SceneFrame, pal: SkyStop, horizonY: number, waterY: number) {
    const { W, H } = f;
    const U = unitOf(W, H);
    const sea = g.createLinearGradient(0, horizonY, 0, waterY + 10);
    sea.addColorStop(0, css(mix(pal.sea, pal.hor, 0.5)));
    sea.addColorStop(1, css(mix(pal.sea, [4, 40, 54], 0.35)));
    g.fillStyle = sea;
    g.fillRect(0, horizonY, W, waterY - horizonY + 14);

    const sunX = celestialAt(f.hour).x * W;
    const depth = waterY - horizonY;
    for (let i = 0; i < 26 + fill(20, W, H); i++) {
      const p = Math.pow(rnd(i + 200), 1.5);
      const y = horizonY + 1 + p * depth;
      const glint = i < 26;
      const x = glint ? sunX + (rnd(i + 300) - 0.5) * U * (0.05 + 0.3 * p) : rnd(i + 300) * W;
      const w = (glint ? 0.03 : 0.07) * U * (0.3 + p);
      const a = (glint ? 0.75 : 0.16) * (0.25 + 0.75 * pal.light) * Math.pow(0.5 + 0.5 * Math.sin(clock * (1.5 + rnd(i)) + i * 2.3), 2);
      g.fillStyle = css(mix(glint ? pal.sun : pal.hor, WHITE, 0.35), a);
      g.fillRect(x - w / 2, y, w, 0.8 + p * 1.8);
    }
  }

  const swell = (x: number, W: number, H: number) =>
    (Math.sin((x / unitOf(W, H)) * 5.2 + clock * 1.1) * 0.6 + Math.sin((x / unitOf(W, H)) * 11 - clock * 1.7) * 0.25) * H * 0.009;

  function drawWater(g: CanvasRenderingContext2D, f: SceneFrame, pal: SkyStop, waterY: number, camDepth: number) {
    const { W, H } = f;
    const from = Math.max(0, waterY);
    const above = Math.max(0, camDepth - 14), below = Math.min(f.place.depth, camDepth + 30);
    const water = g.createLinearGradient(0, from, 0, H);
    water.addColorStop(0, css(mix(waterAt(above, pal), WHITE, 0.1 * pal.light * clamp(1 - above / 60, 0, 1))));
    water.addColorStop(0.45, css(waterAt(lerp(above, below, 0.5), pal)));
    water.addColorStop(1, css(mix(waterAt(below, pal), [1, 6, 14], 0.4)));
    g.fillStyle = water;
    g.beginPath();
    if (waterY > -20) {
      g.moveTo(0, waterY + swell(0, W, H));
      for (let x = 0; x <= W + 8; x += 8) g.lineTo(x, waterY + swell(x, W, H));
      g.lineTo(W, H);
      g.lineTo(0, H);
    } else g.rect(0, 0, W, H);
    g.fill();

    // Shafts of light, which reach further in clear water.
    const rays = clamp(1 - camDepth / f.place.look.sunlight, 0, 1) * (0.12 + 0.88 * pal.light);
    if (rays > 0.01) {
      g.save();
      g.globalCompositeOperation = "screen";
      const len = H * 0.95, y0 = waterY > -20 ? from + H * 0.009 : 0; // below the wave troughs
      const U = unitOf(W, H);
      const slant = (0.5 - celestialAt(f.hour).x) * U * 0.5;
      for (let i = 0; i < fill(6, W, H); i++) {
        const x = W * (rnd(i + 20) * 1.1 - 0.05) + Math.sin(clock * 0.25 + i * 2) * U * 0.05;
        const w = U * (0.03 + 0.07 * rnd(i + 30));
        const a = 0.1 * rays * (0.55 + 0.45 * Math.sin(clock * 0.6 + i * 1.9));
        const ray = g.createLinearGradient(0, from, 0, from + len);
        ray.addColorStop(0, css(mix(pal.sun, [150, 235, 240], 0.55), a));
        ray.addColorStop(1, css([120, 220, 235], 0));
        g.fillStyle = ray;
        for (const k of [1, 0.7, 0.4]) { // nested, so the edges fall off softly
          g.beginPath();
          g.moveTo(x - (w / 2) * k, y0);
          g.lineTo(x + (w / 2) * k, y0);
          g.lineTo(x + slant + w * 1.7 * k, from + len);
          g.lineTo(x + slant - w * 1.7 * k, from + len);
          g.fill();
        }
      }
      g.restore();
    }

    if (waterY > -20) {
      g.strokeStyle = css(mix(pal.hor, WHITE, 0.6), 0.35 + 0.45 * pal.light);
      g.lineWidth = 2;
      g.beginPath();
      for (let x = 0; x <= W + 8; x += 8) g.lineTo(x, waterY + swell(x, W, H));
      g.stroke();
    }
  }

  /** Passing fish in the distance, jellyfish in the dark: a sense of place at every depth. */
  function drawLife(g: CanvasRenderingContext2D, f: SceneFrame, pal: SkyStop, waterY: number, camDepth: number) {
    const { W, H } = f;
    const m = H * METRE;
    const water = waterAt(camDepth + 20, pal);
    const dusky = css(mix(water, [2, 10, 20], 0.55), 0.6), pale = css(mix(water, [96, 150, 176], 0.3), 0.5);
    const U = unitOf(W, H);
    const all = kindsFor(f.place);
    for (let s = 0; s < fill(43, W, H); s++) {
      const d = 4 + (s % 43) * 7 + (s >= 43 ? 3 : 0); // a group every 7 m or so, all the way down
      if (d > f.place.depth - 3) continue;
      const y0 = waterY + d * m * 0.8 + (camDepth * m) * 0.2; // slower than the jig: further away
      if (y0 < waterY + 20 || y0 < -90 || y0 > H + 90) continue;
      const kinds = all.filter((k) => { const sh: Shape = SHAPES[k]; return d <= sh.deep && (!sh.low || d > f.place.depth * 0.35); });
      if (!kinds.length) continue;
      const shape: Shape = SHAPES[kinds[(s * 3 + (s >= 43 ? 1 : 0) + Math.floor(s / kinds.length)) % kinds.length]];
      shape.path ??= new Path2D(shape.d);
      const dir = rnd(s + 40) > 0.5 ? 1 : -1;
      const x0 = wrap(rnd(s) * W * 2 + clock * (14 + 10 * rnd(s + 5)) * dir, W * 2) - W * 0.5;
      const size = U * shape.size * (0.85 + 0.4 * rnd(s + 9));
      const spread = size * Math.sqrt(shape.count - 1);
      g.fillStyle = d > 65 ? pale : dusky; // in the dark they show as faint pale shapes instead
      for (let i = 0; i < shape.count; i++) {
        const x = x0 + (rnd(s * 31 + i) - 0.5) * spread * 2.6;
        const y = y0 + (rnd(s * 17 + i) - 0.5) * spread * 1.1 + Math.sin(clock * 1.6 + i) * 3;
        const own = size * (0.88 + 0.24 * rnd(s * 13 + i));
        const beat = Math.sin(clock * (shape.size > 0.09 ? 4 : 8) + i);
        g.save();
        g.translate(x, y);
        g.rotate(beat * 0.025);
        g.scale(-dir * own * (0.97 + 0.03 * beat), own);
        g.fill(shape.path);
        g.restore();
      }
    }
    for (let j = 0; j < fill(12, W, H); j++) {
      const d = 150 + (j % 12) * 12.5 + (j >= 12 ? 5 : 0);
      if (d > f.place.depth) continue;
      const y = waterY + d * m + Math.sin(clock * 0.7 + j) * 12;
      if (y < -60 || y > H + 60) continue;
      const x = W * (0.24 + 0.68 * rnd(j + 60)) + Math.sin(clock * 0.3 + j * 2) * 16;
      const r = 8 + 10 * rnd(j + 70);
      const beat = 1 + 0.14 * Math.sin(clock * 2 + j);
      const hue: RGB = j % 3 === 0 ? [190, 130, 255] : [90, 225, 240];
      const halo = g.createRadialGradient(x, y, 0, x, y, r * 3.2);
      halo.addColorStop(0, css(hue, 0.2));
      halo.addColorStop(1, css(hue, 0));
      g.fillStyle = halo;
      g.fillRect(x - r * 3.2, y - r * 3.2, r * 6.4, r * 6.4);
      g.fillStyle = css(hue, 0.3);
      g.beginPath();
      g.ellipse(x, y, r * beat, r * 0.85, 0, Math.PI, TAU);
      g.fill();
      g.strokeStyle = css(hue, 0.35);
      g.lineWidth = 1;
      g.beginPath();
      for (let k = -2; k <= 2; k++) {
        g.moveTo(x + k * r * 0.35, y);
        g.quadraticCurveTo(x + k * r * 0.35 + Math.sin(clock * 1.5 + k + j) * 6, y + r, x + k * r * 0.25, y + r * 2.1);
      }
      g.stroke();
    }
  }

  function drawSeabed(g: CanvasRenderingContext2D, f: SceneFrame, pal: SkyStop, waterY: number) {
    const { W, H } = f;
    const y = waterY + (f.place.depth + 1.2) * H * METRE;
    if (y > H * (1 + REEF_UP)) return;
    const art = reefFor(f.place, W, H, g.getTransform().a || 1, pal);
    g.drawImage(art, -12, y - H * REEF_UP, W + 24, H * (REEF_UP + REEF_DOWN));
  }

  /** Marine snow. It streams sideways with the tide, so a strong current can be seen. */
  function drawSnow(g: CanvasRenderingContext2D, f: SceneFrame, waterY: number, camDepth: number, near: boolean) {
    const { W, H } = f;
    const scroll = camDepth * H * METRE;
    const deep = clamp(camDepth / 200, 0, 1);
    const count = fill(near ? 14 : 60, W, H), first = near ? 1000 : 0;
    for (let i = first; i < first + count; i++) {
      const z = near ? 1.4 : 0.35 + 0.65 * rnd(i + 500);
      const x = wrap(rnd(i + 600) * W + drift * z, W);
      const y = wrap(rnd(i + 700) * H - scroll * z - clock * 3 * z, H);
      if (y < waterY + 12) continue;
      const lumen = deep > 0.4 && i % 6 === 0;
      const a = lumen ? 0.75 * Math.abs(Math.sin(clock * 0.8 + i)) : near ? 0.1 : 0.14 + 0.24 * z;
      g.fillStyle = lumen ? `rgba(120,240,240,${a})` : `rgba(205,232,240,${a})`;
      g.beginPath();
      g.arc(x, y, near ? 2.6 + rnd(i) * 2 : 0.5 + z * 0.9, 0, TAU);
      g.fill();
    }
  }

  /** The assist rig: cord, squid skirt and one open hook, tied in at the jig's nose. */
  function drawAssist(g: CanvasRenderingContext2D, x: number, y: number, len: number, angle: number, deep: number) {
    const side = hookSide;
    g.save();
    g.translate(x, y);
    g.rotate(angle);
    g.lineCap = "round";
    g.strokeStyle = "#8d9aa3";
    g.lineWidth = len * 0.045;
    g.beginPath(); // braided cord, shadow then white
    g.moveTo(0, 0);
    g.lineTo(0, len * 0.36);
    g.stroke();
    g.strokeStyle = "#f3f6f7";
    g.lineWidth = len * 0.028;
    g.stroke();

    const tail = (i: number, from: number, to: number) => {
      const wave = Math.sin(clock * 3.2 + i * 1.1) * len * 0.05;
      g.moveTo(i * len * 0.012, len * from);
      g.quadraticCurveTo(i * len * 0.035 + wave * 0.4, len * (from + to) * 0.5, i * len * 0.05 + wave, len * (to - Math.abs(i) * 0.018));
    };
    g.lineWidth = len * 0.034;
    g.strokeStyle = "#b8184a";
    g.beginPath();
    for (const i of [-2.5, -0.8, 0.9, 2.4]) tail(i, 0.46, 0.86);
    g.stroke();

    // The hook: a straight shank, a round bend, and a point with a barb.
    const b = len * 0.135, bottom = len * 0.66;
    const hook = () => {
      g.beginPath();
      g.moveTo(0, len * 0.42);
      g.lineTo(0, bottom);
      g.bezierCurveTo(0, bottom + b * 1.35, side * b * 2, bottom + b * 1.35, side * b * 2, bottom - b * 0.1);
      g.lineTo(side * b * 1.82, bottom - b * 0.95);
      g.stroke();
    };
    g.strokeStyle = "#39454e";
    g.lineWidth = Math.max(1.9, len * 0.05);
    hook();
    g.strokeStyle = "#e6eef2";
    g.lineWidth = Math.max(0.8, len * 0.02);
    hook();
    g.beginPath();
    g.moveTo(side * b * 1.86, bottom - b * 0.7);
    g.lineTo(side * b * 1.5, bottom - b * 0.35);
    g.stroke();

    g.lineWidth = len * 0.03;
    g.strokeStyle = "#ff5a86";
    g.beginPath();
    for (const i of [-1.7, 0, 1.7]) tail(i, 0.46, 0.9);
    g.stroke();
    const head = g.createRadialGradient(-len * 0.02, len * 0.4, 0, 0, len * 0.43, len * 0.11);
    head.addColorStop(0, "#ffc2d2");
    head.addColorStop(0.45, "#ff4d7d");
    head.addColorStop(1, "#b8184a");
    g.fillStyle = head;
    g.beginPath();
    g.ellipse(0, len * 0.43, len * 0.055, len * 0.1, 0, 0, TAU);
    g.fill();
    if (deep > 0) {
      g.fillStyle = `rgba(255,150,185,${0.35 * deep})`;
      g.fill();
    }
    g.fillStyle = "#1a0510";
    g.beginPath();
    g.arc(side * len * 0.02, len * 0.46, len * 0.014, 0, TAU);
    g.fill();
    g.restore();
  }

  /** Fine bubbles hanging where the jig has just been, so the shape of its fall can be read. */
  function drawTrail(g: CanvasRenderingContext2D, f: SceneFrame, x: number, y: number, waterY: number) {
    const last = trail[trail.length - 1];
    if (!last || clock - last.at > 0.06) trail.push({ x, y: y - waterY, at: clock });
    while (trail.length && clock - trail[0].at > 3.2) trail.shift();
    const size = clamp(unitOf(f.W, f.H) / 360, 0.8, 1.5);
    trail.forEach((p, i) => {
      const age = (clock - p.at) / 3.2;
      if (p.y < 4 || age < 0.03) return;
      g.fillStyle = `rgba(214,246,250,${0.42 * (1 - age) * Math.min(1, flutter * 1.6 + lift)})`;
      g.beginPath();
      g.arc(p.x + Math.sin(i * 2.4) * size, waterY + p.y - age * 5 * size, size * (0.9 + 0.5 * rnd(i)) * (1 - age * 0.4), 0, TAU);
      g.fill();
    });
  }

  /** Draws the jig hanging from its nose at (x, y), which is exactly where the line ends. */
  function drawJig(g: CanvasRenderingContext2D, f: SceneFrame, x: number, y: number, tilt: number, roll: number, camDepth: number) {
    const s = clamp(unitOf(f.W, f.H) / 360, 0.8, 1.5) * (0.82 + (f.jigWeight / 300) * 0.5);
    const style = f.jigStyle, len = 40 * s * style.length, w = 9 * s * style.width, half = w * style.half;
    const deep = clamp((camDepth - 40) / 120, 0, 1);
    if (deep > 0) {
      const r = len * 2.4;
      const glow = g.createRadialGradient(x, y + len / 2, 0, x, y + len / 2, r);
      glow.addColorStop(0, `rgba(110,240,220,${0.3 * deep})`);
      glow.addColorStop(1, "rgba(110,240,220,0)");
      g.fillStyle = glow;
      g.fillRect(x - r, y + len / 2 - r, r * 2, r * 2);
    }
    drawAssist(g, x, y, 40 * s, assist, deep); // the same hook on every jig
    g.save();
    g.translate(x, y);
    g.rotate(tilt);
    g.translate(0, len / 2); // the body is drawn around its middle
    g.scale(0.4 + 0.6 * Math.abs(roll), 1); // rolling shows the thin edge, then the wide face
    const body = g.createLinearGradient(-half * 0.78, 0, half * 0.78, 0); // within the jig's real width, so both colours show
    [0, 0.4, 0.62, 1].forEach((at, i) => body.addColorStop(at, css(style.colors[i])));
    const outline = () => {
      g.beginPath();
      g.moveTo(0, -len / 2);
      for (const c of style.outline) g.bezierCurveTo(c[0] * w, c[1] * len, c[2] * w, c[3] * len, c[4] * w, c[5] * len);
    };
    g.save(); // the far side, for thickness
    g.translate(w * 0.13, w * 0.1);
    g.fillStyle = "#0b2836";
    outline();
    g.fill();
    g.restore();
    g.fillStyle = body;
    outline();
    g.fill();
    // Glow paint, in the jig's own pattern.
    const paint = `rgba(150,255,225,${0.25 + 0.65 * deep})`;
    g.fillStyle = paint;
    g.strokeStyle = paint;
    if (style.glow === "bars") for (let i = -1; i <= 2; i++) g.fillRect(-w * 0.34, i * len * 0.13 - 1, w * 0.68, 1.8 * s);
    else {
      g.save();
      outline();
      g.clip();
      g.beginPath();
      if (style.glow === "stripe") g.rect(-half * 0.16, -len * 0.24, half * 0.36, len * 0.62);
      if (style.glow === "tail") g.rect(-w, len * 0.2, w * 2, len * 0.3);
      if (style.glow === "dots") for (let i = 0; i < 4; i++) { const r = 1.5 * s; g.moveTo(-w * 0.2 + r, len * (-0.14 + i * 0.14)); g.arc(-w * 0.2, len * (-0.14 + i * 0.14), r, 0, TAU); }
      g.fill();
      if (style.glow === "zebra") {
        g.lineWidth = 2 * s;
        g.beginPath();
        for (let i = -1; i <= 3; i++) { g.moveTo(-w, len * (i * 0.13 + 0.06)); g.lineTo(w, len * (i * 0.13 - 0.1)); }
        g.stroke();
      }
      g.restore();
    }
    // Rounded metal: both edges fall into shadow, and a hard highlight slides as it rolls.
    g.save();
    outline();
    g.clip();
    const round = g.createLinearGradient(-half * 1.04, 0, half * 1.04, 0);
    round.addColorStop(0, "rgba(2,16,28,.4)");
    round.addColorStop(0.16, "rgba(2,16,28,0)");
    round.addColorStop(0.84, "rgba(2,16,28,0)");
    round.addColorStop(1, "rgba(2,16,28,.45)");
    g.fillStyle = round;
    g.fillRect(-w, -len / 2, w * 2, len);
    const ends = g.createLinearGradient(0, -len / 2, 0, len / 2);
    ends.addColorStop(0, "rgba(255,255,255,.2)");
    ends.addColorStop(0.35, "rgba(255,255,255,0)");
    ends.addColorStop(0.6, "rgba(2,16,28,0)");
    ends.addColorStop(1, "rgba(2,16,28,.4)");
    g.fillStyle = ends;
    g.fillRect(-w, -len / 2, w * 2, len);
    g.fillStyle = "rgba(255,255,255,.85)";
    g.beginPath();
    g.ellipse(-w * 0.12 + roll * w * 0.12, -len * 0.06, w * 0.055, len * 0.24, 0, 0, TAU);
    g.fill();
    g.restore();
    g.fillStyle = "#e9f1f4";
    g.beginPath();
    g.arc(0, -len * 0.33, 2.5 * s, 0, TAU);
    g.fill();
    g.fillStyle = "#04131f";
    g.beginPath();
    g.arc(0, -len * 0.33, 1.7 * s, 0, TAU);
    g.fill();
    const flash = Math.pow(Math.max(0, roll), 10) * (0.25 + 0.75 * flutter);
    if (flash > 0.05) {
      g.fillStyle = `rgba(255,255,255,${flash * 0.9})`;
      g.beginPath();
      g.ellipse(0, 0, w * 0.35, len * 0.42, 0, 0, TAU);
      g.fill();
    }
    g.restore();
  }

  /** Draws a fish with its mouth at (x, y). reveal: 0 = dark shape, 1 = full artwork. */
  function drawFish(g: CanvasRenderingContext2D, name: string, x: number, y: number, len: number, reveal: number, effort: number) {
    const sp = spriteFor(name);
    const f = Math.abs(facing) < 0.15 ? Math.sign(facing || 1) * 0.15 : facing;
    g.save();
    g.translate(x, y);
    g.scale(f, 1);
    g.rotate(pitch);
    if (!sp) {
      g.scale(len, len);
      g.fillStyle = "#7fe3f0";
      g.translate(0, -0.006);
      g.fill(genericPath());
      g.translate(0, 0.012);
      g.fillStyle = "#04131f";
      g.fill(genericPath());
      g.restore();
      return;
    }
    // Built upright on its own canvas first, in slices. The body snakes towards and away
    // from the viewer: slices turned side-on get narrower, nearer ones get taller, and the
    // light rolls along the flank. Done here, the joins between slices never show.
    const N = 32, pad = Math.ceil(sp.h * 0.2), sw = sp.w / N;
    stage ??= newCanvas(1, 1);
    const cw = sp.w + 8, ch = sp.h + pad * 2;
    if (stage.width !== cw || stage.height !== ch) { stage.width = cw; stage.height = ch; }
    const o = stage.getContext("2d")!;
    o.clearRect(0, 0, cw, ch);
    const beat = clock * (5 + effort * 9);
    const amp = 0.25 + 0.75 * effort;
    const turn = (t: number) => Math.sin(t * 4.6 - beat) * amp * (0.12 + 0.95 * t * t); // yaw, radians
    const body = blended(sp, reveal);
    const light = o.createLinearGradient(0, 0, sp.w, 0);
    // The glowing outline goes down first, whole, so none of it leaks through the joins.
    for (const outline of reveal < 1 ? [true, false] : [false]) {
      let x0 = 0, near = 0;
      for (let i = 0; i < N; i++) {
        const t = (i + 0.5) / N, yaw = turn(t);
        const sx = Math.floor(i * sw), ex = Math.floor((i + 1) * sw);
        const over = Math.min(sp.w - ex, 2);
        const wide = Math.cos(yaw);
        near += Math.sin(yaw) / N;
        const tall = sp.h * (1 + clamp(near * 0.7, -0.16, 0.16));
        const top = pad + sp.mouthY * (sp.h - tall);
        if (outline) {
          o.drawImage(sp.rim, sx, 0, ex - sx + over, sp.h, x0, top - (1.8 * sp.w) / len, (ex - sx + over) * wide, tall);
          x0 += (ex - sx) * wide;
          continue;
        }
        o.drawImage(body, sx, 0, ex - sx + over, sp.h, x0, top, (ex - sx + over) * wide, tall);
        light.addColorStop(clamp(x0 / sp.w, 0, 1), yaw > 0 ? css([255, 255, 255], yaw * 0.3) : css([2, 12, 26], -yaw * 0.55));
        x0 += (ex - sx) * wide;
      }
      if (outline) { // fade it as the artwork shows through
        o.globalCompositeOperation = "destination-out";
        o.fillStyle = css([0, 0, 0], 0.25 + 0.75 * reveal);
        o.fillRect(0, 0, cw, ch);
        o.globalCompositeOperation = "source-over";
      }
    }
    o.globalCompositeOperation = "source-atop";
    o.fillStyle = light;
    o.fillRect(0, 0, cw, ch);
    o.globalCompositeOperation = "source-over";
    const k = len / sp.w;
    g.drawImage(stage, 0, -(pad + sp.mouthY * sp.h) * k, cw * k, ch * k);
    g.restore();
  }

  /**
   * How long a fish is drawn. Its real length comes from its weight and build. Fish up to about
   * half a metre are close to true scale beside the jig; bigger ones are eased down to fit.
   */
  const fishLength = (name: string, kg: number, U: number) => {
    const cm = Math.cbrt((kg * 1e5) / (BUILD[name] ?? 1.25));
    return U * 0.66 * (1 - Math.exp(-cm / 110));
  };

  function drawRod(g: CanvasRenderingContext2D, W: number, H: number, tx: number, ty: number, bend: number) {
    const U = unitOf(W, H);
    // On a wide screen the butt is further off, so it sits lower to keep the rod's angle.
    const bx = W + 24, far = Math.max(1, (bx - tx) / (U * 0.78 + 24));
    const by = ty - bend * H * 0.05 + H * 0.12 * Math.pow(far, 1.6);
    const cx = lerp(tx, bx, 0.42 - bend * 0.2), cy = ty - H * (0.03 + 0.1 * bend);
    const at = (t: number) => ({
      x: (1 - t) * (1 - t) * bx + 2 * (1 - t) * t * cx + t * t * tx,
      y: (1 - t) * (1 - t) * by + 2 * (1 - t) * t * cy + t * t * ty,
    });
    const s = clamp(U / 360, 0.85, 1.5);
    g.lineCap = "round";
    for (const pass of [0, 1]) {
      for (let i = 0; i < 22; i++) {
        const a = at(i / 22), b = at((i + 1) / 22);
        const w = lerp(8, 1.7, Math.pow(i / 21, 0.7)) * s;
        g.strokeStyle = pass ? "rgba(150,215,230,.5)" : i > 19 ? "#4DD0E1" : "#0a1118";
        g.lineWidth = pass ? w * 0.2 : w;
        g.beginPath();
        g.moveTo(a.x, a.y - (pass ? w * 0.24 : 0));
        g.lineTo(b.x, b.y - (pass ? w * 0.24 : 0));
        g.stroke();
      }
    }
    g.strokeStyle = "#9fb4c0";
    g.lineWidth = 1.3 * s;
    for (const t of [0.35, 0.55, 0.71, 0.84, 0.94]) { // line guides
      const p = at(t);
      g.beginPath();
      g.arc(p.x, p.y + 4 * s * (1.25 - t), 3.6 * s * (1.3 - t), 0, TAU);
      g.stroke();
    }
  }

  function drawBubbles(g: CanvasRenderingContext2D, f: SceneFrame, waterY: number) {
    const s = f.dt / 60;
    bubbles = bubbles.filter((b) => (b.life -= s * (b.drop ? 0.8 : 0.55)) > 0 && (b.drop || b.y > waterY));
    for (const b of bubbles) {
      b.vy += (b.drop ? 620 : -90) * s;
      b.vx *= 1 - 1.6 * s;
      b.x += b.vx * s;
      b.y += b.vy * s;
      g.beginPath();
      g.arc(b.x, b.y, b.r, 0, TAU);
      if (b.drop) {
        g.fillStyle = `rgba(235,250,255,${b.life * 0.85})`;
        g.fill();
      } else {
        g.strokeStyle = `rgba(200,240,250,${b.life * 0.7})`;
        g.lineWidth = 1;
        g.stroke();
      }
    }
  }

  return function draw(g: CanvasRenderingContext2D, f: SceneFrame) {
    WATER = f.place.look.water;
    const { W, H, dt } = f;
    const U = unitOf(W, H), wide = W > U * 1.2;
    const still = f.reducedMotion;
    if (!still) clock += dt / 60;
    modeT += dt / 60;
    drift += still ? 0 : (0.05 + f.currentFactor * 0.009) * dt;

    const m = H * METRE;
    const changed = mode !== f.mode;
    const before = mode;
    if (changed) { mode = f.mode; modeT = 0; }

    // Camera. The cover floats just under the surface.
    const depth = f.mode === "cover" ? 8.5 + Math.sin(clock * 0.3) * 0.8 : f.depth;
    const waterY = Math.min(H * WATERLINE, H * FOLLOW - depth * m);
    const horizonY = waterY - H * (WATERLINE - HORIZON);
    const camDepth = Math.max(0, (H * FOLLOW - waterY) / m - (FOLLOW - WATERLINE) / METRE);
    const pal = paletteAt(f.hour);
    const targetY = waterY + depth * m;

    const fighting = f.mode === "fight";
    const hooked = fighting || f.mode === "landed" || f.mode === "lost";

    // Fish pose, eased so turns and dives read as movement.
    const vx = f.fishX - lastFishX;
    lastFishX = f.fishX;
    const side = wide && f.mode === "landed" ? 1 : Math.abs(vx) > 0.0015 ? -Math.sign(vx) : Math.sign(facing) || 1;
    facing += (side - facing) * ease(0.09, dt);
    const wantPitch = f.mode === "landed" ? (wide && modeT > 1.5 ? 0 : 0.95 - modeT * 1.5) : f.running || f.mode === "lost" ? -0.6 : fighting ? 0.55 : 0.12;
    pitch += (wantPitch + Math.sin(clock * 2.3) * 0.08 - pitch) * ease(0.08, dt);

    // Events
    if (changed && f.mode === "sink" && before === "surface") burst(W / 2, waterY, 18, 150, true);
    if (changed && f.mode === "strike") { shake = 9; burst(W / 2, targetY, 22, 130); }
    if (f.running && !wasRunning) { shake = 7; burst(mouth.x, mouth.y, 16, 120); }
    if (changed && f.mode === "landed") { shake = 8; burst(mouth.x || W / 2, waterY, 60, 420, true); }
    if (changed && f.mode === "lost") shake = 10;
    if (f.running && Math.random() < 0.35 * dt) burst(mouth.x, mouth.y, 1, 40);
    if (f.lifting && !fighting && Math.random() < 0.15 * dt) burst(W / 2, targetY, 1, 25);
    wasRunning = f.running;
    shake *= Math.pow(0.9, dt);

    g.clearRect(0, 0, W, H);
    g.save();
    if (!still && shake > 0.2) g.translate(Math.sin(f.now * 0.09) * shake, Math.cos(f.now * 0.11) * shake * 0.7);

    if (waterY > -20) {
      drawSky(g, f, pal, horizonY);
      drawSurface(g, f, pal, horizonY, waterY);
      const { coast } = f.place.look; // nearer than the horizon
      if (coast === "headland") drawCapeRachado(g, f, pal, horizonY);
      else if (coast === "islands") drawLighthouseRock(g, f, pal, horizonY);
      else if (coast !== "distant") drawLandmark(g, f, pal, horizonY);
    }
    drawWater(g, f, pal, waterY, camDepth);
    drawLife(g, f, pal, waterY, camDepth);
    drawSnow(g, f, waterY, camDepth, false);
    drawSeabed(g, f, pal, waterY);

    if (f.mode === "cover") {
      // One of your species glides past at a time, turning around at each side.
      const lap = clock * 0.055 * (U / W) + 0.25;
      const p = wrap(lap, 1), n = Math.floor(lap);
      facing = n % 2 ? -1 : 1;
      pitch = Math.sin(clock * 0.5) * 0.07;
      const x = facing > 0 ? lerp(W + U * 0.1, -U * 0.8, p) : lerp(-U * 0.1, W + U * 0.8, p);
      drawFish(g, COVER_FISH[n % COVER_FISH.length], x, waterY + H * (wide ? 0.27 : 0.13) + Math.sin(clock * 0.6) * H * 0.02, U * (wide ? 0.86 : 0.62), 1, 0.25);
      spriteFor(COVER_FISH[(n + 1) % COVER_FISH.length]);
    } else {
      const REACH = U * 0.28;
      const wantLoad = fighting ? 0.25 + (f.tension / 100) * 0.75 : f.mode === "strike" ? 0.55 + 0.2 * Math.sin(clock * 22) : f.lifting ? 0.32 : 0.06;
      load += (wantLoad - load) * ease(f.mode === "lost" ? 0.35 : 0.14, dt);
      tipX += ((fighting ? 0.5 + f.rodX * 0.28 : hooked ? tipX : 0.5) - tipX) * ease(0.3, dt);
      lift += ((f.lifting && !fighting ? 1 : 0) - lift) * ease(0.15, dt);
      if (changed && f.mode === "sink") { flutterT = 0; fresh = true; trail = []; dart = 0; fallSide = 1; }
      if (wasLifting && !f.lifting) { flutterT = 0; fresh = false; fallSide = -liftSide; } // falls back across its own path
      if (!wasLifting && f.lifting) liftSide = -liftSide;
      dart += ((f.lifting && f.mode === "sink" ? liftSide * f.dart : 0) - dart) * ease(f.lifting ? 0.12 : 0.045, dt);
      // A first drop starts straight and loosens into the jig's own action; letting go after
      // a lift sets it off at once. On the seabed it hangs still.
      const burstOfAction = !fresh && flutterT < 2.6;
      if (f.mode !== "sink" || f.lifting || f.depth >= f.place.depth - 0.05) flutter += (0 - flutter) * ease(0.2, dt);
      else flutter += ((burstOfAction ? 1 : 0.65) - flutter) * ease(burstOfAction ? 0.16 : 0.025, dt);
      flutterT += still ? 0 : dt / 60;
      wasLifting = f.lifting;
      hang += ((f.mode === "surface" ? 1 : 0) - hang) * ease(0.1, dt);

      // The rod belongs to the boat: it slides off the top as the camera sinks, and comes
      // back when a fish is nearly up. Its rest height clears the gauges, taller in a fight.
      const wantRest = fighting || f.mode === "lost" || f.mode === "landed" ? Math.max(H * 0.3, 212) : Math.max(H * 0.19, 118);
      restY = restY ? restY + (wantRest - restY) * ease(0.08, dt) : wantRest;
      const tx = W / 2 + (tipX - 0.5) * U;
      const rodY = waterY - H * WATERLINE + restY + load * H * 0.05 - lift * H * 0.045 + Math.sin(clock * 1.3) * H * 0.006;
      const ty = Math.max(rodY, -20); // with the rod out of view, the line runs off the top

      const drift = fallSpeed(f.jigStyle, flutterT) * fallSide;
      let endX = W / 2, endY = targetY, hitSize = 0;
      if (f.fish && f.mode !== "surface" && f.mode !== "sink") {
        const len = fishLength(f.fish.name, f.fish.weightKg, U);
        hitSize = len + U * 0.1;
        const reveal = f.mode === "landed" ? 1 : clamp(1 - (depth - 5) / 22, 0, 1);
        let x = W / 2 + f.fishX * REACH, y = targetY + Math.sin(clock * 3) * 4;
        if (f.mode === "strike") { // lunges in from the side and takes the jig
          facing = -1;
          const t = Math.min(1, modeT / 0.22);
          x = W / 2 - (1 - t) * (1 - t) * U * 0.8 + Math.sin(clock * 17) * 5;
        } else if (f.mode === "landed") { // clears the water
          y = waterY - Math.sin(Math.min(1, modeT / 1.5) * Math.PI) * H * 0.2;
          if (wide) {
            const t = Math.min(1, modeT / 1.5);
            x = lerp(x, W / 2, t);
            y += t * H * 0.07 + Math.sin(clock * 1.4) * H * 0.006 * t;
          }
        } else if (f.mode === "lost") { // swims off into the dark
          x -= facing * modeT * modeT * U * 1.1;
          y += modeT * modeT * H * 0.45;
        }
        drawFish(g, f.fish.name, x, y, len, reveal, f.running || f.mode === "lost" ? 1 : fighting ? 0.35 + 0.3 * (f.tension / 100) : 0.7);
        mouth = { x, y };
        endX = x;
        endY = y;
      } else {
        endY += hang * (Math.sin(clock * 1.3) * H * 0.008 - H * 0.075);
        endX += hang * Math.sin(clock * 1.7) * 4;
        // A lift darts the jig up; let go and it falls in its own way.
        const fall = f.jigStyle.fall(flutterT);
        endX += (fall.x * fallSide * flutter + dart + (still ? 0 : Math.sin(clock * 21) * 0.004 * lift)) * U;
        endY += -lift * H * 0.07 + fall.y * H * flutter;
        if (f.mode === "sink" && !still) drawTrail(g, f, endX, endY, waterY);
      }
      if (changed && f.mode === "lost") lostY = endY;

      // The line: bowed by the tide while sinking, tight and humming in a fight.
      const taut = clamp((f.tension - 55) / 45, 0, 1);
      const danger = f.spoolEmpty || (fighting && f.tension > 85);
      g.strokeStyle = danger ? "#FF3B47" : fighting ? css(mix([225, 240, 246], [255, 176, 32], taut), 0.9) : "rgba(225,240,246,.65)";
      g.lineWidth = fighting ? 1.5 + taut : 1.3;
      g.beginPath();
      g.moveTo(tx, ty);
      if (f.mode === "lost") {
        const slack = Math.max(0, 1 - modeT * 1.6); // parted line springs back to the rod
        g.quadraticCurveTo(tx + Math.sin(clock * 14) * 30, ty + Math.max(0, lostY - ty) * 0.5 * slack, tx + Math.sin(clock * 9) * 46, ty + H * 0.05 + Math.max(0, lostY - ty) * slack * slack);
      } else {
        const bow = hooked ? 0 : (f.currentFactor / f.jigWeight) * clamp(depth / 60, 0, 1) * U * 0.32;
        const loose = flutter * drift * U * 0.14; // slack while it flutters
        const hum = fighting && !still ? Math.sin(f.now * 0.12) * taut * 3.5 : 0;
        g.quadraticCurveTo((tx + endX) / 2 + bow + loose + hum, (ty + endY) / 2, endX, endY);
      }
      g.stroke();
      if (!hooked && f.mode !== "strike") {
        // Tail leads each slide, so the jig lies almost flat mid-swing.
        const tilt = still ? 0 : -clamp(drift / f.jigStyle.lean.speed, -1, 1) * f.jigStyle.lean.max * flutter + Math.sin(clock * 1.9) * 0.07 * (1 - lift) + liftSide * f.dart * 7 * lift;
        // The hook is light: it streams up and out on the fall, and tucks in on a lift.
        const splay = lerp(0.24 + 0.1 * Math.sin(clock * 1.6), 0.1, lift);
        const swept = still ? 0.24 : lerp(splay, tilt * 0.35 + (tilt > 0 ? -0.75 : 0.75), flutter);
        assist += (swept - assist) * ease(0.1, dt);
        hookSide += ((assist < 0 ? 1 : -1) - hookSide) * ease(0.12, dt); // opens away from the jig
        drawJig(g, f, endX, endY, tilt, still ? 1 : lerp(1, f.jigStyle.fall(flutterT).roll, flutter), camDepth);
      }
      drawBubbles(g, f, waterY);
      drawSnow(g, f, waterY, camDepth, true);
      if (rodY > -H * 0.16) drawRod(g, W, H, tx, rodY, load);

      if (f.mode === "strike" && modeT > 0.2 && modeT < 0.8) { // the hit
        const t = (modeT - 0.2) / 0.6;
        g.strokeStyle = `rgba(61,220,151,${(1 - t) * 0.8})`;
        g.lineWidth = 3 * (1 - t) + 0.5;
        g.beginPath();
        g.arc(W / 2, endY, hitSize * (1 - Math.pow(1 - t, 3)), 0, TAU);
        g.stroke();
      }
    }
    g.restore();

    // Darkened edges; they redden as the line nears breaking.
    const heat = fighting ? clamp((f.tension - 65) / 35, 0, 1) : 0;
    const edge = g.createRadialGradient(W / 2, H * 0.55, Math.min(W, H) * 0.42, W / 2, H * 0.55, Math.hypot(W, H) * 0.56);
    edge.addColorStop(0, "rgba(2,8,16,0)");
    edge.addColorStop(1, css(mix([2, 8, 16], [190, 16, 34], heat), lerp(0.18, 0.5, clamp(camDepth / 30, 0, 1)) + 0.2 * heat));
    g.fillStyle = edge;
    g.fillRect(0, 0, W, H);
  };
}
