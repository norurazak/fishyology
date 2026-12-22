// Points for the Baitcasting Reel Master Guide's positioning map, built from every brand factsheet
// (lib/baitcastBrandPages.ts): one point per series, so "Revo5 SX" is one dot however many gear ratios it comes in.
// Server-only (it reads the CSVs); the page passes the result to the client map as props.

import { loadBaitcastFactsheet } from "@/lib/baitcastFactsheet";
import { BAITCAST_BRAND_PAGES, type BaitcastBrandPage } from "@/lib/baitcastBrandPages";
import { displayName, yearless } from "@/lib/overheadFactsheet";
import { fmtUsd, seriesStreetFrom, seriesStreetText, usdFromJpy, type FactsheetSeries } from "@/lib/reelFactsheetTypes";
import { BRAND_COLORS, OTHER_BRAND_COLOR, type BaitcastPoint } from "@/lib/baitcastGuideData";

export interface MapBrand {
  id: string;
  name: string;
  color: string;
}

/** Map ids: the master guide's where it has one ("abugarcia"), else the page slug. */
const mapId = (slug: string, masterId: string | null) => masterId ?? slug.replace(/-/g, "");

/** Size class 1 (BFS / micro) to 6 (extra heavy), from the group and the largest frame size in the model codes. */
function sizeClass(s: FactsheetSeries, cfg: BaitcastBrandPage): number {
  const set = cfg.mapSizes?.[yearless(s.key)];
  if (set) return set;
  if (s.group === "bfs") return 1;
  const sizes = cfg.sizeCodes === false ? [] : s.models.flatMap((m) => [...m.model.matchAll(/(?<![\d.])(\d{2,4})(?![\d.:])/g)].map((x) => Number(x[1])));
  // Four-digit codes: Daiwa's 1000/1016 are its 100 size; Abu's round 4600/5500/6500 step up a class each.
  // Daiwa's compact Alphas is the 800.
  const ROUND: Record<number, number> = { 1: 100, 2: 100, 3: 150, 4: 200, 5: 300, 6: 400 };
  const frame = sizes
    .map((n) => (n === 800 ? 70 : n >= 1000 ? (ROUND[Math.floor(n / 1000)] ?? 0) : n))
    .filter((n) => n >= 30 && n <= 600);
  const top = frame.length ? Math.max(...frame) : 0;
  if (!top) return s.group === "big-bait" ? 4 : s.group === "heavy-salt" ? 5 : 3;
  if (top <= 50) return 1;
  if (top <= 80) return 2;
  if (top <= 150) return 3;
  if (top <= 250) return 4;
  if (top <= 350) return 5;
  return 6;
}

/** The braking system in a series' tech list, e.g. "I-DC5" or "ParaMag ITB"; null when it names none. */
function brakeOf(s: FactsheetSeries): string | null {
  const parts = s.tech.filter((t) => /brake|braking|\bDC\b|I-DC|\bSV\b|SVS|IVCB|Mag ?force|MAG-Z|MagTrax|FTB|ParaMag|VOLTIQ|Dual Cast|6-Way|SLIDE|MCS/i.test(t));
  return parts.length ? parts.join(" · ") : null;
}

const bearingCount = (b: string[]) => Math.max(0, ...b.flatMap((x) => [...x.matchAll(/(\d+)\s*\+/g)].map((m) => Number(m[1]))));

export function loadBaitcastMapData(): { points: BaitcastPoint[]; brands: MapBrand[] } {
  const brands: MapBrand[] = [];
  const points: BaitcastPoint[] = [];
  for (const cfg of BAITCAST_BRAND_PAGES) {
    const id = mapId(cfg.slug, cfg.masterId);
    const color = BRAND_COLORS[id] ?? OTHER_BRAND_COLOR;
    brands.push({ id, name: cfg.name, color });
    const { series, notes } = loadBaitcastFactsheet(cfg.file, cfg.masterId, { aliases: cfg.aliases, notes: cfg.notes, groups: cfg.groups, uses: cfg.uses, fix: cfg.fix });
    for (const s of series) {
      const note = notes[s.key];
      const jdmUsd = usdFromJpy(s.jdmMin);
      const price = seriesStreetFrom(s) ?? jdmUsd ?? 0;
      const priceTxt = seriesStreetText(s) || (jdmUsd != null ? `JDM ${fmtUsd(jdmUsd)}` : "No price listed");
      const wTxt =
        s.weightMin == null ? "Weight not listed" : s.weightMin === s.weightMax ? `${s.weightMin}g` : `${s.weightMin}g – ${s.weightMax}g`;
      points.push({
        brand: id,
        brandName: cfg.name,
        color,
        name: displayName(s.name),
        tier: note?.tier ?? s.category,
        adv: note?.advantage ?? "",
        weak: note?.weakness ?? "",
        app: note?.bestFor ?? "",
        sizes: [...new Set(s.models.map((m) => m.model))],
        priceTxt,
        wTxt,
        bTxt: s.bearings.join(" / ") || "—",
        dg: [s.dragMin ?? 0, s.dragMax ?? 0],
        br: brakeOf(s),
        fr: s.body || null,
        dragMax: s.dragMax ?? 0,
        price,
        wMin: s.weightMin ?? 0,
        wMax: s.weightMax ?? 0,
        bearings: bearingCount(s.bearings),
        scMax: sizeClass(s, cfg),
        href: `/resources/baitcasting-reel-guide/${cfg.slug}`,
      });
    }
  }
  return { points, brands };
}
