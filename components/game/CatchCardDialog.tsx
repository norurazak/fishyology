"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import AlbumCard from "@/components/game/AlbumCard";
import CatchCard, { speciesSlug, type CardSpecies, type CatchCardProps } from "@/components/game/CatchCard";
import { useGameLanguage } from "@/components/game/GameLanguage";

/**
 * Shows a catch card with Save / share and Close. It covers the page, or with `inFrame`
 * just the positioned box it is rendered in: the game window, which is also the only part
 * of the page that shows in full screen. A `locked` fish shows its silhouette card, which
 * can't be saved. The `note` goes under the card.
 */
export default function CatchCardDialog({ card, onClose, inFrame = false, note }: {
  card: CatchCardProps | { species: CardSpecies; locked: true };
  onClose: () => void;
  inFrame?: boolean;
  note?: React.ReactNode;
}) {
  const { t } = useGameLanguage();
  const cardRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  // Escape closes; focus moves in, and returns to the trigger on close. The latest
  // onClose is read from a ref so a new function each render doesn't re-run this.
  const onCloseRef = useRef(onClose);
  useEffect(() => { onCloseRef.current = onClose; }, [onClose]);
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onCloseRef.current();
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      opener?.focus?.();
    };
  }, []);

  async function save() {
    if (!cardRef.current || busy || "locked" in card) return;
    setBusy(true);
    setFailed(false);
    try {
      const { toPng } = await import("html-to-image");
      // A card shrunk to fit a short window still saves at full size.
      const pixelRatio = 2 * Math.max(1, 380 / cardRef.current.offsetWidth);
      const url = await toPng(cardRef.current, { pixelRatio, cacheBust: true });
      const blob = await (await fetch(url)).blob();
      const file = new File([blob], `${speciesSlug(card.species.name)}-${card.weightKg.toFixed(1)}kg.png`, { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: "Fishyology · Jigging Master" });
      } else {
        const a = document.createElement("a");
        a.href = url;
        a.download = file.name;
        a.click();
      }
    } catch (err) {
      // Closing the share sheet is not an error.
      if (!(err instanceof DOMException && err.name === "AbortError")) setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  const dialog = (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={"locked" in card ? t("log.notCaught") : card.species.name}
      className={`${inFrame ? "absolute z-50 [container-type:size]" : "fixed z-[70]"} inset-0 flex flex-col items-center justify-center gap-4 overflow-y-auto bg-black/85 px-4 py-6 [scrollbar-width:thin] [scrollbar-color:#31414F_transparent]`}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="flex w-full justify-center" style={inFrame ? { maxWidth: `max(190px, calc((100cqh - ${note ? 13 : 8.5}rem) * ${"locked" in card ? "5 / 7" : "19 / 35"}))` } : undefined}>
        {"locked" in card ? <div className="w-full max-w-[380px]"><AlbumCard species={card.species} /></div> : <CatchCard ref={cardRef} {...card} />}
      </div>
      {note && <div className="max-w-[380px] text-center text-[14px] leading-snug text-[#D3DDE6]">{note}</div>}
      <div className="flex w-full max-w-[380px] gap-3">
        {!("locked" in card) && (
          <button type="button" onClick={save} disabled={busy} className="btn-primary min-h-[44px] flex-1 rounded-lg px-4 text-sm font-bold disabled:opacity-60">
            {busy ? t("card.saving") : t("card.save")}
          </button>
        )}
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          className={`${"locked" in card ? "flex-1" : ""} min-h-[44px] rounded-lg border-2 border-white px-5 text-sm font-bold text-white hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black`}
        >
          {t("card.close")}
        </button>
      </div>
      {failed && (
        <p role="alert" className="text-sm font-bold text-tuna-on-dark">
          {t("card.saveError")}
        </p>
      )}
    </div>
  );
  return inFrame ? dialog : createPortal(dialog, document.body);
}
