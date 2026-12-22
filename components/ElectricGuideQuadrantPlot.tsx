"use client";

import { useMemo, useRef, useState } from "react";
import MasterSectionHead from "@/components/MasterSectionHead";
import {
  AXES,
  AxisKey,
  BRAND_COLORS,
  BRANDS,
  POINTS,
  QUAD_LABELS,
  ElectricPoint,
  dragRange,
  median,
} from "@/lib/electricGuideData";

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
  point: ElectricPoint;
  cx: number;
  cy: number;
}

interface Tooltip {
  point: ElectricPoint;
  left: number;
  top: number;
}

const round2 = (v: number) => Math.round(v * 100) / 100;

export default function ElectricGuideQuadrantPlot() {
  const [xAxis, setXAxis] = useState<AxisKey>("price");
  const [yAxis, setYAxis] = useState<AxisKey>("dragMax");
  const [showLabels, setShowLabels] = useState(true);
  const [offBrands, setOffBrands] = useState<Set<string>>(new Set());
  const [pinned, setPinned] = useState<ElectricPoint | null>(null);
  const [hovered, setHovered] = useState<ElectricPoint | null>(null);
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

  const eligible = useMemo(() => POINTS.filter((p) => !offBrands.has(p.brand)).length, [offBrands]);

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

    // Rounded so the server and the browser print identical coordinates: their Math.log10 can differ in the last
    // digits, which React reports as a hydration mismatch.
    return pts.map((p) => ({ point: p, cx: round2(X(ax.get(p))), cy: round2(Y(ay.get(p))) }));
  }, [offBrands, ax, ay]);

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

  // Motor / power / drag cross-reference table + summary counts (point 9).
  const xrefRows = POINTS;
  const motorStated = xrefRows.filter((p) => p.motor != null);
  const brushlessCount = motorStated.filter((p) => /brushless/i.test(p.motor as string)).length;
  const brushedCount = motorStated.filter((p) => /brushed|direct-drive/i.test(p.motor as string)).length;
  const ejCount = xrefRows.filter((p) => p.ej).length;
  const v24Count = xrefRows.filter((p) => /24V/.test(p.power)).length;
  const cordlessCount = xrefRows.filter((p) => /cordless/i.test(p.power)).length;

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

  return (
    <section className="max-w-7xl mx-auto px-6 md:px-16 mt-24" id="map">
      <MasterSectionHead index="03" title="The positioning map">
        Every series from all nine brands plotted on two axes you choose. The crosshair sits at the median of
        what&apos;s on screen, splitting the field into four quadrants. Tap or hover any point for the full spec.
      </MasterSectionHead>

      {/* Controls */}
      <div className="flex flex-wrap gap-4 items-center bg-white border border-abyss/10 rounded-2xl p-4 mb-4 shadow-sm">
        <div className="flex items-center gap-2">
          <label htmlFor="xAxis" className="font-mono text-[10px] font-bold uppercase tracking-widest text-tuna-on-light">
            X
          </label>
          <select
            id="xAxis"
            value={xAxis}
            onChange={(e) => setXAxis(e.target.value as AxisKey)}
            className="bg-[#FFFFFF] border border-abyss/10 rounded-full px-3 py-2 text-xs font-medium text-abyss max-w-[220px] focus:outline-none focus:border-tuna-on-light"
          >
            {AXIS_OPTIONS.map(([key, cfg]) => (
              <option key={key} value={key}>
                {cfg.label}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor="yAxis" className="font-mono text-[10px] font-bold uppercase tracking-widest text-tuna-on-light">
            Y
          </label>
          <select
            id="yAxis"
            value={yAxis}
            onChange={(e) => setYAxis(e.target.value as AxisKey)}
            className="bg-[#FFFFFF] border border-abyss/10 rounded-full px-3 py-2 text-xs font-medium text-abyss max-w-[220px] focus:outline-none focus:border-tuna-on-light"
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
            className="accent-tuna-on-light w-4 h-4"
          />
          Name every point
        </label>
        <div className="flex flex-wrap gap-2 md:ml-auto">
          {BRANDS.map((b) => {
            const off = offBrands.has(b.id);
            return (
              <button
                key={b.id}
                onClick={() => toggleBrand(b.id)}
                className={`flex items-center gap-2 text-xs font-mono px-3 py-1.5 rounded-full border transition-colors ${
                  off
                    ? "border-abyss/10 text-abyss/30 line-through"
                    : "border-abyss/15 text-abyss/70 hover:border-tuna-on-light"
                }`}
              >
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: BRAND_COLORS[b.id] ?? "#999" }} />
                {b.name}
              </button>
            );
          })}
        </div>
      </div>

      {countText && <p className="font-mono text-xs text-abyss/40 mb-4">{countText}</p>}

      <div className="grid grid-cols-1 lg:grid-cols-[1.55fr_1fr] gap-4 items-start">
        {/* Canvas */}
        <div ref={canvasRef} className="relative bg-white border border-abyss/10 rounded-2xl p-2 shadow-sm">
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
                      <line x1={mxp} y1={PAD_T} x2={mxp} y2={PAD_T + PH} stroke="#B81E33" strokeOpacity={0.45} strokeWidth={1.5} strokeDasharray="6 5" />
                      <line x1={PAD_L} y1={myp} x2={PAD_L + PW} y2={myp} stroke="#B81E33" strokeOpacity={0.45} strokeWidth={1.5} strokeDasharray="6 5" />
                    </>
                  );
                })()}

              {/* Quadrant labels */}
              <text x={PAD_L + 10} y={PAD_T + 20} fill="#B81E33" fillOpacity={0.7} stroke="#FFFFFF" strokeWidth={4} strokeOpacity={0.85} paintOrder="stroke" fontSize={13} fontWeight={900} letterSpacing="0.06em" textAnchor="start" className="font-black uppercase tracking-wide">
                {quadLabels[0]}
              </text>
              <text x={PAD_L + PW - 10} y={PAD_T + 20} fill="#B81E33" fillOpacity={0.7} stroke="#FFFFFF" strokeWidth={4} strokeOpacity={0.85} paintOrder="stroke" fontSize={13} fontWeight={900} letterSpacing="0.06em" textAnchor="end" className="font-black uppercase tracking-wide">
                {quadLabels[1]}
              </text>
              <text x={PAD_L + 10} y={PAD_T + PH - 10} fill="#B81E33" fillOpacity={0.7} stroke="#FFFFFF" strokeWidth={4} strokeOpacity={0.85} paintOrder="stroke" fontSize={13} fontWeight={900} letterSpacing="0.06em" textAnchor="start" className="font-black uppercase tracking-wide">
                {quadLabels[2]}
              </text>
              <text x={PAD_L + PW - 10} y={PAD_T + PH - 10} fill="#B81E33" fillOpacity={0.7} stroke="#FFFFFF" strokeWidth={4} strokeOpacity={0.85} paintOrder="stroke" fontSize={13} fontWeight={900} letterSpacing="0.06em" textAnchor="end" className="font-black uppercase tracking-wide">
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
                fill="#B81E33"
                fontSize={11}
                textAnchor="middle"
                className="font-mono uppercase tracking-wide"
              >
                {ax.label.toUpperCase()} →
              </text>
              <text
                x={16}
                y={PAD_T + PH / 2}
                fill="#B81E33"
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
        <aside className="bg-white border border-abyss/10 rounded-2xl p-5 shadow-sm min-h-[240px] lg:sticky lg:top-24">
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
                {activePoint.wMin > 0 && (
                  <span className="font-mono text-[11px] border border-abyss/10 rounded-md px-2 py-1 text-abyss/70">
                    {activePoint.wTxt}
                  </span>
                )}
                {activePoint.bearings > 0 && (
                  <span className="font-mono text-[11px] border border-abyss/10 rounded-md px-2 py-1 text-abyss/70">
                    {activePoint.bTxt} BB
                  </span>
                )}
                {activePoint.drag && (
                  <span className="font-mono text-[11px] border border-tuna-on-light/30 rounded-md px-2 py-1 text-tuna-on-light">
                    Drag {dragRange(activePoint.drag)}
                  </span>
                )}
              </div>
              {/^(miya|hooker|kristal|lindgren)$/.test(activePoint.brand) && (
                <p className="text-[11px] text-abyss/60 leading-relaxed mb-4 font-semibold">
                  {activePoint.brand === "miya"
                    ? "Miya also rates hoisting force (up to 120kg) – the motor's pull, not the drag."
                    : activePoint.brand === "hooker"
                      ? "A conversion of a Shimano Tiagra or Penn International big-game reel, not a reel built from scratch."
                      : "A commercial deck winch – weights and pulls are on a different scale from the hand-held reels."}
                </p>
              )}
              <div className="space-y-3 text-sm">
                {activePoint.motor && (
                  <div>
                    <span className="block font-mono text-[10px] uppercase tracking-widest text-tuna-on-light mb-0.5">Motor</span>
                    <p className="text-abyss/70 leading-relaxed">{activePoint.motor}</p>
                  </div>
                )}
                <div>
                  <span className="block font-mono text-[10px] uppercase tracking-widest text-[#408A71] mb-0.5">Power</span>
                  <p className="text-abyss/70 leading-relaxed">{activePoint.power}</p>
                </div>
                {activePoint.ej && (
                  <div>
                    <span className="inline-block font-mono text-[10px] uppercase tracking-widest bg-abyss text-white rounded-md px-2 py-1">
                      Programmable jigging
                    </span>
                  </div>
                )}
                <div>
                  <span className="block font-mono text-[10px] uppercase tracking-widest text-[#408A71] mb-0.5">Advantage</span>
                  <p className="text-abyss/70 leading-relaxed">{activePoint.adv}</p>
                </div>
                <div>
                  <span className="block font-mono text-[10px] uppercase tracking-widest text-[#C1633C] mb-0.5">Weakness</span>
                  <p className="text-abyss/70 leading-relaxed">{activePoint.weak}</p>
                </div>
                <div>
                  <span className="block font-mono text-[10px] uppercase tracking-widest text-abyss/40 mb-0.5">Best for</span>
                  <p className="text-abyss/70 leading-relaxed">{activePoint.app}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5 mt-4">
                {activePoint.sizes.map((s) => (
                  <span key={s} className="font-mono text-[10px] bg-abyss text-white rounded-md px-2 py-0.5">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-sm text-abyss/50 leading-relaxed">
              <strong className="block text-abyss text-base mb-2">Pick a point</strong>
              Hover or tap any dot to read its full spec here. Switch the axes to re-frame the field – price
              against drag shows what you pay for pulling power; weight against drag shows what you pay for a
              lighter reel that still hauls hard.
            </div>
          )}
        </aside>
      </div>

      <p className="text-xs text-abyss/40 leading-relaxed mt-4 max-w-3xl">
        Price is the midpoint of each series&apos; quoted range in US dollars; series with no published price stay off
        the price axis. Weight uses the lightest and heaviest size in the
        series. Max size class isn&apos;t tracked for electric reels in this guide – unlike spinning reels, these
        nine brands don&apos;t share a common numeric sizing ladder, so that axis is included in the dropdown for
        completeness but won&apos;t plot any points.
      </p>

      <details className="mt-4 bg-white border border-abyss/10 rounded-2xl shadow-sm overflow-hidden group">
        <summary className="cursor-pointer px-5 py-4 text-sm font-bold text-tuna-on-light list-none flex items-center gap-2 select-none">
          <span className="font-mono text-abyss/40 group-open:hidden">+</span>
          <span className="font-mono text-abyss/40 hidden group-open:inline">−</span>
          Motor, power &amp; drag cross-reference
        </summary>
        <div className="px-5 pb-5">
          <p className="text-xs text-abyss/50 leading-relaxed mb-3">
            Motor and power figures are as published per series, not per size. Max drag is the largest confirmed
            figure across that series&apos; sizes. Miya Epoch and Lindgren-Pitman also publish hoisting force or pull, which
            is the motor&apos;s lifting power and a different measurement from drag.
          </p>
          <div className="overflow-x-auto rounded-xl border border-abyss/10">
            <table className="w-full border-collapse min-w-[720px]">
              <thead>
                <tr>
                  {["Series", "Brand", "Motor", "Power", "Programmable jigging", "Max drag"].map((h) => (
                    <th key={h} className="text-left px-3 py-2 text-[10px] font-black uppercase tracking-widest bg-abyss text-white whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {xrefRows.map((p, i) => (
                  <tr key={`${p.brand}-${p.name}`} className={i % 2 === 1 ? "bg-abyss/[0.02]" : ""}>
                    <td className="px-3 py-2 text-sm text-abyss font-semibold whitespace-nowrap border-t border-abyss/5">{p.name}</td>
                    <td className="px-3 py-2 text-sm whitespace-nowrap border-t border-abyss/5" style={{ color: p.color }}>{p.brandName}</td>
                    <td className="px-3 py-2 text-xs border-t border-abyss/5">
                      {p.motor ? <span className="text-abyss/70">{p.motor}</span> : <span className="text-abyss/30">not stated</span>}
                    </td>
                    <td className="px-3 py-2 text-xs text-abyss/70 border-t border-abyss/5">{p.power}</td>
                    <td className="px-3 py-2 text-xs border-t border-abyss/5">
                      {p.ej ? <span className="text-tuna-on-light font-semibold">Yes</span> : <span className="text-abyss/25">—</span>}
                    </td>
                    <td className="px-3 py-2 text-sm font-mono font-bold text-tuna-on-light whitespace-nowrap border-t border-abyss/5">
                      {dragRange(p.drag)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-abyss/40 mt-3 leading-relaxed">
            {motorStated.length} of {xrefRows.length} series state a motor type. Of those, {brushlessCount} run a
            brushless motor, while {brushedCount} run a brushed
            or direct-drive motor. {ejCount} series across the lineup carry programmable Electric Jigging. Only{" "}
            {v24Count} series offer a 24V power option, and just {cordlessCount} — the Penn Fathom Electric — runs
            fully cordless off an integrated battery.
          </p>
        </div>
      </details>
    </section>
  );
}
