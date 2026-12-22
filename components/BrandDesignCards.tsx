import { seriesAnchor } from "@/lib/reelFactsheetTypes";

export interface DesignCard {
  name: string;
  /** Three-word summary of what the design is for. */
  feel: string;
  description: string;
  members: { key: string; name: string }[];
  lightest: number | null;
  strongest: number | null;
}

export default function BrandDesignCards({ designs }: { designs: DesignCard[] }) {
  return (
    // Three designs sit in one row; four sit two by two so each card keeps room for its series list.
    <div className={`grid grid-cols-1 gap-4 mt-12 ${designs.length === 4 ? "md:grid-cols-2" : "lg:grid-cols-3"}`}>
      {designs.map((d) => (
        <article
          key={d.name}
          className="flex h-full min-w-0 flex-col rounded-[1.5rem] bg-abyss text-white p-6 md:p-7 shadow-sm motion-safe:transition-[transform,box-shadow] motion-safe:duration-300 motion-safe:hover:-translate-y-1 hover:shadow-xl"
        >
          <h3 className="text-2xl font-black uppercase tracking-tight leading-tight">{d.name}</h3>
          <p className="mt-1.5 font-mono text-[10px] font-bold uppercase tracking-widest text-tuna-on-dark">{d.feel}</p>
          <p className="mt-3 text-sm text-white/70 leading-relaxed">{d.description}</p>

          <div className="mt-auto pt-5">
            <p className="font-mono text-[11px] text-white/50 border-t border-white/10 pt-4">
              {d.members.length} series
              {d.lightest != null && ` · from ${d.lightest}g`}
              {d.strongest != null && ` · drag to ${d.strongest}kg`}
            </p>
            <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs leading-relaxed text-white/80">
              {d.members.map((m) => (
                <li key={m.key} className="min-w-0">
                  <a
                    href={`#${seriesAnchor(m.key)}`}
                    className="break-words underline-offset-2 hover:text-tuna-on-dark hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tuna-on-dark rounded-sm"
                  >
                    {m.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </article>
      ))}
    </div>
  );
}
