"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useGameLanguage } from "@/components/game/GameLanguage";
import PlaceCard, { placePhotoUrl } from "@/components/game/PlaceCard";
import { COAST, FRONTIER, LABELS, MAP_UNIT as UNIT, NEIGHBOURS, STATES, STATE_BORDERS, type MapLabel } from "@/lib/malaysia-map";
import { PLACES, type Place } from "@/lib/game-places";

const FOCUS = "focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4DD0E1] focus-visible:ring-offset-2 focus-visible:ring-offset-[#05070A]";

interface View { west: number; east: number; south: number; north: number }
/** The whole country for wide windows, and one half at a time for phones. */
const ALL: View = { west: 96.9, east: 119.6, south: 0.6, north: 7.9 };
const HALVES: Record<Place["region"], View> = {
  peninsula: { west: 98.1, east: 105.2, south: 1, north: 7.5 },
  borneo: { west: 108.3, east: 119.6, south: 0.4, north: 8.2 },
};

/** Land colours, by a state's tone. The state of the chosen spot is lit. */
const TONES = ["#2C6A51", "#357659", "#265E49"];
const LIT = "#4C9A6C";

const LABEL_STYLE: Record<MapLabel["kind"], string> = {
  state: "text-[12px] font-bold text-white desk:text-[13px]",
  town: "text-[11px] font-medium text-[#E3EEF2] desk:text-[12px]",
  island: "text-[11px] font-medium text-[#CDEBD8] desk:text-[12px]",
  sea: "text-[12px] italic tracking-[.08em] text-[#8CCBD9] desk:text-[14px]",
  country: "text-[11px] font-medium text-[#93AEBB] desk:text-[12px]",
};

