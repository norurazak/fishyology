"use client";

import { useEffect, useMemo, useState } from "react";
import { ChevronDown, ExternalLink, Search } from "lucide-react";
import {
  FactsheetSeries,
  fmtRange,
  fmtYen,
  fmtListed,
  fmtUsd,
  seriesStreetFrom,
  seriesStreetText,
  usdFromJpy,
  DEFAULT_MARKETS,
  seriesAnchor,
  APPLICATIONS,
} from "@/lib/reelFactsheetTypes";
import type { BrandMeta, SeriesNote } from "@/lib/reelFactsheetTypes";
import { statusNewYear } from "@/lib/newYear";
import NewYearBadge from "./NewYearBadge";

type MarketFilter = "all" | "my" | "jdm";
type SortKey = "lineup" | "price-asc" | "price-desc" | "weight-asc";


const MARKET_STYLES: Record<string, string> = {
  "MY & JDM": "text-abyss border-abyss/30",
  MY: "text-tuna-on-light border-tuna/30",
  JDM: "text-tuna-on-light border-tuna/30",
};

function Chip({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={`font-mono text-[10px] border rounded px-1.5 py-0.5 whitespace-nowrap ${className || "text-abyss/50 border-abyss/10"}`}>
      {children}
    </span>
  );
}

function marketLabel(s: FactsheetSeries, brand: BrandMeta) {
  const labels = brand.markets ?? DEFAULT_MARKETS;
  if (s.jdmOnly) return { text: labels.other, cls: MARKET_STYLES.JDM };
  if (s.models.every((m) => m.market === "MY")) return { text: labels.intl, cls: MARKET_STYLES.MY };
  return { text: labels.both, cls: MARKET_STYLES["MY & JDM"] };
}

const notesText = (n?: SeriesNote) => (n ? `${n.tier} ${n.advantage} ${n.weakness} ${n.bestFor}` : "");

