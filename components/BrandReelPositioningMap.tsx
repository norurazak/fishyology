"use client";

import { useMemo, useRef, useState } from "react";
import { BrandMeta, DEFAULT_MARKETS, FactsheetSeries, GROUP_LABELS, SeriesGroup, SeriesNote, fmtRange, fmtUsd, seriesStreetFrom, seriesStreetText, usdFromJpy } from "@/lib/reelFactsheetTypes";

// Every series plots as the same dot in the brand's identity colour (brand.dot). Market is not
// encoded in the chart; it shows as text in the detail panel.

type Market = "both" | "my" | "jdm";

function marketOf(s: FactsheetSeries): Market {
  if (s.jdmOnly) return "jdm";
  if (s.models.every((m) => m.market === "MY")) return "my";
  return "both";
}

function leadingNumber(bearings: string): number | null {
  const n = bearings.match(/^(\d+)/);
  return n ? parseInt(n[1], 10) : null;
}

type AxisKey = "wMin" | "wMax" | "drag" | "rm" | "jdm" | "bearings" | "retrieve";

interface Axis {
  label: string;
  short: string;
  /** Words for the low and high end, used to name the quadrants. */
  low: string;
  high: string;
  get: (s: FactsheetSeries) => number | null;
  log: boolean;
  fmt: (v: number) => string;
}

const AXES: Record<AxisKey, Axis> = {
  wMin: { label: "Weight – lightest model (g)", short: "Lightest", low: "Light", high: "Heavy", get: (s) => s.weightMin, log: false, fmt: (v) => `${Math.round(v)}g` },
  wMax: { label: "Weight – heaviest model (g)", short: "Heaviest", low: "Compact", high: "Big", get: (s) => s.weightMax, log: true, fmt: (v) => `${Math.round(v)}g` },
  drag: { label: "Max drag – strongest model (kg)", short: "Max drag", low: "Light drag", high: "Strong drag", get: (s) => s.dragMax, log: true, fmt: (v) => `${v < 10 ? v.toFixed(1) : Math.round(v)}kg` },
  rm: { label: "Street price – from (US$)", short: "Price from", low: "Budget", high: "Premium", get: (s) => seriesStreetFrom(s), log: true, fmt: (v) => fmtUsd(Math.round(v)) },
  jdm: { label: "JDM list price – from (US$)", short: "JDM from", low: "Budget", high: "Premium", get: (s) => usdFromJpy(s.jdmMin), log: true, fmt: (v) => fmtUsd(Math.round(v)) },
  bearings: {
    label: "Ball bearings – most in series",
    short: "Bearings",
    low: "Few bearings",
    high: "Many bearings",
    get: (s) => {
      const counts = s.bearings.map(leadingNumber).filter((n): n is number => n != null);
      return counts.length ? Math.max(...counts) : null;
    },
    log: false,
    fmt: (v) => `${Math.round(v)} BB`,
  },
  retrieve: {
    label: "Retrieve per crank – fastest model (cm)",
    short: "Retrieve",
    low: "Slow",
    high: "Fast",
    get: (s) => {
      const r = s.models.map((m) => m.retrieve).filter((n): n is number => n != null);
      return r.length ? Math.max(...r) : null;
    },
    log: false,
    fmt: (v) => `${Math.round(v)}cm`,
  },
};

/**
 * Names for the four quadrants, as [top-left, top-right, bottom-left, bottom-right] for x|y, matching the master
 * guide's map. The swapped pair reads the table turned over; other pairs use the axes' low/high words.
 */
