export interface InfoCard {
  title: string;
  /** Short line under the title. */
  tagline: string;
  /** Labelled points, read top to bottom. */
  points: { label: string; text: string }[];
  /** Optional closing line, set apart at the foot of the card. */
  foot?: string;
}

/** Dark explainer cards in the same style as the design cards: title, red tagline, labelled points. */
export default function BrandInfoCards({ cards, columns = 3 }: { cards: InfoCard[]; columns?: 2 | 3 }) {
  return (
    <div className={`grid grid-cols-1 gap-4 ${columns === 3 ? "lg:grid-cols-3" : "md:grid-cols-2"}`}>
      {cards.map((c) => (
        <article
          key={c.title}
          className="flex h-full min-w-0 flex-col rounded-[1.5rem] bg-abyss text-white p-6 md:p-7 shadow-sm motion-safe:transition-[transform,box-shadow] motion-safe:duration-300 motion-safe:hover:-translate-y-1 hover:shadow-xl"
        >
          <h3 className="text-2xl font-black uppercase tracking-tight leading-tight">{c.title}</h3>
          <p className="mt-1.5 font-mono text-[10px] font-bold uppercase tracking-widest text-tuna-on-dark">{c.tagline}</p>
          <dl className="mt-5 divide-y divide-white/10 border-t border-white/10">
            {c.points.map((p) => (
              <div key={p.label} className="py-3.5">
                <dt className="font-mono text-[10px] font-bold uppercase tracking-widest text-white">{p.label}</dt>
                <dd className="mt-1 text-sm text-white/70 leading-relaxed">{p.text}</dd>
              </div>
            ))}
          </dl>
          {c.foot && <p className="mt-auto pt-4 font-mono text-[11px] text-white/50">{c.foot}</p>}
        </article>
      ))}
    </div>
  );
}
