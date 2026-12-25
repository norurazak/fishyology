"use client";

import { useEffect, useRef } from "react";
import { useGameLanguage } from "@/components/game/GameLanguage";
import { RankPatch, StarsPatch } from "@/components/game/RankPatch";
import { TIER_COLORS, TIERS } from "@/lib/catch-rating";
import { tierName } from "@/lib/game-i18n";
import { METAL_COLORS, type Earned, type Level, type RatingPatch } from "@/lib/game-levels";

/** An earned patch: a level's, or a special one for a star rating. `earned` is null if the date isn't known. */
export interface OpenPatch { level: Level | RatingPatch; earned: Earned | null }

/** The patch up close, with the day it was earned. Covers the game window it is rendered in. */
export default function PatchDialog({ level, earned, onClose }: OpenPatch & { onClose: () => void }) {
  const { t, lang } = useGameLanguage();
  const closeRef = useRef<HTMLButtonElement>(null);

  // Escape closes; focus moves in, and returns to the patch on close.
  const onCloseRef = useRef(onClose);
  useEffect(() => { onCloseRef.current = onClose; }, [onClose]);
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.stopPropagation(); onCloseRef.current(); }
      if (e.key === "Tab") { e.preventDefault(); closeRef.current?.focus(); } // Close is the only button
    };
    window.addEventListener("keydown", onKey, true);
    return () => { window.removeEventListener("keydown", onKey, true); opener?.focus?.(); };
  }, []);

  const { title } = level;
  const special = "stars" in level;
  const tier = special ? TIERS[level.stars - 1] : null;
  const color = special ? TIER_COLORS[TIERS[level.stars - 1].id].light : METAL_COLORS[level.metal].border;
  const rating = tier ? t(tierName(tier)) : "";
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="absolute inset-0 z-50 flex overflow-y-auto bg-black/85 px-4 py-6"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="fs-sheet m-auto flex w-full max-w-[340px] flex-col items-center rounded-[18px] border bg-[#0D141B] px-6 pb-6 pt-7 text-center" style={{ borderColor: `${color}66`, backgroundImage: `radial-gradient(90% 55% at 50% 22%, ${color}2e, transparent)` }}>
        {special ? <StarsPatch stars={level.stars} width={210} /> : <RankPatch level={level} width={210} />}
        <p className="mt-5 text-[14px] font-semibold text-[#B8C4D0]">{special ? t("patch.starsLevel", { n: level.stars, rating }) : t("title.level", { n: level.n })}</p>
        <h3 className="text-[26px] font-extrabold leading-tight" style={{ color }}>{title}</h3>
        {!special && level.min === 0 ? (
          <p className="mt-3 text-[15px] leading-relaxed text-[#D3DDE6]">{t("patch.start")}</p>
        ) : (
          <>
            <p className="mt-3 text-[16px] font-bold text-white">
              {earned
                ? t("patch.earned", { date: new Date(earned.at).toLocaleDateString(lang === "ms" ? "ms-MY" : "en-MY", { day: "numeric", month: "long", year: "numeric" }) })
                : t("patch.noDate")}
            </p>
            <p className="mt-1.5 text-[14px] leading-relaxed text-[#B8C4D0]">
              {special ? t("patch.starsDone", { n: level.total, rating }) : t("patch.count", { n: level.min })}
              {earned && <><br />{t("patch.with", { fish: earned.fish })}</>}
            </p>
          </>
        )}
        <button ref={closeRef} type="button" onClick={onClose} className="fs-btn fs-btn-ghost mt-6 w-full">{t("card.close")}</button>
      </div>
    </div>
  );
}
