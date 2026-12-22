import { cloudinaryImage } from "@/lib/cloudinary";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import { socialMetadata } from "@/lib/seo";
import { OVERHEAD_APPLICATIONS, displayName, loadOverheadFactsheet, overheadMaster } from "@/lib/overheadFactsheet";
import {
  CLD,
  OVERHEAD_BRAND_PAGES,
  overheadBrandPage,
  shareImageOf,
  type GuideContent,
  type OverheadBrandPage,
} from "@/lib/overheadBrandPages";
import { RULER_COLS, RULER_ROWS } from "@/lib/overheadGuideData";
import {
  FX,
  GROUP_LABELS,
  fmtUsd,
  seriesStreetFrom,
  type BrandMeta,
  type FactsheetModel,
  type FactsheetSeries,
  type SeriesGroup,
} from "@/lib/reelFactsheetTypes";
import type { ChecklistItem } from "@/lib/reelGuideData";
import SheetBrandGuide, { OverheadMasterGuideLink, brandGuideJsonLd, buildDesigns } from "@/components/SheetBrandGuide";
import type { InfoCard } from "@/components/BrandInfoCards";

// One page per brand overhead reel factsheet. Specs come from the factsheet; design ideas, code key,
// capacity, servicing, checklist and approximate prices come from the Overhead Reel Master Guide.

const UPDATED = "2026-12-19";

export const dynamicParams = false;

export function generateStaticParams() {
  return OVERHEAD_BRAND_PAGES.map((b) => ({ brand: b.slug }));
}

type Props = { params: Promise<{ brand: string }> };

/** "a Penn", "an Okuma". */
const aOrAn = (name: string) => `${/^[AEIOU]/.test(name) ? "an" : "a"} ${name}`;

/** The latest date the shop prices were checked, as "19 December 2026". */
function fmtChecked(models: FactsheetModel[]): string {
  const latest = models.map((m) => m.street?.checked ?? "").sort().pop() ?? "";
  const d = new Date(`${latest}T00:00:00Z`);
  return Number.isNaN(d.getTime()) ? latest : d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}

const currencyName = (c: string) => ({ JPY: "yen", GBP: "pounds", EUR: "euros", MYR: "ringgit" })[c] ?? c;

/** Names of a list of series, de-duplicated across model years and joined into a sentence. */
function listNames(series: FactsheetSeries[], max = 6): string {
  const names = [...new Set(series.map((s) => displayName(s.name)))];
  const shown = names.slice(0, max);
  const rest = names.length - shown.length;
  if (rest > 0) return `${shown.join(", ")} and ${rest} more`;
  return shown.length > 1 ? `${shown.slice(0, -1).join(", ")} and ${shown[shown.length - 1]}` : (shown[0] ?? "");
}

const GROUP_ORDER: SeriesGroup[] = ["big-game", "lever-drag", "offshore-star", "jigging", "light-boat", "inshore"];

function build(cfg: OverheadBrandPage) {
  // Editorial content: the master guide's entry, or the brand's own for brands the guide doesn't cover.
  const master = cfg.masterId ? overheadMaster(cfg.masterId) : null;
  const guide: GuideContent = master ? { ...master, sizes: RULER_ROWS.find((r) => r.b === cfg.name)?.vals ?? [] } : cfg.guide!;
  const { series, notes, masterPriced } = loadOverheadFactsheet(cfg.file, cfg.masterId, {
    aliases: cfg.aliases,
    notes: cfg.notes,
    groups: cfg.groups,
    uses: cfg.uses,
    fix: cfg.fix,
  });
  const models = series.flatMap((s) => s.models);
  const path = `/resources/overhead-reel-guide/${cfg.slug}`;
  const title = `${cfg.name} Overhead Reel Guide & Lineup 2026/2027`;
  const description = `${cfg.name} overhead reel guide for 2026/2027: the full lineup of ${series.length} series and ${models.length} models compared by weight, drag, gear ratio, line capacity and price.`;
  const shareImage = shareImageOf(cfg);
  return { guide, inMaster: master != null, series, notes, masterPriced, models, path, title, description, shareImage };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const cfg = overheadBrandPage((await params).brand);
  if (!cfg) return {};
  const { title, description, path, shareImage } = build(cfg);
  return {
    title,
    description,
    alternates: { canonical: path },
    ...socialMetadata({ title, description, path, image: shareImage }),
  };
}

