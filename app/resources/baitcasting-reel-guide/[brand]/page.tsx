import { cloudinaryImage } from "@/lib/cloudinary";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import { socialMetadata } from "@/lib/seo";
import { displayName } from "@/lib/overheadFactsheet";
import { BAITCAST_APPLICATIONS, baitcastMaster, loadBaitcastFactsheet } from "@/lib/baitcastFactsheet";
import { BAITCAST_BRAND_PAGES, baitcastBrandPage, type BaitcastBrandPage } from "@/lib/baitcastBrandPages";
import { CLD, shareImageOf } from "@/lib/overheadBrandPages";
import { RULER_COLS, RULER_ROWS } from "@/lib/baitcastGuideData";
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
import SheetBrandGuide, { BaitcastMasterGuideLink, brandGuideJsonLd, buildDesigns } from "@/components/SheetBrandGuide";
import type { InfoCard } from "@/components/BrandInfoCards";

// One page per brand baitcasting reel factsheet. Specs come from the factsheet; design ideas, code key,
// capacity, servicing, checklist and approximate prices come from the Baitcasting Reel Master Guide.

const UPDATED = "2026-12-22";

export const dynamicParams = false;

export function generateStaticParams() {
  return BAITCAST_BRAND_PAGES.map((b) => ({ brand: b.slug }));
}

type Props = { params: Promise<{ brand: string }> };

/** "a Shimano", "an Abu Garcia". */
const aOrAn = (name: string) => `${/^[AEIOU]/.test(name) ? "an" : "a"} ${name}`;

/** The latest date the shop prices were checked, as "19 December 2026". */
function fmtChecked(models: FactsheetModel[]): string {
  const latest = models.map((m) => m.street?.checked ?? "").sort().pop() ?? "";
  const d = new Date(`${latest}T00:00:00Z`);
  return Number.isNaN(d.getTime()) ? latest : d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}

/** Names of a list of series, de-duplicated across model years and joined into a sentence. */
function listNames(series: FactsheetSeries[], max = 6): string {
  const names = [...new Set(series.map((s) => displayName(s.name)))];
  const shown = names.slice(0, max);
  const rest = names.length - shown.length;
  if (rest > 0) return `${shown.join(", ")} and ${rest} more`;
  return shown.length > 1 ? `${shown.slice(0, -1).join(", ")} and ${shown[shown.length - 1]}` : (shown[0] ?? "");
}

const GROUP_ORDER: SeriesGroup[] = ["bfs", "low-profile", "round", "big-bait", "heavy-salt"];

