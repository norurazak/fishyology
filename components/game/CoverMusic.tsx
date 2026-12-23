"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { useGameLanguage } from "@/components/game/GameLanguage";
import { readMuted, saveMuted } from "@/lib/game-sound";

const TRACK = "/audio/jigging-master-cover.mp3";
const FADE_IN_MS = 900;
const FADE_OUT_MS = 500;

/**
 * The looping music for the cover and setup screens, with the sound button (which also
 * mutes the button clicks). It plays only while `active` and on screen, then fades out. Browsers block sound until the
 * player has tapped or typed, so if starting is refused it tries again on the next tap.
 */
export default function CoverMusic({ active, showButton, frameRef }: { active: boolean; showButton: boolean; frameRef: React.RefObject<HTMLElement | null> }) {
  const { t } = useGameLanguage();
  const audio = useRef<HTMLAudioElement | null>(null);
  const fade = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  const allowed = useRef(false); // active, on screen, and in the front tab
  const on = useRef(false); // same as `playing`, for the listeners; false while fading out
  const [onScreen, setOnScreen] = useState(false);
  const [playing, setPlaying] = useState(false);

  // iPhones ignore volume set from code, so the file itself is already at a gentle level;
  // there it simply starts and stops without the fade.
  const fadeTo = useCallback((level: number, ms: number, then?: () => void) => {
    const el = audio.current;
    if (!el) return;
    clearInterval(fade.current);
    const from = el.volume, start = performance.now();
    fade.current = setInterval(() => {
      const p = Math.min(1, (performance.now() - start) / ms);
      el.volume = from + (level - from) * p;
      if (p === 1) { clearInterval(fade.current); then?.(); }
    }, 40);
  }, []);

  const stop = useCallback(() => {
    on.current = false;
    setPlaying(false);
    fadeTo(0, FADE_OUT_MS, () => audio.current?.pause());
  }, [fadeTo]);

  const start = useCallback(async () => {
    if (!allowed.current || readMuted()) return;
    if (!audio.current) {
      audio.current = new Audio(TRACK);
      audio.current.loop = true;
      audio.current.volume = 0;
    }
    try {
      await audio.current.play();
    } catch {
      return; // blocked until the player taps, or the file didn't load
    }
    // The player may have moved on or muted it while it was loading.
    if (!allowed.current || readMuted()) { audio.current?.pause(); return; }
    on.current = true;
    setPlaying(true);
    fadeTo(1, FADE_IN_MS);
  }, [fadeTo]);

  // In front of the player: at least 40% of the game showing, in the visible tab.
  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    let seen = false;
    const update = () => setOnScreen(seen && !document.hidden);
    const io = new IntersectionObserver((entries) => {
      // Several reports can arrive together while the page settles; only the last is current.
      seen = entries[entries.length - 1].intersectionRatio >= 0.4;
      update();
    }, { threshold: [0, 0.4] });
    io.observe(el);
    document.addEventListener("visibilitychange", update);
    return () => { io.disconnect(); document.removeEventListener("visibilitychange", update); };
  }, [frameRef]);

  useEffect(() => {
    if (!active || !onScreen) return;
    allowed.current = true;
    const retry = () => { if (!on.current) start(); };
    retry();
    window.addEventListener("click", retry);
    window.addEventListener("keydown", retry);
    return () => {
      allowed.current = false;
      window.removeEventListener("click", retry);
      window.removeEventListener("keydown", retry);
      stop();
    };
  }, [active, onScreen, start, stop]);

  // Leaving the page: stop at once.
  useEffect(() => () => {
    clearInterval(fade.current);
    audio.current?.pause();
    audio.current = null;
  }, []);

  if (!showButton) return null;
  const Icon = playing ? Volume2 : VolumeX;
  return (
    <button
      type="button"
      aria-label={t(playing ? "sound.off" : "sound.on")}
      onClick={() => {
        saveMuted(playing);
        if (playing) stop();
        else start();
      }}
      className="fs-icon fs-icon-top right-3 desk:right-6"
    >
      <Icon aria-hidden="true" className="h-[18px] w-[18px]" />
    </button>
  );
}
