/* Sews the rank patches, thread by thread, on a canvas. Runs in the browser; see render.mjs.
   Coordinates are in a 100 x 120 box. */
const K = 8, W = 800, H = 960;
let seed = 1;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const jit = (a) => (rnd() * 2 - 1) * a;
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const shade = (c, f) => `rgb(${c.map((v) => Math.round(f <= 1 ? v * f : v + (255 - v) * (f - 1))).join()})`;
const canvas = () => { const c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d", { willReadFrequently: true }); x.lineCap = "round"; return x; };
const SHIELD = "M46.5 7.3Q50 5 53.5 7.3C62 12 74 14 85 14Q92 14 92 21V60C92 86 74 103 54 113.5Q50 115.5 46 113.5C26 103 8 86 8 60V21Q8 14 15 14C26 14 38 12 46.5 7.3Z";
const circ = (x, y, r) => `M${x - r} ${y}A${r} ${r} 0 1 1 ${x + r} ${y}A${r} ${r} 0 1 1 ${x - r} ${y}Z`;
const arc = (x, y, r, a, b) => { const p = (d) => `${x + r * Math.cos(d * Math.PI / 180)} ${y + r * Math.sin(d * Math.PI / 180)}`; return `M${p(a)}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${p(b)}`; };
const star = (x, y, r, n = 5, inner = 0.42) => "M" + Array.from({ length: n * 2 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / n, q = i % 2 ? r * inner : r; return `${x + q * Math.cos(a)} ${y + q * Math.sin(a)}`; }).join("L") + "Z";
const waveLine = (y, amp, per, ph = 0) => { let d = `M0 ${y + amp * Math.sin(ph)}`; for (let x = 1; x <= 100; x++) d += `L${x} ${(y + amp * Math.sin((x / per) * Math.PI * 2 + ph)).toFixed(2)}`; return d; };
const sea = (...a) => waveLine(...a) + "L100 120L0 120Z";

let out, shieldMask;
const maskOf = (d, t) => { const x = canvas(); if (t) { const m = new DOMMatrix(t); x.setTransform(K * m.a, K * m.b, K * m.c, K * m.d, K * m.e, K * m.f); } else x.scale(K, K); x.fill(new Path2D(d), "nonzero"); const a = x.getImageData(0, 0, W, H).data, m = new Uint8Array(W * H); for (let i = 0; i < m.length; i++) m[i] = a[i * 4 + 3] > 127 ? 1 : 0; return m; };

/** One stitch: dark where it dives into the cloth, bright on top, with a thin shine. */
function stitch(x, x0, y0, x1, y1, w, c, bow = 0.5) {
  const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len;
  const sheen = 0.86 + 0.2 * Math.abs(nx * 0.55 + ny * 0.83) + jit(0.06), b = jit(bow);
  const mx = (x0 + x1) / 2 + nx * b * 2, my = (y0 + y1) / 2 + ny * b * 2;
  const g = x.createLinearGradient(x0, y0, x1, y1), e = Math.min(0.3, 5 / len);
  g.addColorStop(0, shade(c, sheen * 0.56)); g.addColorStop(e, shade(c, sheen * 0.93)); g.addColorStop(0.45, shade(c, sheen * 1.07)); g.addColorStop(1 - e, shade(c, sheen * 0.88)); g.addColorStop(1, shade(c, sheen * 0.5));
  x.strokeStyle = shade(c, 0.36); x.lineWidth = w * 1.18; x.beginPath(); x.moveTo(x0 + 0.5, y0 + 0.8); x.quadraticCurveTo(mx + 0.5, my + 0.8, x1 + 0.5, y1 + 0.8); x.stroke();
  x.strokeStyle = g; x.lineWidth = w * 0.92; x.beginPath(); x.moveTo(x0, y0); x.quadraticCurveTo(mx, my, x1, y1); x.stroke();
  const s = ny < 0 || (ny === 0 && nx < 0) ? 1 : -1, ox = nx * w * 0.2 * s, oy = ny * w * 0.2 * s, k = Math.min(0.22, 4 / len);
  x.strokeStyle = `rgba(255,255,255,${0.2 + rnd() * 0.16})`; x.lineWidth = w * 0.24; x.beginPath(); x.moveTo(x0 + dx * k + ox, y0 + dy * k + oy); x.quadraticCurveTo(mx + ox, my + oy, x1 - dx * k + ox, y1 - dy * k + oy); x.stroke();
}
/** Lays a finished layer on the patch, raised a little off the cloth. */
function lay(layer, lift = 1) { out.save(); out.shadowColor = "rgba(0,0,0,.6)"; out.shadowBlur = 5 * lift; out.shadowOffsetX = 1.6 * lift; out.shadowOffsetY = 3.4 * lift; out.drawImage(layer.canvas, 0, 0); out.restore(); }

/** Fills a shape with rows of stitches at an angle. `clip` keeps it inside a second shape. */
function F(d, color, angle = 0, { t, clip, w = 4.2, len = 40, lift = 1 } = {}) {
  const m = maskOf(d, t), m2 = clip ? maskOf(clip, t) : null, c = rgb(color), x = canvas(), a = (angle * Math.PI) / 180, ux = Math.cos(a), uy = Math.sin(a), R = 640;
  const inside = (px, py) => { const i = (py | 0) * W + (px | 0); return px >= 0 && py >= 0 && px < W && py < H && m[i] && shieldMask[i] && (!m2 || m2[i]); };
  let row = 0;
  for (let o = -R; o < R; o += w * 0.84, row++) {
    const bx = W / 2 - uy * o, by = H / 2 + ux * o; let from = null;
    for (let s = -R; s <= R; s += 1) {
      const on = inside(bx + ux * s, by + uy * s);
      if (on && from === null) from = s;
      if (!on && from !== null) {
        const a0 = from - rnd() * 1.6, b0 = s + rnd() * 1.6; from = null;
        if (b0 - a0 < 3) continue;
        const cuts = [a0]; if (b0 - a0 > len * 1.7) for (let q = Math.ceil(a0 / len) * len + ((row * 0.37) % 1) * len - len; q < b0 - 9; q += len) if (q > a0 + 9) cuts.push(q + jit(2.4));
        cuts.push(b0);
        for (let i = 1; i < cuts.length; i++) stitch(x, bx + ux * cuts[i - 1], by + uy * cuts[i - 1], bx + ux * cuts[i], by + uy * cuts[i], w, c);
      }
    }
  }
  lay(x, lift);
}
const NS = "http://www.w3.org/2000/svg";
// Each piece of a path is sewn on its own, so no thread jumps between them.
const pieces = (d) => d.split(/(?=M)/);
function walk(d, t) { const p = document.createElementNS(NS, "path"); p.setAttribute("d", d); const L = p.getTotalLength(), m = t ? new DOMMatrix(t) : null; const at = (s) => { const q = p.getPointAtLength(Math.max(0, Math.min(L, s))); return m ? m.transformPoint(new DOMPoint(q.x, q.y)) : q; }; return { L, at }; }

/** Satin stitch along a line: threads laid across it. `taper` thins it towards the end. */
function S(d, width, color, { t, w = 4, slant = 0.32, cap = true, taper = 0, lift = 1, rough = 0.12, inside = true } = {}) {
  const { L, at } = walk(d, t), c = rgb(color), x = canvas(), hw = width / 2;
  for (let s = 0; s <= L; s += (w * 0.8) / K) {
    const p = at(s), q0 = at(s - 0.25), q1 = at(s + 0.25), n = Math.hypot(q1.x - q0.x, q1.y - q0.y) || 1, tx = (q1.x - q0.x) / n, ty = (q1.y - q0.y) / n;
    let h = hw * (1 - taper * (s / L)); if (cap) { const e = Math.min(s, L - s); if (e < hw) h *= Math.sqrt(Math.max(0.08, 1 - (1 - e / hw) ** 2)); }
    const ax = -ty + tx * slant, ay = tx + ty * slant, h0 = h + jit(rough), h1 = h + jit(rough);
    if (inside && !shieldMask[(p.y * K | 0) * W + (p.x * K | 0)]) continue;
    stitch(x, (p.x - ax * h0) * K, (p.y - ay * h0) * K, (p.x + ax * h1) * K, (p.y + ay * h1) * K, w, c, 0.25);
  }
  lay(x, lift);
}
/** Backstitch: one thread, stitch after stitch along a line. `gap` makes it a running stitch. */
function B(d, color, { t, w = 5, len = 3, gap = 0.25, lift = 0.6, wob = 0.1, clip } = {}) {
  const c = rgb(color), x = canvas(), m = clip ? maskOf(clip, t) : null;
  for (const piece of pieces(d)) { const { L, at } = walk(piece, t); for (let s = 0; s < L - 0.4;) { const l = len * (1 + jit(0.16)), a = at(s), b = at(Math.min(L, s + l)); s += l + gap * (1 + jit(0.3));
    const ok = (p) => { const i = (p.y * K | 0) * W + (p.x * K | 0); return shieldMask[i] && (!m || m[i]); }; if (!ok(a) || !ok(b)) continue;
    stitch(x, (a.x + jit(wob)) * K, (a.y + jit(wob)) * K, (b.x + jit(wob)) * K, (b.y + jit(wob)) * K, w, c, 0.4); } }
  lay(x, lift);
}
/** French knot: a little coil of thread. */
function N(px, py, r, color, t) {
  if (t) { const q = new DOMMatrix(t).transformPoint(new DOMPoint(px, py)); px = q.x; py = q.y; }
  const x = canvas(), c = rgb(color), R = r * K, cx = px * K, cy = py * K, w = Math.max(2.6, Math.min(5, R * 0.42));
  x.fillStyle = shade(c, 0.5); x.beginPath(); x.arc(cx, cy, R, 0, 7); x.fill();
  for (let q = R - w / 2; q > 0; q -= w * 0.8) for (let k = 0; k < 3; k++) { const a = rnd() * 6.3, s = 1.7; for (const [ww, f] of [[w, 0.62], [w * 0.78, 1 + 0.16 * Math.sin(a + 3.6)], [w * 0.22, 1.5]]) { x.strokeStyle = shade(c, f); x.lineWidth = ww; x.beginPath(); x.arc(cx, cy, q, a, a + s * 1.35); x.stroke(); } }
  lay(x, 0.8);
}
/** Twill cloth, cut to the shield. */
function cloth(color) {
  const x = canvas(), c = rgb(color); x.fillStyle = shade(c, 0.8); x.fillRect(0, 0, W, H);
  for (let o = -H; o < W; o += 8) for (let s = -8; s < H + 8; s += 9) { const f = 0.98 + jit(0.12), px = o + s, py = s + jit(0.8); x.strokeStyle = shade(c, f * 1.05); x.lineWidth = 4.6; x.beginPath(); x.moveTo(px, py); x.lineTo(px + 6.5, py + 6.5); x.stroke(); x.strokeStyle = shade(c, 1.16 + jit(0.05)); x.lineWidth = 1.2; x.beginPath(); x.moveTo(px + 0.6, py - 0.6); x.lineTo(px + 5.6, py + 4.6); x.stroke(); }
  const im = x.getImageData(0, 0, W, H); for (let i = 0; i < im.data.length; i += 4) { const n = jit(9), a = shieldMask[i / 4] ? 255 : 0; im.data[i] += n; im.data[i + 1] += n; im.data[i + 2] += n; im.data[i + 3] = a; } x.putImageData(im, 0, 0);
  out.drawImage(x.canvas, 0, 0);
}
const MIRROR = "translate(100px,0px) scale(-1,1)";
const both = (fn) => { fn(undefined); fn(MIRROR); };
const foam = (...a) => S(waveLine(...a), 1.5, "#EAF7FA", { cap: false, lift: 0.7 });
const rays = (cx, cy, n, color, r = 80) => { for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, b = a + Math.PI / n; F(`M${cx} ${cy}L${cx + r * Math.cos(a)} ${cy + r * Math.sin(a)}L${cx + r * Math.cos(b)} ${cy + r * Math.sin(b)}Z`, color, ((a + b) / 2) * 57.3 + 90, { lift: 0.35, w: 4.6, len: 60 }); } };
function littleFish(x, y, s, back, belly, flip = 1) {
  const t = `translate(${x}px,${y}px) scale(${s * flip},${s})`;
  F("M-7 0L-13 -5.5C-11.5 -2 -11.5 2 -13 5.5Z", back, 60, { t, w: 3.4 }); F("M9 0C5 -5.5 -3 -5.5 -8 0C-3 5.5 5 5.5 9 0Z", belly, 80, { t, w: 3.4 }); F("M9 0C5 -5.5 -3 -5.5 -8 0C-3 -1.5 4 -1.5 9 0Z", back, 100, { t, w: 3.4 }); N(4.6, -0.8, 0.85, "#101820", t);
}
const bubbles = (list) => list.forEach(([x, y, r]) => N(x, y, r, "#CDEFF7"));