const PRICE_DRAG: [string, string, string, string] = ["Cheap muscle", "Expensive muscle", "Light-duty budget", "Paying for refinement"];
const PRICE_WEIGHT: [string, string, string, string] = ["Cheap but heavy", "Dear and heavy", "Light for little", "Paying for lightness"];
const QUADS: Partial<Record<string, [string, string, string, string]>> = {
  "wMin|drag": ["Strong for its weight", "Big and strong", "Light and light-duty", "Heavy for its drag"],
  "wMax|drag": ["Strong for its size", "Big and strong", "Compact, light-duty", "Big, modest drag"],
  "rm|drag": PRICE_DRAG,
  "jdm|drag": PRICE_DRAG,
  "rm|wMin": PRICE_WEIGHT,
  "jdm|wMin": PRICE_WEIGHT,
  "rm|bearings": ["Overbuilt for the money", "Flagship refinement", "Bare-bones budget", "Priced on toughness"],
  "jdm|bearings": ["Overbuilt for the money", "Flagship refinement", "Bare-bones budget", "Priced on toughness"],
  "rm|retrieve": ["Cheap and quick", "Dear and quick", "Cheap and steady", "Dear and steady"],
};
function quadNames(x: AxisKey, y: AxisKey): [string, string, string, string] {
  const q = QUADS[`${x}|${y}`];
  if (q) return q;
  const r = QUADS[`${y}|${x}`];
  if (r) return [r[3], r[1], r[2], r[0]];
  const [ax, ay] = [AXES[x], AXES[y]];
  return [`${ax.low} · ${ay.high}`, `${ax.high} · ${ay.high}`, `${ax.low} · ${ay.low}`, `${ax.high} · ${ay.low}`];
}

/** The master guide's quadrant red (tuna on light). */
const QUAD_RED = "#B81E33";

const W = 760;
const H = 500;
const PAD_L = 64;
const PAD_R = 20;
const PAD_T = 30;
const PAD_B = 56;
const PW = W - PAD_L - PAD_R;
const PH = H - PAD_T - PAD_B;
const GROUP_ORDER: (SeriesGroup | "all")[] = [
  "all",
  "bfs",
  "low-profile",
  "round",
  "big-bait",
  "heavy-salt",
  "general",
  "entry",
  "light-salt",
  "large-sw",
  "lever-brake",
  "surf-bait",
  "inshore",
  "light-boat",
  "jigging",
  "offshore-star",
  "lever-drag",
  "big-game",
];

/** Round tick values inside [lo, hi]: 1-2-5 steps per decade on a log axis, a 1/2/5×10ⁿ step on a linear one. */
function niceTicks(lo: number, hi: number, log: boolean): number[] {
  if (log) {
    const out: number[] = [];
    for (let e = Math.floor(Math.log10(lo)); e <= Math.ceil(Math.log10(hi)); e++) {
      for (const m of [1, 2, 5]) {
        const v = m * Math.pow(10, e);
        if (v >= lo && v <= hi) out.push(v);
      }
    }
    if (out.length >= 3) return out;
    // Narrow log range: fall through to round linear values, still placed on the log scale.
  }
  const raw = (hi - lo) / 5;
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const step = [1, 2, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? raw;
  const out: number[] = [];
  for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) out.push(Math.round(v * 1e6) / 1e6);
  return out;
}

interface Point {
  s: FactsheetSeries;
  market: Market;
  x: number;
  y: number;
  cx: number;
  cy: number;
}

function Dot({ cx, cy, r, strong, fill }: { cx: number; cy: number; r: number; strong: boolean; fill: string }) {
  return <circle cx={cx} cy={cy} r={r} fill={fill} stroke={strong ? "#121212" : "#FFFFFF"} strokeWidth={2} />;
}

function median(values: number[]): number {
  const v = [...values].sort((a, b) => a - b);
  const m = Math.floor(v.length / 2);
  return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2;
}

