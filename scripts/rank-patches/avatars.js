/* The ten player pictures, sewn with the tools in draw.js: 1 to 5 are men, 6 to 10 are women.
   Coordinates are in a 100 x 100 box; the page crops each one to a circle. */
const oval = (x, y, a, b) => `M${x - a} ${y}A${a} ${b} 0 1 1 ${x + a} ${y}A${a} ${b} 0 1 1 ${x - a} ${y}Z`;
const SKIN = { fair: ["#F3CDA6", "#C98B62", "#EFA98C"], tan: ["#DDA473", "#A56A3E", "#D98A66"], brown: ["#BD8152", "#7F4E2B", "#B96A48"], deep: ["#93603C", "#5C3820", "#94523A"] };
const HEAD = "M32 48C32 35 39.5 29.5 50 29.5C60.5 29.5 68 35 68 48C68 61 60.5 73 50 73C39.5 73 32 61 32 48Z";
const VEILED = "M35 49C35 38 42 33 50 33C58 33 65 38 65 49C65 61 59 71.5 50 71.5C41 71.5 35 61 35 49Z";

function shoulders(color, line) {
  F("M10 100C11 85 25 80 39 77H61C75 80 89 85 90 100Z", color, 82, { len: 46 });
  both((t) => B("M27 84C26 89 26 94 26.5 99", line, { t, w: 4, len: 3 }));
}
function collar(color) { both((t) => F("M41 74L50 84L43.5 92L34 79Z", color, 40, { t })); }
function face([skin, dark, blush], { veiled, lady, brow = "#2A1C14", lips = lady ? "#C2434F" : dark, grin, glasses, brows = true } = {}) {
  if (!veiled) { F("M42 66H58V80C54 85 46 85 42 80Z", dark, 90, { lift: 0.5 }); both((t) => { F(circ(31.8, 53, 4.3), skin, 60, { t }); B("M31.6 51.4Q30 53 31.8 55", dark, { t, w: 3, len: 1.8 }); }); }
  F(veiled ? VEILED : HEAD, skin, 8, { len: 46 });
  both((t) => F(oval(39.5, 60.5, 3.4, 2.2), blush, 8, { t, lift: 0.15, w: 3.6 }));
  B("M50.6 53C49 57 48.2 59 51.4 59.4", dark, { w: 3.6, len: 2.4 });
  if (glasses) {
    S("M33 51H67", 1.7, "#0E141A", { cap: false }); both((t) => { F("M34.5 48.5H48V52C48 57 44.5 58.6 41 58.6C37 58.6 34.5 56 34.5 52Z", glasses, 25, { t, lift: 1.3 }); });
    B("M37.5 55L42.5 50M52.5 55L57.5 50", "#DFF6FF", { w: 3.6, len: 3.2 });
  } else {
    both((t) => { N(42, 52.5, 2.7, "#17110D", t); if (lady) B("M38.8 51L36.8 49.4M39.8 49.8L38.6 47.8", "#17110D", { t, w: 3.2, len: 2.4 }); if (brows) S("M37.6 46.8Q41.5 44.4 46 46.4", lady ? 1.3 : 2, brow, { t, w: 3 }); });
    N(41.2, 51.6, 0.75, "#FFFFFF"); N(57.2, 51.6, 0.75, "#FFFFFF");
  }
  if (grin) { F("M42 62.6Q50 65 58 62.6Q56.5 69.6 50 69.6Q43.5 69.6 42 62.6Z", "#FFFDF4", 90, { lift: 0.4 }); B("M42 62.6Q50 65 58 62.6Q56.5 69.6 50 69.6Q43.5 69.6 42 62.6", lips, { w: 3.8, len: 2 }); }
  else { F("M42.8 62.6Q50 65.6 57.2 62.6Q50 71.6 42.8 62.6Z", lips, 90, { w: 3, lift: 0.5 }); B("M43 62.7Q50 65.8 57 62.7", dark, { w: 2.8, len: 2 }); }
}
const shortHair = (c) => F("M31 49C27.5 31 37 21 50 21C63 21 72.5 31 69 49C67.5 42 65 38.5 61 37C53 40 45 39 39 36.5C34.5 39 32.5 43 31 49Z", c, 78, { len: 30 });
const longHair = (c) => { F("M50 19.5C31 19.5 26 34 27 50C27.5 66 25 77 20 86C32 92 68 92 80 86C75 77 72.5 66 73 50C74 34 69 19.5 50 19.5Z", c, 88, { len: 40 }); };
function cap(c, brim, badge) {
  F("M29.5 43C28 25 38 16 50 16C62 16 72 25 70.5 43C59 37 41 37 29.5 43Z", c, 80, { len: 34 });
  B("M50 17V37M39.5 19.5C36.5 26 36 32 36.6 38.6M60.5 19.5C63.5 26 64 32 63.4 38.6", brim, { w: 3.6, len: 2.6 }); N(50, 15.8, 1.8, brim);
  F(circ(50, 29, 5.2), "#F5EBD2", 30, { lift: 0.9 }); F("M55 29C52.5 25.8 49 26 46.6 28.4L44.4 26.4V31.6L46.6 29.6C49 32 52.5 32.2 55 29Z", badge, 90, { w: 3, lift: 0.4 });
  F("M27.5 43.5C37 34.5 63 34.5 72.5 43.5C75.5 47.5 71 49 66.5 46.8C56 42 44 42 33.5 46.8C29 49 24.5 47.5 27.5 43.5Z", brim, 90, { lift: 1.5 }); B("M31 44.6C41 38.6 59 38.6 69 44.6", "#F5EBD2", { w: 3, len: 2.2, gap: 1.2 });
}
function bucket(c, band) {
  F("M33 37C32.5 21 39 15.5 50 15.5C61 15.5 67.5 21 67 37Z", c, 85, { len: 30 }); S("M33 35.4Q50 39.6 67 35.4", 4.4, band, { cap: false });
  F("M33 37.5Q50 42 67 37.5C73 40 79 44.5 81 50C66 43 34 43 19 50C21 44.5 27 40 33 37.5Z", c, 80, { lift: 1.6 }); B("M23 47.4C38 40.8 62 40.8 77 47.4M28 43.6C40 39.6 60 39.6 72 43.6", band, { w: 3.2, len: 2.4, gap: 0.8 });
}
function straw(band) {
  F("M34 36C33.5 20 40 14.5 50 14.5C60 14.5 66.5 20 66 36Z", "#E8C478", 12, { len: 12 }); F("M12.5 42C22 32.5 78 32.5 87.5 42C74 46.8 62 42.6 50 42.6C38 42.6 26 46.8 12.5 42Z", "#EFCF88", 4, { len: 12, lift: 1.7 });
  S("M33.8 34.6Q50 38.6 66.2 34.6", 4.8, band, { cap: false }); B("M37 24Q50 27 63 24M36 29Q50 32 64 29M18 41C30 36.6 40 39.6 50 39.6C60 39.6 70 36.6 82 41", "#B98A3C", { w: 3, len: 2.2, gap: 0.7 });
}
function captain() {
  F("M25.5 29C25.5 18 38 12.5 50 12.5C62 12.5 74.5 18 74.5 29C73 34.5 69.5 36 68 37.5H32C30.5 36 27 34.5 25.5 29Z", "#F7F5EC", 85, { len: 34 }); B("M29 31C38 26.5 62 26.5 71 31", "#B9C0C6", { w: 3.2, len: 2.8 });
  F("M31.6 35Q50 30.6 68.4 35V42.6Q50 38 31.6 42.6Z", "#18294B", 90); F("M31.6 42.4Q50 37.6 68.4 42.4Q68 48.4 50 46.8Q32 48.4 31.6 42.4Z", "#10151C", 85, { lift: 1.5 }); B("M32.5 41.4Q50 36.8 67.5 41.4", "#FFC24D", { w: 4.4, len: 2 });
  S("M50 24.6V34.4", 1.7, "#FFC24D", { w: 3 }); S("M45 30.2Q45.8 35 50 35Q54.2 35 55 30.2", 1.7, "#FFC24D", { w: 3 }); S("M47.4 26.8H52.6", 1.4, "#FFC24D", { w: 3 }); N(50, 23.6, 1.6, "#FFC24D");
}
function tudung(c, line) {
  F("M50 17.5C31 17.5 24.5 31 25 48C25.4 62 23 73 15 83C28 98 72 98 85 83C77 73 74.6 62 75 48C75.5 31 69 17.5 50 17.5Z", c, 78, { len: 38 });
  return () => { B(VEILED, line, { w: 4.4, len: 2.6 }); B("M29 44C28.6 60 32 70 42 76.6M71 44C71.4 60 68 70 58 76.6M27 80C38 88.6 56 90 73 79M33 74.6C42 82 56 82.6 67 75", line, { w: 3.6, len: 3, gap: 0.6 }); };
}

