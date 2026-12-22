import type { ReactNode } from "react";

/** Joins names as "A, B and C". */
export function listNames(names: string[]): string {
  return names.length < 2
    ? (names[0] ?? "")
    : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

/**
 * The closing "About this guide" panel of a gear guide: Sources, Prices and Disclaimer side by side on the dark
 * footer colour, the same as on the brand reel guides. Without a `disclaimer`, a general trademark line naming
 * `brands` is used.
 */
export default function GuideMethodNote({
  sources,
  prices,
  disclaimer,
  brands = [],
}: {
  sources: ReactNode;
  prices: ReactNode;
  disclaimer?: ReactNode;
  brands?: string[];
}) {
  const items = [
    { label: "Sources", text: sources },
    { label: "Prices", text: prices },
    {
      label: "Disclaimer",
      text: disclaimer ?? (
        <>
          Brand and product names
          {brands.length ? ` (${listNames(brands)})` : ""} are trademarks of
          their owners. Fishyology is independent and not affiliated with,
          sponsored or endorsed by any brand here. Specs can change without
          notice; each brand’s official product pages are the final word.
        </>
      ),
    },
  ];
  return (
    <aside
      aria-labelledby="about-this-guide"
      className="max-w-7xl mx-auto px-6 md:px-16 mt-24"
    >
      <div className="bg-abyss text-[#E5E5E5] rounded-[1.5rem] border border-white/5 p-6 md:p-8">
        <h2
          id="about-this-guide"
          className="font-serif italic text-xl md:text-2xl font-bold tracking-tight text-[#D4D4D4]"
        >
          About this guide
        </h2>
        <dl className="grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-0 mt-5 md:divide-x md:divide-white/10">
          {items.map((item, i) => (
            <div
              key={item.label}
              className={i === 0 ? "md:pr-6" : i === 1 ? "md:px-6" : "md:pl-6"}
            >
              <dt className="text-[10px] font-black uppercase tracking-widest text-tuna-on-dark">
                {item.label}
              </dt>
              <dd className="mt-2 text-xs text-[#A3A3A3] leading-relaxed">
                {item.text}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </aside>
  );
}
