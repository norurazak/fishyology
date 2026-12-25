"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { BookOpen, Fish, House, Lock, LogOut, Pencil, Trophy, User } from "lucide-react";
import OnboardingModal, { type ProfileFields } from "@/components/OnboardingModal";
import AlbumCard from "@/components/game/AlbumCard";
import CatchCardDialog from "@/components/game/CatchCardDialog";
import type { CardSpecies } from "@/components/game/CatchCard";
import FishArt from "@/components/game/FishArt";
import { useGameLanguage } from "@/components/game/GameLanguage";
import PatchDialog, { type OpenPatch } from "@/components/game/PatchDialog";
import { RankFrame, RankPatch, StarsPatch } from "@/components/game/RankPatch";
import { rate, TIERS, TIER_COLORS, type Tier } from "@/lib/catch-rating";
import { fetchMyLog, readGuestLog, type FishLog, type SpeciesRecord } from "@/lib/fish-log";
import { earnedAt, levelsFor, METAL_COLORS, ratingPatches } from "@/lib/game-levels";
import { PLACES } from "@/lib/game-places";
import { avatarSrc } from "@/lib/avatars";
import { tierName, type GameStringKey } from "@/lib/game-i18n";

export type HubTab = "log" | "ranking" | "profile";

export interface RankingEntry {
  id: string;
  species: string;
  weight_kg: number;
  profiles: { display_name: string; state: string; avatar_url: string } | null;
}

/** Everything the page knows about the player's account and the season, for the hub to show. */
export interface HubAccount {
  supabase: SupabaseClient<any, any, any> | null;
  user: { id: string } | null;
  checking: boolean;
  hasProfile: boolean;
  profile: ProfileFields | null;
  message: { key: GameStringKey; bad: boolean } | null;
  onLogin: () => void;
  onLogout: () => void;
  onSaveProfile: (fields: ProfileFields) => Promise<boolean>;
  ranking: RankingEntry[];
  rankingLoading: boolean;
  testing: boolean;
  timeLeft: { days: number; hours: number; minutes: number; seconds: number; isEnded: boolean };
}

type SpeciesRow = Omit<CardSpecies, "no">;
type Row = CardSpecies & { record?: SpeciesRecord; tier?: Tier };

const FOCUS = "focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4DD0E1] focus-visible:ring-offset-2 focus-visible:ring-offset-[#05070A]";
const CARD = "rounded-[14px] border border-[#1C2733] bg-[#0D141B]/95";

// --- THE MENU ------------------------------------------------------------------------
/** Tabs along the top on a computer, and a bar along the bottom on a phone. */
export function GameNav({ active, avatarUrl, onHome, onOpen }: {
  active: "home" | HubTab | null;
  avatarUrl?: string;
  onHome: () => void;
  onOpen: (tab: HubTab) => void;
}) {
  const { t } = useGameLanguage();
  const items = [
    { id: "home" as const, icon: House, label: t("nav.home") },
    { id: "log" as const, icon: BookOpen, label: t("nav.log") },
    { id: "ranking" as const, icon: Trophy, label: t("nav.ranking") },
    { id: "profile" as const, icon: User, label: t("nav.profile") },
  ];
  return (
    <nav
      aria-label={t("nav.label")}
      className="absolute inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-white/10 bg-[#070C12]/95 pb-[env(safe-area-inset-bottom)] desk:inset-x-auto desk:bottom-auto desk:left-6 desk:top-[15px] desk:flex desk:gap-1 desk:rounded-[12px] desk:border desk:bg-[#070C12]/95 desk:p-1"
    >
      {items.map(({ id, icon: Icon, label }) => {
        const on = active === id;
        return (
          <button
            key={id}
            type="button"
            aria-current={on ? "page" : undefined}
            onClick={() => (id === "home" ? onHome() : onOpen(id))}
            className={`flex h-[62px] flex-col items-center justify-center gap-1 text-[12px] font-semibold transition-colors desk:h-11 desk:flex-row desk:gap-2 desk:rounded-[7px] desk:px-4 desk:text-[14px] focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#4DD0E1] ${
              on ? "text-[#4DD0E1] desk:bg-[#4DD0E1] desk:text-[#05070A]" : "text-[#B8C4D0] hover:text-white desk:hover:bg-white/10"
            }`}
          >
            {id === "profile" && avatarSrc(avatarUrl) ? (
              <img src={avatarSrc(avatarUrl)} alt="" className="h-[22px] w-[22px] rounded-full bg-[#1C2733] object-cover" />
            ) : (
              <Icon aria-hidden="true" className="h-[20px] w-[20px] desk:h-[17px] desk:w-[17px]" strokeWidth={on ? 2.4 : 2} />
            )}
            {label}
          </button>
        );
      })}
    </nav>
  );
}

