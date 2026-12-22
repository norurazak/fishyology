"use client";

import { useMemo, useRef, useState } from "react";
import {
  AXES,
  AxisKey,
  BRAND_COLORS,
  BRANDS,
  DRAG_AXES,
  POINTS as MASTER_POINTS,
  QUAD_LABELS,
  BaitcastPoint,
  dragRange,
  median,
} from "@/lib/baitcastGuideData";

const AXIS_OPTIONS = Object.entries(AXES) as [AxisKey, (typeof AXES)[AxisKey]][];

const W = 760;
const H = 520;
const PAD_L = 64;
const PAD_R = 22;
const PAD_T = 30;
const PAD_B = 58;
const PW = W - PAD_L - PAD_R;
const PH = H - PAD_T - PAD_B;

interface PlottedPoint {
  point: BaitcastPoint;
  cx: number;
  cy: number;
}

interface Tooltip {
  point: BaitcastPoint;
  left: number;
  top: number;
}

const round2 = (v: number) => Math.round(v * 100) / 100;

export interface MapBrandProp {
  id: string;
  name: string;
  color: string;
}

/**
 * The positioning map. `points` and `brands` come from every brand factsheet (lib/baitcastMapData.ts, read on the
 * server), one point per series; without them it falls back to the master guide's own lineup.
 */