const AVATARS = [
  ["#17596D", "#20708A", "#D7323F", () => { // red cap and sunglasses
    shoulders("#F2EFE4", "#B9B29C"); collar("#D7323F"); face(SKIN.tan, { grin: true, glasses: "#1C3E57" }); both((t) => F("M31.6 47L32 57L35.4 50.4V44Z", "#2A1C14", 85, { t, w: 3.4 })); cap("#D7323F", "#8F1526", "#1F5C70");
  }],
  ["#A5562A", "#BC6A36", "#E8B04A", () => { // bucket hat and a full beard
    shoulders("#5E7043", "#3A4828"); B("M24 90H36V99M64 99V90H76", "#C8CFA4", { w: 3.6, len: 2.8 }); face(SKIN.brown, { brows: false });
    F("M32 53C32.6 66 39 78 50 78C61 78 67.4 66 68 53C65 60 61 61.4 57 60.6C52 59.2 48 59.2 43 60.6C39 61.4 35 60 32 53Z", "#2A1C14", 82, { len: 16 }); S("M44.4 65.2Q50 69 55.6 65.2", 2.2, "#D98A66", { w: 3 }); bucket("#CDB98A", "#6E5B34");
  }],
  ["#1F4468", "#2A5A86", "#F2B33C", () => { // the old captain
    shoulders("#18294B", "#3A5488"); F("M42 78L50 90L58 78Z", "#F7F5EC", 90); collar("#223A68"); for (const y of [92, 97.5]) { N(46, y, 1.2, "#FFC24D"); N(54, y, 1.2, "#FFC24D"); } face(SKIN.fair, { brow: "#D8DCDF" });
    F("M32 54C31.6 68 39 82 50 82C61 82 68.4 68 68 54C65 61 61 62.6 57 61.4C52 59.6 48 59.6 43 61.4C39 62.6 35 61 32 54Z", "#E3E6E6", 84, { len: 16 }); both((t) => S("M50 61.6C46 60 42.6 61.6 39.6 65", 3.4, "#FFFFFF", { t, w: 3.4 })); S("M46 67.4Q50 69.8 54 67.4", 1.8, "#C06A5A", { w: 3 }); captain();
  }],
  ["#1A2148", "#262F63", "#58C7D8", () => { // night angler with a headlamp
    shoulders("#F3B62B", "#B07A12"); collar("#FFD15C"); B("M50 86V99", "#7A5310", { w: 5, len: 2 }); face(SKIN.deep, { grin: true, lips: "#5C3820" }); shortHair("#1B1614");
    S("M31.6 41.6Q50 34.6 68.4 41.6", 4.8, "#D7323F", { cap: false, lift: 1.2 }); F(circ(50, 36.6, 6.4), "#C9D5DD", 20, { lift: 1.4 }); F(circ(50, 36.6, 4.4), "#FFF7B8", 70); S(circ(50, 36.6, 5.6), 1.4, "#7E919E", { cap: false, w: 3 });
  }],
  ["#1E5A46", "#2A7259", "#8FD37A", () => { // straw hat, moustache and a neck buff
    shoulders("#3FA3C4", "#1F6A86"); face(SKIN.tan, { brows: false }); F("M39 71.5Q50 79 61 71.5L64 83Q50 91.5 36 83Z", "#F2583E", 8); B("M38 76.6Q50 84 62 76.6M37 81Q50 88.6 63 81", "#FFD0B8", { w: 3.6, len: 2.6, gap: 0.7 });
    both((t) => { F("M31.6 47L31.8 58L35.6 51V44Z", "#3A2415", 85, { t, w: 3.4 }); S("M50 61.4C46.4 60 43 61 39.8 63.4", 3, "#3A2415", { t, w: 3.4 }); }); straw("#1F6A86");
  }],
  ["#B4513F", "#CB6550", "#2FA7A0", () => { // teal tudung
    shoulders("#F2EFE4", "#B9B29C"); const trim = tudung("#1F8F8C", "#8FE0D6"); face(SKIN.tan, { veiled: true, lady: true }); trim(); N(67, 73, 2.4, "#FFC24D"); N(67, 73, 1.1, "#FFF6E0");
  }],
  ["#1F3F78", "#2C5499", "#F08CAB", () => { // pink cap and a ponytail
    F("M64 36C79 35 87 47 84 60C82 69 84 76 78 87C71 84 67 76 69 66C71 56 70 50 62 46Z", "#4A2A18", 80, { len: 26 }); B("M70 41C78 46 79 56 76.5 65C75 71 76 77 76 82M68 44C74 50 74.6 58 72.6 67", "#8A5633", { w: 3.2, len: 3 }); shoulders("#F5F1E6", "#C4BCA4"); collar("#F08CAB"); face(SKIN.fair, { lady: true, grin: true, brows: false, lips: "#D0485A" });
    both((t) => F("M31 44C30 52 30.6 57 33 61C34.6 56 35.4 50 37.6 45Z", "#4A2A18", 85, { t, w: 3.6 })); cap("#F08CAB", "#C24E77", "#2C5499");
  }],
  ["#C98A22", "#DB9E38", "#7A2E5C", () => { // long black hair, headband and sunglasses
    longHair("#1D1715"); shoulders("#D7323F", "#8F1526"); both((t) => F("M27 56C26 68 24 78 20 88C27 92 34 90 37 85C33 76 32 66 32 56Z", "#1D1715", 86, { t, len: 30 })); face(SKIN.deep, { lady: true, glasses: "#5A2350", lips: "#E0566A" });
    F("M31 49C27.5 31 37 20 50 20C63 20 72.5 31 69 49C67 42 62 36.6 55 33.6C48 39.6 38 40 31 49Z", "#1D1715", 70, { len: 30 }); S("M30.8 37.6C37 26.6 63 26.6 69.2 37.6", 4.6, "#2FB5B0", { cap: false }); both((t) => N(31, 60.6, 1.5, "#FFC24D", t));
  }],
  ["#1D6A70", "#29838A", "#C79BE8", () => { // short bob, sun visor and a life vest
    F("M50 18C31 18 25 32 25.5 47C25.6 58 25 66 28 74C34 78 40 77 44 74H56C60 77 66 78 72 74C75 66 74.4 58 74.5 47C75 32 69 18 50 18Z", "#231A18", 86, { len: 34 });
    shoulders("#F5F1E6", "#C4BCA4"); both((t) => { F("M38 78L46 87V100H20C20 92 22 86 27 82Z", "#F2702E", 84, { t }); S("M21.6 92.4H46", 2.6, "#F7E27A", { t, w: 3.4, cap: false }); }); B("M50 86V99", "#B9B29C", { w: 4, len: 2 });
    face(SKIN.brown, { lady: true, grin: true, brows: false, lips: "#B23A48" });
    both((t) => F("M32 38C28 48 28 62 30 73C34.6 73 37 69 36.4 63C34.6 56 35.4 49 39 43Z", "#231A18", 86, { t, len: 30 })); F("M30.5 43C29 28 38 19.5 50 19.5C62 19.5 71 28 69.5 43C60 37 40 37 30.5 43Z", "#231A18", 74, { len: 30 }); B("M50 20.5C47 25 45.4 30 45 35M40 23C36.6 27.6 35 32 34.6 37M60 23C63.4 27.6 65 32 65.4 37", "#5A4640", { w: 3, len: 3 });
    F("M29.6 36.4Q50 28.6 70.4 36.4L70.6 43.6Q50 36.4 29.4 43.6Z", "#FF7F66", 88, { lift: 1.2 }); B("M31 38Q50 30.8 69 38", "#FFF0E4", { w: 3.4, len: 2.4, gap: 1 });
    F("M28 43.6C38 35.6 62 35.6 72 43.6C75.4 48 70.6 49.4 66 47.2C56 42.6 44 42.6 34 47.2C29.4 49.4 24.6 48 28 43.6Z", "#E8553F", 90, { lift: 1.5 }); B("M31.4 45C41 39.4 59 39.4 68.6 45", "#FFD9CC", { w: 3, len: 2.2, gap: 1.2 });
  }],
  ["#54307E", "#69409A", "#F2C14E", () => { // bucket hat and two braids
    shoulders("#2F9E77", "#1B6148"); collar("#F5EBD2"); face(SKIN.fair, { lady: true, brows: false, lips: "#C8505A" }); for (const [x, y] of [[37.6, 58], [40.6, 57.2], [39.2, 60], [62.4, 58], [59.4, 57.2], [60.8, 60]]) N(x, y, 0.55, "#B56F45");
    both((t) => { F("M31 43C29.4 52 30 58 32 62C34.6 57 35.6 50 38.6 44.6Z", "#A5532A", 85, { t, w: 3.6 }); for (let i = 0; i < 5; i++) { const y = 62 + i * 5, x = 29.4 - i * 0.6; for (const [side, c] of [[1, "#A5532A"], [-1, "#B8622F"]]) F(oval(0, 0, 4.4, 2.9), c, 0, { t: `${t || ""} translate(${x + side * 2}px,${y}px) rotate(${side * -38}deg)`, w: 3 }); } F("M24 87H30L31.4 95H22.6Z", "#A5532A", 90, { t, w: 3.2 }); S("M23.6 86.6H30.4", 3, "#F2C14E", { t, w: 3.4 }); }); bucket("#F2C14E", "#A8691A");
  }],
];
window.sewAvatar = (n) => {
  seed = 9100 + n; out = canvas(); const [field, ray, edge, art] = AVATARS[n - 1], rim = circ(50, 50, 46.4), size = 240;
  shieldMask = maskOf(rim); cloth(field); rays(50, 54, 14, ray); art();
  B(circ(50, 50, 42), "#F5EBD2", { w: 6.5, len: 4, gap: 2.2, lift: 0.9, wob: 0.2 }); S(rim, 5.6, edge, { w: 7.6, slant: 0.3, cap: false, lift: 1.2, rough: 0.14, inside: false }); light();
  const c = document.createElement("canvas"); c.width = c.height = size; const x = c.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(out.canvas, 4, 4, W - 8, W - 8, 0, 0, size, size);
  return c.toDataURL("image/webp", 0.88);
};