// --- THE HUB -------------------------------------------------------------------------
/** Catch log, ranking and profile, shown over the live scene inside the game window. */
export default function GameHub({ tab, account, species, editing, onEditing, onClose, onOpen }: {
  tab: HubTab;
  account: HubAccount;
  species: SpeciesRow[];
  editing: boolean;
  onEditing: (editing: boolean) => void;
  onClose: () => void;
  onOpen: (tab: HubTab) => void;
}) {
  const { t, lang } = useGameLanguage();
  const { supabase, user, hasProfile, profile } = account;
  const playerId = supabase && user && hasProfile ? user.id : null;

  // The log is read each time the hub opens, so it includes what was just caught.
  const [loaded, setLoaded] = useState<{ log: FishLog; from: string } | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [failed, setFailed] = useState(-1);
  const source = playerId ?? "device";
  useEffect(() => {
    let live = true;
    const read = playerId && supabase ? fetchMyLog(supabase, playerId, species) : Promise.resolve().then(readGuestLog);
    read
      .then((log) => { if (live) setLoaded({ log, from: source }); })
      .catch(() => { if (live) setFailed(attempt); });
    return () => { live = false; };
  }, [playerId, supabase, species, source, attempt]);
  const log = loaded?.from === source ? loaded.log : null;
  const status = log ? "ready" : failed === attempt ? "error" : "loading";

  const rows = useMemo<Row[]>(() => species.map((s, i) => {
    const record = log?.[s.name];
    return { ...s, no: i + 1, record, tier: record && rate(record.best, s) };
  }), [species, log]);

  const [cardFor, setCardFor] = useState<string | null>(null);
  const cardRow = rows.find((r) => r.name === cardFor);
  const [patch, setPatch] = useState<OpenPatch | null>(null);

  const closeRef = useRef(onClose);
  useEffect(() => { closeRef.current = onClose; }, [onClose]);
  useEffect(() => {
    if (editing) return; // the form's own Escape only closes the form
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") closeRef.current(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [editing]);

  const heading = { log: t("nav.log"), ranking: t("nav.ranking"), profile: t("nav.profile") }[tab];
  const logState =
    status === "loading" ? <p role="status" className="py-16 text-center text-[15px] text-[#B8C4D0]">{t("log.loading")}</p>
    : status === "error" ? (
      <div role="alert" className="flex flex-col items-center gap-4 py-16 text-center">
        <p className="text-[15px] text-[#FF7A83]">{t("log.error")}</p>
        <button type="button" className="fs-btn fs-btn-ghost" onClick={() => setAttempt((n) => n + 1)}>{t("log.retry")}</button>
      </div>
    ) : null;

  // The card is outside the section so it can cover the menu bar too.
  return (
    <>
    <section
      aria-label={heading}
      className="absolute inset-0 z-[25] flex flex-col bg-[linear-gradient(180deg,rgba(5,16,26,.9),rgba(4,8,13,.97)_45%)]"
    >
      <h2
        className="flex h-[68px] shrink-0 items-center px-4 text-[22px] font-extrabold tracking-tight text-white desk:h-[85px]"
        style={{ marginTop: "env(safe-area-inset-top)" }}
      >
        <span className="desk:sr-only">{heading}</span>
      </h2>

      <div className="min-h-0 flex-1 pb-[calc(63px+env(safe-area-inset-bottom))] desk:pb-0">
        {tab === "log" && (logState ?? <LogPage rows={rows} synced={!!playerId} onCard={setCardFor} onPlay={onClose} onProfile={() => onOpen("profile")} />)}
        {tab === "ranking" && <RankingPage account={account} onPlay={onClose} />}
        {tab === "profile" && (editing && user ? (
          <div className={`h-full overflow-y-auto px-4 pb-6 ${SCROLL}`}>
            <div className="mx-auto max-w-[520px]">
              <OnboardingModal
                inline
                mode={hasProfile ? "edit" : "create"}
                initial={profile}
                onCancel={() => onEditing(false)}
                onSubmit={async (fields) => {
                  const saved = await account.onSaveProfile(fields);
                  if (saved) onEditing(false);
                  return saved;
                }}
              />
            </div>
          </div>
        ) : (
          <ProfilePage account={account} rows={rows} logState={logState} onEdit={() => onEditing(true)} onPatch={setPatch} />
        ))}
      </div>
    </section>

      {patch && <PatchDialog {...patch} onClose={() => setPatch(null)} />}
      {cardRow && (
        <CatchCardDialog
          inFrame
          onClose={() => setCardFor(null)}
          card={cardRow.record ? {
            species: cardRow,
            weightKg: cardRow.record.best,
            depthM: cardRow.record.bestDepth,
            angler: profile?.displayName || t("card.guest"),
            caughtAt: new Date(cardRow.record.bestAt),
            stats: { count: cardRow.record.count, best: cardRow.record.best, recordKg: null, recordHolder: null },
            ribbon: null,
          } : { species: cardRow, locked: true }}
          note={
            <>
              <p>{t("log.foundAt")} <strong className="text-white">{PLACES.filter((p) => p.fish[cardRow.name]).map((p) => p.name[lang]).join(", ")}</strong></p>
              {!cardRow.record && <p className="mt-1">{t("log.hint", { min: cardRow.minDepth, max: cardRow.maxDepth })}</p>}
            </>
          }
        />
      )}
    </>
  );
}

const SCROLL = "[scrollbar-width:thin] [scrollbar-color:#31414F_transparent] overscroll-contain";

/** One mark per species, coloured by the best catch of it. */
function Progress({ rows }: { rows: Row[] }) {
  return (
    <div aria-hidden="true" className="flex gap-[3px]">
      {rows.map((r) => (
        <span key={r.name} className="h-[6px] flex-1 rounded-full" style={{ backgroundColor: r.tier ? TIER_COLORS[r.tier.id].light : "#22303C" }} />
      ))}
    </div>
  );
}

// --- CATCH LOG -----------------------------------------------------------------------
type Filter = "all" | "caught" | "missing";

function LogPage({ rows, synced, onCard, onPlay, onProfile }: {
  rows: Row[]; synced: boolean; onCard: (name: string) => void; onPlay: () => void; onProfile: () => void;
}) {
  const { t } = useGameLanguage();
  const [filter, setFilter] = useState<Filter>("all");
  const caught = rows.filter((r) => r.record);
  const catches = caught.reduce((n, r) => n + r.record!.count, 0);
  const shown = filter === "all" ? rows : rows.filter((r) => !!r.record === (filter === "caught"));

  const filters: { id: Filter; label: string; n: number }[] = [
    { id: "all", label: t("log.all"), n: rows.length },
    { id: "caught", label: t("log.caught"), n: caught.length },
    { id: "missing", label: t("log.missing"), n: rows.length - caught.length },
  ];

  return (
    <div className={`h-full overflow-y-auto px-4 pb-5 desk:px-6 desk:pb-8 ${SCROLL}`}>
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-[15px] text-[#B8C4D0]">
          <span className="fs-num text-[26px] font-bold text-white">{caught.length}</span> {t("log.ofSpecies", { total: rows.length })}
        </p>
        <p className="text-[14px] text-[#9AA9B8]">{t("log.catches", { n: catches })}</p>
      </div>
      <div className="mb-4 mt-2"><Progress rows={rows} /></div>

      <div role="group" aria-label={t("log.filter")} className="mb-4 flex flex-wrap gap-2">
        {filters.map((f) => (
          <button
            key={f.id}
            type="button"
            aria-pressed={filter === f.id}
            onClick={() => setFilter(f.id)}
            className={`min-h-[44px] rounded-full border px-4 text-[14px] font-semibold transition-colors ${FOCUS} ${
              filter === f.id ? "border-[#4DD0E1] bg-[#4DD0E1]/15 text-[#4DD0E1]" : "border-[#263542] text-[#B8C4D0] hover:border-[#4A5A69]"
            }`}
          >
            {f.label} <span className="fs-num">{f.n}</span>
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <div className="flex flex-col items-center gap-4 py-12 text-center">
          <Fish aria-hidden="true" className="h-10 w-10 text-[#4DD0E1]" />
          <p className="max-w-[300px] text-[15px] leading-relaxed text-[#B8C4D0]">{t(filter === "caught" ? "log.empty" : "log.complete")}</p>
          <button type="button" className="fs-btn fs-btn-go" onClick={onPlay}>{t("log.goFish")}</button>
        </div>
      ) : (
        <ul className="grid grid-cols-2 gap-2.5 min-[480px]:grid-cols-3 desk:grid-cols-[repeat(auto-fill,minmax(220px,1fr))] desk:gap-4">
          {shown.map((r) => (
            <li key={r.name}>
              <button
                type="button"
                onClick={() => onCard(r.name)}
                aria-label={r.record && r.tier
                  ? `${r.name}. ${t(tierName(r.tier))}, ${r.record.best.toFixed(1)} kg, ${t("card.times", { n: r.record.count })}`
                  : `${t("log.notCaught")}, ${r.minDepth}–${r.maxDepth} m`}
                className={`block w-full rounded-[4px] transition-transform motion-safe:hover:-translate-y-1 active:scale-[0.98] ${FOCUS}`}
              >
                <AlbumCard species={r} record={r.record} />
              </button>
            </li>
          ))}
        </ul>
      )}

      {!synced && (
        <p className="mt-5 text-[13px] leading-relaxed text-[#9AA9B8]">
          {t("log.guestNote")}{" "}
          <button type="button" onClick={onProfile} className={`font-semibold text-[#4DD0E1] underline underline-offset-4 ${FOCUS}`}>{t("log.toProfile")}</button>
        </p>
      )}
    </div>
  );
}

function Fact({ label, value, unit }: { label: string; value: string; unit?: string }) {
  return (
    <div>
      <dt className="text-[13px] text-[#9AA9B8]">{label}</dt>
      <dd className="fs-num mt-0.5 text-[18px] font-bold text-white">
        {value}{unit && <span className="text-[13px] font-medium text-[#9AA9B8]"> {unit}</span>}
      </dd>
    </div>
  );
}

// --- RANKING -------------------------------------------------------------------------
const MEDALS = ["#FFC21A", "#C9D3DC", "#E08A4E"];

function RankingPage({ account, onPlay }: { account: HubAccount; onPlay: () => void }) {
  const { t } = useGameLanguage();
  const { ranking, rankingLoading, testing, timeLeft, supabase } = account;
  return (
    <div className={`h-full overflow-y-auto px-4 pb-6 ${SCROLL}`}>
      <div className="mx-auto max-w-[720px]">
        <div className={`${CARD} mb-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 p-4 desk:p-5`}>
          <div>
            <p className="text-[17px] font-bold text-white">{t(testing ? "lb.titleTest" : "lb.title")}</p>
            <p className="mt-1 text-[13px] text-[#9AA9B8]">{t("rank.rule")}</p>
          </div>
          <p className="text-[13px] text-[#9AA9B8]">
            {timeLeft.isEnded ? <span className="font-bold text-[#FF7A83]">{t("lb.concluded")}</span> : (
              <>
                {t(testing ? "lb.startsIn" : "lb.endsIn")}{" "}
                <span className="fs-num text-[16px] font-bold text-[#FFB020]">
                  {t("rank.countdown", { d: timeLeft.days, h: timeLeft.hours, m: timeLeft.minutes })}
                </span>
              </>
            )}
          </p>
        </div>

        {!supabase ? <Notice text={t("lb.offline")} />
        : rankingLoading && ranking.length === 0 ? <Notice text={t("lb.loading")} />
        : ranking.length === 0 ? (
          <Notice text={t(testing ? "lb.emptyBodyTest" : "lb.emptyBody")}>
            <button type="button" className="fs-btn fs-btn-go" onClick={onPlay}>{t("log.goFish")}</button>
          </Notice>
        ) : (
          <ol className="flex flex-col gap-2">
            {ranking.map((entry, i) => {
              const name = entry.profiles?.display_name || t("lb.unknownAngler");
              const medal = MEDALS[i];
              return (
                <li key={entry.id} className={`${CARD} flex items-center gap-3 px-3 py-2.5 desk:gap-4 desk:px-4`} style={medal ? { borderColor: `${medal}70` } : undefined}>
                  <span className="fs-num w-7 shrink-0 text-center text-[18px] font-bold" style={{ color: medal ?? "#9AA9B8" }}>{i + 1}</span>
                  <Avatar url={entry.profiles?.avatar_url} name={name} size={40} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[15px] font-bold text-white">{name}</p>
                    <p className="truncate text-[13px] text-[#9AA9B8]">{entry.species}{entry.profiles?.state ? ` · ${entry.profiles.state}` : ""}</p>
                  </div>
                  <FishArt name={entry.species} className="hidden h-[40px] w-[84px] shrink-0 min-[480px]:block" />
                  <p className="fs-num shrink-0 text-[17px] font-bold text-white">{Number(entry.weight_kg).toFixed(1)}<span className="text-[13px] font-medium text-[#9AA9B8]"> kg</span></p>
                </li>
              );
            })}
          </ol>
        )}
      </div>
    </div>
  );
}

function Notice({ text, children }: { text: string; children?: React.ReactNode }) {
  return (
    <div className={`${CARD} flex flex-col items-center gap-4 px-6 py-12 text-center`}>
      <Trophy aria-hidden="true" className="h-9 w-9 text-[#FFB020]" />
      <p className="max-w-[360px] text-[15px] leading-relaxed text-[#B8C4D0]">{text}</p>
      {children}
    </div>
  );
}

function Avatar({ url, name, size }: { url?: string; name?: string; size: number }) {
  const box = { width: size, height: size }, src = avatarSrc(url);
  return src ? (
    <img src={src} alt="" style={box} className="shrink-0 rounded-full object-cover" />
  ) : (
    <span aria-hidden="true" style={{ ...box, fontSize: size * 0.4 }} className="flex shrink-0 items-center justify-center rounded-full border border-white/15 bg-[#16323F] font-bold text-[#4DD0E1]">
      {name ? name.charAt(0).toUpperCase() : <User style={{ width: size * 0.5, height: size * 0.5 }} />}
    </span>
  );
}

// --- PROFILE -------------------------------------------------------------------------
function ProfilePage({ account, rows, logState, onEdit, onPatch }: {
  account: HubAccount; rows: Row[]; logState: React.ReactNode; onEdit: () => void; onPatch: (patch: OpenPatch) => void;
}) {
  const { t } = useGameLanguage();
  const { user, hasProfile, profile, checking, supabase, message } = account;
  const caught = rows.filter((r) => r.record);
  const catches = caught.reduce((n, r) => n + r.record!.count, 0);
  const heaviest = [...caught].sort((a, b) => b.record!.best - a.record!.best)[0];
  const special = ratingPatches(rows.length, caught.map((r) => ({ name: r.name, record: r.record!, best: { stars: r.tier!.stars, at: r.record!.bestAt } })));

  const levels = levelsFor(rows.length);
  const level = levels.findLast((x) => caught.length >= x.min)!;
  const next = levels[level.n];
  const metal = METAL_COLORS[level.metal].border;
  const avatar = <Avatar url={profile?.avatarUrl} name={profile?.displayName} size={76} />;

  return (
    <div className={`h-full overflow-y-auto px-4 pb-6 desk:px-6 ${SCROLL}`}>
      <div className="mx-auto grid max-w-[1040px] gap-4 desk:grid-cols-[340px_1fr] desk:gap-6">
        <div className={`${CARD} flex flex-col gap-5 self-start p-5`}>
          <div className="flex items-center gap-4">
            {logState ? avatar : <RankFrame level={level} size={76}>{avatar}</RankFrame>}
            <div className="min-w-0">
              <h3 className="break-words text-[22px] font-extrabold leading-tight text-white">{profile?.displayName || t("card.guest")}</h3>
              {profile?.state && <p className="mt-0.5 text-[14px] text-[#9AA9B8]">{profile.state}</p>}
            </div>
          </div>

          {!logState && (
            <div className="flex items-center gap-4">
              <RankPatch level={level} width={96} />
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-semibold text-[#9AA9B8]">{t("title.level", { n: level.n })}</p>
                <p className="text-[19px] font-extrabold leading-tight" style={{ color: metal }}>{level.title}</p>
                <div aria-hidden="true" className="mt-3 h-[8px] overflow-hidden rounded-full bg-[#1C2733]">
                  <div className="h-full rounded-full" style={{ background: metal, width: next ? `${((caught.length - level.min) / (next.min - level.min)) * 100}%` : "100%" }} />
                </div>
                <p className="mt-2 text-[13px] leading-snug text-[#9AA9B8]">
                  {next ? t("title.next", { n: next.min - caught.length, title: next.title }) : t("title.max")}
                </p>
              </div>
            </div>
          )}

          {message && <p role="status" className={`text-[14px] font-semibold ${message.bad ? "text-[#FF7A83]" : "text-[#3DDC97]"}`}>{t(message.key)}</p>}

          {!supabase ? <p className="text-[14px] leading-relaxed text-[#B8C4D0]">{t("profile.offline")}</p>
          : checking ? <p role="status" className="text-[14px] text-[#B8C4D0]">{t("auth.checking")}</p>
          : !user ? (
            <>
              <p className="text-[14px] leading-relaxed text-[#B8C4D0]">{t("profile.guest")}</p>
              <button type="button" className="fs-btn fs-btn-light w-full" onClick={account.onLogin}><GoogleMark />{t("auth.google")}</button>
            </>
          ) : (
            <div className="flex flex-col gap-2.5">
              {!hasProfile && <p className="text-[14px] leading-relaxed text-[#FFB020]">{t("auth.needProfile")}</p>}
              <button type="button" className={`fs-btn w-full ${hasProfile ? "fs-btn-ghost" : "fs-btn-go"}`} onClick={onEdit}>
                <Pencil aria-hidden="true" className="h-4 w-4" />{t(hasProfile ? "auth.editProfile" : "auth.completeProfile")}
              </button>
              <button type="button" className="fs-btn fs-btn-quiet w-full" onClick={account.onLogout}>
                <LogOut aria-hidden="true" className="h-4 w-4" />{t("auth.logout")}
              </button>
            </div>
          )}
        </div>

        {logState ?? (
          <div className="flex min-w-0 flex-col gap-4 desk:gap-6">
            <dl className={`${CARD} grid grid-cols-2 gap-x-4 gap-y-5 p-5 desk:grid-cols-4`}>
              <Fact label={t("profile.species")} value={`${caught.length}`} unit={`/ ${rows.length}`} />
              <Fact label={t("profile.catches")} value={`${catches}`} />
              <Fact label={t("profile.heaviest")} value={heaviest ? heaviest.record!.best.toFixed(1) : "—"} unit={heaviest ? "kg" : undefined} />
              <Fact label={t("tier.legendary")} value={`${caught.filter((r) => r.tier!.id === "legendary").length}`} />
            </dl>

            <div>
              <h3 className="text-[17px] font-bold text-white">{t("title.patches")}</h3>
              <p className="mb-3 mt-1 text-[14px] text-[#9AA9B8]">{t("patch.hint")}</p>
              <ol className={`${CARD} grid grid-cols-3 gap-x-1 gap-y-4 p-4 min-[380px]:grid-cols-4 desk:grid-cols-6 desk:p-5`}>
                {levels.map((x) => {
                  const earned = x.n <= level.n;
                  const look = `flex h-full w-full flex-col items-center rounded-[10px] py-2 text-center ${x.n === level.n ? "bg-white/[0.07] ring-1 ring-white/25" : ""}`;
                  const patch = (
                    <>
                      <RankPatch level={x} locked={!earned} width={70} />
                      <span className={`mt-2 text-[13px] font-bold leading-tight ${earned ? "text-white" : "text-[#9AA9B8]"}`}>{x.title}</span>
                      <span className="mt-1 flex items-center gap-[3px] whitespace-nowrap text-[12px] text-[#9AA9B8]">
                        {earned ? t("title.level", { n: x.n }) : <><Lock aria-hidden="true" className="h-[11px] w-[11px]" />{t("title.need", { n: x.min })}</>}
                      </span>
                    </>
                  );
                  return (
                    <li key={x.n} aria-current={x.n === level.n ? "true" : undefined} className="last:col-span-full last:mx-auto last:w-[124px]">
                      {earned ? (
                        <button
                          type="button"
                          aria-haspopup="dialog"
                          onClick={() => onPatch({ level: x, earned: earnedAt(x, caught.map((r) => ({ name: r.name, record: r.record! }))) })}
                          className={`${look} cursor-pointer transition hover:bg-white/10 active:scale-[0.97] motion-reduce:transition-none ${FOCUS}`}
                        >
                          {patch}
                        </button>
                      ) : <div className={look}>{patch}</div>}
                    </li>
                  );
                })}
              </ol>
            </div>

            <div>
              <h3 className="text-[17px] font-bold text-white">{t("patch.special")}</h3>
              <p className="mb-3 mt-1 text-[14px] leading-relaxed text-[#9AA9B8]">{t("patch.starsHow", { n: rows.length })}</p>
              <ul className={`${CARD} flex flex-wrap justify-center gap-y-4 px-2 py-4`}>
                {special.map((p) => {
                  const tier = TIERS[p.stars - 1], color = TIER_COLORS[tier.id].light, done = p.count >= p.total;
                  const body = (
                    <>
                      <StarsPatch stars={p.stars} width={84} locked={!done} />
                      <span className={`mt-1 text-[14px] font-bold leading-tight ${done ? "text-white" : "text-[#B8C4D0]"}`}>{p.title}</span>
                      <span className="mt-1 text-[12px] font-semibold leading-tight" style={{ color }}>{t("patch.starsLevel", { n: p.stars, rating: t(tierName(tier)) })}</span>
                      <span aria-hidden="true" className="mt-2 h-1.5 w-full max-w-[84px] overflow-hidden rounded-full bg-[#22303C]"><span className="block h-full rounded-full" style={{ width: `${(p.count / p.total) * 100}%`, background: color }} /></span>
                      <span className="mt-1.5 text-[12px] leading-tight text-[#9AA9B8]">{t("patch.starsLeft", { n: p.count, total: p.total })}</span>
                    </>
                  );
                  const box = "flex h-full w-full flex-col items-center rounded-[12px] px-1 py-2 text-center";
                  return (
                    <li key={p.stars} className="w-1/3 min-[560px]:w-1/5">
                      {done
                        ? <button type="button" aria-haspopup="dialog" onClick={() => onPatch({ level: p, earned: p.earned })} className={`${box} cursor-pointer transition hover:bg-white/10 active:scale-[0.97] motion-reduce:transition-none ${FOCUS}`}>{body}</button>
                        : <div className={box}>{body}</div>}
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function GoogleMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 48" className="h-[18px] w-[18px] shrink-0"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.6-.4-3.5z" /><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" /><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" /><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.5z" /></svg>
  );
}