export default function BaitcastGuideQuadrantPlot({
  points: POINTS = MASTER_POINTS,
  brands = BRANDS.map((b) => ({ id: b.id, name: b.name, color: BRAND_COLORS[b.id] ?? "#999" })),
}: { points?: BaitcastPoint[]; brands?: MapBrandProp[] } = {}) {
  const [xAxis, setXAxis] = useState<AxisKey>("price");
  const [yAxis, setYAxis] = useState<AxisKey>("dragMax");
  const [showLabels, setShowLabels] = useState(false);
  const [offBrands, setOffBrands] = useState<Set<string>>(new Set());
  const [pinned, setPinned] = useState<BaitcastPoint | null>(null);
  const [hovered, setHovered] = useState<BaitcastPoint | null>(null);
  const [tooltip, setTooltip] = useState<Tooltip | null>(null);
  const canvasRef = useRef<HTMLDivElement>(null);

  const toggleBrand = (id: string) => {
    setOffBrands((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const ax = AXES[xAxis];
  const ay = AXES[yAxis];

  const eligible = useMemo(() => POINTS.filter((p) => !offBrands.has(p.brand)).length, [POINTS, offBrands]);

  const plotted = useMemo((): PlottedPoint[] => {
    const pts = POINTS.filter((p) => !offBrands.has(p.brand) && ax.get(p) > 0 && ay.get(p) > 0);
    if (pts.length < 2) return [];

    const xv = pts.map(ax.get);
    const yv = pts.map(ay.get);
    const tx = (v: number) => (ax.log ? Math.log10(v) : v);
    const ty = (v: number) => (ay.log ? Math.log10(v) : v);
    const xMin = Math.min(...xv.map(tx));
    const xMax = Math.max(...xv.map(tx));
    const yMin = Math.min(...yv.map(ty));
    const yMax = Math.max(...yv.map(ty));
    const xPad = (xMax - xMin) * 0.07 || 1;
    const yPad = (yMax - yMin) * 0.07 || 1;
    const x0 = xMin - xPad;
    const x1 = xMax + xPad;
    const y0 = yMin - yPad;
    const y1 = yMax + yPad;
    const X = (v: number) => PAD_L + ((tx(v) - x0) / (x1 - x0)) * PW;
    const Y = (v: number) => PAD_T + (1 - (ty(v) - y0) / (y1 - y0)) * PH;

    // Rounded so the server and the browser print identical coordinates (see ElectricGuideQuadrantPlot).
    return pts.map((p) => ({ point: p, cx: round2(X(ax.get(p))), cy: round2(Y(ay.get(p))) }));
  }, [POINTS, offBrands, ax, ay]);

  const scales = useMemo(() => {
    if (plotted.length === 0) return null;
    const xv = plotted.map((p) => ax.get(p.point));
    const yv = plotted.map((p) => ay.get(p.point));
    const tx = (v: number) => (ax.log ? Math.log10(v) : v);
    const ty = (v: number) => (ay.log ? Math.log10(v) : v);
    const xMin = Math.min(...xv.map(tx));
    const xMax = Math.max(...xv.map(tx));
    const yMin = Math.min(...yv.map(ty));
    const yMax = Math.max(...yv.map(ty));
    const xPad = (xMax - xMin) * 0.07 || 1;
    const yPad = (yMax - yMin) * 0.07 || 1;
    return { x0: xMin - xPad, x1: xMax + xPad, y0: yMin - yPad, y1: yMax + yPad };
  }, [plotted, ax, ay]);

  const medianX = useMemo(() => (plotted.length ? median(plotted.map((p) => ax.get(p.point))) : 0), [plotted, ax]);
  const medianY = useMemo(() => (plotted.length ? median(plotted.map((p) => ay.get(p.point))) : 0), [plotted, ay]);

  const hidden = eligible - plotted.length;
  const countText =
    plotted.length === 0
      ? null
      : hidden > 0
      ? `${plotted.length} of ${eligible} series plotted — ${hidden} hidden (no published figure on one of these axes)`
      : `${plotted.length} series plotted`;

  const quadKey = `${xAxis}|${yAxis}`;
  const quadLabels = QUAD_LABELS[quadKey] || [
    `${ax.low} · ${ay.high}`,
    `${ax.high} · ${ay.high}`,
    `${ax.low} · ${ay.low}`,
    `${ax.high} · ${ay.low}`,
  ];

  const activePoint = pinned || hovered;

  const handleEnter = (pp: PlottedPoint, el: SVGCircleElement) => {
    if (!pinned) setHovered(pp.point);
    const container = canvasRef.current;
    if (!container) return;
    const cRect = container.getBoundingClientRect();
    const svg = el.ownerSVGElement;
    if (!svg) return;
    const svgRect = svg.getBoundingClientRect();
    const scale = svgRect.width / W;
    setTooltip({
      point: pp.point,
      left: svgRect.left - cRect.left + pp.cx * scale,
      top: svgRect.top - cRect.top + pp.cy * scale - 6,
    });
  };

  const handleLeave = () => {
    setTooltip(null);
    if (!pinned) setHovered(null);
  };

  const handleClick = (pp: PlottedPoint) => {
    setPinned((prev) => (prev && prev.brand === pp.point.brand && prev.name === pp.point.name ? null : pp.point));
  };

  const handleKeyDown = (e: React.KeyboardEvent<SVGCircleElement>, pp: PlottedPoint) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    setPinned(pp.point);
    setHovered(pp.point);
  };

  // Braking / frame cross-reference support
  const brStatedCount = POINTS.filter((p) => p.br).length;
  const frStatedCount = POINTS.filter((p) => p.fr).length;
  const magneticCount = POINTS.filter((p) => p.br && /magnetic|magforce|magtrax/i.test(p.br)).length;
  const centrifugalCount = POINTS.filter((p) => p.br && /centrifugal|svs|ivcb|acs/i.test(p.br)).length;
  const dcCount = POINTS.filter((p) => p.br && /\bdc\b|digital|intelligent/i.test(p.br)).length;

  return (
    <section className="py-16 md:py-24 px-6 md:px-16 max-w-7xl mx-auto border-b border-abyss/10">
      <div className="flex items-baseline gap-3 mb-2">
        <span className="font-mono text-[#0077C0] text-sm font-bold">02</span>
        <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tight text-abyss">
          The positioning map
        </h2>
      </div>
      <p className="text-abyss/60 text-base md:text-lg font-medium max-w-2xl mb-8">
        Every series from all {brands.length}{" "}brands&apos; factsheets, one point per series however many gear ratios it
        comes in, plotted on two axes you choose. The crosshair sits at the median of what&apos;s on screen, splitting
        the field into four quadrants. Tap or hover any point for the full spec.
      </p>

      {/* Controls */}
      <div className="flex flex-wrap gap-4 items-center bg-white border border-abyss/10 rounded-[1.5rem] p-4 mb-4 shadow-sm">
        <div className="flex items-center gap-2">
          <label htmlFor="xAxis" className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#0077C0]">
            X
          </label>
          <select
            id="xAxis"
            value={xAxis}
            onChange={(e) => setXAxis(e.target.value as AxisKey)}
            className="bg-[#FFFFFF] border border-abyss/10 rounded-full px-3 py-2 text-xs font-medium text-abyss max-w-[220px] focus:outline-none focus:border-[#0077C0]"
          >
            {AXIS_OPTIONS.map(([key, cfg]) => (
              <option key={key} value={key}>
                {cfg.label}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor="yAxis" className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#0077C0]">
            Y
          </label>
          <select
            id="yAxis"
            value={yAxis}
            onChange={(e) => setYAxis(e.target.value as AxisKey)}
            className="bg-[#FFFFFF] border border-abyss/10 rounded-full px-3 py-2 text-xs font-medium text-abyss max-w-[220px] focus:outline-none focus:border-[#0077C0]"
          >
            {AXIS_OPTIONS.map(([key, cfg]) => (
              <option key={key} value={key}>
                {cfg.label}
              </option>
            ))}
          </select>
        </div>
        <label className="flex items-center gap-2 text-xs font-medium text-abyss/70 cursor-pointer">
          <input
            type="checkbox"
            checked={showLabels}
            onChange={(e) => setShowLabels(e.target.checked)}
            className="accent-[#0077C0] w-4 h-4"
          />
          Name every point
        </label>
        <div className="flex flex-wrap gap-2 md:ml-auto">
          {brands.map((b) => {
            const off = offBrands.has(b.id);
            return (
              <button
                key={b.id}
                onClick={() => toggleBrand(b.id)}
                className={`flex items-center gap-2 text-xs font-mono px-3 py-1.5 rounded-full border transition-colors ${
                  off
                    ? "border-abyss/10 text-abyss/30 line-through"
                    : "border-abyss/15 text-abyss/70 hover:border-[#0077C0]/40"
                }`}
              >
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: b.color }} />
                {b.name}
              </button>
            );
          })}
        </div>
      </div>

      {countText && <p className="font-mono text-xs text-abyss/40 mb-4">{countText}</p>}

      <div className="grid grid-cols-1 lg:grid-cols-[1.55fr_1fr] gap-4 items-start">
        {/* Canvas */}
        <div ref={canvasRef} className="relative bg-white border border-abyss/10 rounded-[1.5rem] p-2 shadow-sm">
          {tooltip && (
            <div
              className="absolute z-10 pointer-events-none bg-abyss text-white rounded-lg px-3 py-2 text-xs shadow-xl -translate-x-1/2 -translate-y-full"
              style={{ left: tooltip.left, top: tooltip.top }}
            >
              <b className="block font-serif text-sm leading-tight">{tooltip.point.name}</b>
              <span className="font-mono text-[10px] text-white/60">
                {tooltip.point.brandName} · {tooltip.point.priceTxt} · {tooltip.point.wTxt}
              </span>
            </div>
          )}
          {plotted.length === 0 ? (
            <div className="flex items-center justify-center h-[360px]">
              <p className="font-mono text-sm text-abyss/40">Turn a brand back on to plot points.</p>
            </div>
          ) : (
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block" role="img" aria-label="Scatter plot positioning every reel series by the two selected axes">
              <rect x={PAD_L} y={PAD_T} width={PW} height={PH} fill="rgba(29,36,43,0.015)" stroke="rgba(29,36,43,0.1)" />

              {/* Grid + ticks */}
              {scales &&
                [0, 1, 2, 3, 4].map((i) => {
                  const fx = scales.x0 + ((scales.x1 - scales.x0) * i) / 4;
                  const fy = scales.y0 + ((scales.y1 - scales.y0) * i) / 4;
                  const vx = ax.log ? Math.pow(10, fx) : fx;
                  const vy = ay.log ? Math.pow(10, fy) : fy;
                  const px = PAD_L + (PW * i) / 4;
                  const py = PAD_T + PH - (PH * i) / 4;
                  return (
                    <g key={i}>
                      <line x1={px} y1={PAD_T} x2={px} y2={PAD_T + PH} stroke="rgba(29,36,43,0.06)" />
                      <line x1={PAD_L} y1={py} x2={PAD_L + PW} y2={py} stroke="rgba(29,36,43,0.06)" />
                      <text x={px} y={PAD_T + PH + 18} fill="#121212" fillOpacity={0.4} fontSize={10} textAnchor="middle" className="font-mono">
                        {ax.fmt(vx)}
                      </text>
                      <text x={PAD_L - 9} y={py + 3} fill="#121212" fillOpacity={0.4} fontSize={10} textAnchor="end" className="font-mono">
                        {ay.fmt(vy)}
                      </text>
                    </g>
                  );
                })}

              {/* Crosshair */}
              {plotted.length > 0 &&
                (() => {
                  const tx = (v: number) => (ax.log ? Math.log10(v) : v);
                  const ty = (v: number) => (ay.log ? Math.log10(v) : v);
                  if (!scales) return null;
                  const mxp = round2(PAD_L + ((tx(medianX) - scales.x0) / (scales.x1 - scales.x0)) * PW);
                  const myp = round2(PAD_T + (1 - (ty(medianY) - scales.y0) / (scales.y1 - scales.y0)) * PH);
                  return (
                    <>
                      <line x1={mxp} y1={PAD_T} x2={mxp} y2={PAD_T + PH} stroke="rgba(0,119,192,0.4)" strokeDasharray="5 5" />
                      <line x1={PAD_L} y1={myp} x2={PAD_L + PW} y2={myp} stroke="rgba(0,119,192,0.4)" strokeDasharray="5 5" />
                    </>
                  );
                })()}

              {/* Quadrant labels */}
              <text x={PAD_L + 10} y={PAD_T + 20} fill="rgba(0,119,192,0.55)" fontSize={13} textAnchor="start" className="font-black uppercase tracking-wide">
                {quadLabels[0]}
              </text>
              <text x={PAD_L + PW - 10} y={PAD_T + 20} fill="rgba(0,119,192,0.55)" fontSize={13} textAnchor="end" className="font-black uppercase tracking-wide">
                {quadLabels[1]}
              </text>
              <text x={PAD_L + 10} y={PAD_T + PH - 10} fill="rgba(0,119,192,0.55)" fontSize={13} textAnchor="start" className="font-black uppercase tracking-wide">
                {quadLabels[2]}
              </text>
              <text x={PAD_L + PW - 10} y={PAD_T + PH - 10} fill="rgba(0,119,192,0.55)" fontSize={13} textAnchor="end" className="font-black uppercase tracking-wide">
                {quadLabels[3]}
              </text>

              {/* Points */}
              {plotted.map((pp) => {
                const isPinned = !!pinned && pinned.brand === pp.point.brand && pinned.name === pp.point.name;
                return (
                  <g key={`${pp.point.brand}-${pp.point.name}`}>
                    <circle
                      cx={pp.cx}
                      cy={pp.cy}
                      r={isPinned ? 8 : 5.5}
                      fill={pp.point.color}
                      fillOpacity={isPinned ? 1 : 0.78}
                      stroke={isPinned ? "#121212" : "rgba(255,255,255,0.85)"}
                      strokeWidth={isPinned ? 2 : 1}
                      tabIndex={0}
                      role="button"
                      aria-label={`${pp.point.brandName} ${pp.point.name}`}
                      className="cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-abyss"
                      onMouseEnter={(e) => handleEnter(pp, e.currentTarget)}
                      onMouseLeave={handleLeave}
                      onFocus={() => !pinned && setHovered(pp.point)}
                      onClick={() => handleClick(pp)}
                      onKeyDown={(e) => handleKeyDown(e, pp)}
                    >
                      <title>{`${pp.point.brandName} ${pp.point.name}`}</title>
                    </circle>
                    {(showLabels || isPinned) && (
                      <text
                        x={pp.cx + 9}
                        y={pp.cy + 3.5}
                        fill={isPinned ? "#121212" : "rgba(29,36,43,0.55)"}
                        fontSize={9.5}
                        className="font-mono pointer-events-none"
                      >
                        {pp.point.name}
                      </text>
                    )}
                  </g>
                );
              })}

              <text
                x={PAD_L + PW / 2}
                y={H - 14}
                fill="#0077C0"
                fontSize={11}
                textAnchor="middle"
                className="font-mono uppercase tracking-wide"
              >
                {ax.label.toUpperCase()} →
              </text>
              <text
                x={16}
                y={PAD_T + PH / 2}
                fill="#0077C0"
                fontSize={11}
                textAnchor="middle"
                transform={`rotate(-90 16 ${PAD_T + PH / 2})`}
                className="font-mono uppercase tracking-wide"
              >
                {ay.label.toUpperCase()} →
              </text>
            </svg>
          )}
        </div>

        {/* Detail panel */}
        <aside className="bg-white border border-abyss/10 rounded-[1.5rem] p-5 shadow-sm min-h-[240px] lg:sticky lg:top-24">
          {activePoint ? (
            <div>
              <div className="font-mono text-[10px] uppercase tracking-widest mb-1" style={{ color: activePoint.color }}>
                {activePoint.brandName}
              </div>
              <h4 className="text-2xl font-black uppercase tracking-tight text-abyss mb-1 leading-none">
                {activePoint.name}
              </h4>
              <p className="text-xs text-abyss/50 mb-4">{activePoint.tier}</p>
              <div className="flex flex-wrap gap-2 mb-4">
                <span className="font-mono text-[11px] border border-abyss/10 rounded-md px-2 py-1 text-abyss/70">
                  {activePoint.priceTxt}
                </span>
                <span className="font-mono text-[11px] border border-abyss/10 rounded-md px-2 py-1 text-abyss/70">
                  {activePoint.wTxt}
                </span>
                {activePoint.bearings > 0 && (
                  <span className="font-mono text-[11px] border border-abyss/10 rounded-md px-2 py-1 text-abyss/70">
                    {activePoint.bTxt} BB
                  </span>
                )}
                {activePoint.dragMax > 0 && (
                  <span className="font-mono text-[11px] border border-[#0077C0]/30 rounded-md px-2 py-1 text-[#0077C0]">
                    Drag {dragRange(activePoint.dg)}
                  </span>
                )}
                {activePoint.br && (
                  <span className="font-mono text-[11px] border border-abyss/10 rounded-md px-2 py-1 text-abyss/70">
                    {activePoint.br}
                  </span>
                )}
                {activePoint.fr && (
                  <span className="font-mono text-[11px] border border-abyss/10 rounded-md px-2 py-1 text-abyss/70">
                    {activePoint.fr}
                  </span>
                )}
              </div>
              <div className="space-y-3 text-sm">
                {(
                  [
                    ["Advantage", activePoint.adv, "text-[#1E7A55]"],
                    ["Weakness", activePoint.weak, "text-[#A8522F]"],
                    ["Best for", activePoint.app, "text-abyss/40"],
                  ] as const
                )
                  .filter(([, text]) => text)
                  .map(([label, text, cls]) => (
                    <div key={label}>
                      <span className={`block font-mono text-[10px] uppercase tracking-widest mb-0.5 ${cls}`}>{label}</span>
                      <p className="text-abyss/70 leading-relaxed">{text}</p>
                    </div>
                  ))}
              </div>
              <div className="flex flex-wrap gap-1.5 mt-4">
                {activePoint.sizes.map((s) => (
                  <span key={s} className="font-mono text-[10px] bg-abyss text-white rounded-md px-2 py-0.5">
                    {s}
                  </span>
                ))}
              </div>
              {activePoint.href && (
                <a
                  href={activePoint.href}
                  className="inline-block mt-4 text-xs font-bold uppercase tracking-widest text-[#0077C0] hover:underline underline-offset-4"
                >
                  Every model in the {activePoint.brandName} guide →
                </a>
              )}
            </div>
          ) : (
            <div className="text-sm text-abyss/50 leading-relaxed">
              <strong className="block text-abyss text-base mb-2">Pick a point</strong>
              Hover or tap any dot to read its full spec here. Switch the axes to re-frame the field – price
              against drag shows what you pay for stopping power; weight against drag shows how much muscle you
              get per gram on your wrist.
            </div>
          )}
        </aside>
      </div>

      <p className="text-xs text-abyss/40 leading-relaxed mt-4 max-w-3xl">
        Price is the lowest quoted price in each series, in US dollars; Japan-only series use their yen list price,
        converted. Weight uses the lightest and heaviest model in the series. Size class runs 1 (BFS / micro) to 6
        (extra heavy) and is normalised across brands. A series without a published figure for an axis drops off that
        pairing; the counter above says how many.
      </p>

      <details className="mt-4 bg-white border border-abyss/10 rounded-[1.5rem] shadow-sm overflow-hidden group">
        <summary className="cursor-pointer px-5 py-4 text-sm font-bold text-[#0077C0] list-none flex items-center gap-2 select-none">
          <span className="font-mono text-abyss/40 group-open:hidden">+</span>
          <span className="font-mono text-abyss/40 hidden group-open:inline">−</span>
          Braking, frame &amp; drag cross-reference
        </summary>
        <div className="px-5 pb-5">
          <p className="text-xs text-abyss/50 leading-relaxed mb-3">
            Max drag is quoted per size, not per series, so each entry gives the range across that series&apos; sizes.
            Braking and frame material are as stated by the manufacturer where available – a handful of budget
            entries don&apos;t publish either spec.
          </p>
          <div className="overflow-x-auto rounded-xl border border-abyss/10">
            <table className="w-full border-collapse min-w-[760px]">
              <thead>
                <tr>
                  {["Series", "Brand", "Braking", "Frame", "Max drag", "Size class"].map((h) => (
                    <th key={h} className="text-left px-3 py-2 text-[10px] font-black uppercase tracking-widest bg-abyss text-white whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {POINTS.map((p, i) => (
                  <tr key={`${p.brand}-${p.name}`} className={i % 2 === 1 ? "bg-abyss/[0.02]" : ""}>
                    <td className="px-3 py-2 text-sm text-abyss font-semibold whitespace-nowrap border-t border-abyss/5">{p.name}</td>
                    <td className="px-3 py-2 text-sm whitespace-nowrap border-t border-abyss/5" style={{ color: p.color }}>{p.brandName}</td>
                    <td className="px-3 py-2 text-sm border-t border-abyss/5 whitespace-nowrap">
                      {p.br ? <span className="text-abyss/70">{p.br}</span> : <span className="text-abyss/35">not stated</span>}
                    </td>
                    <td className="px-3 py-2 text-sm border-t border-abyss/5 whitespace-nowrap">
                      {p.fr ? <span className="text-abyss/70">{p.fr}</span> : <span className="text-abyss/35">not stated</span>}
                    </td>
                    <td className="px-3 py-2 text-sm font-mono font-bold text-[#0077C0] whitespace-nowrap border-t border-abyss/5">
                      {p.dragMax > 0 ? dragRange(p.dg) : "—"}
                    </td>
                    <td className="px-3 py-2 text-sm text-abyss/70 whitespace-nowrap border-t border-abyss/5">
                      {AXES.scMax.fmt(p.scMax)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-abyss/40 mt-3 leading-relaxed">
            Of the {POINTS.length} series compared, <strong className="text-abyss/60">{brStatedCount}</strong>{" "}
            state a braking system and <strong className="text-abyss/60">{frStatedCount}</strong> state a frame
            material. <strong className="text-abyss/60">{magneticCount}</strong> run some form of magnetic
            braking (MagTrax, Magforce-Z or similar), <strong className="text-abyss/60">{centrifugalCount}</strong>{" "}
            use a centrifugal system (SVS, IVCB, ACS or similar), and{" "}
            <strong className="text-abyss/60">{dcCount}</strong> run a digital or DC braking computer – some
            series combine more than one system across their sizes and are counted in each group that applies.
          </p>
        </div>
      </details>
    </section>
  );
}
