"use client";

import { useState } from "react";
import { BRANDS } from "@/lib/electricGuideData";
import ElectricGuideBrandPanel from "@/components/ElectricGuideBrandPanel";
import MasterSectionHead from "@/components/MasterSectionHead";

export default function ElectricGuideBrandExplorer() {
  const [activeId, setActiveId] = useState(BRANDS[0].id);

  return (
    <div className="mt-24" id="brands">
      <div className="max-w-7xl mx-auto px-6 md:px-16">
        <MasterSectionHead index="04" title="Brand by brand">
          Each brand&apos;s design ideas, full lineup, line capacity, service costs and a buyer&apos;s checklist. Pick a
          brand below.
        </MasterSectionHead>
      </div>
      <nav className="sticky top-24 z-30 bg-[#FFFFFF]/90 backdrop-blur-md border-y border-abyss/10 px-6 md:px-16">
        <div className="flex gap-2 overflow-x-auto py-3 hide-scrollbar max-w-7xl mx-auto md:flex-wrap md:justify-center md:overflow-visible">
          {BRANDS.map((b) => (
            <button
              key={b.id}
              onClick={() => setActiveId(b.id)}
              className={`shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-full text-[13px] font-bold transition-colors duration-200 border ${
                activeId === b.id
                  ? "bg-abyss border-abyss text-white"
                  : "bg-white border-abyss/10 text-abyss/60 hover:border-tuna-on-light/40 hover:text-abyss"
              }`}
            >
              <span className="font-mono text-[10px] border border-current rounded px-1 py-0.5 opacity-75">{b.code}</span>
              {b.name}
            </button>
          ))}
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 md:px-16">
        {BRANDS.map((b) => (
          <ElectricGuideBrandPanel key={b.id} brand={b} active={activeId === b.id} />
        ))}
      </div>
    </div>
  );
}