/** Questions answered from the factsheet's own figures, to sit after the master guide's checklist. */
function computedFaq(name: string, series: FactsheetSeries[], global: boolean): ChecklistItem[] {
  const out: ChecklistItem[] = [];
  const all = series.flatMap((s) => s.models.map((m) => ({ s, m })));
  const label = (x: { s: FactsheetSeries; m: { model: string } }) => `the ${displayName(x.s.name)} ${x.m.model}`;
  const top = <T,>(list: T[], by: (t: T) => number | null, dir: 1 | -1) =>
    list.filter((t) => by(t) != null).sort((a, b) => dir * ((by(a) as number) - (by(b) as number)))[0];

  const light = top(all, (x) => x.m.weight, 1);
  const heavyDrag = top(all, (x) => x.m.maxDrag, -1);
  const fast = top(all, (x) => x.m.retrieve, -1);
  if (light && heavyDrag)
    out.push({
      h: `Which ${name} overhead is lightest, and which has the most drag?`,
      pts: [
        `Lightest: ${label(light)} at ${light.m.weight}g.`,
        `Most drag: ${label(heavyDrag)}, which locks up to ${heavyDrag.m.maxDrag}kg. Fish at roughly a third of max drag.`,
        ...(fast ? [`Fastest retrieve: ${label(fast)}, ${fast.m.retrieve}cm of line per turn of the handle.`] : []),
      ],
    });

  const counters = series.filter((s) => s.uses.includes("Line Counter"));
  if (counters.length)
    out.push({
      h: `Which ${name} overheads have a line counter?`,
      pts: [
        `${counters.length} series: ${listNames(counters, 8)}.`,
        "A counter tells you how much line is out, so you can drop a jig or bait to the depth the sounder shows fish at.",
      ],
    });

  const twoSpeed = series.filter((s) => s.uses.includes("2-Speed"));
  if (twoSpeed.length)
    out.push({
      h: `Which ${name} overheads are 2-speed?`,
      pts: [
        `${listNames(twoSpeed, 8)}.`,
        "Push the button on the handle hub to drop into low gear when a big fish won't come up; the listed ratio and retrieve in section 03 are the high gear.",
      ],
    });

  const priced = series.filter((s) => seriesStreetFrom(s) != null).sort((a, b) => seriesStreetFrom(a)! - seriesStreetFrom(b)!);
  if (priced.length > 1) {
    const lo = priced[0];
    const hi = priced[priced.length - 1];
    out.push({
      h: `How much does ${aOrAn(name)} overhead reel cost?`,
      pts: [
        `From about ${fmtUsd(seriesStreetFrom(lo))} for the ${displayName(lo.name)} to ${fmtUsd(seriesStreetFrom(hi))} and up for the ${displayName(hi.name)}, by the series prices in section 03.`,
        "Prices move with size: the smallest model in a series costs least. Check with a dealer before you buy.",
      ],
    });
  }

  const intl = series.filter((s) => s.soldInMalaysia);
  const jdm = series.filter((s) => s.jdmOnly);
  if (global)
    out.push({
      h: `Can I buy ${name} overhead reels in Malaysia?`,
      pts: [
        `${name} sells one global range, with no Malaysian or Japan-only models of its own.`,
        "In Malaysia they come through specialist offshore tackle shops or as imports, so ask a dealer about stock and parts before you buy.",
      ],
    });
  else
    out.push({
    h: `Which ${name} overheads can I buy in Malaysia?`,
    pts: [
      `${intl.length} of the ${series.length} series are listed for Malaysia.`,
      jdm.length
        ? `${jdm.length} are sold in Japan only (${listNames(jdm)}), so you buy them as imports, and parts come from Japan too.`
        : "None of the factsheet's series is Japan-only, so parts come through the local distributor.",
    ],
  });

  const fresh = series.filter((s) => s.newYear != null);
  if (fresh.length)
    out.push({
      h: `What's new from ${name} for 2026?`,
      pts: [`${listNames(fresh, 8)}.`, "Filter section 03 by “New” to see every model."],
    });

  const jig = series.filter((s) => s.group === "jigging");
  if (jig.length)
    out.push({
      h: `Which ${name} overhead is best for slow pitch jigging?`,
      pts: [
        `The jigging series are ${listNames(jig)}.`,
        "For Southeast Asian slow pitch, a 1500 or 15-size reel holding PE2–3 suits 150–250g jigs in 60–120m; go a size up past 150m.",
      ],
    });

  return out;
}