const ART = [
  function deckhand() { // life ring over crossed oars
    F(sea(75, 1.5, 17), "#24697C", 4); foam(75, 1.5, 17); B(waveLine(80, 1.2, 15, 2), "#6FC0CF", { len: 4, gap: 3 });
    both((t) => { S("M27 72L66 32", 2.8, "#A9713F", { t }); F("M62.5 32L70.5 22Q76.5 17.5 76 24L67 36.5Z", "#EBCB92", 45, { t }); B("M65.5 33.5L73.5 22.5", "#A9713F", { t, w: 3.6, len: 2.4 }); });
    for (let i = 0; i < 4; i++) { S(arc(50, 48, 14.5, i * 90 + 22, i * 90 + 69), 10, "#F4F1E6", { cap: false }); S(arc(50, 48, 14.5, i * 90 - 21, i * 90 + 21), 10.6, "#D7323F", { cap: false }); }
    for (let i = 0; i < 4; i++) { const p = (a, r) => `${50 + r * Math.cos(a * Math.PI / 180)} ${48 + r * Math.sin(a * Math.PI / 180)}`; S(`M${p(i * 90 + 5, 20)}Q${p(i * 90 + 45, 29)} ${p(i * 90 + 85, 20)}`, 1.9, "#E8CF93", { slant: 0.9, w: 3.4 }); S(`M${p(i * 90, 8.6)}L${p(i * 90, 21)}`, 2.3, "#E8CF93", { w: 3.4 }); }
  },
  function angler() { // hook, whipping, line and a curious fish
    F(sea(77, 1.5, 17, 1), "#24697C", -4); foam(77, 1.5, 17, 1);
    S("M55.5 21C48 15 42 28 33 23C27 19.5 22 25 13 21", 1.4, "#F6E9B4", { slant: 0.8, w: 3.2 });
    S("M58 27V55A14 14 0 0 1 30 55V46", 5.4, "#B9C9D3"); F("M30.5 34L24.5 49.5L32 47.5L38.5 55Q38 43 30.5 34Z", "#E4EDF2", 20);
    B("M56.9 40V55A12.9 12.9 0 0 1 32 58", "#FFFFFF", { w: 3.4, len: 3.5, gap: 0.5 }); S(circ(58, 23, 4.1), 2.6, "#B9C9D3", { cap: false });
    S("M58 28.5V40", 7, "#D7323F", { slant: 0.1, w: 5 }); B("M54.8 31.5L61 30.5M54.8 35L61 34M54.8 38.5L61 37.5", "#FFD777", { w: 3.4, len: 6.5 });
    littleFish(71.5, 57, 0.72, "#3FA9BF", "#E9F2EE", -1); bubbles([[79, 47, 1.3], [82, 42, 0.9], [24, 66, 1.1]]);
  },
  function keenAngler() { // metal jig falling with its assist hook
    F(sea(26, 1.3, 20), "#1D5F78", 6, { lift: 0.4 }); F(sea(50, 2, 27, 1), "#184E68", -5, { lift: 0.4 }); F(sea(72, 2, 24, 2), "#123E56", 5, { lift: 0.4 }); foam(26, 1.3, 20);
    const t = "translate(47px,51px) rotate(26deg) scale(1.06)", body = "M0 -24C11 -13 10.5 9 0 25C-10.5 9 -11 -13 0 -24Z";
    S("M1 -29C18 -28 22 -14 20 -3A6.5 6.5 0 0 1 7.5 -3V-7", 2.3, "#D3DEE5", { t }); F("M7.5 -12L4.8 -5.5L10 -6Z", "#EDF3F6", 0, { t }); S("M2 -28.5C9 -29 14 -26.5 17 -21", 2.9, "#D7323F", { t, slant: 0.7 });
    F(body, "#DCE7EE", 8, { t, len: 90 }); F("M0 -24C11 -13 10.5 9 0 25C4 8 4 -12 0 -24Z", "#2B7FB8", 8, { t, len: 90 });
    for (const [y, c] of [[-9, "#FF5D8F"], [0, "#FFC24D"], [9, "#FF5D8F"]]) F(`M-12 ${y}L12 ${y - 5}V${y - 0.5}L-12 ${y + 4.5}Z`, c, 85, { t, clip: body, w: 3.6, lift: 0.5 });
    for (const y of [-14, -4.5, 4.5, 14]) B(`M-5 ${y}Q0 ${y + 2.5} 5 ${y - 1.5}`, "#6A8596", { t, w: 2.8, len: 2.2, clip: body });
    N(0, -16, 2.9, "#FFFFFF", t); N(0, -16, 1.5, "#101820", t); S(circ(0, -28, 3.2), 1.7, "#FFD777", { t, cap: false, w: 3.2 }); bubbles([[72, 66, 1.5], [76, 60, 1], [24, 34, 1.2], [27, 29, 0.8]]);
  },
  function skipper() { // ship's wheel against the sunrise
    rays(50, 50, 12, "#7B3F22"); F(sea(76, 1.5, 17), "#2A5F70", 3); foam(76, 1.5, 17);
    for (let i = 0; i < 8; i++) { const t = `translate(50px,48px) rotate(${i * 45}deg)`; S("M0 -5V-19", 2.9, "#B87333", { t }); S("M0 -18.5V-26.5", 4.4, "#E9B878", { t }); B("M-1.9 -19.5H1.9", "#7A431C", { t, w: 4, len: 3.8 }); }
    S(circ(50, 48, 14.5), 6.8, "#A35F2B", { cap: false }); B(circ(50, 48, 17.7), "#F5D59C", { w: 4, len: 2.6 }); B(circ(50, 48, 11.3), "#F5D59C", { w: 4, len: 2.2 });
    for (let i = 0; i < 8; i++) { const a = ((i + 0.5) * Math.PI) / 4; N(50 + 14.5 * Math.cos(a), 48 + 14.5 * Math.sin(a), 1.2, "#FFD777"); }
    F(circ(50, 48, 6), "#FFC24D", 35); S(circ(50, 48, 5.6), 1.5, "#C9822B", { cap: false, w: 3.2 }); N(50, 48, 2.2, "#7A431C");
  },
  function tideReader() { // crescent moon over three seas
    F(circ(53, 35, 18), "#2F3A6B", 20, { lift: 0.3 }); F("M60 18A17.5 17.5 0 1 0 70 45A14.5 14.5 0 0 1 60 18Z", "#FFE09A", -35); B("M55 21.5A14.5 14.5 0 0 0 57.5 49", "#D9A24A", { w: 3.4, len: 2.6 }); N(45.5, 32, 1.5, "#E9B95F"); N(48, 41, 1.9, "#E9B95F"); N(43, 38, 0.9, "#E9B95F");
    F(star(72, 27, 4.6, 4, 0.3), "#FFF6DC", 45); F(star(25, 28, 3.6, 4, 0.3), "#FFF6DC", 45); [[66, 36, .9], [30, 40, .9], [21, 42, .7], [78, 40, .8], [34, 22, .8], [64, 22, .7]].forEach(([x, y, r]) => N(x, y, r, "#FFF6DC"));
    F(sea(57, 2.6, 26, 0.5), "#2F7FA6", 8); foam(57, 2.6, 26, 0.5); F(sea(66, 3, 23, 2.2), "#24668C", -8); foam(66, 3, 23, 2.2); F(sea(75.5, 2.6, 26, 4), "#1A4B70", 6); foam(75.5, 2.6, 26, 4);
    B("M44 62H60M47 71.5H58M38 81H46M55 81H62", "#FFE09A", { w: 4, len: 3.5, gap: 1.6 });
  },
  function reefHunter() { // coral garden
    F(sea(74, 2, 40, 1), "#D8B376", 5); [[30, 81], [62, 80], [44, 79], [72, 78], [36, 86], [66, 86]].forEach(([x, y]) => N(x, y, 0.8, "#A97F45")); B("M27 14L22 60M40 12L38 40M72 14L78 52", "#3B8EA0", { len: 4.5, gap: 4, w: 4 });
    const branch = (list, c, hi, t) => { list.forEach(([d, w]) => S(d, w, c, { t, taper: 0.35 })); list.slice(0, 3).forEach(([d]) => B(d, hi, { t, w: 2.8, len: 1.7, gap: 1.3 })); };
    branch([["M27 78C26 68 24 62 20 55", 3.8], ["M26 70C30 64 31 58 30 51", 3.3], ["M24.5 64C20 62 18 60 16.5 63", 2.8]], "#A568D0", "#E2BEF5");
    branch([["M74 78C74 70 77 64 80 58", 3.8], ["M74.5 71C70 66 69 62 70 56", 3.3]], "#FFB347", "#FFE6B8"); [[80, 57], [70, 55], [20, 54], [30, 50]].forEach(([x, y]) => N(x, y, 2, x < 50 ? "#C48BE8" : "#FFCB7D"));
    branch([["M50 80C50 66 50 58 49 48", 6.6], ["M50 68C41 66 38 58 38 47", 5], ["M50 63C60 61 63 52 63 42", 5], ["M49 52C46 44 43 40 43 31", 4.3], ["M49 52C52 44 55 39 54 28", 4.3], ["M38.5 55C33 53 31 48 31 42", 3.7], ["M62.5 50C68 48 70 43 70 37", 3.7]], "#F2583E", "#FFB49E");
    littleFish(66, 27, 0.85, "#F6C638", "#FFF0B0", -1); littleFish(30, 32, 0.62, "#48B5E8", "#E4F5FB"); bubbles([[78, 45, 1.2], [80, 40, .8], [24, 43, .9], [57, 21, 1]]);
  },
  function wreckHunter() { // anchor on a sunken hull
    F("M12 60L66 47L82 52L74 78L20 82Z", "#173B5E", -13, { lift: 0.6 }); S("M43 56L33 21", 2.6, "#173B5E"); B("M34 25L18 58M34.5 25L62 47", "#2F628B", { len: 3.5, gap: 0.8, w: 3 }); B("M14 66L78 56M16 73L77 64", "#3A74A0", { len: 5, gap: 1.2, w: 4 }); [[64, 56], [70, 55], [58, 57.5]].forEach(([x, y]) => N(x, y, 1.5, "#5D8FB5")); F(sea(79, 1.5, 33), "#B79A6A", 5);
    S("M50 30V73", 5.4, "#D4DFE7"); B("M48.7 34V70", "#FFFFFF", { w: 3, len: 3.5 }); S(circ(50, 24.5, 4.8), 3, "#D4DFE7", { cap: false }); S("M35.5 37.5H64.5", 4.6, "#B9C8D3"); N(35, 37.5, 2.6, "#D4DFE7"); N(65, 37.5, 2.6, "#D4DFE7");
    S("M27 56C29 70 39 76.5 50 76.5C61 76.5 71 70 73 56", 5.8, "#D4DFE7"); both((t) => F("M27 46.5L19.5 61L27.5 58.5L35 62.5Z", "#EEF3F6", 0, { t })); B("M30 62C33 70 41 74.5 50 74.7", "#FFFFFF", { w: 3, len: 3 });
    S("M50 19.5C66 13 76 27 63 35C49 43 35 46 39 56C43 66 61 60 64 70C65 74 62 78 57 80", 2.5, "#D9A860", { slant: 0.95, w: 3.8 }); bubbles([[26, 34, 1.5], [29, 28, 1], [76, 40, 1.2], [73, 45, .8]]);
  },
  function bluewater() { // sailfish clearing the water
    F(circ(66, 33, 13), "#FFC24D", 20, { lift: 0.5 }); for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; B(`M${66 + 15.5 * Math.cos(a)} ${33 + 15.5 * Math.sin(a)}L${66 + 20 * Math.cos(a)} ${33 + 20 * Math.sin(a)}`, "#FFC24D", { len: 4.2, w: 5 }); }
    F(sea(70, 2.5, 25, 2), "#1C5E94", 6); foam(70, 2.5, 25, 2); F(sea(78, 2, 22, 4), "#154A78", -5); foam(78, 2, 22, 4);
    const t = "translate(47px,49px) rotate(-36deg) scale(1.16)";
    F("M13 -4.5C12 -17 4 -23 -5 -20C-13 -18 -16 -10 -17 -2C-6 -6.5 4 -6.5 13 -4.5Z", "#2E78D6", 100, { t, w: 3.8, len: 80 }); for (const [a, b] of [[9, 9], [5, 5], [1, 1], [-3, -4], [-7, -9], [-11, -14]]) B(`M${a} -5.5L${b} -19`, "#143C7C", { t, w: 3, len: 3 }); [[3, -12], [-1, -15], [-5, -11], [-9, -14], [7, -13], [-11, -8]].forEach(([x, y]) => N(x, y, 0.7, "#0F2D5E", t));
    F("M-20 0L-32 -12C-28.5 -5 -27.5 -2 -27 0C-27.5 2 -28.5 6 -31 13Z", "#1B4E92", 70, { t }); F("M2 4L-4 11L-5 3.5Z", "#1B4E92", 60, { t }); S("M9 3.5L1 13", 1.3, "#1B4E92", { t, w: 3 });
    F("M33 0.2L16 -2.4C8 -6.5 -6 -7 -22 -1.6V1.6C-6 6.5 8 6.5 16 2Z", "#E6EEF3", 96, { t, len: 90 }); F("M33 0.2L16 -2.4C8 -6.5 -6 -7 -22 -1.6V0.3C-6 -1.5 8 -1 16 0.2Z", "#1F5DAE", 84, { t, len: 90 });
    for (const x of [8, 4, 0, -4, -8, -12]) B(`M${x} -4.2L${x - 0.5} 3`, "#7FC4F0", { t, w: 2.6, len: 1.6, gap: 0.5 }); S("M9 0.5L1 4", 1.7, "#163F78", { t, w: 3, taper: .5 }); N(13.5, -0.9, 1.25, "#FFFFFF", t); N(13.7, -0.9, 0.7, "#0B1420", t); B("M17 1L31 0.3", "#22385A", { t, w: 2.6, len: 4 });
    [[24, 64, 1.3], [29, 61, 1], [20, 58, 1], [36, 65, 1.4], [41, 62, .9], [16, 63, .8], [32, 56, .8]].forEach(([x, y, r]) => N(x, y, r, "#F2FAFC"));
  },
  function deepSea() { // anglerfish and its lamp
    F(circ(71, 31, 14), "#173A66", 20, { lift: 0.2 }); F(circ(71, 31, 9.5), "#2C7FA0", -30, { lift: 0.2 }); F(circ(71, 31, 6), "#8FE6DC", 40, { lift: 0.3 }); F(sea(80, 1.6, 30), "#1B2C4C", 4);
    S("M45 37C44 21 60 15 70 28", 2.3, "#8A659F", { slant: 0.5 }); N(71, 31, 3.6, "#FBFFC2");
    F("M25 53L12 41C15 49 15 58 12 68L26 60Z", "#8A659F", 70); B("M14.5 45L24 54M15 55H24M14.5 64L24 58", "#D3B2E3", { w: 3, len: 3 }); F("M36 40L33 29L40 34L44 27L49 36Z", "#8A659F", 80);
    const body = "M68 49C64 37 50 32 38 38C30 42 26 49 24 56C28 69 42 78 57 74C63 72 67 69 69 66L50 59Z"; F(body, "#5E4076", 25, { len: 34 }); F("M24 56C28 69 42 78 57 74C63 72 67 69 69 66L56 61C48 68 34 66 24 56Z", "#7D5A93", -15);
    F("M68 49L49 58.5L69 66.5C72 60 71 54 68 49Z", "#3A0D22", 80, { lift: 0.3 }); for (const [x, y] of [[53, 56.7], [57.5, 54.5], [62, 52.3], [66, 50.3]]) F(`M${x - 1.9} ${y + 0.6}L${x + 1.9} ${y - 1.2}L${x + 0.6} ${y + 5.2}Z`, "#FFFBE8", 90, { w: 2.8 }); for (const [x, y] of [[55, 61], [59.5, 63], [64, 64.7]]) F(`M${x - 1.9} ${y - 0.7}L${x + 1.9} ${y + 0.9}L${x} ${y - 4.8}Z`, "#FFFBE8", 90, { w: 2.8 });
    N(54, 46, 3.7, "#F5E27A"); N(54.8, 46, 1.9, "#0B1020"); B("M48.5 41.5Q54 39 59.5 42.5", "#2D1B3E", { w: 4, len: 2.4 }); F("M40 58L30 64L33 53Z", "#A57DBD", 30); B("M39 57.5L32 61M39 57L33.5 56", "#5E4076", { w: 2.8, len: 2.6 }); [[37, 47], [42, 51], [33, 50], [44, 43], [47, 69], [38, 66]].forEach(([x, y]) => N(x, y, 1, "#C49EDB")); bubbles([[80, 48, 1.3], [82, 43, .9], [24, 34, 1], [21, 30, .7]]);
  },
  function giantTamer() { // giant grouper on the line
    B(waveLine(24, 1.5, 22), "#3E8C82", { len: 4, gap: 3 }); F(sea(79, 1.8, 33, 1), "#0D3431", 4); both((t) => S("M22 82C20 76 24 73 22 67", 2, "#4FA36B", { t, taper: .4 }));
    F("M31 42L33 30L39 36L43 26.5L49 33L54 26L58.5 33.5L63 30L66 41Z", "#7A5526", 85); B("M35.5 40L34.5 33M43 38L43.5 30M52 37L53.5 29.5M61 39L62.5 33", "#E3BE76", { w: 3, len: 3 }); F("M25 53L10.5 40C14 49 14 58 10.5 69L25 60Z", "#7A5526", 75); B("M13.5 45L23 54M14 55H23M13 65L23 59", "#E3BE76", { w: 3, len: 3 }); F("M42 69L37 78L52 72Z", "#7A5526", 60);
    F("M78 54C72 39 51 32 35 40C29 43 25 50 23 56C32 72 57 76 71 65C75 62 77 58 78 54Z", "#A8823F", 12, { len: 36 }); F("M23 56C32 72 57 76 71 65C75 62 77 58 78 54C64 63 40 64 23 56Z", "#E0C88C", -8);
    [[36, 46, 2.2], [43, 42, 1.8], [44, 50, 2.4], [51, 45, 2], [33, 54, 1.8], [40, 57, 1.5], [57, 41, 1.6], [30, 49, 1.2], [50, 38.5, 1.2], [48, 56, 1.3]].forEach(([x, y, r]) => N(x, y, r, "#5B3F17"));
    B("M58 42C54 50 55 60 60 67", "#5B3F17", { w: 4.4, len: 2.6 }); F("M54 56L41 59L47 68Z", "#D09A3E", 30); B("M53 57L44 60M52.5 58L46 65", "#7A5526", { w: 3, len: 3 }); N(67, 47, 2.7, "#FFF3C4"); N(67.5, 47, 1.5, "#15100A"); S("M78 54.5C73 57.5 69 58.5 65 57.5", 2, "#6E4B1C", { w: 3.4 });
    S("M77 55C86 46 84 29 72 16", 1.4, "#FFF2C0", { slant: .8, w: 3 }); S("M77 52V57.5A3 3 0 0 1 71 57.5", 1.7, "#DDE7EC", { w: 3 }); bubbles([[82, 62, 1.2], [84, 57, .8]]);
  },
  function seaVeteran() { // compass rose on a chart
    B("M12 34H88M10 50H90M12 66H88M34 14V80M50 10V80M66 14V80", "#2B6B62", { len: 3, gap: 2.4, w: 3.6 }); S(circ(50, 48, 21), 4.4, "#D9922B", { cap: false }); B(circ(50, 48, 23.6), "#FFE7AE", { w: 4, len: 2.5 }); B(circ(50, 48, 18.3), "#FFE7AE", { w: 3.6, len: 2 }); for (let i = 0; i < 24; i++) B("M0 -19.5V-22.5", "#5A3408", { t: `translate(50px,48px) rotate(${i * 15}deg)`, w: 3.2, len: 2.8 });
    for (let i = 0; i < 4; i++) { const t = `translate(50px,48px) rotate(${i * 90 + 45}deg)`; F("M0 -16.5L4 -4L0 0Z", "#8C5316", 70, { t }); F("M0 -16.5L-4 -4L0 0Z", "#FFC24D", -70, { t }); }
    for (let i = 0; i < 4; i++) { const t = `translate(50px,48px) rotate(${i * 90}deg)`; F("M0 -28.5L6 -6L0 0Z", i ? "#C2A363" : "#8F1526", 70, { t }); F("M0 -28.5L-6 -6L0 0Z", i ? "#FFF6DC" : "#E8404F", -70, { t }); }
    N(50, 48, 3.4, "#FFC24D"); N(50, 48, 1.5, "#5A3408");
  },
  function oceanLegend() { // crown over the sea
    rays(50, 46, 14, "#1A5A54"); F(sea(68, 2.6, 25, 1), "#1F7F8C", 6); foam(68, 2.6, 25, 1); F(sea(76, 2.4, 22, 3), "#155E6C", -6); foam(76, 2.4, 22, 3);
    F("M29 55L25 39Q50 47 75 39L71 55Z", "#8F1526", 90, { lift: .4 }); const crown = "M27.5 56L21 31L36.5 43.5L50 21.5L63.5 43.5L79 31L72.5 56Q50 61 27.5 56Z"; F(crown, "#FFC24D", 78, { len: 60 }); F("M50 21.5L63.5 43.5L56 57.5L50 58.5Z", "#E09A2C", 100, { clip: crown, lift: .3 }); F("M79 31L72.5 56L65 57.3Z", "#E09A2C", 70, { lift: .3 }); F("M21 31L27.5 56L34 57.2Z", "#FFDF94", 110, { lift: .3 });
    S("M27.5 57.5Q50 63 72.5 57.5", 7, "#D98A22", { cap: false }); B("M27.5 54.3Q50 59.7 72.5 54.3", "#FFF0C2", { w: 4.4, len: 2.4 }); B("M28 61Q50 66.5 72 61", "#FFF0C2", { w: 4.4, len: 2.4 });
    N(50, 60.3, 2.7, "#D7263D"); N(40, 59.7, 2, "#3FB5E8"); N(60, 59.7, 2, "#3FB5E8"); N(32, 58.5, 1.6, "#FFFFFF"); N(68, 58.5, 1.6, "#FFFFFF"); N(50, 20.5, 3.2, "#FFF6E0"); N(21, 30, 2.7, "#FFF6E0"); N(79, 30, 2.7, "#FFF6E0"); F("M50 34L54 42L50 50L46 42Z", "#D7263D", 45); B("M50 34L54 42L50 50L46 42Z", "#FFF0C2", { w: 3, len: 2.4 }); N(33, 49, 1.3, "#FFF0C2"); N(67, 49, 1.3, "#FFF0C2");
  },
  function jiggingMaster() { // trident in a laurel wreath
    rays(50, 52, 16, "#A81F35");
    for (const side of [1, -1]) { S(side > 0 ? "M52 88C70 84 80 68 78 40" : "M48 88C30 84 20 68 22 40", 1.7, "#B87A1E", { w: 3.2 }); [[59, 86, 62], [67, 81.5, 48], [73, 74.5, 30], [77, 66, 16], [79, 56.5, 5], [78.5, 47, -5]].forEach(([x, y, a], i) => { for (const [off, c] of [[-34, "#FFC24D"], [36, "#E09A2C"]]) { const t = `translate(${side > 0 ? x : 100 - x}px,${y}px) rotate(${side * (a + off)}deg) scale(${0.95 - i * 0.03})`; F("M0 1C4.3 -3 4 -9 0 -13C-4 -9 -4.3 -3 0 1Z", c, 25, { t, w: 3.6 }); B("M0 -1V-11", "#8A5410", { t, w: 2.6, len: 2.5 }); } }); F("M0 1C4 -3 3.7 -8 0 -12C-3.7 -8 -4 -3 0 1Z", "#FFDF94", 25, { t: `translate(${side > 0 ? 78 : 22}px,40px) rotate(${side * -8}deg)` }); }
    S("M50 28V90", 4.2, "#F3F6F8"); B("M49 40V88", "#A9BAC6", { w: 2.8, len: 3 }); S("M35.5 33V43C35.5 54 42 58.5 50 58.5C58 58.5 64.5 54 64.5 43V33", 4.2, "#F3F6F8"); F("M50 13L57.5 30L50 27L42.5 30Z", "#FFFFFF", 90); both((t) => F("M35.5 20L42 35.5L35.5 32.5L29 35.5Z", "#FFFFFF", 90, { t }));
    B("M50 16V27M35.5 23V32M64.5 23V32", "#A9BAC6", { w: 3, len: 2.8 }); S("M50 62V74", 6.6, "#1F6FA8", { slant: .15, w: 5 }); B("M47 65L53 64M47 69L53 68M47 73L53 72", "#FFD777", { w: 3.4, len: 6.3 }); N(50, 58.5, 2.9, "#FFC24D");
    F("M42 85L31 99L37 98L39.5 103L49 90Z", "#1F6FA8", 50); F("M58 85L69 99L63 98L60.5 103L51 90Z", "#1F6FA8", -50); F(star(50, 95, 9.5), "#FFF0C2", 20); B(star(50, 95, 9.5), "#D98A22", { w: 3.4, len: 2.6 }); N(50, 95, 1.7, "#D7263D");
  },
];
const METAL = { steel: ["#90A4B4", "#1B4352", "#9BE3EF"], bronze: ["#C97F45", "#4B2A1C", "#FFB074"], silver: ["#DCE5EC", "#1E4A73", "#CFEFFF"], gold: ["#F2B33C", "#12443F", "#FFD777"], master: ["#F2B33C", "#8A1527", "#FFF0C2"] };
const FIELD = { 5: "#20284F", 6: "#17596D", 9: "#0E1C3A" };

