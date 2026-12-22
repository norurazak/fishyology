"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import Link from "next/link";
import NewYearBadge from "./NewYearBadge";
import {
  GUIDE_KINDS,
  money,
  type GuideKind,
  type GuideKindConfig,
  type MasterData,
  type MasterPoint,
} from "@/lib/masterGuideTypes";
import { FX } from "@/lib/reelFactsheetTypes";

// The master guides' interactive half. One control drives three sections: what each price band buys, every model
// on one map, and the leaders. The spinning guide bands by size ("what size are you shopping for"); the overhead
// guide by use ("what are you fishing for"); GUIDE_KINDS holds the bands and wording for each.

/** Index of the price band a US dollar price falls in. */
const bandOfPrice = (cfg: GuideKindConfig, usd: number) =>
  cfg.priceBands.findIndex((b) => usd < b.max);

const median = (a: number[]): number | null => {
  if (a.length === 0) return null;
  const s = [...a].sort((x, y) => x - y);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
};

const fmtKg = (v: number) => `${v < 10 ? v.toFixed(1) : Math.round(v)}kg`;
const pct = (n: number, of: number) =>
  of ? `${Math.round((100 * n) / of)}%` : "–";

function SectionHead({
  index,
  title,
  children,
}: {
  index: string;
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <>
      <div className="flex items-baseline gap-3">
        <span className="font-mono text-tuna-on-light text-sm font-bold">
          {index}
        </span>
        <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tight text-abyss">
          {title}
        </h2>
      </div>
      {children && (
        <p className="text-abyss/60 text-base md:text-lg font-medium max-w-3xl mt-2 mb-8">
          {children}
        </p>
      )}
    </>
  );
}

const TH =
  "text-left px-4 py-3 text-[10px] font-black uppercase tracking-widest bg-abyss text-white whitespace-nowrap";