export default function BrandReelPositioningMap({
  series,
  notes = {},
  index,
  title = "The lineup, mapped",
  brand,
}: {
  series: FactsheetSeries[];
  notes?: Record<string, SeriesNote>;
  index?: string;
  title?: string;
  brand: BrandMeta;
}) {
  // A brand that publishes no weights (Pflueger) starts on price against drag instead of weight against drag.
  const hasWeight = series.some((s) => s.weightMin != null);
  const [xKey, setXKey] = useState<AxisKey>(hasWeight ? "wMin" : "rm");
  const [yKey, setYKey] = useState<AxisKey>("drag");
  const [group, setGroup] = useState<SeriesGroup | "all">("all");
  const [showLabels, setShowLabels] = useState(false);
  const [pinned, setPinned] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [tip, setTip] = useState<{ p: Point; left: number; top: number } | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);

  // Axes no series has a figure for (a brand with no Japanese list prices) are left out.
  const axisKeys = (Object.keys(AXES) as AxisKey[]).filter((k) => series.some((s) => AXES[k].get(s) != null));
  const hasJdm = axisKeys.includes("jdm");
  const ax = AXES[xKey];
  const ay = AXES[yKey];
  const groups = GROUP_ORDER.filter((g) => g === "all" || series.some((s) => s.group === g));

  const eligible = useMemo(
    () => series.filter((s) => (group === "all" || s.group === group)),
    [series, group]
  );

  const { points, ticks, cross } = useMemo(() => {
    const raw = eligible
      .map((s) => ({ s, market: marketOf(s), x: ax.get(s), y: ay.get(s) }))
      .filter((p): p is Omit<Point, "cx" | "cy"> => p.x != null && p.y != null && p.x > 0 && p.y > 0);
    if (raw.length === 0) return { points: [] as Point[], ticks: null, cross: null };

    const tx = (v: number) => (ax.log ? Math.log10(v) : v);
    const ty = (v: number) => (ay.log ? Math.log10(v) : v);
    const xs = raw.map((p) => tx(p.x));
    const ys = raw.map((p) => ty(p.y));
    const xPad = (Math.max(...xs) - Math.min(...xs)) * 0.06 || 1;
    const yPad = (Math.max(...ys) - Math.min(...ys)) * 0.06 || 1;
    const x0 = Math.min(...xs) - xPad;
    const x1 = Math.max(...xs) + xPad;
    const y0 = Math.min(...ys) - yPad;
    const y1 = Math.max(...ys) + yPad;
    // Rounded to 0.01px: Math.log10 can differ in the last digits between Node and the browser,
    // and unrounded coordinates then fail hydration (server and client SVG attributes differ).
    const px = (n: number) => Math.round(n * 100) / 100;
    const X = (v: number) => px(PAD_L + ((tx(v) - x0) / (x1 - x0)) * PW);
    const Y = (v: number) => px(PAD_T + (1 - (ty(v) - y0) / (y1 - y0)) * PH);
    const untx = (t: number) => (ax.log ? Math.pow(10, t) : t);
    const unty = (t: number) => (ay.log ? Math.pow(10, t) : t);

    return {
      points: raw.map((p) => ({ ...p, cx: X(p.x), cy: Y(p.y) })),
      ticks: {
        x: niceTicks(untx(x0), untx(x1), ax.log).map((v) => ({ v, p: X(v) })),
        y: niceTicks(unty(y0), unty(y1), ay.log).map((v) => ({ v, p: Y(v) })),
      },
      // Crosshair at the median of what is on screen, as on the master guide's map.
      cross: (() => {
        const mx = median(raw.map((p) => p.x));
        const my = median(raw.map((p) => p.y));
        return { x: X(mx), y: Y(my), mx, my };
      })(),
    };
  }, [eligible, ax, ay]);

  const missing = eligible.length - points.length;
  // The series with the widest weight spread, named in the footnote as an example of one point hiding a range.
  const widest = series.reduce<FactsheetSeries | null>(
    (best, s) => (s.weightMin != null && s.weightMax != null && (!best || s.weightMax - s.weightMin > best.weightMax! - best.weightMin!) ? s : best),
    null
  );
  const active = points.find((p) => p.s.key === (pinned ?? hovered)) ?? null;

  const showTip = (p: Point, el: SVGGElement) => {
    if (!pinned) setHovered(p.s.key);
    const box = boxRef.current;
    const svg = el.ownerSVGElement;
    if (!box || !svg) return;
    const b = box.getBoundingClientRect();
    const r = svg.getBoundingClientRect();
    const k = r.width / W;
    setTip({ p, left: r.left - b.left + p.cx * k, top: r.top - b.top + p.cy * k - 10 });
  };

  const hideTip = () => {
    setTip(null);
    if (!pinned) setHovered(null);
  };

  const selectCls =
    "bg-[#FFFFFF] border border-abyss/10 rounded-full px-3 py-2 text-xs font-medium text-abyss max-w-[240px] focus:outline-none focus:border-tuna-on-light";

  return (
    <section id="positioning-map" className="py-16 md:py-24 border-b border-abyss/10 scroll-mt-24">
      <div className="flex items-baseline gap-3">
        {index && <span className="font-mono text-tuna-on-light text-sm font-bold">{index}</span>}
        <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tight text-abyss">{title}</h2>
      </div>
      <p className="text-abyss/60 text-base md:text-lg font-medium max-w-2xl mt-2 mb-8">
        Every {brand.name} series plotted on two specs you choose. The crosshair sits at the median of what’s on
        screen, splitting the field into four quadrants.{" "}
        {hasWeight
          ? "Lightest weight against max drag shows what strength costs you in the hand; price against weight shows what you pay to go light."
          : `${brand.name} publishes no weights, so price against max drag shows what strength costs you${
              axisKeys.includes("bearings") ? ", and price against bearings what you pay for a smoother reel" : ""
            }.`}{" "}
        Tap a point to pin it.
      </p>

      {/* One row of controls above the chart */}
      <div className="flex flex-wrap gap-4 items-center bg-white border border-abyss/10 rounded-[1.5rem] p-4 mb-3 shadow-sm">
        {(
          [
            ["X", xKey, setXKey],
            ["Y", yKey, setYKey],
          ] as const
        ).map(([name, value, set]) => (
          <div key={name} className="flex items-center gap-2">
            <label htmlFor={`map-${name}`} className="font-mono text-[10px] font-bold uppercase tracking-widest text-tuna-on-light">
              {name}
            </label>
            <select id={`map-${name}`} value={value} onChange={(e) => set(e.target.value as AxisKey)} className={selectCls}>
              {axisKeys.map((k) => (
                <option key={k} value={k}>
                  {AXES[k].label}
                </option>
              ))}
            </select>
          </div>
        ))}
        <select value={group} onChange={(e) => setGroup(e.target.value as SeriesGroup | "all")} aria-label="Use" className={selectCls}>
          {groups.map((g) => (
            <option key={g} value={g}>
              {g === "all" ? "All uses" : GROUP_LABELS[g]}
            </option>
          ))}
        </select>
        <label className="flex items-center gap-2 text-xs font-medium text-abyss/70 cursor-pointer">
          <input type="checkbox" checked={showLabels} onChange={(e) => setShowLabels(e.target.checked)} className="accent-tuna w-4 h-4" />
          Name every point
        </label>
      </div>

      <div className="flex justify-end mb-3">
        <span className="font-mono text-xs text-abyss/40" aria-live="polite">
          {points.length} of {eligible.length} series plotted
          {missing > 0 && ` · ${missing} have no ${missing === 1 ? "figure" : "figures"} for this pairing`}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.55fr_1fr] gap-4 items-start">
        <div ref={boxRef} className="relative bg-white border border-abyss/10 rounded-[1.5rem] p-2 shadow-sm">
          {tip && (
            <div
              className="absolute z-10 pointer-events-none bg-abyss text-white rounded-lg px-3 py-2 text-xs shadow-xl -translate-x-1/2 -translate-y-full whitespace-nowrap"
              style={{ left: tip.left, top: tip.top }}
            >
              <b className="block font-serif text-sm leading-tight">{tip.p.s.name}</b>
              <span className="font-mono text-[10px] text-white/60">
                {ax.fmt(tip.p.x)} · {ay.fmt(tip.p.y)}
              </span>
            </div>
          )}
          {points.length === 0 || !ticks ? (
            <div className="flex items-center justify-center h-[360px] px-6 text-center">
              <p className="font-mono text-sm text-abyss/40">No series have both figures with these filters. Try another axis or market.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
            <p className="sm:hidden font-mono text-[10px] text-abyss/40 px-2 pt-1">Scroll the chart sideways for heavier reels →</p>
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full min-w-[620px] h-auto block" role="img" aria-label={`Scatter plot of ${brand.name} ${brand.kind ?? "spinning"} reel series: ${ax.label} against ${ay.label}`}>
              <rect x={PAD_L} y={PAD_T} width={PW} height={PH} fill="rgba(29,36,43,0.015)" stroke="rgba(29,36,43,0.1)" />
              {ticks.x.map((t) => (
                <g key={`x${t.v}`}>
                  <line x1={t.p} y1={PAD_T} x2={t.p} y2={PAD_T + PH} stroke="rgba(29,36,43,0.06)" />
                  <text x={t.p} y={PAD_T + PH + 18} fill="#121212" fillOpacity={0.4} fontSize={10} textAnchor="middle" className="font-mono">
                    {ax.fmt(t.v)}
                  </text>
                </g>
              ))}
              {ticks.y.map((t) => (
                <g key={`y${t.v}`}>
                  <line x1={PAD_L} y1={t.p} x2={PAD_L + PW} y2={t.p} stroke="rgba(29,36,43,0.06)" />
                  <text x={PAD_L - 9} y={t.p + 3} fill="#121212" fillOpacity={0.4} fontSize={10} textAnchor="end" className="font-mono">
                    {ay.fmt(t.v)}
                  </text>
                </g>
              ))}
              {/* Quadrants: a dashed red crosshair at the medians with each corner named, as on the master guide's map. */}
              {cross && (
                <g pointerEvents="none">
                  <line x1={cross.x} y1={PAD_T} x2={cross.x} y2={PAD_T + PH} stroke={QUAD_RED} strokeOpacity={0.45} strokeWidth={1.5} strokeDasharray="6 5" />
                  <line x1={PAD_L} y1={cross.y} x2={PAD_L + PW} y2={cross.y} stroke={QUAD_RED} strokeOpacity={0.45} strokeWidth={1.5} strokeDasharray="6 5" />
                  <text x={cross.x + 6} y={PAD_T - 8} fontSize={10} fill={QUAD_RED} fillOpacity={0.8} stroke="#FFFFFF" strokeWidth={3} paintOrder="stroke">
                    median {ax.fmt(cross.mx)}
                  </text>
                  <text x={PAD_L + PW - 6} y={cross.y - 6} textAnchor="end" fontSize={10} fill={QUAD_RED} fillOpacity={0.8} stroke="#FFFFFF" strokeWidth={3} paintOrder="stroke">
                    median {ay.fmt(cross.my)}
                  </text>
                </g>
              )}
              {(
                [
                  [PAD_L + 10, PAD_T + 20, "start"],
                  [PAD_L + PW - 10, PAD_T + 20, "end"],
                  [PAD_L + 10, PAD_T + PH - 10, "start"],
                  [PAD_L + PW - 10, PAD_T + PH - 10, "end"],
                ] as const
              ).map(([x, y, anchor], q) => (
                <text
                  key={q}
                  x={x}
                  y={y}
                  fill={QUAD_RED}
                  fillOpacity={0.7}
                  stroke="#FFFFFF"
                  strokeWidth={4}
                  strokeOpacity={0.85}
                  paintOrder="stroke"
                  fontSize={13}
                  textAnchor={anchor}
                  className="font-black uppercase tracking-wide pointer-events-none"
                >
                  {quadNames(xKey, yKey)[q]}
                </text>
              ))}

              {points.map((p) => {
                const isActive = active?.s.key === p.s.key;
                return (
                  <g
                    key={p.s.key}
                    tabIndex={0}
                    role="button"
                    aria-label={`${p.s.name}: ${ax.short} ${ax.fmt(p.x)}, ${ay.short} ${ay.fmt(p.y)}`}
                    className="cursor-pointer outline-none"
                    onMouseEnter={(e) => showTip(p, e.currentTarget)}
                    onMouseLeave={hideTip}
                    onFocus={(e) => showTip(p, e.currentTarget)}
                    onBlur={hideTip}
                    onClick={() => setPinned((k) => (k === p.s.key ? null : p.s.key))}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setPinned((k) => (k === p.s.key ? null : p.s.key));
                      }
                    }}
                  >
                    {/* 24px hit area, bigger than the mark */}
                    <circle cx={p.cx} cy={p.cy} r={12} fill="transparent" stroke="transparent" strokeWidth={2} />
                    <Dot cx={p.cx} cy={p.cy} r={isActive ? 7 : 5} strong={isActive} fill={brand.dot} />
                    {(showLabels || isActive) && (
                      <text
                        x={p.cx + 10}
                        y={p.cy + 3.5}
                        fill="#121212"
                        fillOpacity={isActive ? 1 : 0.6}
                        fontSize={9.5}
                        className="font-mono pointer-events-none"
                      >
                        {p.s.name}
                      </text>
                    )}
                  </g>
                );
              })}

              <text x={PAD_L + PW / 2} y={H - 14} fill="#121212" fillOpacity={0.6} fontSize={11} textAnchor="middle" className="font-mono uppercase tracking-wide">
                {ax.label} →
              </text>
              <text
                x={16}
                y={PAD_T + PH / 2}
                fill="#121212"
                fillOpacity={0.6}
                fontSize={11}
                textAnchor="middle"
                transform={`rotate(-90 16 ${PAD_T + PH / 2})`}
                className="font-mono uppercase tracking-wide"
              >
                {ay.label} →
              </text>
            </svg>
            </div>
          )}
        </div>

        <aside className="bg-white border border-abyss/10 rounded-[1.5rem] p-5 shadow-sm min-h-[240px] lg:sticky lg:top-24">
          {active ? (
            <div>
              <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-abyss/60 mb-1">
                {(() => {
                  const labels = brand.markets ?? DEFAULT_MARKETS;
                  return active.market === "both" ? labels.both : active.market === "my" ? labels.intl : labels.other;
                })()}
              </div>
              <h3 className="text-2xl font-black uppercase tracking-tight text-abyss leading-none mb-1">{active.s.name}</h3>
              <p className="text-xs text-abyss/50 mb-4">{notes[active.s.key]?.tier ?? active.s.category}</p>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                {[
                  ["Street price", seriesStreetText(active.s) || "—"],
                  ...(hasJdm ? [["JDM list", active.s.jdmMin != null ? `from ${fmtUsd(usdFromJpy(active.s.jdmMin))}` : "—"]] : []),
                  ["Weight", fmtRange(active.s.weightMin, active.s.weightMax, "g")],
                  ["Max drag", fmtRange(active.s.dragMin, active.s.dragMax, "kg")],
                  ["Bearings", active.s.bearings.join(" / ") || "—"],
                  ["Gear", active.s.gears.map((g) => g.toFixed(1)).join(" · ") || "—"],
                  ["Body", active.s.body || "—"],
                  ["Rotor", active.s.rotor || "—"],
                ].map(([k, v]) => (
                  <div key={k}>
                    <dt className="font-mono text-[9px] font-bold uppercase tracking-widest text-abyss/40">{k}</dt>
                    <dd className="text-abyss/80 font-medium">{v}</dd>
                  </div>
                ))}
              </dl>
              {notes[active.s.key] && (
                <div className="space-y-3 text-sm mt-4">
                  {(
                    [
                      ["Advantage", notes[active.s.key].advantage, "text-abyss"],
                      ["Weakness", notes[active.s.key].weakness, "text-tuna-on-light"],
                      ["Best for", notes[active.s.key].bestFor, "text-abyss/40"],
                    ] as const
                  ).map(([label, text, cls]) => (
                    <div key={label}>
                      <span className={`block font-mono text-[10px] uppercase tracking-widest mb-0.5 ${cls}`}>{label}</span>
                      <p className="text-abyss/70 leading-relaxed">{text}</p>
                    </div>
                  ))}
                </div>
              )}
              <div className="flex flex-wrap gap-1.5 mt-4">
                {active.s.sizes.map((sz) => (
                  <span key={sz} className="font-mono text-[10px] bg-abyss text-white rounded-md px-2 py-0.5">
                    {sz}
                  </span>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-sm text-abyss/50 leading-relaxed">
              <strong className="block text-abyss text-base mb-2">Pick a point</strong>
              Hover or tap any dot to read the series here; tap again to unpin.
            </div>
          )}
        </aside>
      </div>

      <p className="text-xs text-abyss/40 leading-relaxed mt-4 max-w-3xl">
        One point per series. Weight and drag come from the lightest, heaviest or strongest model in each series, so
        a wide range{widest && ` (${widest.name} runs ${widest.weightMin}–${widest.weightMax}g)`} sits on one point; open the
        series below for every model. Prices use
        the cheapest quoted figure. Price, heaviest-weight and drag axes are logarithmic so budget and big-game reels
        fit on one chart.
      </p>
    </section>
  );
}