export default async function OverheadBrandGuidePage({ params }: Props) {
  const cfg = overheadBrandPage((await params).brand);
  if (!cfg) notFound();
  const { guide, inMaster, series, notes, masterPriced, models, path, title, description, shareImage } = build(cfg);
  const master = guide;
  const global = cfg.global ?? false;

  const international = series.filter((s) => s.soldInMalaysia).length;
  const jdmOnly = series.filter((s) => s.jdmOnly).length;
  const newSeries = series.filter((s) => s.newYear != null).length;
  const hasRm = series.some((s) => s.rmLow != null);
  // Checked shop prices (lib/overheadFactsheet: "<name>.prices.csv"), by retailer, most-used first.
  const shopModels = models.filter((m) => m.street);
  const shopCount = new Map<string, number>();
  for (const m of shopModels) shopCount.set(m.street!.retailer, (shopCount.get(m.street!.retailer) ?? 0) + 1);
  const shops = [...shopCount.entries()].sort((a, b) => b[1] - a[1]).map(([name]) => name);
  const shopList = shops.length > 1 ? `${shops.slice(0, -1).join(", ")} and ${shops[shops.length - 1]}` : shops[0] ?? "";
  const shopCurrencies = [...new Set(shopModels.map((m) => m.street!.currency).filter((c) => c !== "USD"))];
  const hasStreet = shopModels.length > 0;
  const noPrices = !hasRm && !hasStreet && masterPriced === 0;

  const brand: BrandMeta = {
    name: cfg.name,
    dot: cfg.dot,
    codeLabel: cfg.codeLabel,
    monoLabel: "Mono capacity",
    braidLabel: "Braid capacity",
    searchExample: cfg.searchExample,
    markets: cfg.markets,
    kind: "overhead",
    applications: OVERHEAD_APPLICATIONS,
    priceLabel: hasRm ? "Est. Malaysian retail" : noPrices ? undefined : "Approx. price range",
    streetLabel: "Shop prices",
  };

  // Design cards: the master guide's four design ideas, each with the series that use it; empty ones dropped.
  const designs = buildDesigns(
    series,
    master.philosophy.map((p, i) => ({ name: p.t, description: p.d, feel: cfg.designs[i]?.feel ?? "", uses: cfg.designs[i]?.uses ?? (() => false) })),
  ).filter((d) => d.members.length > 0);

  const tiers = GROUP_ORDER.map((g) => ({ g, members: series.filter((s) => s.group === g) }))
    .filter((t) => t.members.length > 0)
    .map((t) => ({ tier: GROUP_LABELS[t.g], names: [...new Set(t.members.map((s) => displayName(s.name)))].join(" · ") }));

  // Fallbacks from the master guide, used when the brand has too few computed questions to reach ten.
  const fallback: ChecklistItem[] = [
    {
      h: `What line does each ${cfg.name} overhead size hold?`,
      pts: master.capacity.slice(0, 4).map((c) => `${c.sz}: ${c.br && c.br !== "–" ? c.br : c.mf}. ${c.st}`),
    },
    {
      h: `How do I look after ${aOrAn(cfg.name)} overhead in the tropics?`,
      pts: master.env.split(/(?<=\.)\s+/).slice(0, 3),
    },
    {
      h: `How much drag should I set on ${aOrAn(cfg.name)} overhead?`,
      pts: [
        "Set the working drag to about a third of the line's breaking strain, with a scale on the line at the rod tip.",
        "The max drag figures in section 03 are what the drag locks up to, not a setting to fish at; on a lever drag, set the strike position and leave full for emergencies.",
      ],
    },
  ];
  const faq: ChecklistItem[] = [...master.checklist, ...computedFaq(cfg.name, series, global), ...fallback].slice(0, 10);

  const jsonLd = brandGuideJsonLd({
    brand: cfg.name,
    title,
    description,
    path,
    image: shareImage,
    updated: UPDATED,
    series,
    faq,
    itemPrefix: `${cfg.name} `,
    reelType: "Overhead",
  });

  const specCards: InfoCard[] = [
    {
      title: "Market",
      tagline: "Where it's sold",
      points: [
        global
          ? { label: "Global range", text: `${cfg.name} sells one range worldwide. In Malaysia it comes through specialist offshore shops or as an import.` }
          : { label: "Sold in Malaysia", text: `${international} of the ${series.length} series are listed for Malaysia.` },
        ...(jdmOnly
          ? [{ label: "JDM", text: `${jdmOnly} are sold in Japan only. Outside Japan you buy them as imports, and parts come from Japan.` }]
          : []),
        { label: "Groups", text: "Each series sits in one group by what it's built for, from inshore casting to big-game trolling. Filter the map by group." },
      ],
    },
    {
      title: "Specs",
      tagline: "Reading the numbers",
      points: [
        { label: "Gear & retrieve", text: "For 2-speed reels, the high gear: the ratio and line per turn you fish with most of the time." },
        { label: "Max drag", text: "The most the drag can lock up to, at strike for lever drags. Fish at roughly a third of max." },
        { label: "Line capacity", text: "PE braid and mono as line size–metres; US figures in lb and yards are converted to metres." },
      ],
    },
    {
      title: "Prices",
      tagline: "All in US dollars",
      points: [
        ...(hasStreet
          ? [
              {
                label: "Shop price",
                text: `Per model, for ${shopModels.length} of ${models.length} models, from ${shopList}, checked ${fmtChecked(shopModels)}.${
                  shopCurrencies.length ? ` Prices listed in ${shopCurrencies.map(currencyName).join(" or ")} are converted to US$ at fixed rates.` : ""
                }`,
              },
            ]
          : []),
        hasRm
          ? { label: "Malaysian estimate", text: `A per-series estimate of Malaysian retail from the factsheet, converted from ringgit at RM${FX.myrPerUsd.toFixed(2)} to US$1.` }
          : noPrices
            ? { label: "No prices yet", text: `Our factsheet has no prices for ${cfg.name}. Ask a specialist dealer for a quote.` }
            : masterPriced === 0
              ? { label: "Unpriced series", text: "A series no shop lists shows no price. Ask a specialist dealer for a quote." }
              : { label: "Approx. range", text: `For ${masterPriced} series, the approximate US price range from our Overhead Reel Master Guide, not a checked shop price.` },
        ...(jdmOnly || series.some((s) => s.jdmMin != null)
          ? [{ label: "JDM list", text: `The yen list price where the brand's Japanese arm sells the model, at ¥${FX.jpyPerUsd} to US$1.` }]
          : []),
      ],
      foot: "Always confirm with an authorised dealer.",
    },
  ];

  const careCards: InfoCard[] = [
    {
      title: "Environment",
      tagline: "Heat, salt & load",
      points: [{ label: "In the tropics", text: master.env }],
    },
    {
      title: "Parts",
      tagline: "How long a fix takes",
      points: [
        { label: "Locally", text: master.jdm },
        { label: "Downtime", text: "Parts that come from Japan or the US usually mean a two to four week wait." },
      ],
    },
  ];

  const logo = cfg.logo;
  const logoSrc = (w: number) => (logo ? `${CLD}/${logo.white ? "e_colorize:100,co_white/" : ""}f_auto,q_auto:best,w_${w}/${logo.path}` : "");
  const wide = logo ? logo.width / logo.height > 2 : true;
  // No logo uploaded: the name set as a wordmark, like the Van Staal guide.
  const heroWordmark = cfg.wordmark && (
    <span
      className="relative block font-black tracking-[0.18em] text-5xl sm:text-6xl lg:text-7xl leading-none text-center"
      style={{ color: cfg.wordmark.color }}
    >
      {cfg.wordmark.text}
    </span>
  );

  return (
    <SheetBrandGuide
      series={series}
      notes={notes}
      faq={faq}
      faqIntro={`The questions overhead buyers ask most, answered for the ${cfg.name} 2026/2027 lineup.`}
      maintenance={master.maintenance}
      capacity={master.capacity.map((c) => ({ sz: c.sz, br: c.br, mf: c.mf, st: c.st }))}
      capacityIntro={`Typical braid and mono capacity for each ${cfg.name} overhead size, with the rigging each one suits. The per-model table in section 03 has the exact figures.`}
      brand={brand}
      h1Brand={cfg.name}
      reelType="Overhead"
      rulerCols={RULER_COLS}
      description={description}
      jsonLd={jsonLd}
      hero={{
        background: cfg.heroBackground,
        logo: !logo ? (
          heroWordmark
        ) : logo.plate ? (
          // Multi-colour logo on a white plate, so it doesn't vanish on the brand colour.
          <div className={logo.heroClass}>
            <img
              src={logoSrc(1200)}
              srcSet={[400, 800, 1200].map((w) => `${logoSrc(w)} ${w}w`).join(", ")}
              sizes="(min-width: 1024px) 24rem, 60vw"
              alt={cfg.name}
              width={logo.width}
              height={logo.height}
              fetchPriority="high"
              className="block w-full h-auto"
            />
          </div>
        ) : (
          <img
            src={logoSrc(1200)}
            srcSet={[480, 800, 1200].map((w) => `${logoSrc(w)} ${w}w`).join(", ")}
            sizes={wide ? "(min-width: 1024px) 34vw, 70vw" : "(min-width: 1024px) 25vw, 48vw"}
            alt={cfg.name}
            width={logo.width}
            height={logo.height}
            fetchPriority="high"
            className={logo.heroClass}
          />
        ),
      }}
      chips={[
        `${series.length} Series`,
        `${models.length} Models`,
        ...(global ? ["Global Range"] : [`${international} Sold in Malaysia`]),
        ...(jdmOnly ? [`${jdmOnly} JDM Only`] : []),
        ...(newSeries ? [`${newSeries} New or Upcoming`] : []),
      ]}
      intro={{
        heading: `How ${cfg.name} builds an overhead reel`,
        paragraphs: cfg.intro({ series: series.length, models: models.length }),
        logo: !logo ? (
          <span className="block text-center font-black tracking-[0.18em] text-3xl md:text-4xl text-abyss mt-12">{cfg.wordmark?.text}</span>
        ) : (
          <img
            {...cloudinaryImage(`${CLD}/${logo.path}`, {
              sizes: wide ? "(min-width: 768px) 320px, 224px" : "(min-width: 768px) 160px, 120px",
              widths: wide ? [224, 320, 448, 640] : [120, 160, 240, 320],
            })}
            alt={cfg.name}
            width={logo.width}
            height={logo.height}
            loading="lazy"
            className={`block ${logo.introClass} w-auto mx-auto mt-12`}
          />
        ),
      }}
      designs={designs}
      sizes={guide.sizes}
      sizesNote={`Sizes by job, in the Overhead Reel Master Guide’s columns. Check each model’s exact spool capacity in section 03 before buying.`}
      tiers={tiers}
      tierGrid="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-4"
      codeKey={master.suffix.map((x) => ({ code: x.k, meaning: x.v }))}
      specCards={specCards}
      careCards={careCards}
      mapTitle={`${cfg.name} Overhead Reel Lineup`}
      about={{
        sources: (
          <>
            Specs come from our 2026 factsheet, drawn from {cfg.sources}.{" "}
            {inMaster ? (
              <>
                Design notes, series notes, line capacity and service guidance come from our <OverheadMasterGuideLink />,
                where you can compare these reels with every other brand.
              </>
            ) : (
              <>
                Design notes, series notes and service guidance are ours, written from the factsheet; compare the
                big-brand lineups in our <OverheadMasterGuideLink />.
              </>
            )}{" "}
            Line capacity reads as line size–metres.
          </>
        ),
        prices: noPrices ? (
          <>
            Our factsheet has no prices for {cfg.name} yet, so none are shown. Service costs are Malaysian workshop
            estimates. Ask a specialist dealer for a quote before you buy.
          </>
        ) : hasStreet ? (
          <>
            Shop prices were checked on {fmtChecked(shopModels)} at {shopList}, for {shopModels.length} of {models.length}{" "}
            models, and each links to its listing; a series shows the range of its listed models. Where no shop lists a
            series, it shows {hasRm ? "the factsheet’s estimate of Malaysian retail" : "the approximate US range from our Overhead Reel Master Guide"}{" "}
            instead. Prices in other currencies are converted to US$ at fixed rates (¥{FX.jpyPerUsd}, RM{FX.myrPerUsd.toFixed(2)}, £1 = US${FX.usdPerGbp}, €1
            = US${FX.usdPerEur}). Prices move with sales and stock, so check with an authorised {cfg.name} dealer before you buy.
          </>
        ) : hasRm ? (
          <>
            Series prices are the factsheet’s estimate of Malaysian retail, converted to US$ at RM{FX.myrPerUsd.toFixed(2)} to
            US$1; Japan-only models show their yen list price. Prices move with sales and stock, so check with an
            authorised {cfg.name} dealer before you buy.
          </>
        ) : (
          <>
            Series prices are approximate US ranges from our Overhead Reel Master Guide, not checked shop prices, and
            Japan-only models show their yen list price, converted at ¥{FX.jpyPerUsd} to US$1. Prices move with sales
            and stock, so check with an authorised {cfg.name} dealer before you buy.
          </>
        ),
        disclaimer: (
          <>
            {cfg.trademarks} The product information belongs to {cfg.name}. Fishyology is independent and is not
            affiliated with, sponsored or endorsed by {cfg.name}. Specs can change without notice; {cfg.name}’s
            official product pages are the final word.
          </>
        ),
      }}
    />
  );
}
