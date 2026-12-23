"use client";

import { useEffect, useRef } from "react";
import { ArrowRight, Fish, Waves, X } from "lucide-react";
import { useGameLanguage } from "@/components/game/GameLanguage";
import type { Place } from "@/lib/game-places";

/** The place's picture, sized for the card. */
export const placePhotoUrl = (place: Place) => `https://res.cloudinary.com/dub3h3elq/image/upload/f_auto,q_auto,c_fill,ar_16:9,w_720/${place.photo}`;

/** What opens when a spot on the map is chosen: its picture, the facts, and the way in. */
export default function PlaceCard({ place, onClose, onGo }: { place: Place; onClose: () => void; onGo: () => void }) {
  const { t, lang } = useGameLanguage();
  const card = useRef<HTMLDivElement>(null);
  useEffect(() => { if (card.current?.offsetParent) card.current.focus({ preventScroll: true }); }, [place]);

  return (
    <div
      ref={card}
      data-card
      role="dialog"
      aria-label={place.name[lang]}
      tabIndex={-1}
      className="relative overflow-hidden rounded-[18px] border border-white/15 bg-[#0B131B] text-left shadow-[0_18px_50px_rgba(0,0,0,.5)] focus:outline-none"
    >
      {/* Set in from the card's edge, with its own softly rounded corners. */}
      <div
        aria-hidden="true"
        className="mx-2 mt-2 h-[132px] rounded-[10px] bg-[#0E4A5E] bg-cover bg-center desk:h-[165px] [@media(max-height:700px)]:h-[92px]"
        style={{ backgroundImage: `url(${placePhotoUrl(place)})` }}
      />
      <button
        type="button"
        aria-label={t("map.close")}
        onClick={onClose}
        className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full bg-[#06131C]/75 text-white transition-colors hover:bg-[#06131C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4DD0E1]"
      >
        <X aria-hidden="true" className="h-5 w-5" />
      </button>

      <div className="px-4 pb-4 pt-3">
        <h3 className="text-[20px] font-extrabold leading-tight tracking-tight text-white">{place.name[lang]}</h3>
        <p className="mt-0.5 text-[13px] text-[#9AA9B8]">{place.area[lang]}</p>
        <p className="mt-2 text-[14px] leading-snug text-[#D3DDE6]">{place.about[lang]}</p>
        <p className="mt-3 flex gap-5 text-[14px] font-semibold text-white">
          <span className="flex items-center gap-1.5"><Waves aria-hidden="true" className="h-4 w-4 text-[#4DD0E1]" />{t("map.deep", { n: place.depth })}</span>
          <span className="flex items-center gap-1.5"><Fish aria-hidden="true" className="h-4 w-4 text-[#4DD0E1]" />{t("map.species", { n: Object.keys(place.fish).length })}</span>
        </p>
        <button type="button" onClick={onGo} className="fs-btn fs-btn-go mt-3.5 w-full !text-[17px]">
          {t("map.go")}<ArrowRight aria-hidden="true" className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