function Chart({ view, open, places, onOpen, children }: { view: View; open: Place | null; places: Place[]; onOpen: (place: Place, pin: HTMLElement) => void; children?: ReactNode }) {
  const { t, lang } = useGameLanguage();
  const w = view.east - view.west, h = view.north - view.south;
  const spot = (lon: number, lat: number) => ({ left: `${((lon - view.west) / w) * 100}%`, top: `${((view.north - lat) / h) * 100}%` });
  const size = view === ALL ? "wide" : "half";
  const labels = LABELS.filter(({ at: [lon, lat], on }) => (!on || on === size) && (view === ALL || (lon > view.west && lon < view.east && lat > view.south && lat < view.north)));
  const lines = (from: number, to: number) => Array.from({ length: Math.floor((to - from) / 2) + 1 }, (_, i) => from + i * 2);

  return (
    // Sized to the largest map that fits the space, so the pins can be placed by percentage.
    <div className="relative" style={{ aspectRatio: `${w} / ${h}`, width: `min(100cqw, calc(100cqh * ${w / h}))` }}>
      <svg aria-hidden="true" viewBox={`${view.west * UNIT} ${-view.north * UNIT} ${w * UNIT} ${h * UNIT}`} className="absolute inset-0 h-full w-full overflow-visible">
        <g stroke="#8FD6E2" strokeOpacity=".09" strokeWidth="1" vectorEffect="non-scaling-stroke">
          {lines(88, 132).map((lon) => <line key={lon} x1={lon * UNIT} x2={lon * UNIT} y1={-20 * UNIT} y2={12 * UNIT} vectorEffect="non-scaling-stroke" />)}
          {lines(-12, 20).map((lat) => <line key={lat} x1={84 * UNIT} x2={136 * UNIT} y1={-lat * UNIT} y2={-lat * UNIT} vectorEffect="non-scaling-stroke" />)}
        </g>
        {/* Shallows: the coast drawn again as wide soft bands, like depth shading on a chart. */}
        <g fill="none" strokeLinejoin="round" stroke="#2FA3B8">
          <path d={NEIGHBOURS + COAST} strokeWidth="220" strokeOpacity=".09" />
          <path d={NEIGHBOURS + COAST} strokeWidth="128" strokeOpacity=".12" />
          <path d={NEIGHBOURS + COAST} strokeWidth="48" strokeOpacity=".2" />
        </g>
        <path d={NEIGHBOURS} fill="#17394A" stroke="#2C5B70" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        {STATES.map((s) => <path key={s.name} d={s.d} fill={s.name === open?.area.en ? LIT : TONES[s.tone]} className="transition-[fill] duration-300" />)}
        <g fill="none" strokeLinejoin="round" strokeLinecap="round">
          <path d={STATE_BORDERS} stroke="#BFE8CC" strokeOpacity=".5" strokeWidth="1" strokeDasharray="3 3" vectorEffect="non-scaling-stroke" />
          <path d={FRONTIER} stroke="#C9F0D3" strokeOpacity=".7" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
          <path d={COAST} stroke="#C9F0D3" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
        </g>
      </svg>

      {/* Names are part of the picture: the pins and cards say what matters to a screen reader. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 select-none">
        {labels.map((l) => (
          <span key={l.kind + l.en + l.at} className="absolute h-0 w-0" style={spot(...l.at)}>
            {l.kind === "town" && <span className="absolute -left-[2px] -top-[2px] h-[4px] w-[4px] rounded-full bg-white" />}
            <span
              className={`absolute whitespace-nowrap leading-none [text-shadow:0_0_3px_#062028,0_0_3px_#062028] ${LABEL_STYLE[l.kind]} ${l.side === "left" ? "right-[6px]" : l.side === "right" ? "left-[6px]" : "left-0"}`}
              style={{ transform: `translate(${l.side ? "0" : "-50%"}, -50%)` }}
            >
              {(lang === "ms" && l.ms) || l.en}
            </span>
          </span>
        ))}
      </div>

      {places.map((p) => {
        const on = p.id === open?.id;
        const [side, down] = p.pin?.[size] ?? ["left", 0];
        const close = places.some((q) => q !== p && Math.hypot(q.lon - p.lon, q.lat - p.lat) < 0.9); // smaller, so neighbours don't cover each other
        return (
          <button
            key={p.id}
            type="button"
            aria-expanded={on}
            aria-label={`${p.name[lang]}, ${p.area[lang]}. ${t("map.deep", { n: p.depth })}`}
            onClick={(e) => onOpen(p, e.currentTarget)}
            className={`group absolute flex ${on ? "z-[11]" : "z-10"} ${close ? "h-6 w-6" : "h-11 w-11"} -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full ${FOCUS}`}
            style={spot(p.lon, p.lat)}
          >
            {(on || !open) && <span className={`fs-ping absolute h-7 w-7 rounded-full border-2 ${on ? "border-[#FFB020]" : "border-[#4DD0E1]"}`} />}
            <span className={`block rounded-full border-2 transition-all ${on ? "h-[18px] w-[18px] border-white bg-[#FFB020]" : "h-[14px] w-[14px] border-white bg-[#0B2A38] group-hover:bg-[#4DD0E1]"}`} />
            <span
              style={{ transform: `translate(${side === "middle" ? "-50%" : "0"}, ${down}px)` }}
              className={`absolute whitespace-nowrap rounded-[8px] px-2 py-1 text-[13px] font-bold leading-none desk:text-[14px] ${side === "left" ? "right-[calc(50%+16px)]" : side === "right" ? "left-[calc(50%+16px)]" : "left-1/2"} ${on ? "bg-[#FFB020] text-[#1A1100]" : "bg-[#06131C]/85 text-white group-hover:bg-[#4DD0E1] group-hover:text-[#06131C]"}`}
            >
              {p.name[lang]}
            </span>
          </button>
        );
      })}

      {/* The card opens over the South China Sea, between the spots on either side. */}
      {children && <div className="absolute z-20 -translate-x-1/2 -translate-y-1/2" style={spot(109.35, (view.north + view.south) / 2)}>{children}</div>}
    </div>
  );
}

