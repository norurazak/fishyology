"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Brand, TAG_LABELS, TAG_ORDER, TierTag, brandLogoUrl, classify, dragRange, priceLow, weightLow } from "@/lib/electricGuideData";
// Reused directly from the spinning reel guide, per AGENTS.md — this component is fully
// generic ({items: ChecklistItem[]}), so there's no reason to duplicate it here.
import ReelGuideChecklist from "@/components/ReelGuideChecklist";

type SortKey = "price-desc" | "price-asc" | "weight-asc";

export default function ElectricGuideBrandPanel({ brand, active }: { brand: Brand; active: boolean }) {
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState<TierTag>("all");
  const [sort, setSort] = useState<SortKey>("price-desc");

  const items = useMemo(() => {
    let list = brand.lineup.map((item) => ({ item, tags: classify(item) }));

    if (tag !== "all") list = list.filter((i) => i.tags.includes(tag));
    if (query) {
      const q = query.toLowerCase();
      list = list.filter((i) => {
        const hay = `${i.item.s} ${i.item.t} ${i.item.a} ${i.item.ap} ${i.item.sz.join(" ")}`.toLowerCase();
        return hay.includes(q);
      });
    }
    if (sort === "price-desc") list = [...list].sort((a, b) => priceLow(b.item.p) - priceLow(a.item.p));
    if (sort === "price-asc") list = [...list].sort((a, b) => (priceLow(a.item.p) || Infinity) - (priceLow(b.item.p) || Infinity));
    if (sort === "weight-asc") list = [...list].sort((a, b) => (weightLow(a.item.w) || Infinity) - (weightLow(b.item.w) || Infinity));

    return list;
  }, [brand.lineup, tag, query, sort]);

  return (
    <section className={active ? "block py-12 md:py-16" : "hidden"}>
      {/* Name and tagline on the left, the brand's logo on the right (above the name on phones). */}
      <div className="mb-2 flex flex-col-reverse gap-6 md:flex-row md:items-center md:justify-between md:gap-10">
        <div>
          <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tight text-abyss">{brand.name}</h2>
          <p className="text-abyss/60 text-base md:text-lg font-medium max-w-2xl mt-2">{brand.tagline}</p>
        </div>
        {brand.logo && (
          <img
            src={brandLogoUrl(brand.logo, 192)}
            alt={`${brand.name} logo`}
            width={brand.logo.width}
            height={brand.logo.height}
            loading="lazy"
            className={`w-auto max-w-[240px] shrink-0 self-start md:self-center ${
              brand.logo.width / brand.logo.height > 4
                ? "h-7 md:h-10"
                : brand.logo.width / brand.logo.height < 2
                  ? "h-16 md:h-24"
                  : "h-12 md:h-16"
            }`}
          />
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-8 mb-2">
        {brand.philosophy.map((p) => (
          <div key={p.t} className="bg-white border border-abyss/10 rounded-xl p-4">
            <h4 className="font-mono text-[11px] font-bold uppercase tracking-widest text-tuna-on-light mb-1.5">{p.t}</h4>
            <p className="text-xs text-abyss/60 leading-relaxed">{p.d}</p>
          </div>
        ))}
      </div>

      {/* Lineup */}
      <div className="mt-12">
        <h3 className="text-xl md:text-2xl font-black uppercase tracking-tight text-abyss flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-tuna-on-light" /> Lineup — sorted &amp; filterable
        </h3>
        <p className="text-sm text-abyss/50 mb-4 mt-1 max-w-xl">
          Search by series, motor or target species – or filter by tier.
        </p>

        <div className="flex flex-wrap gap-3 items-center bg-abyss/[0.03] rounded-2xl p-3.5 mb-2">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-abyss/40" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search series, e.g. Grouper, Swordfish, jigging…"
              className="w-full bg-white border border-abyss/10 rounded-full pl-11 pr-4 py-2.5 text-sm text-abyss focus:outline-none focus:border-tuna-on-light focus:ring-1 focus:ring-tuna-on-light transition-all shadow-sm"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {TAG_ORDER.map((t) => (
              <button
                key={t}
                onClick={() => setTag(t)}
                className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-widest transition-colors duration-200 ${
                  tag === t
                    ? "bg-abyss text-white shadow-md"
                    : "bg-white border border-abyss/10 text-abyss/60 hover:border-abyss/30 hover:text-abyss"
                }`}
              >
                {TAG_LABELS[t]}
              </button>
            ))}
          </div>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            className="bg-white border border-abyss/10 rounded-full px-4 py-2.5 text-xs font-medium text-abyss focus:outline-none focus:border-tuna-on-light"
          >
            <option value="price-desc">Price: High → Low</option>
            <option value="price-asc">Price: Low → High</option>
            <option value="weight-asc">Weight: Light → Heavy</option>
          </select>
        </div>
        <p className="font-mono text-xs text-abyss/40 mb-5">
          {items.length} of {brand.lineup.length} series shown
        </p>

        {items.length === 0 ? (
          <div className="border border-dashed border-abyss/15 rounded-2xl p-10 text-center text-sm text-abyss/40">
            No series match that search. Try a different keyword or reset the filter.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {items.map(({ item }) => (
              <article
                key={item.s}
                className="flex flex-col bg-white border border-abyss/10 rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden"
              >
                <div className="flex justify-between items-start gap-3 p-5 pb-3 border-b border-abyss/5">
                  <div>
                    <h3 className="font-serif text-xl font-bold text-abyss leading-tight">{item.s}</h3>
                    <span className="font-mono text-[10px] uppercase tracking-widest text-tuna-on-light">{item.t}</span>
                  </div>
                  <div className="font-mono text-xs text-abyss whitespace-nowrap px-2.5 py-1 rounded-md bg-tuna-on-light/[0.06] border border-tuna-on-light/15">
                    {item.p}
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5 px-5 pt-3">
                  <span className="font-mono text-[10px] text-abyss/50 border border-abyss/10 rounded px-1.5 py-0.5">{item.w}</span>
                  {/\d/.test(item.b) && (
                    <span className="font-mono text-[10px] text-abyss/50 border border-abyss/10 rounded px-1.5 py-0.5">{item.b} BB</span>
                  )}
                  {item.dg && (
                    <span className="font-mono text-[10px] text-tuna-on-light border border-tuna-on-light/30 rounded px-1.5 py-0.5">
                      Drag {dragRange(item.dg)}
                    </span>
                  )}
                  {item.mo && (
                    <span className="font-mono text-[10px] text-abyss bg-abyss/5 border border-abyss/15 rounded px-1.5 py-0.5">
                      {item.mo}
                    </span>
                  )}
                  <span className="font-mono text-[10px] text-[#408A71] border border-[#408A71]/30 rounded px-1.5 py-0.5">
                    {item.pw}
                  </span>
                  {item.ej && (
                    <span className="font-mono text-[10px] text-white bg-tuna-on-light rounded px-1.5 py-0.5">
                      Programmable jigging
                    </span>
                  )}
                </div>
                <div className="px-5 py-3 text-xs leading-relaxed flex-1 space-y-2.5">
                  <div>
                    <span className="block font-mono text-[9px] font-bold uppercase tracking-widest text-[#408A71] mb-0.5">Advantage</span>
                    <p className="text-abyss/70">{item.a}</p>
                  </div>
                  <div>
                    <span className="block font-mono text-[9px] font-bold uppercase tracking-widest text-[#C1633C] mb-0.5">Weakness</span>
                    <p className="text-abyss/70">{item.k}</p>
                  </div>
                  <div>
                    <span className="block font-mono text-[9px] font-bold uppercase tracking-widest text-abyss/40 mb-0.5">Best for</span>
                    <p className="text-abyss/70">{item.ap}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5 px-5 pb-4">
                  {item.sz.map((s) => (
                    <span key={s} className="font-mono text-[10px] bg-abyss/5 text-abyss/60 rounded px-2 py-0.5">
                      {s}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Capacity */}
      <div className="mt-16">
        <h3 className="text-xl md:text-2xl font-black uppercase tracking-tight text-abyss flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-tuna-on-light" /> Spool size &amp; line capacity
        </h3>
        <p className="text-sm text-abyss/50 mb-4 mt-1 max-w-xl">
          Braid (PE) capacity by size class, with a suggested rigging strategy. Electric reels are fished on braid,
          so there&apos;s no mono/fluoro column here.
        </p>
        <div className="bg-white rounded-2xl border border-abyss/10 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse min-w-[640px]">
              <thead>
                <tr>
                  {["Size Class", "Braid (PE – Meters)", "Rigging Strategy"].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-[10px] font-black uppercase tracking-widest bg-abyss text-white whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {brand.capacity.map((c, i) => (
                  <tr key={c.sz} className={i % 2 === 1 ? "bg-abyss/[0.02]" : ""}>
                    <td className="px-4 py-3 text-sm font-semibold text-abyss whitespace-nowrap border-t border-abyss/5">{c.sz}</td>
                    <td className="px-4 py-3 text-sm text-abyss/70 whitespace-nowrap border-t border-abyss/5">{c.br}</td>
                    <td className="px-4 py-3 text-sm text-abyss/70 border-t border-abyss/5">{c.st}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Maintenance + Environment */}
      <div className="mt-16">
        <h3 className="text-xl md:text-2xl font-black uppercase tracking-tight text-abyss flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-tuna-on-light" /> Maintenance &amp; cost estimation
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          <div className="bg-abyss text-white rounded-2xl p-6 border-l-4 border-[#408A71]">
            <h4 className="font-mono text-xs font-black uppercase tracking-widest text-[#408A71] mb-2">Environmental factors</h4>
            <p className="text-white/70 text-sm leading-relaxed">{brand.env}</p>
          </div>
          <div className="bg-abyss text-white rounded-2xl p-6 border-l-4 border-tuna-on-light">
            <h4 className="font-mono text-xs font-black uppercase tracking-widest text-[#C7EEFF] mb-2">Parts &amp; service logistics</h4>
            <p className="text-white/70 text-sm leading-relaxed">{brand.logistics}</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-abyss/10 shadow-sm overflow-hidden mt-4">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse min-w-[560px]">
              <thead>
                <tr>
                  {["Service / Repair", "Est. Cost (USD)", "Notes"].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-[10px] font-black uppercase tracking-widest bg-abyss text-white whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {brand.maintenance.map((m, i) => (
                  <tr key={m.sv} className={i % 2 === 1 ? "bg-abyss/[0.02]" : ""}>
                    <td className="px-4 py-3 text-sm font-semibold text-abyss whitespace-nowrap border-t border-abyss/5">{m.sv}</td>
                    <td className="px-4 py-3 text-sm font-mono font-bold text-tuna-on-light whitespace-nowrap border-t border-abyss/5">{m.c}</td>
                    <td className="px-4 py-3 text-sm text-abyss/70 border-t border-abyss/5">{m.n}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/*
        No suffix-decoder subsection here — see the `suffix` comment on the Brand
        interface in lib/electricGuideData.ts. The source's own buildBrandPanels() never
        renders one for this guide despite each brand carrying suffix data, and the
        reference ReelGuideBrandPanel.tsx this file is modeled on doesn't have this
        subsection either, so omitting it keeps the architecture identical across guides.
      */}

      {/* Checklist */}
      <div className="mt-16">
        <h3 className="text-xl md:text-2xl font-black uppercase tracking-tight text-abyss flex items-center gap-2 mb-4">
          <span className="w-2 h-2 rounded-full bg-tuna-on-light" /> Final buyer&apos;s checklist
        </h3>
        <ReelGuideChecklist items={brand.checklist} accent="text-tuna-on-light" />
      </div>
    </section>
  );
}