function build(cfg: BaitcastBrandPage) {
  // Editorial content: the master guide's entry, or the brand's own for brands the guide doesn't cover.
  const master = cfg.masterId ? baitcastMaster(cfg.masterId) : cfg.guide!;
  const sizes = cfg.guide?.sizes ?? RULER_ROWS.find((r) => r.b === cfg.name)?.vals ?? [];
  const { series, notes, masterPriced } = loadBaitcastFactsheet(cfg.file, cfg.masterId, {
    aliases: cfg.aliases,
    notes: cfg.notes,
    groups: cfg.groups,
    uses: cfg.uses,
    fix: cfg.fix,
  });
  const models = series.flatMap((s) => s.models);
  const path = `/resources/baitcasting-reel-guide/${cfg.slug}`;
  const title = `${cfg.name} Baitcasting Reel Guide & Lineup 2026/2027`;
  const description = `${cfg.name} baitcasting reel guide for 2026/2027: the full lineup of ${series.length} series and ${models.length} models compared by weight, drag, gear ratio, braking, line capacity and price.`;
  const shareImage = shareImageOf(cfg, "BAITCASTING REEL GUIDE 2026/2027");
  return { master, inMaster: cfg.masterId != null, sizes, series, notes, masterPriced, models, path, title, description, shareImage };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const cfg = baitcastBrandPage((await params).brand);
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
function computedFaq(name: string, series: FactsheetSeries[]): ChecklistItem[] {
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
      h: `Which ${name} baitcaster is lightest, and which has the most drag?`,
      pts: [
        `Lightest: ${label(light)} at ${light.m.weight}g.`,
        `Most drag: ${label(heavyDrag)}, at ${heavyDrag.m.maxDrag}kg. Fish at roughly a third of max drag.`,
        ...(fast ? [`Fastest retrieve: ${label(fast)}, ${fast.m.retrieve}cm of line per turn of the handle.`] : []),
      ],
    });

  const digital = series.filter((s) => s.uses.includes("Digital Brake"));
  if (digital.length)
    out.push({
      h: `Which ${name} baitcasters have a digital brake?`,
      pts: [
        `${digital.length} series: ${listNames(digital, 8)}.`,
        "A digital brake reads the spool’s speed through the cast and brakes it for you, so it backlashes far less into wind or when you skip a lure.",
      ],
    });

  const bfs = series.filter((s) => s.group === "bfs" || s.uses.includes("BFS"));
  if (bfs.length)
    out.push({
      h: `Which ${name} baitcaster is best for BFS and light lures?`,
      pts: [
        `The finesse series are ${listNames(bfs, 8)}.`,
        "A BFS spool is shallow and light, so it starts turning under a 2g–7g lure; it holds little line, so keep it to light braid or 6–10lb.",
      ],
    });

  const priced = series.filter((s) => seriesStreetFrom(s) != null).sort((a, b) => seriesStreetFrom(a)! - seriesStreetFrom(b)!);
  if (priced.length > 1) {
    const lo = priced[0];
    const hi = priced[priced.length - 1];
    out.push({
      h: `How much does ${aOrAn(name)} baitcasting reel cost?`,
      pts: [
        `From about ${fmtUsd(seriesStreetFrom(lo))} for the ${displayName(lo.name)} to ${fmtUsd(seriesStreetFrom(hi))} and up for the ${displayName(hi.name)}, by the series prices in section 03.`,
        "Japan-only reels show their yen list price instead. Check with a dealer before you buy.",
      ],
    });
  }

  const intl = series.filter((s) => s.soldInMalaysia);
  const jdm = series.filter((s) => s.jdmOnly);
  out.push({
    h: `Which ${name} baitcasters are sold outside Japan?`,
    pts: [
      `${intl.length} of the ${series.length} series are sold internationally.`,
      jdm.length
        ? `${jdm.length} are sold in Japan only (${listNames(jdm)}), so you buy them as imports, and parts come from Japan too.`
        : "None of the factsheet’s series is Japan-only, so parts come through the local distributor.",
    ],
  });

  const fresh = series.filter((s) => s.newYear != null);
  if (fresh.length)
    out.push({
      h: `What’s new from ${name} for 2026 and 2027?`,
      pts: [`${listNames(fresh, 8)}.`, "Tick “New & upcoming” in section 03 to see them all."],
    });

  return out;
}