export default function MasterGuideExplorer({
  data,
  firstIndex,
  kind = "spinning",
}: {
  data: MasterData;
  firstIndex: number;
  kind?: GuideKind;
}) {
  const cfg: GuideKindConfig = GUIDE_KINDS[kind];
  const [band, setBand] = useState(-1);

  const points = useMemo(
    () => data.points.filter((p) => band < 0 || p.z === band),
    [data.points, band],
  );

  const idx = (n: number) => String(firstIndex + n).padStart(2, "0");
  // The current band as a phrase: "at every size", "at Light size (≈ Shimano 2500 – C3000)", "in jigging".
  const sizeName =
    kind !== "spinning"
      ? band < 0
        ? "for every use"
        : `in ${cfg.bands[band].name.toLowerCase()}`
      : `at ${band < 0 ? cfg.allName : cfg.bandName(band)}`;

  return (
    <div>
      {/* On desktop the size control stays in view while the three sections below follow it (and no further); on phones it would cover too much of the screen, so it scrolls away. */}
      <div className="lg:sticky lg:top-24 z-30 mt-20 border-y border-abyss/10 bg-white/95 backdrop-blur">
        <div className="max-w-7xl mx-auto px-6 md:px-16 py-3 flex flex-col lg:flex-row lg:items-center gap-3">
          <span className="text-[10px] font-black uppercase tracking-widest text-abyss/60 shrink-0">
            {cfg.control}
          </span>
          <div
            role="radiogroup"
            aria-label={cfg.controlAria}
            className="hide-scrollbar flex gap-1.5 overflow-x-auto -mx-1 px-1"
          >
            {[-1, ...cfg.bands.map((_, i) => i)].map((i) => {
              const on = band === i;
              return (
                <button
                  key={i}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => setBand(i)}
                  className={`shrink-0 rounded-full border px-3.5 py-1.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-abyss focus-visible:ring-offset-2 ${
                    on
                      ? "bg-abyss border-abyss text-white"
                      : "bg-white border-abyss/15 text-abyss hover:border-abyss/40"
                  }`}
                >
                  <span className="block text-xs font-bold leading-tight">
                    {i < 0 ? cfg.all.name : cfg.bands[i].name}
                  </span>
                  <span
                    className={`block text-[10px] leading-tight ${on ? "text-white/70" : "text-abyss/50"}`}
                  >
                    {i < 0 ? cfg.all.sub : cfg.bands[i].sub}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <MoneyLadder
        cfg={cfg}
        data={data}
        points={points}
        index={idx(0)}
        sizeName={sizeName}
        sized={band >= 0}
      />
      <LineupMap
        cfg={cfg}
        data={data}
        points={points}
        index={idx(1)}
        sizeName={sizeName}
      />
      <Leaders
        cfg={cfg}
        data={data}
        points={points}
        index={idx(2)}
        sizeName={sizeName}
      />
    </div>
  );
}

// ---------------------------------------------------------------------------------------------------------------
// What each price band buys

function MoneyLadder({
  cfg,
  data,
  points,
  index,
  sizeName,
  sized,
}: {
  cfg: GuideKindConfig;
  data: MasterData;
  points: MasterPoint[];
  index: string;
  sizeName: string;
  /** False for "All sizes" / "All uses", where comparing bands mixes small reels with big ones. */
  sized: boolean;
}) {
  const [open, setOpen] = useState<Set<number>>(new Set());

  // A series sits in the band its median price at this size falls into.
  const bySeries = new Map<number, number[]>();
  for (const p of points)
    if (p.p != null) bySeries.set(p.s, [...(bySeries.get(p.s) ?? []), p.p]);

  const priceBandOf = (usd: number) => bandOfPrice(cfg, usd);
  const rows = cfg.priceBands.map((pb, i) => {
    const inBand = points.filter((p) => p.p != null && priceBandOf(p.p) === i);
    // Take one series from each brand in turn, so the first few chips aren't all one brand.
    const byBrand = new Map<number, number[]>();
    for (const [s, prices] of bySeries) {
      if (priceBandOf(median(prices)!) !== i) continue;
      const b = data.series[s].b;
      byBrand.set(b, [...(byBrand.get(b) ?? []), s]);
    }
    const queues = [...byBrand.entries()]
      .sort((a, b) => a[0] - b[0])
      .map(([, list]) =>
        list.sort((x, y) =>
          data.series[x].name.localeCompare(data.series[y].name),
        ),
      );
    const series: number[] = [];
    for (let round = 0; queues.some((q) => q.length > round); round++)
      for (const q of queues) if (q[round] != null) series.push(q[round]);
    const lo = i === 0 ? 0 : cfg.priceBands[i - 1].max;
    return {
      name: pb.name,
      range:
        i === 0
          ? `Under ${money(pb.max)}`
          : pb.max === Infinity
            ? `${money(lo)} and up`
            : `${money(lo)} – ${money(pb.max)}`,
      n: inBand.length,
      weight: median(
        inBand.map((p) => p.w).filter((n): n is number => n != null),
      ),
      drag: median(
        inBand.map((p) => p.d).filter((n): n is number => n != null),
      ),
      sealed: inBand.filter((p) => p.wr).length,
      series,
    };
  });

  // One plain-language takeaway for the current size: the cheapest and dearest bands with enough models to compare.
  const usable = rows
    .map((r, i) => ({ ...r, i }))
    .filter((r) => r.n >= 5 && r.weight != null);
  const lo = usable[0];
  const hi = usable[usable.length - 1];
  let takeaway: React.ReactNode = sized ? null : <>{cfg.pickPrompt}</>;
  if (sized && lo && hi && lo !== hi) {
    const dw = Math.round(hi.weight! - lo.weight!);
    takeaway = (
      <>
        {sizeName.charAt(0).toUpperCase() + sizeName.slice(1)}, going from{" "}
        <strong>{lo.name}</strong> to{" "}
        <strong>{hi.name}</strong>{" "}
        {dw < -5 ? (
          <>saves about {-dw}g on a typical reel</>
        ) : dw > 5 ? (
          <>
            adds about {dw}g, {cfg.heavierWhy}
          </>
        ) : (
          <>barely changes the weight</>
        )}
        {/* The flag clause only when it says something: "from 0% to 0%" doesn't. */}
        {lo.sealed + hi.sealed > 0 ? (
          <>
            , moves typical max drag from{" "}
            {lo.drag != null ? fmtKg(lo.drag) : "–"} to{" "}
            {hi.drag != null ? fmtKg(hi.drag) : "–"}, and takes{" "}
            {cfg.flag.takeaway} from {pct(lo.sealed, lo.n)} to{" "}
            {pct(hi.sealed, hi.n)} of the choice.
          </>
        ) : (
          <>
            , and moves typical max drag from{" "}
            {lo.drag != null ? fmtKg(lo.drag) : "–"} to{" "}
            {hi.drag != null ? fmtKg(hi.drag) : "–"}.
          </>
        )}
      </>
    );
  }

  return (
    <section
      className="max-w-7xl mx-auto px-6 md:px-16 mt-20 scroll-mt-48"
      id="money"
    >
      <SectionHead index={index} title="What your money buys">
        Every model in five price bands. The typical (median) reel in each band
        shows what moving up a band gets you; the series are the ones whose
        typical price {cfg.atThis} falls in that band.
      </SectionHead>
      {takeaway && (
        <p className="mb-6 max-w-3xl rounded-xl bg-[#F3F6F9] px-5 py-4 text-sm md:text-base text-abyss leading-relaxed">
          {takeaway}
        </p>
      )}
      <div className="overflow-x-auto rounded-2xl border border-abyss/10 shadow-sm">
        <table className="w-full text-sm">
          <thead>
            <tr>
              <th scope="col" className={TH}>
                Price band
              </th>
              <th scope="col" className={`${TH} text-right`}>
                Models
              </th>
              <th scope="col" className={`${TH} text-right`}>
                Typical weight
              </th>
              <th scope="col" className={`${TH} text-right`}>
                Typical max drag
              </th>
              <th scope="col" className={`${TH} text-right`}>
                {cfg.flag.column}
              </th>
              <th scope="col" className={TH}>
                Series at this price
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => {
              const all = open.has(i);
              const shown = all ? r.series : r.series.slice(0, 8);
              return (
                <tr
                  key={r.name}
                  className="border-t border-abyss/10 align-top even:bg-abyss/[0.02]"
                >
                  <th
                    scope="row"
                    className="px-4 py-4 text-left whitespace-nowrap"
                  >
                    <span className="block font-black text-abyss">
                      {r.name}
                    </span>
                    <span className="block text-xs text-abyss/60 font-medium">
                      {r.range}
                    </span>
                  </th>
                  <td className="px-4 py-4 text-right tabular-nums text-abyss">
                    {r.n}
                  </td>
                  <td className="px-4 py-4 text-right tabular-nums text-abyss">
                    {r.weight != null ? `${Math.round(r.weight)}g` : "–"}
                  </td>
                  <td className="px-4 py-4 text-right tabular-nums text-abyss">
                    {r.drag != null ? fmtKg(r.drag) : "–"}
                  </td>
                  <td className="px-4 py-4 text-right tabular-nums text-abyss">
                    {pct(r.sealed, r.n)}
                  </td>
                  <td className="px-4 py-4 min-w-[22rem]">
                    {r.series.length === 0 ? (
                      <span className="text-abyss/40">None {cfg.atThis}</span>
                    ) : (
                      <div className="flex flex-wrap gap-1.5">
                        {shown.map((s) => {
                          const se = data.series[s];
                          const br = data.brands[se.b];
                          return (
                            <Link
                              key={s}
                              href={se.href}
                              className="inline-flex items-center gap-1.5 rounded-full border border-abyss/10 bg-white px-2.5 py-1 text-xs text-abyss hover:border-abyss/40"
                            >
                              <span
                                aria-hidden="true"
                                className="h-2 w-2 shrink-0 rounded-full"
                                style={{ background: br.color }}
                              />
                              <span className="font-bold">{br.name}</span>{" "}
                              {se.name}
                              {se.fresh && <NewYearBadge year={se.fresh} size="sm" />}
                            </Link>
                          );
                        })}
                        {r.series.length > 8 && (
                          <button
                            type="button"
                            onClick={() =>
                              setOpen(
                                (o) =>
                                  new Set(
                                    all
                                      ? [...o].filter((x) => x !== i)
                                      : [...o, i],
                                  ),
                              )
                            }
                            className="rounded-full px-2.5 py-1 text-xs font-bold text-tuna-on-light hover:underline"
                          >
                            {all
                              ? "Show fewer"
                              : `+${r.series.length - 8} more`}
                          </button>
                        )}
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-abyss/50">
        {cfg.priceNote} ({FX.asOf}). Weight and drag are medians of the models
        that publish them.
      </p>
    </section>
  );
}

// ---------------------------------------------------------------------------------------------------------------
// Every model on one map

/** What a reader can put on either axis. Discrete ones (few distinct values) get a little spread so stacks show. */
const VARS = {
  price: {
    label: "Price",
    unit: "US$",
    get: (p: MasterPoint) => p.p,
    log: true,
    discrete: false,
    low: "Cheap",
    high: "Dear",
    fmt: (v: number) => money(v),
  },
  weight: {
    label: "Weight",
    unit: "g",
    get: (p: MasterPoint) => p.w,
    log: false,
    discrete: false,
    low: "Light",
    high: "Heavy",
    fmt: (v: number) => `${Math.round(v)}g`,
  },
  drag: {
    label: "Max drag",
    unit: "kg",
    get: (p: MasterPoint) => p.d,
    log: false,
    discrete: false,
    low: "Light drag",
    high: "Strong drag",
    fmt: (v: number) => fmtKg(v),
  },
  gear: {
    label: "Gear ratio",
    unit: ":1",
    get: (p: MasterPoint) => p.g,
    log: false,
    discrete: true,
    low: "Slow gear",
    high: "Fast gear",
    fmt: (v: number) => `${v}:1`,
  },
  retrieve: {
    label: "Retrieve per turn",
    unit: "cm",
    get: (p: MasterPoint) => p.r,
    log: false,
    discrete: false,
    low: "Short retrieve",
    high: "Long retrieve",
    fmt: (v: number) => `${Math.round(v)}cm`,
  },
  capacity: {
    label: "Line capacity",
    unit: "m of PE1",
    get: (p: MasterPoint) => p.c,
    log: true,
    discrete: false,
    low: "Small spool",
    high: "Big spool",
    fmt: (v: number) => `${Math.round(v).toLocaleString("en-US")}m`,
  },
  bearings: {
    label: "Bearings",
    unit: "total",
    get: (p: MasterPoint) => p.bb,
    log: false,
    discrete: true,
    low: "Few bearings",
    high: "Many bearings",
    fmt: (v: number) => `${v}`,
  },
} as const;
type VarKey = keyof typeof VARS;
const VAR_KEYS = Object.keys(VARS) as VarKey[];

const axisLabel = (k: VarKey) =>
  `${VARS[k].label} (${VARS[k].unit}${VARS[k].log ? ", log scale" : ""})`;

/**
 * Names for the four quadrants the median crosshair makes, as [top-left, top-right, bottom-left, bottom-right] for
 * x|y. The swapped pair reads the same table turned over; any other pair falls back to the axes' low/high words.
 */
const QUADS: Partial<Record<string, [string, string, string, string]>> = {
  "price|weight": [
    "Cheap but heavy",
    "Dear and heavy",
    "Light for little",
    "Paying for lightness",
  ],
  "price|drag": [
    "Cheap muscle",
    "Expensive muscle",
    "Light-duty budget",
    "Paying for refinement",
  ],
  "weight|drag": [
    "Strong for its weight",
    "Big and strong",
    "Light and light-duty",
    "Heavy for its drag",
  ],
  "capacity|weight": [
    "Heavy for its spool",
    "Big and heavy",
    "Small and light",
    "Big spool, light body",
  ],
  "gear|retrieve": [
    "Big spool, slow gear",
    "Fastest retrieve",
    "Slow and small",
    "Fast gear, small spool",
  ],
  "price|capacity": [
    "Big spool, small price",
    "Big and dear",
    "Small and cheap",
    "Small spool, big price",
  ],
  "price|bearings": [
    "Overbuilt for the money",
    "Flagship refinement",
    "Bare-bones budget",
    "Priced on toughness",
  ],
  "price|retrieve": [
    "Cheap and quick",
    "Dear and quick",
    "Cheap and steady",
    "Dear and steady",
  ],
  "weight|capacity": [
    "Big spool, light body",
    "Big and heavy",
    "Small and light",
    "Heavy for its spool",
  ],
};
function quadNames(x: VarKey, y: VarKey): [string, string, string, string] {
  const q = QUADS[`${x}|${y}`];
  if (q) return q;
  const r = QUADS[`${y}|${x}`];
  if (r) return [r[3], r[1], r[2], r[0]];
  const [xa, ya] = [VARS[x], VARS[y]];
  return [
    `${xa.low} · ${ya.high}`,
    `${xa.high} · ${ya.high}`,
    `${xa.low} · ${ya.low}`,
    `${xa.high} · ${ya.low}`,
  ];
}

/** Middle value, for the quadrant crosshair. */
function medianOf(vs: number[]): number {
  const a = [...vs].sort((m, n) => m - n);
  const h = Math.floor(a.length / 2);
  return a.length % 2 ? a[h] : (a[h - 1] + a[h]) / 2;
}

/** One-click starting points; the axis menus can then change either side. */
const PRESETS: { name: string; x: VarKey; y: VarKey; read: string }[] = [
  {
    name: "Price vs weight",
    x: "price",
    y: "weight",
    read: "Lower is lighter, further right is dearer: the lower-left edge is the most reel for the money.",
  },
  {
    name: "Price vs drag",
    x: "price",
    y: "drag",
    read: "Higher is more drag: look for high dots towards the left.",
  },
  {
    name: "Weight vs drag",
    x: "weight",
    y: "drag",
    read: "Upper-left is strong for its weight; lower-right is heavy for what it pulls.",
  },
  {
    name: "Capacity vs weight",
    x: "capacity",
    y: "weight",
    read: "Reels below the crowd hold their line in a lighter body.",
  },
  {
    name: "Gear vs retrieve",
    x: "gear",
    y: "retrieve",
    read: "Retrieve depends on gear ratio and spool size: dots high for their gear ratio have a big spool.",
  },
];

/** Round tick steps (1, 2, 2.5 or 5 × 10ⁿ) for a linear axis. */
function linearTicks(min: number, max: number, count = 5): number[] {
  const raw = (max - min) / count || 1;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step =
    [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? raw;
  const out: number[] = [];
  for (let v = Math.ceil(min / step) * step; v <= max + 1e-9; v += step)
    out.push(Math.round(v * 100) / 100);
  return out;
}

/** 1-2-5 ticks for a log axis. */
function logTicks(min: number, max: number): number[] {
  const out: number[] = [];
  for (
    let e = Math.floor(Math.log10(min));
    e <= Math.ceil(Math.log10(max));
    e++
  )
    for (const m of [1, 2, 5]) {
      const v = m * 10 ** e;
      if (v >= min * 0.85 && v <= max * 1.15) out.push(v);
    }
  return out;
}

/** A steady pseudo-random offset per dot (−1 to 1), so the spread doesn't jump between renders. */
const jitter = (i: number, salt: number) => {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return (x - Math.floor(x)) * 2 - 1;
};

const W = 1000;
const H = 560;
const PAD = { l: 64, r: 20, t: 16, b: 52 };

const pill = (on: boolean) =>
  `rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-abyss focus-visible:ring-offset-2 ${
    on
      ? "bg-abyss border-abyss text-white"
      : "bg-white border-abyss/15 text-abyss hover:border-abyss/40"
  }`;
const selectCls =
  "rounded-lg border border-abyss/20 bg-white px-3 py-1.5 text-sm font-medium text-abyss";

function LineupMap({
  cfg,
  data,
  points,
  index,
  sizeName,
}: {
  cfg: GuideKindConfig;
  data: MasterData;
  points: MasterPoint[];
  index: string;
  sizeName: string;
}) {
  const [xKey, setXKey] = useState<VarKey>("price");
  const [yKey, setYKey] = useState<VarKey>("weight");
  const [byBrand, setByBrand] = useState(false);
  /** One-colour mode: the brand drawn in its colour over grey. */
  const [highlight, setHighlight] = useState(-1);
  /** Colour-by-brand mode: brands switched off in the legend, and the one the pointer is on. */
  const [hidden, setHidden] = useState<Set<number>>(new Set());
  const [focus, setFocus] = useState(-1);
  const [hover, setHover] = useState<number | null>(null);
  const [quads, setQuads] = useState(true);
  const svg = useRef<SVGSVGElement>(null);

  // Axes a guide has too few figures for (line capacity on the baitcasting guide) are left out of the menus.
  const hiddenVars: readonly string[] = cfg.hideVars;
  const varKeys = VAR_KEYS.filter((k) => !hiddenVars.includes(k));
  const presets = PRESETS.filter((p) => varKeys.includes(p.x) && varKeys.includes(p.y));
  const xa = VARS[xKey];
  const ya = VARS[yKey];
  const preset = presets.find((p) => p.x === xKey && p.y === yKey);
  const brandOf = (p: MasterPoint) => data.series[p.s].b;

  const withValues = points.filter(
    (p) =>
      xa.get(p) != null &&
      ya.get(p) != null &&
      (!xa.log || xa.get(p)! > 0) &&
      (!ya.log || ya.get(p)! > 0),
  );
  const plotted = byBrand
    ? withValues.filter((p) => !hidden.has(brandOf(p)))
    : withValues;
  // Scales come from every model with values, so hiding a brand doesn't rescale the chart under the reader.
  const xs = withValues.map((p) => xa.get(p)!);
  const ys = withValues.map((p) => ya.get(p)!);
  const [x0, x1] = xs.length ? [Math.min(...xs), Math.max(...xs)] : [1, 2];
  const [y0, y1] = ys.length ? [Math.min(...ys), Math.max(...ys)] : [1, 2];

  const scale = (
    log: boolean,
    lo: number,
    hi: number,
    a: number,
    b: number,
  ) => {
    if (log) {
      const l0 = Math.log(lo * 0.85);
      const l1 = Math.log(hi * 1.15);
      return (v: number) => a + ((Math.log(v) - l0) / (l1 - l0 || 1)) * (b - a);
    }
    const pad = (hi - lo) * 0.06 || 1;
    return (v: number) =>
      a + ((v - (lo - pad)) / (hi - lo + 2 * pad)) * (b - a);
  };
  const sx = scale(xa.log, x0, x1, PAD.l, W - PAD.r);
  const sy = scale(ya.log, y0, y1, H - PAD.b, PAD.t);
  const xTicks = xa.log ? logTicks(x0, x1) : linearTicks(x0, x1, 6);
  const yTicks = ya.log ? logTicks(y0, y1) : linearTicks(y0, y1, 6);
  const tick = (k: VarKey, v: number) =>
    k === "price" ? money(v).replace(",000", "k") : v.toLocaleString("en-US");

  // The crosshair sits at the median of the dots on screen, so it splits what's shown into four quadrants.
  const mx = plotted.length
    ? sx(medianOf(plotted.map((p) => xa.get(p)!)))
    : null;
  const my = plotted.length
    ? sy(medianOf(plotted.map((p) => ya.get(p)!)))
    : null;
  const qn = quadNames(xKey, yKey);

  // Discrete axes (gear ratio, bearings) stack many reels on one value: spread each dot a few units.
  const coords = plotted.map((p, i) => {
    const cx = sx(xa.get(p)!) + (xa.discrete ? jitter(i, 1) * 7 : 0);
    const cy = sy(ya.get(p)!) + (ya.discrete ? jitter(i, 2) * 7 : 0);
    return [cx, cy] as const;
  });

  // Nearest dot to the pointer, within 24 viewBox units.
  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const el = svg.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const mx = ((e.clientX - r.left) / r.width) * W;
    const my = ((e.clientY - r.top) / r.height) * H;
    let best = -1;
    let bd = 24 * 24;
    coords.forEach(([cx, cy], i) => {
      const dd = (cx - mx) ** 2 + (cy - my) ** 2;
      if (dd < bd) {
        bd = dd;
        best = i;
      }
    });
    setHover(best < 0 ? null : best);
  };

  const hp = hover != null && hover < plotted.length ? plotted[hover] : null;
  const missing = points.length - withValues.length;
  const emphasis = byBrand ? focus : highlight;

  // Draw the emphasised brand last so it sits on top.
  const order = plotted
    .map((_, i) => i)
    .sort(
      (a, b) =>
        (brandOf(plotted[a]) === emphasis ? 1 : 0) -
        (brandOf(plotted[b]) === emphasis ? 1 : 0),
    );

  const swap = () => {
    setXKey(yKey);
    setYKey(xKey);
  };
  const setAxis = (which: "x" | "y", k: VarKey) => {
    // Picking the variable already on the other axis swaps them rather than plotting a variable against itself.
    const other = which === "x" ? yKey : xKey;
    if (k === other) swap();
    else if (which === "x") setXKey(k);
    else setYKey(k);
    setHover(null);
  };
  const toggleBrand = (b: number) =>
    setHidden((h) => {
      const n = new Set(h);
      if (n.has(b)) n.delete(b);
      else n.add(b);
      return n;
    });

  return (
    <section
      className="max-w-7xl mx-auto px-6 md:px-16 mt-24 scroll-mt-48"
      id="map"
    >
      <SectionHead index={index} title="The full lineup, mapped">
        Every model from all {data.brands.length} brands {sizeName}, one dot
        each. Choose what goes on each axis, and colour the dots by brand or
        pick out a single brand. The dashed crosshair splits them into four
        quadrants at the medians.
      </SectionHead>

      {/* Controls: presets, then the two axes and the colour mode */}
      <div
        className="flex flex-wrap items-center gap-1.5 mb-4"
        role="group"
        aria-label="Quick views"
      >
        <span className="mr-1 text-[10px] font-black uppercase tracking-widest text-abyss/60">
          Quick views
        </span>
        {presets.map((v) => (
          <button
            key={v.name}
            type="button"
            aria-pressed={v.x === xKey && v.y === yKey}
            onClick={() => {
              setXKey(v.x);
              setYKey(v.y);
              setHover(null);
            }}
            className={pill(v.x === xKey && v.y === yKey)}
          >
            {v.name}
          </button>
        ))}
      </div>

      <div className="flex flex-col lg:flex-row lg:items-end gap-4 mb-4">
        <div className="flex flex-wrap items-end gap-3">
          <label className="flex flex-col gap-1 text-[10px] font-black uppercase tracking-widest text-abyss/60">
            Y axis (up)
            <select
              value={yKey}
              onChange={(e) => setAxis("y", e.target.value as VarKey)}
              className={selectCls}
            >
              {varKeys.map((k) => (
                <option key={k} value={k}>
                  {VARS[k].label}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            onClick={swap}
            className={`${pill(false)} mb-0.5`}
            aria-label="Swap the X and Y axes"
          >
            ⇄ Swap
          </button>
          <label className="flex flex-col gap-1 text-[10px] font-black uppercase tracking-widest text-abyss/60">
            X axis (across)
            <select
              value={xKey}
              onChange={(e) => setAxis("x", e.target.value as VarKey)}
              className={selectCls}
            >
              {varKeys.map((k) => (
                <option key={k} value={k}>
                  {VARS[k].label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="lg:ml-auto flex flex-wrap items-end gap-3">
          <div className="flex flex-col gap-1">
            <span className="text-[10px] font-black uppercase tracking-widest text-abyss/60">
              Colour
            </span>
            <div
              role="radiogroup"
              aria-label="Dot colour"
              className="flex gap-1.5"
            >
              <button
                type="button"
                role="radio"
                aria-checked={!byBrand}
                onClick={() => setByBrand(false)}
                className={pill(!byBrand)}
              >
                One colour
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={byBrand}
                onClick={() => setByBrand(true)}
                className={pill(byBrand)}
              >
                By brand
              </button>
            </div>
          </div>
          <button
            type="button"
            aria-pressed={quads}
            onClick={() => setQuads((q) => !q)}
            className={pill(quads)}
          >
            Quadrants
          </button>
          {!byBrand && (
            <label className="flex flex-col gap-1 text-[10px] font-black uppercase tracking-widest text-abyss/60">
              Highlight a brand
              <select
                value={highlight}
                onChange={(e) => setHighlight(parseInt(e.target.value, 10))}
                className={selectCls}
              >
                <option value={-1}>None</option>
                {data.brands.map((b, i) => (
                  <option key={b.slug} value={i}>
                    {b.name}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
      </div>

      {/* Legend: in colour-by-brand mode each chip shows or hides its brand; pointing at one picks it out. */}
      {byBrand && (
        <div
          className="mb-4 flex flex-wrap items-center gap-1.5"
          role="group"
          aria-label="Brands shown"
        >
          {data.brands.map((b, i) => {
            const on = !hidden.has(i);
            return (
              <button
                key={b.slug}
                type="button"
                aria-pressed={on}
                onClick={() => toggleBrand(i)}
                onPointerEnter={() => on && setFocus(i)}
                onPointerLeave={() => setFocus(-1)}
                onFocus={() => on && setFocus(i)}
                onBlur={() => setFocus(-1)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-abyss ${
                  on
                    ? "border-abyss/15 bg-white text-abyss"
                    : "border-dashed border-abyss/20 bg-transparent text-abyss/40 line-through"
                }`}
              >
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 rounded-full"
                  style={{
                    background: on ? b.chart : "transparent",
                    boxShadow: `inset 0 0 0 1.5px ${b.chart}`,
                  }}
                />
                {b.name}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setHidden(new Set())}
            className="px-2 py-1 text-xs font-bold text-tuna-on-light hover:underline"
          >
            Show all
          </button>
          <button
            type="button"
            onClick={() => setHidden(new Set(data.brands.map((_, i) => i)))}
            className="px-2 py-1 text-xs font-bold text-tuna-on-light hover:underline"
          >
            Hide all
          </button>
        </div>
      )}

      {/* Below 720px wide the chart scrolls sideways rather than shrinking its labels. */}
      <div className="overflow-x-auto rounded-2xl border border-abyss/10 bg-white p-2 md:p-4 shadow-sm">
        <div className="relative min-w-[720px]">
          <svg
            ref={svg}
            viewBox={`0 0 ${W} ${H}`}
            className="w-full h-auto touch-pan-x touch-pan-y"
            role="img"
            aria-label={`${ya.label} against ${xa.label} for ${plotted.length} ${cfg.reels} ${sizeName}`}
            onPointerMove={onMove}
            onPointerLeave={() => setHover(null)}
          >
            {/* Recessive grid and axes */}
            {xTicks.map((t) => (
              <g key={`x${t}`}>
                <line
                  x1={sx(t)}
                  x2={sx(t)}
                  y1={PAD.t}
                  y2={H - PAD.b}
                  stroke="#121212"
                  strokeOpacity={0.07}
                />
                <text
                  x={sx(t)}
                  y={H - PAD.b + 20}
                  textAnchor="middle"
                  fontSize={13}
                  fill="#121212"
                  fillOpacity={0.6}
                >
                  {tick(xKey, t)}
                </text>
              </g>
            ))}
            {yTicks.map((t) => (
              <g key={`y${t}`}>
                <line
                  x1={PAD.l}
                  x2={W - PAD.r}
                  y1={sy(t)}
                  y2={sy(t)}
                  stroke="#121212"
                  strokeOpacity={0.07}
                />
                <text
                  x={PAD.l - 10}
                  y={sy(t) + 4}
                  textAnchor="end"
                  fontSize={13}
                  fill="#121212"
                  fillOpacity={0.6}
                >
                  {tick(yKey, t)}
                </text>
              </g>
            ))}
            <text
              x={(PAD.l + W - PAD.r) / 2}
              y={H - 8}
              textAnchor="middle"
              fontSize={13}
              fontWeight={700}
              fill="#121212"
              fillOpacity={0.75}
            >
              {axisLabel(xKey)}
            </text>
            <text
              transform={`translate(16 ${(PAD.t + H - PAD.b) / 2}) rotate(-90)`}
              textAnchor="middle"
              fontSize={13}
              fontWeight={700}
              fill="#121212"
              fillOpacity={0.75}
            >
              {axisLabel(yKey)}
            </text>

            {/* Quadrants: a dashed crosshair at the medians, with each corner named. Drawn under the dots. */}
            {quads && mx != null && my != null && (
              <g pointerEvents="none">
                <line
                  x1={mx}
                  x2={mx}
                  y1={PAD.t}
                  y2={H - PAD.b}
                  stroke="#B81E33"
                  strokeOpacity={0.45}
                  strokeWidth={1.5}
                  strokeDasharray="6 5"
                />
                <line
                  x1={PAD.l}
                  x2={W - PAD.r}
                  y1={my}
                  y2={my}
                  stroke="#B81E33"
                  strokeOpacity={0.45}
                  strokeWidth={1.5}
                  strokeDasharray="6 5"
                />
                {(
                  [
                    [PAD.l + 12, PAD.t + 22, "start"],
                    [W - PAD.r - 12, PAD.t + 22, "end"],
                    [PAD.l + 12, H - PAD.b - 12, "start"],
                    [W - PAD.r - 12, H - PAD.b - 12, "end"],
                  ] as const
                ).map(([x, y, anchor], q) => (
                  <text
                    key={q}
                    x={x}
                    y={y}
                    textAnchor={anchor}
                    fontSize={13}
                    fontWeight={900}
                    letterSpacing="0.06em"
                    fill="#B81E33"
                    fillOpacity={0.7}
                    stroke="#FFFFFF"
                    strokeWidth={4}
                    strokeOpacity={0.85}
                    paintOrder="stroke"
                  >
                    {qn[q].toUpperCase()}
                  </text>
                ))}
                <text
                  x={mx + 6}
                  y={PAD.t + 12}
                  fontSize={11}
                  fill="#B81E33"
                  fillOpacity={0.8}
                  stroke="#FFFFFF"
                  strokeWidth={3}
                  paintOrder="stroke"
                >
                  median {xa.fmt(medianOf(plotted.map((p) => xa.get(p)!)))}
                </text>
                <text
                  x={W - PAD.r - 6}
                  y={my - 6}
                  textAnchor="end"
                  fontSize={11}
                  fill="#B81E33"
                  fillOpacity={0.8}
                  stroke="#FFFFFF"
                  strokeWidth={3}
                  paintOrder="stroke"
                >
                  median {ya.fmt(medianOf(plotted.map((p) => ya.get(p)!)))}
                </text>
              </g>
            )}

            {order.map((i) => {
              const p = plotted[i];
              const b = brandOf(p);
              const on = emphasis === b;
              const dim = emphasis >= 0 && !on;
              const fill = byBrand
                ? data.brands[b].chart
                : on
                  ? data.brands[b].color
                  : "#5B6B7D";
              const opacity = byBrand
                ? dim
                  ? 0.12
                  : on
                    ? 1
                    : 0.8
                : on
                  ? 0.95
                  : dim
                    ? 0.18
                    : 0.45;
              return (
                <circle
                  key={i}
                  cx={coords[i][0]}
                  cy={coords[i][1]}
                  r={on ? 5.5 : 4}
                  fill={fill}
                  fillOpacity={opacity}
                  // A thin surface ring keeps overlapping coloured dots apart.
                  stroke={byBrand || on ? "#FFFFFF" : "none"}
                  strokeWidth={byBrand || on ? 1 : 0}
                  strokeOpacity={dim ? 0.3 : 1}
                />
              );
            })}
            {hp && (
              <circle
                cx={coords[hover!][0]}
                cy={coords[hover!][1]}
                r={8}
                fill="none"
                stroke="#121212"
                strokeWidth={2}
                pointerEvents="none"
              />
            )}
          </svg>

          {hp && (
            <div
              className="pointer-events-none absolute z-10 w-72 rounded-xl bg-abyss px-4 py-3 text-white shadow-xl"
              style={{
                left: `clamp(0.5rem, calc(${(coords[hover!][0] / W) * 100}% - 9rem), calc(100% - 18.5rem))`,
                top:
                  coords[hover!][1] > H * 0.55
                    ? undefined
                    : `calc(${(coords[hover!][1] / H) * 100}% + 1rem)`,
                bottom:
                  coords[hover!][1] > H * 0.55
                    ? `calc(${100 - (coords[hover!][1] / H) * 100}% + 1rem)`
                    : undefined,
              }}
            >
              <PointCard cfg={cfg} data={data} p={hp} byBrand={byBrand} />
            </div>
          )}
        </div>
      </div>

      <div className="mt-3 flex flex-col md:flex-row md:justify-between gap-2 text-xs text-abyss/60">
        <p>
          {preset?.read ??
            `Further right is more ${xa.label.toLowerCase()}; higher is more ${ya.label.toLowerCase()}.`}
          {quads &&
            " The dashed lines cross at the median of the dots shown, so half the reels sit on each side of each line."}
          {(xa.discrete || ya.discrete) &&
            " Dots are spread slightly so reels with the same value don’t hide each other."}
        </p>
        <p className="shrink-0">
          {plotted.length} models shown
          {missing > 0 ? ` · ${missing} don’t publish both figures` : ""}
          {byBrand && hidden.size > 0
            ? ` · ${hidden.size} brand${hidden.size > 1 ? "s" : ""} hidden`
            : ""}
          {!byBrand && highlight >= 0 && (
            <>
              {" "}
              ·{" "}
              <Link
                href={`${cfg.path}/${data.brands[highlight].slug}`}
                className="font-bold text-tuna-on-light hover:underline"
              >
                Open the {data.brands[highlight].name} guide
              </Link>
            </>
          )}
        </p>
      </div>
    </section>
  );
}

function PointCard({
  cfg,
  data,
  p,
  byBrand,
}: {
  cfg: GuideKindConfig;
  data: MasterData;
  p: MasterPoint;
  byBrand: boolean;
}) {
  const se = data.series[p.s];
  const br = data.brands[se.b];
  const stats: [string, string][] = [
    ["Weight", p.w != null ? `${p.w}g` : "–"],
    ["Drag", p.d != null ? fmtKg(p.d) : "–"],
    ["Price", p.p != null ? money(p.p) : "–"],
    ["Gear", p.g != null ? `${p.g}:1` : "–"],
    ["Retrieve", p.r != null ? `${p.r}cm` : "–"],
    ["Bearings", p.bb != null ? `${p.bb}` : "–"],
  ];
  return (
    <>
      <span className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-white/70">
        <span
          aria-hidden="true"
          className="h-2.5 w-2.5 rounded-full ring-1 ring-white/60"
          style={{ background: byBrand ? br.chart : br.color }}
        />
        {br.name}
      </span>
      <span className="mt-1 block font-bold leading-snug">
        {se.name} <span className="font-medium text-white/80">{p.m}</span>
        {se.fresh && (
          <span className="ml-1.5">
            <NewYearBadge year={se.fresh} size="sm" />
          </span>
        )}
      </span>
      <span className="mt-2 grid grid-cols-3 gap-x-2 gap-y-1.5 text-xs tabular-nums">
        {stats.map(([k, v]) => (
          <span key={k}>
            <span className="block text-white/50">{k}</span>
            {v}
          </span>
        ))}
      </span>
      <span className="mt-2 block text-[11px] text-white/50">
        {p.c != null
          ? `Holds about ${p.c.toLocaleString("en-US")}m of PE1 · `
          : ""}
        {p.p != null ? cfg.priceSources[p.ps] : "No price"}
        {p.wr ? ` · ${cfg.flag.short}` : ""}
      </span>
    </>
  );
}

// ---------------------------------------------------------------------------------------------------------------
// Leaders at this size

const leadersFor = (
  cfg: GuideKindConfig,
): {
  title: string;
  note: string;
  pick: (ps: MasterPoint[]) => MasterPoint[];
  value: (p: MasterPoint) => string;
}[] => [
  {
    title: "Lightest",
    note: cfg.lightNote,
    pick: (ps) => ps.filter((p) => p.w != null).sort((a, b) => a.w! - b.w!),
    value: (p) => `${p.w}g`,
  },
  {
    title: "Most drag",
    note: "The highest rated max drag. You’ll fish at about a third of it.",
    pick: (ps) =>
      ps
        .filter((p) => p.d != null)
        .sort((a, b) => b.d! - a.d! || (a.w ?? 9e9) - (b.w ?? 9e9)),
    value: (p) => fmtKg(p.d!),
  },
  {
    title: "Most drag per gram",
    note: "Strength for the weight you carry: the best all-round build.",
    pick: (ps) =>
      ps
        .filter((p) => p.d != null && p.w != null)
        .sort((a, b) => b.d! / b.w! - a.d! / a.w!),
    value: (p) => `${((p.d! / p.w!) * 100).toFixed(1)}kg per 100g`,
  },
  {
    title: "Lowest price",
    note: `The cheapest way in ${cfg.atThis}.`,
    pick: (ps) => ps.filter((p) => p.p != null).sort((a, b) => a.p! - b.p!),
    value: (p) => money(p.p!),
  },
  {
    title: "Longest retrieve",
    note: "The most line back per turn of the handle: keeps fast lures moving and catches up with a fish running at you.",
    pick: (ps) =>
      ps
        .filter((p) => p.r != null)
        .sort((a, b) => b.r! - a.r! || (a.w ?? 9e9) - (b.w ?? 9e9)),
    value: (p) => `${Math.round(p.r!)}cm`,
  },
  {
    ...cfg.flagLeader,
    pick: (ps) =>
      ps.filter((p) => p.p != null && p.wr).sort((a, b) => a.p! - b.p!),
    value: (p) => money(p.p!),
  },
];

function Leaders({
  cfg,
  data,
  points,
  index,
  sizeName,
}: {
  cfg: GuideKindConfig;
  data: MasterData;
  points: MasterPoint[];
  index: string;
  sizeName: string;
}) {
  // The cards rise in one after another the first time the grid scrolls into view (see .leader-grid in globals.css).
  const grid = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = grid.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -15% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section
      className="max-w-7xl mx-auto px-6 md:px-16 mt-24 scroll-mt-48"
      id="leaders"
    >
      <SectionHead index={index} title={`Leaders ${cfg.atThis}`}>
        The top three on each measure {sizeName}, across all brands. A reel
        that leads one list usually gives something up on another: check the
        other figures before you buy.
      </SectionHead>
      <div
        ref={grid}
        className={`leader-grid grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 ${shown ? "is-in" : ""}`}
      >
        {leadersFor(cfg).map((l, li) => {
          // One entry per series, so a single series' sizes don't fill the list.
          const seen = new Set<number>();
          const top = l
            .pick(points)
            .filter((p) => (seen.has(p.s) ? false : (seen.add(p.s), true)))
            .slice(0, 3);
          return (
            <div
              key={l.title}
              style={{ "--i": li } as CSSProperties}
              className="leader-card rounded-2xl bg-[#111111] p-6 text-white shadow-sm hover:shadow-xl motion-safe:transition-[transform,box-shadow] motion-safe:duration-300 motion-safe:hover:-translate-y-1"
            >
              <h3 className="text-xl font-black uppercase tracking-tight">
                {l.title}
              </h3>
              <p className="mt-1 text-xs text-white/60">{l.note}</p>
              {/* Keyed by size so the rows replay their entrance when the size changes. */}
              <ol key={sizeName} className="mt-4 space-y-3">
                {top.length === 0 && (
                  <li className="text-sm text-white/50">
                    Not enough published figures {cfg.atThis}.
                  </li>
                )}
                {top.map((p, i) => {
                  const se = data.series[p.s];
                  const br = data.brands[se.b];
                  return (
                    <li
                      key={`${p.s}-${p.m}`}
                      style={{ "--j": i } as CSSProperties}
                      className="leader-row flex gap-3"
                    >
                      <span className="font-mono text-sm font-bold text-white/40">
                        {i + 1}
                      </span>
                      <Link href={se.href} className="group min-w-0 flex-1">
                        <span className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-white/60">
                          <span
                            aria-hidden="true"
                            className="h-2 w-2 rounded-full ring-1 ring-white/50"
                            style={{ background: br.color }}
                          />
                          {br.name}
                        </span>
                        <span className="block text-sm font-bold leading-snug group-hover:underline underline-offset-2">
                          {se.name} {p.m}
                          {se.fresh && (
                            <span className="ml-1.5">
                              <NewYearBadge year={se.fresh} size="sm" />
                            </span>
                          )}
                        </span>
                        <span className="block text-xs text-white/60 tabular-nums">
                          {[
                            p.w != null && `${p.w}g`,
                            p.d != null && fmtKg(p.d),
                            p.p != null &&
                              `${money(p.p)} · ${cfg.priceSources[p.ps]}`,
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </span>
                      </Link>
                      <span className="shrink-0 text-sm font-black tabular-nums">
                        {l.value(p)}
                      </span>
                    </li>
                  );
                })}
              </ol>
            </div>
          );
        })}
      </div>
    </section>
  );
}