function SeriesCard({ s, note, brand }: { s: FactsheetSeries; note?: SeriesNote; brand: BrandMeta }) {
  const [open, setOpen] = useState(false);
  const market = marketLabel(s, brand);
  const labels = brand.markets ?? DEFAULT_MARKETS;
  const jdmPrice =
    s.jdmMin == null ? "" : s.jdmMin === s.jdmMax ? fmtUsd(usdFromJpy(s.jdmMin)) : `${fmtUsd(usdFromJpy(s.jdmMin))} – ${(usdFromJpy(s.jdmMax) ?? 0).toLocaleString("en-US")}`;
  const hasJdmCodes = s.models.some((m) => m.jdmCode);
  const hasStreet = s.models.some((m) => m.street);
  // Columns the brand's factsheet doesn't fill (Daiwa lists no practical drag or spool size) are left out.
  const hasPractical = s.models.some((m) => m.practicalDrag);
  const hasSpool = s.models.some((m) => m.spoolDia != null || m.stroke != null);

  return (
    <article id={seriesAnchor(s.key)} className={`scroll-mt-48 bg-white border border-abyss/10 rounded-[1.5rem] shadow-sm overflow-hidden ${open ? "lg:col-span-2" : ""}`}>
      <div className="p-5 md:p-6">
        <div className="flex flex-wrap justify-between items-start gap-3">
          <div>
            <h3 className="font-serif text-xl md:text-2xl font-bold text-abyss leading-tight">{s.name}</h3>
            <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
              <span className="font-mono text-[10px] uppercase tracking-widest text-abyss/50">{note?.tier ?? s.category}</span>
              <Chip className={market.cls}>{market.text}</Chip>
              {s.newYear != null && (
                <NewYearBadge
                  year={s.newYear}
                  title={s.upcoming ? `Upcoming: ${s.statuses.find((t) => /20\d\d/.test(t)) ?? s.newYear}` : undefined}
                />
              )}
            </div>
          </div>
          <div className="text-right">
            <div className="font-mono text-xs text-abyss whitespace-nowrap px-2.5 py-1 rounded-md bg-abyss/5 border border-abyss/10">
              {seriesStreetText(s) || (s.jdmOnly ? labels.otherNoPrice : brand.kind && brand.kind !== "spinning" ? "No price listed" : "No shop price found")}
            </div>
            {seriesStreetText(s) && (s.models.some((m) => m.street) ? brand.streetLabel ?? brand.priceLabel : brand.priceLabel) && (
              <div className="font-mono text-[10px] text-abyss/50 mt-1">
                {s.models.some((m) => m.street) ? brand.streetLabel ?? brand.priceLabel : brand.priceLabel}
              </div>
            )}
            {jdmPrice && <div className="font-mono text-[10px] text-abyss/50 mt-1">JDM list {jdmPrice}</div>}
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 mt-4">
          {s.weightMin != null && <Chip>{fmtRange(s.weightMin, s.weightMax, "g")}</Chip>}
          {s.bearings.length > 0 && <Chip>{s.bearings.join(" / ")} BB</Chip>}
          {s.dragMax != null && (
            <Chip className="text-abyss border-abyss/30">Max drag {fmtRange(s.dragMin, s.dragMax, "kg")}</Chip>
          )}
          {s.gears.length > 0 && <Chip>Gear {s.gears.map((g) => g.toFixed(1)).join(" · ")}</Chip>}
        </div>

        {note && (
          <div className="mt-4 text-xs leading-relaxed space-y-2.5">
            {(
              [
                ["Advantage", note.advantage, "text-abyss"],
                ["Weakness", note.weakness, "text-tuna-on-light"],
                ["Best for", note.bestFor, "text-abyss/40"],
              ] as const
            ).map(([label, text, cls]) => (
              <div key={label}>
                <span className={`block font-mono text-[9px] font-bold uppercase tracking-widest mb-0.5 ${cls}`}>{label}</span>
                <p className="text-abyss/70">{text}</p>
              </div>
            ))}
          </div>
        )}

        {(s.body || s.rotor || s.water) && (
          <dl className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4 text-xs">
            {/* Overhead and baitcasting reels have no rotor. */}
            {(brand.kind && brand.kind !== "spinning"
              ? [
                  ["Body", s.body],
                  ["Sealing", s.water],
                ]
              : [
                  ["Body", s.body],
                  ["Rotor", s.rotor],
                  ["Sealing", s.water],
                ]
            ).map(([label, value]) => (
              <div key={label}>
                <dt className="font-mono text-[9px] font-bold uppercase tracking-widest text-abyss/40 mb-0.5">{label}</dt>
                <dd className="text-abyss/70">{value || "—"}</dd>
              </div>
            ))}
          </dl>
        )}

        {s.tech.length > 0 && (
          <div className="mt-4">
            <span className="block font-mono text-[9px] font-bold uppercase tracking-widest text-abyss/40 mb-1">Gear &amp; drag tech</span>
            <p className="text-xs text-abyss/70 leading-relaxed">{s.tech.join(" · ")}</p>
          </div>
        )}

        <div className="flex flex-wrap gap-1.5 mt-4">
          {s.sizes.map((sz) => (
            <span key={sz} className="font-mono text-[10px] bg-abyss/5 text-abyss/60 rounded px-2 py-0.5">
              {sz}
            </span>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 mt-5">
          <button
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-widest bg-abyss text-white hover:bg-abyss/85 transition-colors"
          >
            {open ? "Hide" : "Show"} {s.models.length} {s.models.length === 1 ? "model" : "models"}
            <ChevronDown aria-hidden="true" className={`w-3.5 h-3.5 transition-transform ${open ? "rotate-180" : ""}`} />
          </button>
          {s.source && (
            <a
              href={s.source}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-bold text-abyss/50 hover:text-tuna-on-light transition-colors"
            >
              {`${brand.name} product page`} <ExternalLink aria-hidden="true" className="w-3 h-3" />
            </a>
          )}
        </div>
      </div>

      {open && (
        <div className="border-t border-abyss/10 overflow-x-auto">
          <table className="w-full border-collapse min-w-[1100px] text-xs">
            <thead>
              <tr>
                {[
                  "Model",
                  "Market",
                  "Gear",
                  "Retrieve (cm)",
                  hasPractical ? "Drag practical / max (kg)" : "Max drag (kg)",
                  "Weight (g)",
                  ...(hasSpool ? ["Spool Ø / stroke (mm)"] : []),
                  brand.braidLabel ?? "PE braid capacity",
                  brand.monoLabel ?? "Nylon capacity",
                  "Bearings",
                  "Handle (mm)",
                  ...(hasStreet ? ["Shop price"] : []),
                  ...(hasJdmCodes ? [brand.codeLabel ?? "JDM code / list"] : []),
                ].map((h) => (
                  <th
                    key={h}
                    className="text-left px-3 py-2.5 text-[10px] font-black uppercase tracking-widest bg-abyss text-white whitespace-nowrap"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {s.models.map((m, i) => (
                <tr key={`${m.model}-${m.market}`} className={i % 2 === 1 ? "bg-abyss/[0.02]" : ""}>
                  <td className="px-3 py-2.5 font-semibold text-abyss whitespace-nowrap border-t border-abyss/5">
                    {m.model}
                    {statusNewYear(m.status) != null ? (
                      <span className="ml-1.5"><NewYearBadge year={statusNewYear(m.status)!} size="sm" title={m.status} /></span>
                    ) : /NEW|Added/i.test(m.status) ? (
                      <span className="ml-1.5 font-mono text-[9px] text-tuna-on-light">{m.status}</span>
                    ) : null}
                  </td>
                  <td className="px-3 py-2.5 border-t border-abyss/5">
                    <Chip className={MARKET_STYLES[m.market]}>{labels.chips[m.market]}</Chip>
                  </td>
                  <td className="px-3 py-2.5 font-mono text-abyss/70 border-t border-abyss/5">{m.gear?.toFixed(1) ?? "—"}</td>
                  <td className="px-3 py-2.5 font-mono text-abyss/70 border-t border-abyss/5">{m.retrieve ?? "—"}</td>
                  <td className="px-3 py-2.5 font-mono text-abyss/70 whitespace-nowrap border-t border-abyss/5">
                    {hasPractical && <>{m.practicalDrag || "—"} / </>}
                    <span className="font-bold text-tuna-on-light">{m.maxDragText || "—"}</span>
                  </td>
                  <td className="px-3 py-2.5 font-mono text-abyss/70 border-t border-abyss/5">{m.weight ?? "—"}</td>
                  {hasSpool && (
                    <td className="px-3 py-2.5 font-mono text-abyss/70 whitespace-nowrap border-t border-abyss/5">
                      {m.spoolDia ?? "—"} / {m.stroke ?? "—"}
                    </td>
                  )}
                  <td className="px-3 py-2.5 text-abyss/70 border-t border-abyss/5">
                    {m.pe || "—"}
                    {m.powerPro && <span className="block text-abyss/45">PowerPro {m.powerPro}</span>}
                  </td>
                  <td className="px-3 py-2.5 text-abyss/70 border-t border-abyss/5">{m.nylon || "—"}</td>
                  <td className="px-3 py-2.5 font-mono text-abyss/70 whitespace-nowrap border-t border-abyss/5">{m.bearings || "—"}</td>
                  <td className="px-3 py-2.5 font-mono text-abyss/70 border-t border-abyss/5">{m.handle ?? "—"}</td>
                  {hasStreet && (
                    <td className="px-3 py-2.5 font-mono text-abyss/70 whitespace-nowrap border-t border-abyss/5">
                      {m.street && !m.street.url ? (
                        <span title={`${m.street.retailer}, listed as ${m.street.listedAs}, checked ${m.street.checked}`}>
                          {fmtListed(m.street)}
                          {m.street.currency !== "USD" && <span className="text-abyss/45"> ≈ {fmtUsd(Math.round(m.street.usd))}</span>}
                          <span className="block text-[10px] text-abyss/45">{m.street.retailer}</span>
                        </span>
                      ) : m.street ? (
                        <a
                          href={m.street.url}
                          target="_blank"
                          rel="noopener noreferrer nofollow"
                          title={`${m.street.retailer}, listed as ${m.street.listedAs}, checked ${m.street.checked}`}
                          className="underline decoration-abyss/20 underline-offset-2 hover:text-tuna-on-light"
                        >
                          {fmtListed(m.street)}
                          {m.street.currency !== "USD" && <span className="text-abyss/45"> ≈ {fmtUsd(Math.round(m.street.usd))}</span>}
                          <span className="block text-[10px] text-abyss/45 no-underline">{m.street.retailer}</span>
                        </a>
                      ) : (
                        "—"
                      )}
                    </td>
                  )}
                  {hasJdmCodes && (
                    <td className="px-3 py-2.5 font-mono text-abyss/70 whitespace-nowrap border-t border-abyss/5">
                      {m.jdmCode ? `${m.jdmCode} · ${m.jdmPrice != null ? `${fmtUsd(usdFromJpy(m.jdmPrice))} (${fmtYen(m.jdmPrice)})` : m.jdmPriceText || "—"}` : "—"}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </article>
  );
}

export default function BrandReelSeriesExplorer({
  series,
  notes = {},
  index,
  brand,
}: {
  series: FactsheetSeries[];
  notes?: Record<string, SeriesNote>;
  index?: string;
  brand: BrandMeta;
}) {
  const [query, setQuery] = useState("");
  // No use picked on load: 75 cards is too long to scroll through unasked.
  const [use, setUse] = useState<string | null>(null);
  const [market, setMarket] = useState<MarketFilter>("all");
  const [newOnly, setNewOnly] = useState(false);
  const [sort, setSort] = useState<SortKey>("lineup");

  // One chip per single use with its series count, grouped under its application.
  const applications = useMemo(() => {
    const counts = new Map<string, number>();
    for (const s of series) for (const u of s.uses) counts.set(u, (counts.get(u) ?? 0) + 1);
    const apps = brand.applications ?? APPLICATIONS;
    const listed = new Set(apps.flatMap((a) => a.uses));
    const other = [...counts.keys()].filter((u) => !listed.has(u));
    return [...apps, { name: "Other", uses: other }]
      .map((a) => ({ name: a.name, uses: a.uses.filter((u) => counts.has(u)).map((u) => [u, counts.get(u)!] as const) }))
      .filter((a) => a.uses.length > 0);
  }, [series, brand.applications]);

  const chip = (u: string, n: number, label = u) => (
    <button
      key={u}
      onClick={() => setUse(u)}
      aria-pressed={use === u}
      className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest transition-colors duration-200 ${
        use === u
          ? "bg-abyss text-white shadow-md"
          : "bg-white border border-abyss/10 text-abyss/60 hover:border-abyss/30 hover:text-abyss"
      }`}
    >
      {label}
      <span className={`ml-1.5 font-mono font-normal ${use === u ? "text-white/60" : "text-abyss/35"}`}>{n}</span>
    </button>
  );

  const items = useMemo(() => {
    let list = series;
    if (use && use !== "all") list = list.filter((s) => s.uses.includes(use));
    if (market === "my") list = list.filter((s) => s.soldInMalaysia);
    if (market === "jdm") list = list.filter((s) => s.jdmOnly);
    if (newOnly) list = list.filter((s) => s.newYear != null);
    if (query) {
      const q = query.toLowerCase();
      list = list.filter((s) =>
        `${s.name} ${s.category} ${notesText(notes[s.key])} ${s.body} ${s.rotor} ${s.water} ${s.tech.join(" ")} ${s.models.map((m) => m.model).join(" ")}`
          .toLowerCase()
          .includes(q)
      );
    }
    const last = Number.POSITIVE_INFINITY;
    if (sort === "price-asc") list = [...list].sort((a, b) => (seriesStreetFrom(a) ?? last) - (seriesStreetFrom(b) ?? last));
    if (sort === "price-desc") list = [...list].sort((a, b) => (seriesStreetFrom(b) ?? -1) - (seriesStreetFrom(a) ?? -1));
    if (sort === "weight-asc") list = [...list].sort((a, b) => (a.weightMin ?? last) - (b.weightMin ?? last));
    return list;
  }, [series, notes, use, market, newOnly, query, sort]);

  const browsing = use !== null || query !== "" || newOnly || market !== "all";

  // Links elsewhere on the page (the design cards) point at a series card. Open the full list
  // so the card exists, then scroll to it.
  useEffect(() => {
    const open = () => {
      const id = window.location.hash.slice(1);
      if (!id.startsWith("series-") || !series.some((s) => seriesAnchor(s.key) === id)) return;
      setQuery("");
      setUse("all");
      requestAnimationFrame(() => requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" })));
    };
    open();
    window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
  }, [series]);

  const modelCount = items.reduce((n, s) => n + s.models.length, 0);

  return (
    <section id="series" className="py-16 md:py-24 scroll-mt-24">
      <div className="flex items-baseline gap-3">
        {index && <span className="font-mono text-tuna-on-light text-sm font-bold">{index}</span>}
        <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tight text-abyss">Every series, every model</h2>
      </div>
      <p className="text-abyss/60 text-base md:text-lg font-medium max-w-2xl mt-2">
        Filter by use or by where you can buy it, then open a series for the full per-model spec table.
      </p>

      <div className="sticky top-24 z-30 mt-8 bg-[#FFFFFF]/90 backdrop-blur-md -mx-6 md:-mx-16 px-6 md:px-16 py-3 border-y border-abyss/10">
        <div className="flex flex-wrap gap-3 items-center">
          <div className="relative flex-1 min-w-[200px]">
            <Search aria-hidden="true" className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-abyss/40" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search series, model, tech or use, e.g. ${brand.searchExample ?? "C3000"}, GT, finesse…`}
              aria-label="Search series"
              className="w-full bg-white border border-abyss/10 rounded-full pl-11 pr-4 py-2.5 text-sm text-abyss focus:outline-none focus:border-tuna-on-light focus:ring-1 focus:ring-tuna-on-light transition-all shadow-sm"
            />
          </div>
          <select
            value={market}
            onChange={(e) => setMarket(e.target.value as MarketFilter)}
            aria-label="Market"
            className="bg-white border border-abyss/10 rounded-full px-4 py-2.5 text-xs font-medium text-abyss focus:outline-none focus:border-tuna-on-light"
          >
            <option value="all">All markets</option>
            <option value="my">{(brand.markets ?? DEFAULT_MARKETS).filterIntl}</option>
            <option value="jdm">{(brand.markets ?? DEFAULT_MARKETS).filterOther}</option>
          </select>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            aria-label="Sort"
            className="bg-white border border-abyss/10 rounded-full px-4 py-2.5 text-xs font-medium text-abyss focus:outline-none focus:border-tuna-on-light"
          >
            <option value="lineup">{`${brand.name} lineup order`}</option>
            <option value="price-asc">Price: Low → High</option>
            <option value="price-desc">Price: High → Low</option>
            <option value="weight-asc">Lightest first</option>
          </select>
          <label className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-abyss/60 cursor-pointer">
            <input
              type="checkbox"
              checked={newOnly}
              onChange={(e) => setNewOnly(e.target.checked)}
              className="accent-tuna w-4 h-4"
            />
            New &amp; upcoming
          </label>
        </div>
      </div>

      {/* One row per application: names in a fixed column, its uses alongside. */}
      <div className="mt-5 grid grid-cols-1 sm:grid-cols-[8rem_1fr] sm:items-center gap-x-4 gap-y-1.5 sm:gap-y-2.5">
        <span className="hidden sm:block font-mono text-[10px] font-bold uppercase tracking-widest text-abyss/40">Show</span>
        <div className="flex flex-wrap gap-1.5">{chip("all", series.length, "All series")}</div>
        {applications.map((a) => (
          <div key={a.name} role="group" aria-label={a.name} className="contents">
            <span className="mt-2 sm:mt-0 font-mono text-[10px] font-bold uppercase tracking-widest text-tuna-on-light">{a.name}</span>
            <div className="flex flex-wrap gap-1.5">{a.uses.map(([u, n]) => chip(u, n))}</div>
          </div>
        ))}
      </div>

      <p className="font-mono text-xs text-abyss/40 mt-4 mb-5" aria-live="polite">
        {browsing ? `${items.length} of ${series.length} series · ${modelCount} models` : `${series.length} series · pick a use to start`}
      </p>

      {!browsing ? (
        <div className="border border-dashed border-abyss/15 rounded-[1.5rem] px-6 py-12 text-center">
          <p className="text-base font-bold text-abyss">Pick a use above to see its series.</p>
          <p className="mt-1 text-sm text-abyss/50">
            Or search by series, model or tech, or narrow by market.
          </p>
          <button
            onClick={() => setUse("all")}
            className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-abyss px-5 py-2.5 text-xs font-bold uppercase tracking-widest text-white hover:bg-abyss/85 transition-colors"
          >
            Show all {series.length} series
          </button>
        </div>
      ) : items.length === 0 ? (
        <div className="border border-dashed border-abyss/15 rounded-[1.5rem] p-10 text-center text-sm text-abyss/40">
          No series match those filters. Try a different keyword or reset a filter.
        </div>
      ) : null}

      {/* The cards stay in the page even before a use is picked, hidden, so search engines can
          still read every series; readers see them once they pick a use. */}
      {items.length > 0 && (
        <div className={browsing ? "grid grid-cols-1 lg:grid-cols-2 gap-4 items-start" : "hidden"}>
          {items.map((s) => (
            <SeriesCard key={s.key} s={s} note={notes[s.key]} brand={brand} />
          ))}
        </div>
      )}
    </section>
  );
}
