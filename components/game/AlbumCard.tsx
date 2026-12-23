"use client";

import { Star } from "lucide-react";
import { DARK, LIGHT, PLATE, type CardSpecies } from "@/components/game/CatchCard";
import FishArt from "@/components/game/FishArt";
import { useGameLanguage } from "@/components/game/GameLanguage";
import { rate, TIERS, TIER_COLORS } from "@/lib/catch-rating";
import type { SpeciesRecord } from "@/lib/fish-log";
import { archetypeLabel, type GameStringKey } from "@/lib/game-i18n";

const MAX_DEPTH = 300;
// A fish not caught yet: the same card with the colour drained out of it.
const LOCKED = { solid: "#22323E", on: "#A9B8C6", strong: "#5F7C8E", glow: "transparent" };
const LOCKED_PLATE = "radial-gradient(ellipse 70% 80% at 50% 46%, #6F93A6 0%, #3E5D6E 48%, #1B2C38 100%)";

/**
 * The catch card cut down to what reads at album size: picture, name, rarity, depth and
 * weight. Without a record it is the fish's silhouette and gives away only the depth band.
 * Sizes follow the card's own width (cqw), with a floor so small print stays readable.
 * Built from spans, so it can sit inside a button.
 */
export default function AlbumCard({ species: s, record }: { species: CardSpecies; record?: SpeciesRecord }) {
  const { t, lang } = useGameLanguage();
  const tier = record && rate(record.best, s);
  const th = !tier || tier.stars >= 4 ? DARK : LIGHT;
  const colors = tier ? TIER_COLORS[tier.id] : LOCKED;
  const root = tier ? th.root : "bg-[#0D141B] text-white";
  const small = "text-[max(11px,4.2cqw)] leading-tight";
  const badge = `absolute bottom-0 z-[2] flex h-[max(22px,13cqw)] w-[40cqw] translate-y-1/2 items-center justify-center text-[max(13px,7.4cqw)] font-black leading-none tracking-tight ${tier ? th.badgeRing : "ring-[3px] ring-[#0D141B]"}`;
  const pct = (n: number) => `${(Math.min(n, MAX_DEPTH) / MAX_DEPTH) * 100}%`;

  return (
    <span
      style={{ "--tier": colors.solid, "--tier-on": colors.on, "--tier-strong": colors.strong, "--tier-glow": colors.glow } as React.CSSProperties}
      className={`relative flex aspect-[5/7] w-full flex-col overflow-hidden rounded-[4px] border-[3px] border-[var(--tier)] text-left [container-type:inline-size] ${root}`}
    >
      <span className="flex shrink-0 items-center justify-between bg-[var(--tier)] px-[3.5cqw] py-[1.8cqw] text-[var(--tier-on)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.png" alt="" width={35} height={35} className={`h-[max(16px,9cqw)] w-[max(16px,9cqw)] rounded-full bg-white ${tier ? "" : "opacity-40"}`} />
        <span className="hidden text-[4.8cqw] font-black uppercase leading-none tracking-[-0.02em] @[220px]:block">Jigging Master</span>
        <span className={`bg-abyss/85 px-[2.4cqw] py-[1cqw] font-bold text-white ${small}`}>No. {String(s.no).padStart(2, "0")}</span>
      </span>

      <span className="relative block shrink-0 grow-0 basis-[42%] border-b-[3px] border-[var(--tier)] px-[5cqw] pb-[max(14px,9cqw)] pt-[4cqw]" style={{ background: tier ? PLATE : LOCKED_PLATE }}>
        <FishArt name={s.name} hidden={!record} className="h-full w-full" />
        {record && record.count > 1 && (
          <span className={`absolute right-0 top-[3cqw] z-[2] bg-abyss px-[2.6cqw] py-[1cqw] font-bold text-white ${small}`}>{t("card.times", { n: record.count })}</span>
        )}
        <span className={`${badge} left-[4.6cqw] bg-abyss ${record ? "text-white" : "text-[#8195A5]"}`}>
          {record ? Math.round(record.bestDepth) : "??"}<small className="ml-[1cqw] text-[max(11px,4.2cqw)] font-bold">m</small>
        </span>
        <span className={`${badge} right-[4.6cqw] bg-[var(--tier)] text-[var(--tier-on)]`}>
          {record ? record.best.toFixed(1) : "??"}<small className="ml-[1cqw] text-[max(11px,4.2cqw)] font-bold">kg</small>
        </span>
      </span>

      <span className="flex min-h-0 flex-1 flex-col items-center justify-between px-[4.6cqw] pb-[4cqw] pt-[max(14px,9cqw)] text-center">
        <span className="block w-full">
          <span className={`line-clamp-2 text-[max(13px,7.6cqw)] font-black leading-[1.02] tracking-[-0.02em] ${record ? "" : "text-[#A9B8C6]"}`}>{record ? s.name : "???"}</span>
          {record && <span className={`mt-[1cqw] hidden truncate @[220px]:block ${small} ${th.muted}`}>{archetypeLabel(lang, s.archetype)}</span>}
        </span>

        {tier ? (
          <span className="inline-flex max-w-full items-center gap-[2cqw] bg-[var(--tier)] px-[3cqw] py-[1.2cqw] text-[var(--tier-on)]">
            <span className="flex gap-[0.5cqw]">
              {TIERS.map((x) => <Star key={x.id} className={`h-[max(9px,4.6cqw)] w-[max(9px,4.6cqw)] fill-current ${x.stars <= tier.stars ? "" : "opacity-30"}`} />)}
            </span>
            <span className={`truncate font-black uppercase tracking-[0.06em] ${small}`}>{t(`tier.${tier.id}` as GameStringKey)}</span>
          </span>
        ) : (
          <span className={`border border-[#33485A] px-[3cqw] py-[1.2cqw] font-bold text-[#A9B8C6] ${small}`}>{t("log.notCaught")}</span>
        )}

        <span className="block w-full">
          <span className={`mb-[1.6cqw] flex justify-between gap-1 font-bold ${small} ${tier ? th.muted : "text-[#A9B8C6]"}`}>
            <span className="hidden @[220px]:block">{t("card.depthBand")}</span>
            <span className="mx-auto @[220px]:mx-0">{s.minDepth}–{s.maxDepth} m</span>
          </span>
          <span className={`relative block h-[max(4px,2.6cqw)] bg-gradient-to-r ${th.track}`}>
            <span className="absolute inset-y-0 bg-[var(--tier-strong)]" style={{ left: pct(s.minDepth), width: pct(s.maxDepth - s.minDepth) }} />
            {record && <span className="absolute -inset-y-[1cqw] w-[max(2px,1.1cqw)] -translate-x-1/2 bg-white shadow-[0_0_0_1.5px_#121212]" style={{ left: pct(record.bestDepth) }} />}
          </span>
        </span>
      </span>
    </span>
  );
}
