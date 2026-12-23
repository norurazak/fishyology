/** Sound for Jigging Master: the mute setting, the button click, and the in-play sounds. */
import { createSfx, DRAG_TRACK, type SfxFrame } from "@/lib/game-sfx";

const MUTED_KEY = "fishyology_cover_muted";
const CLICK = "/audio/button-click.wav";

export const readMuted = () => { try { return localStorage.getItem(MUTED_KEY) === "1"; } catch { return false; } };
export const saveMuted = (muted: boolean) => { try { localStorage.setItem(MUTED_KEY, muted ? "1" : "0"); } catch { /* not remembered */ } };

let file: Promise<ArrayBuffer | null> | null = null;
let context: AudioContext | null = null;
let click: AudioBuffer | null = null;
let drag: AudioBuffer | null = null;

async function loadDrag(ctx: AudioContext) {
  if (drag) return;
  try {
    const res = await fetch(DRAG_TRACK);
    if (res.ok) drag = await ctx.decodeAudioData(await res.arrayBuffer());
  } catch { /* runs stay silent */ }
}

/** Fetches the click ahead of time, so the first press isn't late. */
export function loadClick() {
  file ??= fetch(CLICK).then((r) => (r.ok ? r.arrayBuffer() : null)).catch(() => null);
}

/**
 * Plays the click. Web Audio is used because it starts at once and lets quick presses
 * overlap. On a phone the very first press may be too early for the browser to allow
 * sound; the click is then held and heard as the finger lifts (see unlockSound).
 */
export async function playClick() {
  if (readMuted()) return;
  try {
    context ??= new AudioContext();
    if (context.state !== "running") context.resume().catch(() => { /* allowed on release */ });
    if (!click) {
      loadClick();
      const data = await file;
      if (!data) return;
      click ??= await context.decodeAudioData(data.slice(0));
    }
    const source = context.createBufferSource();
    source.buffer = click;
    source.connect(context.destination);
    source.start();
  } catch { /* no sound is fine; the button still works */ }
}

/** Call when a press ends: that's when phones let a page start making sound. */
export function unlockSound() {
  if (context && context.state !== "running") context.resume().catch(() => { /* still blocked */ });
}

/**
 * In-play sound for as long as the game is on the page. Silent when muted, when the game
 * is scrolled out of view, and in a background tab (where the game itself stops too).
 */
export function startPlaySound(view: Element) {
  let sfx: ReturnType<typeof createSfx> | null = null;
  let onScreen = true;
  let muted = readMuted();
  let frames = 0;
  const io = new IntersectionObserver((entries) => {
    onScreen = entries[entries.length - 1].intersectionRatio >= 0.25;
  }, { threshold: [0, 0.25] });
  io.observe(view);
  const onHide = () => {
    if (!context) return;
    (document.hidden ? context.suspend() : context.resume()).catch(() => { /* no sound */ });
  };
  document.addEventListener("visibilitychange", onHide);

  return {
    update(f: SfxFrame) {
      if (frames++ % 30 === 0) muted = readMuted();
      const on = f.on && onScreen && !muted;
      if (!sfx) {
        if (!on) return; // nothing is made until the player is on the water
        try {
          context ??= new AudioContext();
          sfx = createSfx(context, () => drag);
          loadDrag(context);
        } catch { return; }
      }
      sfx.update({ ...f, on });
    },
    dispose() {
      io.disconnect();
      document.removeEventListener("visibilitychange", onHide);
      sfx?.dispose();
      sfx = null;
    },
  };
}
