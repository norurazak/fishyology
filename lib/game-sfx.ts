/**
 * In-play sound for Jigging Master: the jig entering the water, the reel, and a very quiet
 * sea, all made in code with Web Audio, plus a recorded reel for a fish pulling drag.
 *
 * The game calls update() once per frame with what is happening; nothing here affects play.
 */
export interface SfxFrame {
  /** False on menus and in the tutorial, or when muted: everything fades out. */
  on: boolean;
  mode: "cover" | "surface" | "sink" | "strike" | "fight" | "landed" | "lost";
  depth: number;
  /** The player is winding the reel. */
  reeling: boolean;
  /** The fish is taking line. */
  running: boolean;
  tension: number;
}

// How loud each sound is, 0-1. These are the numbers to change by ear.
const LEVEL = { sea: 0.05, splash: 0.2, reel: 0.16, drag: 0.25 };

// The drag recording repeats between these times, in seconds; the file has a little spare
// sound on both sides, so the join can't be heard.
export const DRAG_TRACK = "/audio/reel-drag.mp3";
const DRAG_LOOP = { start: 0.1, end: 2.9 };

const LOOKAHEAD = 0.06; // seconds of reel clicks queued ahead, enough to cover a slow frame

/** The sea: soft low noise that loops without a seam. */
function seaBuffer(ctx: BaseAudioContext) {
  const rate = ctx.sampleRate, len = Math.floor(rate * 7), blend = Math.floor(rate * 1.5);
  const buffer = ctx.createBuffer(2, len, rate);
  for (let c = 0; c < 2; c++) {
    const raw = new Float32Array(len + blend);
    let v = 0;
    for (let i = 0; i < raw.length; i++) {
      v = (v + 0.02 * (Math.random() * 2 - 1)) / 1.02;
      raw[i] = v * 3.5;
    }
    const out = buffer.getChannelData(c);
    out.set(raw.subarray(0, len));
    for (let i = 0; i < blend; i++) { // fade the overrun into the start, at equal power
      const t = (i / blend) * Math.PI * 0.5;
      out[i] = raw[i] * Math.sin(t) + raw[len + i] * Math.cos(t);
    }
  }
  return buffer;
}

function noiseBuffer(ctx: BaseAudioContext, seconds: number) {
  const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * seconds), ctx.sampleRate);
  const d = buffer.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return buffer;
}

/** One click of the reel's ratchet: a tiny knock with a little metal in it. */
function tickBuffer(ctx: BaseAudioContext) {
  const rate = ctx.sampleRate, buffer = ctx.createBuffer(1, Math.floor(rate * 0.03), rate);
  const d = buffer.getChannelData(0);
  for (let i = 0; i < d.length; i++) {
    const t = i / rate;
    const attack = Math.min(1, t / 0.0004);
    d[i] = attack * (
      0.45 * (Math.random() * 2 - 1) * Math.exp(-t / 0.0014) +
      0.4 * Math.sin(2 * Math.PI * 1750 * t) * Math.exp(-t / 0.0045) +
      0.2 * Math.sin(2 * Math.PI * 3100 * t) * Math.exp(-t / 0.003)
    );
  }
  return buffer;
}

