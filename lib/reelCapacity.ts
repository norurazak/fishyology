// Spool volume from a factsheet's line-capacity text, so sizes compare across brands that number them
// differently. Every "line-metres" pair is turned into metres × diameter² (mm²·m), using typical diameters:
//   PE number (Japanese standard)  PE1 = 0.165mm, diameter grows with √PE
//   Japanese nylon "No.n"          No.1 = 0.165mm, same scale
//   braid by pound test            d ≈ 0.052·√lb mm (10lb 0.16, 20lb 0.23, 30lb 0.28, 50lb 0.37, 65lb 0.42)
//   mono by pound test             d ≈ 0.087·√lb mm (4lb 0.17, 8lb 0.25, 12lb 0.30, 20lb 0.39, 30lb 0.48)
//   diameter in mm                 as given
// A spool's figures for different lines should give about the same volume; the median is used.

export type LineKind = "braid" | "mono";

function pairVolumes(text: string, kind: LineKind): number[] {
  const out: number[] = [];
  for (const part of text.split(/·|,|\/(?=\s*\d)/)) {
    const m = part.trim().match(/^(PE|No\.?)?\s*([\d.]+)\s*(lb|mm|号)?\s*[-–~]\s*([\d.]+)\s*m\b/i);
    if (!m) continue;
    const [, prefix, numText, unit, metresText] = m;
    const n = parseFloat(numText);
    const metres = parseFloat(metresText);
    if (!n || !metres) continue;
    let d: number;
    if (unit?.toLowerCase() === "mm") d = n;
    else if (prefix || unit === "号") d = 0.165 * Math.sqrt(n);
    else if (unit?.toLowerCase() === "lb") d = (kind === "braid" ? 0.052 : 0.087) * Math.sqrt(n);
    else continue;
    out.push(metres * d * d);
  }
  return out;
}

/** Spool volume of one metre of PE1 braid (0.165mm), to express a volume as metres of PE1. */
export const PE1_VOLUME = 0.165 * 0.165;

/** Median spool volume (mm²·m) from a model's braid and mono capacity text, or null with no usable figure. */
export function spoolVolume(m: { pe: string; powerPro: string; nylon: string; fluoro: string }): number | null {
  const v = [...pairVolumes(m.pe, "braid"), ...pairVolumes(m.powerPro, "braid"), ...pairVolumes(m.nylon, "mono"), ...pairVolumes(m.fluoro, "mono")];
  if (v.length === 0) return null;
  v.sort((a, b) => a - b);
  const mid = Math.floor(v.length / 2);
  return v.length % 2 ? v[mid] : (v[mid - 1] + v[mid]) / 2;
}