export default async function BaitcastBrandGuidePage({ params }: Props) {
  const cfg = baitcastBrandPage((await params).brand);
  if (!cfg) notFound();
  const { master, inMaster, sizes, series, notes, masterPriced, models, path, title, description, shareImage } = build(cfg);
  const hasCapacityFigures = master.capacity.some((c) => c.br || c.mf);

  const international = series.filter((s) => s.soldInMalaysia).length;
  const jdmOnly = series.filter((s) => s.jdmOnly).length;
  const newSeries = series.filter((s) => s.newYear != null).length;
  const hasRm = series.some((s) => s.rmLow != null);
  const shopModels = models.filter((m) => m.street);
  const hasStreet = shopModels.length > 0;

  const brand: BrandMeta = {
    name: cfg.name,
    dot: cfg.dot,
    codeLabel: cfg.codeLabel,
    monoLabel: "Mono capacity",
    braidLabel: "Braid capacity",
    searchExample: cfg.searchExample,
    kind: "baitcasting",
    applications: BAITCAST_APPLICATIONS,
  };

  const designs = buildDesigns(
    series,
    master.philosophy.map((p, i) => ({ name: p.t, description: p.d, feel: cfg.designs[i]?.feel ?? "", uses: cfg.designs[i]?.uses ?? (() => false) })),
  ).filter((d) => d.members.length > 0);

  const tiers = GROUP_ORDER.map((g) => ({ g, members: series.filter((s) => s.group === g) }))
    .filter((t) => t.members.length > 0)
    .map((t) => ({ tier: GROUP_LABELS[t.g], names: [...new Set(t.members.map((s) => displayName(s.name)))].join(" · ") }));

  // Fallbacks from the master guide, used when the brand has too few computed questions to reach ten.
  const fallback: ChecklistItem[] = [
    ...(hasCapacityFigures
      ? [
          {
            h: `What line does each ${cfg.name} baitcaster size hold?`,
            pts: master.capacity.slice(0, 4).map((c) => `${c.sz}: ${c.br}. ${c.st}`),
          },
        ]
      : []),
    {
      h: `How do I look after ${aOrAn(cfg.name)} baitcaster in the tropics?`,
      pts: master.env.split(/(?<=\.)\s+/).slice(0, 3),
    },
    {
      h: `How do I set the brake on ${aOrAn(cfg.name)} baitcaster?`,
      pts: [
        "Tie on the lure you’ll fish, set the spool tension so it drops slowly when you press the clutch, then start with the brake high and back it off a step at a time until the cast runs free without overruns.",
        "Reset it whenever you change lure weight, and add brake when you cast into wind.",
      ],
    },
  ];
  const faq: ChecklistItem[] = [...master.checklist, ...computedFaq(cfg.name, series), ...fallback].slice(0, 10);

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
    reelType: "Baitcasting",
  });

  const specCards: InfoCard[] = [
    {
      title: "Market",
      tagline: "Where it's sold",
      points: [
        { label: "JDM", text: "Made for Japan’s domestic market. Outside Japan you buy it as an import, and parts can take longer to source." },
        { label: "International", text: `Sold through ${cfg.name}’s distributors outside Japan: ${international} of the ${series.length} series here.` },
        { label: "Intl & JDM", text: "The model comes in both versions." },
        { label: "Groups", text: "Each series sits in one group by what it’s built for, from BFS finesse to heavy saltwater. Filter the map by group." },
      ],
    },
    {
      title: "Specs",
      tagline: "Reading the numbers",
      points: [
        { label: "One row, one ratio", text: "Where the maker lists several gear ratios together, each gets its own row; a retrieve the sheet gives as one range is split between the slowest and fastest." },
        { label: "Max drag", text: "The most the drag can lock up to. Fish at roughly a third of max." },
        ...(cfg.slug === "shimano"
          ? [{ label: "Hand", text: "Shimano codes ending in 1 (71, 151, 201) are left-hand; ending in 0, right-hand. One row covers both." }]
          : []),
      ],
    },
    {
      title: "Prices",
      tagline: "All in US dollars",
      points: [
        ...(hasStreet
          ? [{ label: "Shop price", text: "Per model, from a named shop, linked in each model table." }]
          : []),
        ...(hasRm ? [{ label: "Est. price", text: "Where no shop price is listed yet, the factsheet’s estimate of retail for the series." }] : []),
        ...(masterPriced
          ? [{ label: "Approx. range", text: `For ${masterPriced} series, the approximate US range from our Baitcasting Reel Master Guide.` }]
          : []),
        { label: "JDM list", text: `${cfg.name} Japan’s yen MSRP for each model; where the sheet gives a range, its lower figure.` },
        {
          label: "Conversion",
          text: `RM${FX.myrPerUsd.toFixed(2)} and ¥${FX.jpyPerUsd} to US$1 (${FX.asOf}), so treat converted prices as a guide.`,
        },
      ],
      foot: "Always confirm with an authorised dealer.",
    },
  ];

  const careCards: InfoCard[] = [
    {
      title: "Environment",
      tagline: "Heat, mud & salt",
      points: [{ label: "In the tropics", text: master.env }],
    },
    {
      title: "Parts",
      tagline: "How long a fix takes",
      points: [
        { label: "Locally", text: master.logistics },
        { label: "Downtime", text: "Parts that come from Japan or the US usually mean a two to four week wait." },
      ],
    },
  ];

  const logo = cfg.logo;
  const logoSrc = (w: number) => (logo ? `${CLD}/${logo.white ? "e_colorize:100,co_white/" : ""}f_auto,q_auto:best,w_${w}/${logo.path}` : "");
  const wide = logo ? logo.width / logo.height > 2 : true;
  // No logo uploaded: the name set as a typed wordmark, as on the overhead guides. Long names get a smaller size.
  const wordmark = cfg.wordmark;
  const long = (wordmark?.text.length ?? 0) > 9;
  const heroWordmark = wordmark && (
    <span
      className={`relative block font-black tracking-[0.18em] leading-none text-center ${long ? "text-4xl sm:text-5xl lg:text-6xl" : "text-5xl sm:text-6xl lg:text-7xl"}`}
      style={{ color: wordmark.color }}
    >
      {wordmark.text}
    </span>
  );

  return (
    <SheetBrandGuide
      series={series}
      notes={notes}
      faq={faq}
      faqIntro={`The questions baitcaster buyers ask most, answered for the ${cfg.name} 2026/2027 lineup.`}
      maintenance={master.maintenance}
      capacity={master.capacity.map((c) => ({ sz: c.sz, br: c.br, mf: c.mf, st: c.st }))}
      capacityIntro={
        hasCapacityFigures
          ? `Typical braid and mono capacity for each ${cfg.name} baitcaster size, with the lures each one suits. The per-model table in section 03 has the exact figures where the maker gives them.`
          : `What each ${cfg.name} baitcaster size is for. Our factsheet has no line capacity for these reels yet, so check the maker’s spool figures before you spool up.`
      }
      brand={brand}
      h1Brand={cfg.name}
      reelType="Baitcasting"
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
        `${international} International`,
        ...(jdmOnly ? [`${jdmOnly} JDM Only`] : []),
        ...(newSeries ? [`${newSeries} New or Upcoming`] : []),
      ]}
      intro={{
        heading: `How ${cfg.name} builds a baitcaster`,
        paragraphs: cfg.intro({ series: series.length, models: models.length }),
        logo: !logo ? (
          <span className="block text-center font-black tracking-[0.18em] text-3xl md:text-4xl text-abyss mt-12">{wordmark?.text}</span>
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
      sizes={sizes}
      sizesNote="Sizes by class, in the Baitcasting Reel Master Guide’s columns. Check each model’s exact spool capacity before buying."
      tiers={tiers}
      tierGrid="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-4"
      codeKey={master.suffix.map((x) => ({ code: x.k, meaning: x.v }))}
      specCards={specCards}
      careCards={careCards}
      mapTitle={`${cfg.name} Baitcasting Reel Lineup`}
      about={{
        sources: (
          <>
            Specs come from our 2026 factsheet, drawn from {cfg.sources}.{" "}
            {inMaster ? (
              <>
                Design notes, most series notes, line capacity and service guidance come from our{" "}
                <BaitcastMasterGuideLink />, where you can compare these reels with every other brand; notes for series
                it doesn’t cover yet are ours, written from the factsheet.
              </>
            ) : (
              <>
                Design notes, series notes and service guidance are ours, written from the factsheet; service costs are
                our estimates of Malaysian workshop rates. Compare the big-brand lineups in our <BaitcastMasterGuideLink />.
              </>
            )}
          </>
        ),
        prices: (
          <>
            {hasStreet
              ? `Shop prices were checked on ${fmtChecked(shopModels)} for ${shopModels.length} of ${models.length} models. `
              : ""}
            {hasRm || masterPriced
              ? `Series prices are ${[
                  hasRm ? `the factsheet’s estimate of Malaysian retail, converted to US$ at RM${FX.myrPerUsd.toFixed(2)} to US$1` : "",
                  masterPriced ? "the approximate US range from our Baitcasting Reel Master Guide" : "",
                ]
                  .filter(Boolean)
                  .join(", or where it has none, ")}. `
              : `Our factsheet has no prices for ${cfg.name} baitcasters yet. `}
            {series.some((s) => s.jdmMin != null) ? `Japan-only models show their yen list price, converted at ¥${FX.jpyPerUsd} to US$1. ` : ""}
            {series.some((s) => seriesStreetFrom(s) == null && s.jdmMin == null) ? "Series without a price say so. " : ""}
            {hasStreet ? "" : "None are checked shop prices yet; "}prices move with sales and stock, so check with an
            authorised {cfg.name} dealer before you buy.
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