/** `drag` is the recording, or null until it has loaded (runs are silent until then). */
export function createSfx(ctx: BaseAudioContext, drag: () => AudioBuffer | null) {
  const out = ctx.createGain();
  out.gain.value = 0;
  out.connect(ctx.destination);

  // Sea: noise, a filter that closes with depth, and two slow swells that never line up.
  const sea = ctx.createBufferSource();
  sea.buffer = seaBuffer(ctx);
  sea.loop = true;
  const seaTone = ctx.createBiquadFilter();
  seaTone.type = "lowpass";
  seaTone.frequency.value = 700;
  const seaGain = ctx.createGain();
  seaGain.gain.value = LEVEL.sea;
  const swells = [0.11, 0.073].map((hz) => {
    const wave = ctx.createOscillator();
    wave.frequency.value = hz;
    const amount = ctx.createGain();
    amount.gain.value = LEVEL.sea * 0.28;
    wave.connect(amount).connect(seaGain.gain);
    wave.start();
    return { wave, amount };
  });
  sea.connect(seaTone).connect(seaGain).connect(out);
  sea.start();

  const noise = noiseBuffer(ctx, 0.8);
  const tick = tickBuffer(ctx);
  // Takes the edge off the clicks, so they sit behind the picture.
  const reelTone = ctx.createBiquadFilter();
  reelTone.type = "lowpass";
  reelTone.frequency.value = 3800;
  reelTone.connect(out);

  let last: SfxFrame["mode"] = "cover";
  let wasOn = false;
  let next = 0; // when the next reel click is due
  let turn = 0; // position of the handle, 0-1

  /** size 1 = the jig, larger = a fish. */
  function splash(size: number) {
    const now = ctx.currentTime, long = 0.28 + 0.22 * size;
    const spray = ctx.createBufferSource();
    spray.buffer = noise;
    const tone = ctx.createBiquadFilter();
    tone.type = "bandpass";
    tone.Q.value = 0.8;
    tone.frequency.setValueAtTime(1900 / Math.sqrt(size), now);
    tone.frequency.exponentialRampToValueAtTime(480 / Math.sqrt(size), now + long);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(LEVEL.splash * 0.55 * size, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0005, now + long);
    spray.connect(tone).connect(gain).connect(out);
    spray.start(now);
    spray.stop(now + long);

    // The "plop", then two small bubbles closing over it.
    for (const [delay, from, to, level] of [[0.02, 400, 150, 0.8], [0.15, 520, 760, 0.22], [0.24, 640, 930, 0.14]]) {
      const at = now + delay, drop = ctx.createOscillator(), g = ctx.createGain();
      drop.frequency.setValueAtTime(from / Math.sqrt(size), at);
      drop.frequency.exponentialRampToValueAtTime(to / Math.sqrt(size), at + 0.09);
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(LEVEL.splash * level, at + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0005, at + 0.14);
      drop.connect(g).connect(out);
      drop.start(at);
      drop.stop(at + 0.15);
    }
  }

  function click(at: number, level: number) {
    const source = ctx.createBufferSource(), gain = ctx.createGain();
    source.buffer = tick;
    source.playbackRate.value = 0.96 + Math.random() * 0.08;
    gain.gain.value = level * (0.8 + Math.random() * 0.2);
    source.connect(gain).connect(reelTone);
    source.start(at);
  }

  // One run of the fish: starts at once on a strong pull, and dies away when it stops.
  let run: { source: AudioBufferSourceNode; gain: GainNode } | null = null;
  function setRunning(on: boolean) {
    const now = ctx.currentTime;
    if (on && !run) {
      const buffer = drag();
      if (!buffer) return;
      const source = ctx.createBufferSource(), gain = ctx.createGain();
      source.buffer = buffer;
      source.loop = true;
      source.loopStart = DRAG_LOOP.start;
      source.loopEnd = DRAG_LOOP.end;
      source.playbackRate.value = 0.97 + Math.random() * 0.08; // no two runs quite alike
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(LEVEL.drag, now + 0.04);
      source.connect(gain).connect(out);
      source.start(now, DRAG_LOOP.start);
      run = { source, gain };
    } else if (!on && run) {
      run.gain.gain.cancelScheduledValues(now);
      run.gain.gain.setTargetAtTime(0, now, 0.06);
      run.source.stop(now + 0.4);
      run = null;
    }
  }

  return {
    update(f: SfxFrame) {
      const now = ctx.currentTime;
      if (f.on !== wasOn) {
        out.gain.cancelScheduledValues(now);
        out.gain.setTargetAtTime(f.on ? 1 : 0, now, f.on ? 0.25 : 0.12);
        wasOn = f.on;
      }
      const from = last;
      last = f.mode;
      const fighting = f.mode === "fight";
      const pulling = fighting && f.running;
      setRunning(f.on && pulling);
      if (!f.on) return;

      // Open and airy at the surface, dark and close far down.
      const deep = Math.min(1, f.depth / 120);
      const under = f.mode === "surface" ? 0 : Math.min(1, f.depth / 6);
      seaTone.frequency.setTargetAtTime(700 - 330 * under - 200 * deep, now, 0.4);

      if (f.mode === "sink" && from === "surface") splash(1);
      if (f.mode === "landed" && from !== "landed") splash(1.8);

      // Winding the reel, which slows as the load builds.
      const winding = f.reeling && !pulling && (fighting || f.mode === "sink");
      if (!winding) { next = 0; return; }
      if (next < now) next = now + 0.005;
      while (next < now + LOOKAHEAD) {
        const perSecond = fighting ? 17 - 7 * (f.tension / 100) : 13;
        turn = (turn + 1 / 9) % 1;
        click(next, LEVEL.reel * (0.72 + 0.28 * Math.sin(turn * Math.PI * 2)));
        next += (0.94 + Math.random() * 0.12) / perSecond;
      }
    },
    dispose() {
      out.disconnect();
      setRunning(false);
      sea.stop();
      for (const s of swells) { s.wave.stop(); s.amount.disconnect(); }
    },
  };
}
