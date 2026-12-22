import MasterSectionHead from "@/components/MasterSectionHead";
import { BRANDS, classify, priceLow, weightLow } from "@/lib/electricGuideData";

// "Before you buy": the same card grid as the master guides' insights section. The counts come from the lineup
// data, so the cards stay true when a series is added or removed.

const series = BRANDS.flatMap((b) => b.lineup.map((s) => ({ brand: b, s, tags: classify(s) })));
const total = series.length;

const withWeight = series.filter((x) => weightLow(x.s.w) > 0);
const palmable = withWeight.filter((x) => weightLow(x.s.w) < 1000);
const brushless = series.filter((x) => x.s.mo && /brushless/i.test(x.s.mo));
const ej = series.filter((x) => x.s.ej);
const v24 = series.filter((x) => x.tags.includes("v24"));
const priced = series.filter((x) => priceLow(x.s.p) > 0);
const cheapest = priced.reduce((a, b) => (priceLow(b.s.p) < priceLow(a.s.p) ? b : a));
// Deck winches: series whose lightest size already weighs 4kg or more.
const deckWinches = priced.filter((x) => weightLow(x.s.w) >= 4000);
const winchFrom = deckWinches.reduce((a, b) => (priceLow(b.s.p) < priceLow(a.s.p) ? b : a));

const usd = (n: number) => `$${n.toLocaleString("en-US")}`;
// "Brand Series", without repeating the brand when the series name already starts with it (Hooker Tiagra).
const names = (xs: typeof series) =>
  xs.map((x) => (x.s.s.startsWith(x.brand.name.split(" ")[0]) ? x.s.s : `${x.brand.name} ${x.s.s}`)).join(", ");
const brandList = (xs: typeof series) => {
  const n = [...new Set(xs.map((x) => x.brand.name))];
  return n.length > 1 ? `${n.slice(0, -1).join(", ")} and ${n[n.length - 1]}` : n[0];
};

const INSIGHTS: { title: string; body: string }[] = [
  {
    title: "Budget for the battery",
    body: "The reel is not the whole purchase. Every reel here except the Penn Fathom Electric needs a power source: a dedicated 14.4V lithium pack ($100–200) for the hand-held reels, or the boat's own 12V or 24V system for the winches. A sagging lead-acid battery cuts winding power, and alternator spikes are the most common way these reels' circuit boards die.",
  },
  {
    title: "Hand-held stops around a kilo",
    body: `${palmable.length} of the ${withWeight.length} series that publish a weight have a size under 1kg – the reels you can hold for a day of jigging or bottom fishing. Above that, the reel lives in the rod holder: the biggest winches here weigh 5–12kg.`,
  },
  {
    title: "Brushless is still rare",
    body: `Only ${brushless.length} of ${total} series use a brushless motor: ${names(brushless)}. It runs cooler and wears less under long, heavy retrieves; for weekend bottom fishing a good brushed motor has torque to spare.`,
  },
  {
    title: "24V is for winches",
    body: `${v24.length} series can run on 24V, all of them heavy deep-drop or commercial reels from ${brandList(v24)}. 24V draws fewer amps and holds its pull longer, but only if the boat is wired for it; every hand-held reel here runs on 12V–14.4V.`,
  },
  {
    title: "Programmable jigging is a niche",
    body: `${ej.length} series run a programmed jigging motion: ${names(ej)}. Worth paying for if you slow-pitch jig at depth all day; bait anglers who drop and wait never use it.`,
  },
  {
    title: "Two price worlds",
    body: `The cheapest series here starts at ${usd(priceLow(cheapest.s.p))} (${cheapest.brand.name} ${cheapest.s.s}); the deck winches – 4kg and up – start at ${usd(priceLow(winchFrom.s.p))} (${winchFrom.brand.name} ${winchFrom.s.s}) and run past $9,000. Between them, the palmable flagships sit at roughly $550–1,600.`,
  },
];

export default function ElectricGuideInsights() {
  return (
    <section className="max-w-7xl mx-auto px-6 md:px-16 mt-24" id="insights">
      <MasterSectionHead index="02" title="Before you buy">
        Six things the numbers across all {`${total} series`} say, worked out from the same data as the rest of the page.
      </MasterSectionHead>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {INSIGHTS.map((it, i) => (
          <div
            key={it.title}
            className="rounded-2xl border border-abyss/10 bg-white p-6 shadow-sm hover:shadow-xl transition-[box-shadow,transform] duration-500 motion-safe:hover:-translate-y-1"
          >
            <span className="font-mono text-xs font-bold text-tuna-on-light">{String(i + 1).padStart(2, "0")}</span>
            <h3 className="mt-1 text-xl font-black uppercase tracking-tight text-abyss">{it.title}</h3>
            <p className="mt-3 text-sm text-abyss/70 leading-relaxed">{it.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
