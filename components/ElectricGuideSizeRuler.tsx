import MasterSectionHead from "@/components/MasterSectionHead";
import { BRANDS, RULER_COLS, RULER_ROWS, TIER_ROWS } from "@/lib/electricGuideData";

// Same table header as the master guides.
const TH = "text-left px-4 py-3 text-[10px] font-black uppercase tracking-widest bg-abyss text-white whitespace-nowrap";

export default function ElectricGuideSizeRuler() {
  return (
    <section className="max-w-7xl mx-auto px-6 md:px-16 mt-24" id="sizes">
      <MasterSectionHead index="01" title="Size translator">
        Nine brands, nine sizing systems, zero shared numbering. Find a reel you know and read across: each column is
        one power class, from Tai Rubber reels to industrial winches.
      </MasterSectionHead>

      <div className="overflow-x-auto rounded-2xl border border-abyss/10 shadow-sm">
        <table className="w-full text-sm min-w-[760px]">
          <thead>
            <tr>
              <th scope="col" className={TH}>
                Brand
              </th>
              {RULER_COLS.map((c) => (
                <th key={c} scope="col" className={TH}>
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {RULER_ROWS.map((row) => (
              <tr key={row.b} className="border-t border-abyss/10 even:bg-abyss/[0.02]">
                <th scope="row" className="px-4 py-3 text-left font-black text-abyss whitespace-nowrap">
                  {row.b}
                </th>
                {row.vals.map((v, i) => (
                  <td
                    key={i}
                    className={`px-4 py-3 font-mono text-xs whitespace-nowrap ${v === "–" ? "text-abyss/25" : "text-abyss/80"}`}
                  >
                    {v}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-abyss/50 max-w-4xl">
        Rough power-class equivalence only – check the exact drag and line capacity in each brand&apos;s tab before
        buying.
      </p>

      <h3 className="mt-12 mb-4 text-xl font-black uppercase tracking-tight text-abyss">The same job, by brand</h3>
      <div className="overflow-x-auto rounded-2xl border border-abyss/10 shadow-sm">
        <table className="w-full text-sm min-w-[1400px]">
          <thead>
            <tr>
              <th scope="col" className={TH}>
                Role
              </th>
              {BRANDS.map((b) => (
                <th key={b.id} scope="col" className={TH}>
                  {b.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {TIER_ROWS.map((row) => (
              <tr key={row.tier} className="border-t border-abyss/10 align-top even:bg-abyss/[0.02]">
                <th scope="row" className="px-4 py-3 text-left font-black text-abyss whitespace-nowrap">
                  {row.tier}
                </th>
                {BRANDS.map((b) => {
                  const v = row.cells[b.id] ?? "–";
                  return (
                    <td
                      key={b.id}
                      className={`px-4 py-3 text-xs leading-relaxed min-w-[140px] ${v === "–" ? "text-abyss/25" : "text-abyss/70"}`}
                    >
                      {v}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