/** Daylight from the top left, over everything. */
function light() {
  out.save(); out.globalCompositeOperation = "source-atop"; const g = out.createLinearGradient(120, 40, 680, 940); g.addColorStop(0, "rgba(255,248,230,.13)"); g.addColorStop(.45, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,10,.26)"); out.fillStyle = g; out.fillRect(0, 0, W, H); out.restore();
}

function sew(n) {
  seed = 977 * n + 13; out = canvas(); shieldMask = maskOf(SHIELD);
  const metal = n === 13 ? "master" : ["steel", "bronze", "silver", "gold"][Math.floor((n - 1) / 3)], [edge, field, accent] = METAL[metal], stripes = n === 13 ? 0 : ((n - 1) % 3) + 1;
  cloth(FIELD[n] || field); ART[n - 1]();
  for (let i = 0; i < stripes; i++) { const y = 87.5 + i * 6.4 - (stripes - 1) * 3.2; F(`M36 ${y - 2}L50 ${y + 4}L64 ${y - 2}V${y + 2.4}L50 ${y + 8.4}L36 ${y + 2.4}Z`, accent, 90, { lift: 1.3 }); }
  if (metal === "gold") both((t) => { [[31, 90, -58], [28, 84, -30], [35, 95.5, -75]].forEach(([x, y, a]) => F("M0 1C3 -2 3 -6 0 -9C-3 -6 -3 -2 0 1Z", "#FFC24D", 30, { t: `${t || ""} translate(${x}px,${y}px) rotate(${a}deg)`, w: 3.4 })); });
  // Hand-sewn running stitch just inside the edge, in thick waxed thread.
  const inset = "translate(50px,59.5px) scale(.868,.874) translate(-50px,-59.5px)"; B(SHIELD, "#F5EBD2", { t: inset, w: 8.5, len: 4.7, gap: 2.3, lift: 1.1, wob: 0.32 });
  // Overlocked edge: thick thread wrapped over the cloth, then a cord along its inner side.
  S(SHIELD, 8, edge, { w: 8.6, slant: 0.3, cap: false, lift: 1.7, rough: 0.16, inside: false }); B(SHIELD, edge, { t: "translate(50px,59.5px) scale(.918,.925) translate(-50px,-59.5px)", w: 7, len: 2.1, gap: 0, lift: 0.9 });
  // A few loose ends.
  const x = canvas(), c = rgb(edge); for (const [px, py, a, l] of [[53, 116, 0.9, 5], [90.5, 66, 0.4, 2.6], [9, 42, 2.9, 2.4]]) { x.strokeStyle = shade(c, 0.6); x.lineWidth = 6; const go = () => { x.beginPath(); x.moveTo(px * K, py * K); x.quadraticCurveTo((px + l * 0.7 * Math.cos(a) + 1) * K, (py + l * 0.5 * Math.sin(a) - 1) * K, (px + l * Math.cos(a)) * K, Math.min(119.2, py + l * Math.sin(a)) * K); x.stroke(); }; go(); x.strokeStyle = shade(c, 1.05); x.lineWidth = 3.8; go(); } lay(x, 0.8);
  light();
  return out.canvas;
}
/** A special patch: round, a golden sailfish, and as many edge colours and stars as its level, 1 to 5. */
function sewStars(n) {
  seed = 5005; out = canvas(); const X = 50, Y = 60, edge = circ(X, Y, 43.5); shieldMask = maskOf(edge);
  const colors = ["#EFEFEA", "#FFC21A", "#3B7CFA", "#9458F2", "#E02B45"].slice(0, n);
  cloth("#141A3A"); rays(X, 66, 18, "#1D2752");
  F(sea(79, 2.4, 24, 1), "#1E6E9C", 6); foam(79, 2.4, 24, 1); F(sea(88, 2, 21, 3), "#16527A", -6); foam(88, 2, 21, 3);
  colors.forEach((c, i) => { const off = (i - (n - 1) / 2) * 36, a = (off - 90) * Math.PI / 180, r = off === 0 ? 7.4 : 6.6, t = `translate(${X + 29 * Math.cos(a)}px,${Y + 2 + 29 * Math.sin(a)}px) rotate(${off * 0.45}deg)`; F(star(0, 0, r), c, 35, { t, w: 3.6, lift: 1.3 }); B(star(0, 0, r), i ? "#FFE9A8" : "#D9A93A", { t, w: 2.8, len: 2 }); });
  const t = "translate(45px,70px) rotate(-23deg) scale(.95)";
  F("M13 -4.5C12 -17 4 -23 -5 -20C-13 -18 -16 -10 -17 -2C-6 -6.5 4 -6.5 13 -4.5Z", "#E9A52B", 100, { t, w: 3.6, len: 80 }); for (const [a, b] of [[9, 9], [5, 5], [1, 1], [-3, -4], [-7, -9], [-11, -14]]) B(`M${a} -5.5L${b} -19`, "#8A5410", { t, w: 3, len: 3 });
  F("M-20 0L-32 -12C-28.5 -5 -27.5 -2 -27 0C-27.5 2 -28.5 6 -31 13Z", "#C9822B", 70, { t }); F("M2 4L-4 11L-5 3.5Z", "#C9822B", 60, { t }); S("M9 3.5L1 13", 1.3, "#C9822B", { t, w: 3 });
  F("M33 0.2L16 -2.4C8 -6.5 -6 -7 -22 -1.6V1.6C-6 6.5 8 6.5 16 2Z", "#FFF3D0", 96, { t, len: 90 }); F("M33 0.2L16 -2.4C8 -6.5 -6 -7 -22 -1.6V0.3C-6 -1.5 8 -1 16 0.2Z", "#F2B33C", 84, { t, len: 90 });
  for (const x of [8, 4, 0, -4, -8, -12]) B(`M${x} -4.2L${x - 0.5} 3`, "#A8691A", { t, w: 2.6, len: 1.6, gap: 0.5 }); N(13.5, -0.9, 1.3, "#FFFFFF", t); N(13.7, -0.9, 0.7, "#0B1420", t); B("M17 1L31 0.3", "#8A5410", { t, w: 2.6, len: 4 });
  [[25, 79, 1.3], [30, 75, 1], [20, 75, 1], [36, 80, 1.4], [42, 77, .9], [17, 80, .8]].forEach(([x, y, r]) => N(x, y, r, "#F2FAFC"));
  B(circ(X, Y, 37.4), "#F5EBD2", { w: 8.5, len: 4.7, gap: 2.3, lift: 1.1, wob: 0.3 });
  const part = 360 / n, from = n === 2 ? 90 : -90 - part / 2; // two colours sit left and right
  colors.forEach((c, i) => S(n === 1 ? edge : arc(X, Y, 43.5, from + i * part, from + (i + 1) * part + 0.6), 8, c, { w: 8.6, slant: 0.3, cap: false, lift: 1.7, rough: 0.16, inside: false }));
  B(circ(X, Y, 39.8), "#E9B23C", { w: 7, len: 2.1, gap: 0, lift: 0.9 });
  light(); return out.canvas;
}
function shrink(c, w) { let cur = c; while (cur.width / 2 >= w) { const n = document.createElement("canvas"); n.width = cur.width / 2; n.height = cur.height / 2; n.getContext("2d").drawImage(cur, 0, 0, n.width, n.height); cur = n; } const n = document.createElement("canvas"); n.width = w; n.height = Math.round(w * 1.2); const x = n.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(cur, 0, 0, n.width, n.height); return n; }
/** The ring around a player's picture, one for each metal. */
window.sewRing = (metal) => {
  seed = 4001; out = canvas(); shieldMask = new Uint8Array(W * H).fill(1); const [edge] = METAL[metal], size = 270;
  S(circ(50, 50, 44), 9, edge, { w: 8.6, slant: 0.3, cap: false, lift: 1.2, rough: 0.16 });
  B(circ(50, 50, 44), metal === "master" ? "#C22A3E" : metal === "silver" ? "#2E6FA8" : metal === "gold" ? "#1B6B60" : metal === "bronze" ? "#5A2F18" : "#1F5C70", { w: 8.5, len: 5, gap: 2.9, lift: 1, wob: 0.2 });
  B(circ(50, 50, 39.6), edge, { w: 7, len: 2.1, gap: 0, lift: 0.8 });
  const n = document.createElement("canvas"); n.width = n.height = size; const x = n.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(out.canvas, 0, 0, W, W, 0, 0, size, size);
  return n.toDataURL("image/webp", 0.86);
};
window.sewPatch = (n) => { const c = typeof n === "string" ? sewStars(Number(n.slice(-1))) : sew(n); return { big: shrink(c, 480).toDataURL("image/webp", 0.86), small: shrink(c, 180).toDataURL("image/webp", 0.86) }; };