/** Choosing where to fish: a map of Malaysia, and a card for the spot that is clicked. */
export default function GameMap({ place, onChoose, onGo }: { place: Place; onChoose: (place: Place) => void; onGo: () => void }) {
  const { t } = useGameLanguage();
  // On a phone only one half of the country fits at a readable size.
  const [half, setHalf] = useState<Place["region"]>(place.region);
  const [open, setOpen] = useState<Place | null>(null);
  const [last, setLast] = useState<Place | null>(null); // still shown while the phone's card slides shut
  const pin = useRef<HTMLElement | null>(null);

  // Fetched with the map, so a card opens with its picture already there.
  useEffect(() => { for (const p of PLACES) new Image().src = placePhotoUrl(p); }, []);

  const show = (p: Place, from: HTMLElement) => { pin.current = from; setOpen(p); setLast(p); };
  const close = () => { setOpen(null); pin.current?.focus({ preventScroll: true }); };
  const go = () => { if (open) { onChoose(open); onGo(); } };

  return (
    <section
      aria-label={t("map.title")}
      onKeyDown={(e) => { if (e.key === "Escape" && open) { e.stopPropagation(); close(); } }}
      onClick={(e) => { if (open && !(e.target as Element).closest("button, [data-card]")) close(); }}
      className="absolute inset-0 z-20 flex flex-col overflow-hidden bg-[radial-gradient(120%_90%_at_40%_35%,#0E4A5E,#072533_60%,#041620)]"
    >
      <h2 className="relative z-20 flex h-[68px] shrink-0 items-center pl-4 pr-[124px] text-[20px] font-extrabold leading-tight tracking-tight text-white desk:absolute desk:right-[136px] desk:top-0 desk:h-[84px] desk:p-0 desk:text-[20px]" style={{ marginTop: "env(safe-area-inset-top)" }}>
        {t("map.title")}
      </h2>

      {/* Wide windows: the whole country, with the card on the sea in the middle. */}
      <div className="hidden min-h-0 flex-1 px-6 pb-10 pt-[84px] desk:block">
        <div className="flex h-full w-full items-center justify-center [container-type:size]">
          <Chart view={ALL} open={open} places={PLACES} onOpen={show}>
            {open && <div key={open.id} className="fs-sheet w-[310px]"><PlaceCard place={open} onClose={close} onGo={go} /></div>}
          </Chart>
        </div>
      </div>

      {/* Phones: one half, with a switch. The card slides up underneath and the map makes room. */}
      <div className="relative min-h-0 flex-1 desk:hidden">
        <div className={`absolute inset-x-3 top-1 flex items-center justify-center transition-[bottom] duration-300 [container-type:size] motion-reduce:transition-none ${open ? "bottom-3" : "bottom-24"}`}>
          <Chart view={HALVES[half]} open={open} places={PLACES.filter((p) => p.region === half)} onOpen={show} />
        </div>
        {!open && (
          <div role="group" className="absolute inset-x-0 bottom-11 z-20 mx-auto flex w-max rounded-full border border-white/15 bg-[#06131C]/90 p-1">
            {(["peninsula", "borneo"] as const).map((r) => (
              <button
                key={r}
                type="button"
                aria-pressed={half === r}
                onClick={() => setHalf(r)}
                className={`min-h-[40px] rounded-full px-3.5 text-[13px] font-semibold ${FOCUS} ${half === r ? "bg-white text-[#05070A]" : "text-[#D3DDE6]"}`}
              >
                {t(r === "peninsula" ? "map.peninsula" : "map.borneo")}
              </button>
            ))}
          </div>
        )}
      </div>
      <div inert={!open} className={`relative z-20 grid shrink-0 px-3 pb-[calc(63px+0.75rem+env(safe-area-inset-bottom))] transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none desk:hidden ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
        <div className="min-h-0 overflow-hidden rounded-[18px]">{last && <PlaceCard place={last} onClose={close} onGo={go} />}</div>
      </div>

      {!open && (
        <p className="pointer-events-none absolute inset-x-0 bottom-[calc(63px+1.25rem+env(safe-area-inset-bottom))] z-20 text-center text-[14px] font-medium text-[#C5D8E0] desk:bottom-6">
          {t("map.hint")}
        </p>
      )}
    </section>
  );
}
