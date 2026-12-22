// Reads the Daiwa factsheet CSV (Daiwa Japan rows in Japanese plus daiwa.my rows in English) and
// turns each row into the Shimano column layout, so the shared loader can group it into series.
// The CSV stays exactly as supplied; every translation and clean-up lives here.

import { readPrices, readRows, seriesFromRows, type Row } from "@/lib/reelFactsheet";
import type { FactsheetSeries } from "@/lib/reelFactsheetTypes";

interface SeriesConfig {
  /** English series name, with its model year. */
  name: string;
  /** Category override, in the loader's English vocabulary ("Entry / General"). */
  category?: string;
  /** A word to drop from the start of each model code when it only repeats the series name ("AIR"). */
  drop?: string;
  /** Prefix for model codes that lose it ("750" → "MR750"). */
  prefix?: string;
  /** Place this series straight after another one in lineup order (by English name). */
  after?: string;
}

const ENTRY = "Entry / General";

/** Factsheet Series value → English series. daiwa.my series that duplicate a Japanese one share its name. */
const SERIES: Record<string, SeriesConfig> = {
  EXIST: { name: "27 EXIST" },
  "セルテート HD": { name: "26 CERTATE HD" },
  エアリティ: { name: "23 AIRITY" },
  "エアリティ ST": { name: "23 AIRITY ST", drop: "ST" },
  セルテート: { name: "24 CERTATE" },
  "エメラルダス AIR": { name: "25 EMERALDAS AIR", drop: "AIR" },
  ルビアス: { name: "24 LUVIAS" },
  プレッソ: { name: "21 PRESSO" },
  "ルビアス ST": { name: "24 LUVIAS ST", drop: "ST" },
  "エメラルダス RX": { name: "23 EMERALDAS RX", drop: "RX" },
  カルディア: { name: "25 CALDIA" },
  月下美人: { name: "23 GEKKABIJIN" },
  タトゥーラ: { name: "23 TATULA" },
  レグザ: { name: "23 LEXA" },
  シーパラダイス: { name: "SEA PARADISE" },
  フリームス: { name: "26 FREAMS" },
  イプリミ: { name: "25 IPRIMI" },
  "エメラルダス X": { name: "24 EMERALDAS X", drop: "X" },
  "アオリマチックBR LT": { name: "26 AORIMATIC BR LT" },
  "月下美人 X": { name: "24 GEKKABIJIN X" },
  レガリス: { name: "23 LEGALIS LT", category: ENTRY },
  レブロス: { name: "24 REVROS", category: ENTRY },
  "アオリトライアル BR": { name: "23 AORI TRIAL BR" },
  クレスト: { name: "20 CREST", category: ENTRY },
  "MR 750 / 1000": { name: "19 MR", category: ENTRY, prefix: "MR" },
  ジョイナス: { name: "16 JOINUS", category: ENTRY },
  "リーガル PE付": { name: "16 REGAL PE", category: ENTRY },
  ワールドスピン: { name: "17 WORLD SPIN", category: ENTRY },
  ソルティガ: { name: "25 SALTIGA" },
  "ソルティガ 4000/5000/6000": { name: "23 SALTIGA" },
  "セルテート SW 8000 / 10000 / 14000 / 18000 / 20000": { name: "26 CERTATE SW", drop: "SW" },
  "セルテート SW 4000/5000/6000": { name: "24 CERTATE SW", drop: "SW" },
  "カルディア SW": { name: "22 CALDIA SW", drop: "SW" },
  "BG SW": { name: "26 BG SW", drop: "SW" },
  "ブラスト LT": { name: "18 BLAST LT" },
  トーナメントサーフ45: { name: "26 TOURNAMENT SURF 45" },
  "サーフ ベーシア 45": { name: "21 SURF BASIA 45" },
  "キャスティズム 25": { name: "19 CASTIZM 25" },
  "ロングビーム 35": { name: "LONG BEAM 35" },
  パワーサーフQD: { name: "15 POWER SURF QD" },
  "パワーサーフ SS QD": { name: "18 POWER SURF SS QD" },
  "プロカーゴ SS 遠投": { name: "18 PROCARGO SS ENTO" },
  ウインドキャスト: { name: "17 WINDCAST" },
  "ウインドサーフ 35": { name: "17 WINDSURF 35" },
  クロスキャスト: { name: "17 CROSSCAST" },
  ファインサーフ35: { name: "17 FINE SURF 35" },
  タマンモンスター: { name: "TAMAN MONSTER" },
  "トーナメント ISO LBD": { name: "26 TOURNAMENT ISO LBD", drop: "ISO" },
  "モアザン-LBD": { name: "17 MORETHAN LBD" },
  尾長モンスター: { name: "18 ONAGA MONSTER" },
  銀狼LBQD: { name: "25 GINRO LBQD" },
  "インパルト LBD": { name: "24 IMPULT LBD" },
  ラグザス: { name: "23 LAXUS" },
  "バトルゲーム LBQD": { name: "19 BATTLE GAME LBQD" },
  シグナス: { name: "23 CYGNUS" },
  // daiwa.my
  "23 LEGALIS LT": { name: "23 LEGALIS LT", category: ENTRY },
  "23 EXCELER LT": { name: "23 EXCELER LT", category: ENTRY, after: "24 REVROS" },
  "24 LUVIAS": { name: "24 LUVIAS" },
  "23 TATULA QD": { name: "23 TATULA" },
  "23 BG SW": { name: "23 BG SW", after: "26 BG SW" },
  "23 AIRITY": { name: "23 AIRITY" },
  "23 SALTIGA (G) 4000-6000": { name: "23 SALTIGA" },
  "22 EXIST": { name: "22 EXIST", after: "27 EXIST" },
  "21/22 CERTATE SW (G)": { name: "21/22 CERTATE SW (G)", after: "24 CERTATE SW" },
  "22 SALAMANDURA LT": { name: "22 SALAMANDURA LT", after: "24 LUVIAS ST" },
  "20 SALTIGA (G)": { name: "20 SALTIGA (G)", after: "23 SALTIGA" },
  "21 CALDIA": { name: "21 CALDIA", after: "25 CALDIA" },
};

/** Daiwa Japan categories → the loader's English categories (which set the use filters and groups). */
function categoryOf(raw: string): string {
  if (raw.includes("レバーブレーキ")) {
    if (raw.includes("磯")) return "Lever-Brake Iso";
    if (raw.includes("ヤエン")) return "Lever-Brake Light / Yaen";
    return "Lever-Brake Light / Seabass";
  }
  const jp: Record<string, string> = {
    小型汎用: "General",
    エギング専用: "Eging",
    トラウト専用: "Trout",
    ライトSWルアー専用: "Light Salt",
    バス専用: "Bass",
    その他: "Bait",
    "泳がせ・ヤエン専用": "Yaen / Squid",
    大型SWルアー専用: "Large SW",
    "投げ（サーフ）専用": "Surf",
    磯遠投: "Surf / Iso",
  };
  if (jp[raw]) return jp[raw];
  if (/Saltwater\/SW/.test(raw)) return "Large SW";
  if (/Freshwater Only/.test(raw)) return "Bass";
  return "General";
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "NEW (2027.02発売)" → "Feb 2027" (upcoming); 2026 launches → "NEW 2026"; everything else "Active". */
function statusOf(raw: string): string {
  const future = raw.match(/(20(?:2[7-9]|3\d))\.(\d{2})/);
  if (future) return `${MONTHS[parseInt(future[2], 10) - 1]} ${future[1]}`;
  if (/^NEW|^2026/.test(raw)) return "NEW 2026";
  return "Active";
}

/** Japanese words left in model codes. */
const MODEL_WORDS: [RegExp, string][] = [
  [/細糸|ホソイト/, "Fine line"],
  [/太糸|フトイト/, "Thick line"],
  [/競技/, "Kyogi "],
  [/QD(\d+)号/, "QD No.$1"],
  [/(\d+)号用?/, "No.$1"],
  [/\s*PEツキ/, ""],
  [/遠投/, ""],
];

/** "27EXIST ST SF1000S-P" → "ST SF1000S-P"; "23 LEGALIS LT1000D-XH(U)" → "LT1000D-XH(U)". */
function modelCode(raw: string, cfg: SeriesConfig, fromMy: boolean): string {
  let m = raw.trim();
  if (fromMy) {
    m = m
      .replace(/^\d{2}\s+/, "")
      .replace(/^(LEGALIS|EXCELER|LUVIAS|TATULA|BG SW|AIRITY|EXIST|CERTATE SW|SALAMANDURA AIR|SALTIGA|CALDIA)\s*/, "")
      .replace(/\bLT (\d)/, "LT$1");
    // "(G) LT2000D-P" → "LT2000D-P (G)": the international (global) version marker reads after the code.
    if (m.startsWith("(G) ")) m = `${m.slice(4)} (G)`;
    return m;
  }
  const [first, ...rest] = m.split(/\s+/);
  const isPrefix = /[^\x00-\x7F]/.test(first) || /^\d{2}[A-Z]/.test(first);
  if (isPrefix) {
    const tail = first.replace(/^\d{2}/, "").replace(/[^\x00-\x7F]+/g, " ").trim().split(" ").pop() ?? "";
    // A variant written onto the series word ("17ワールドスピンCF", "21サーフベーシア45QD") stays with the code.
    const variant = /^(CF|QD)$/.test(tail) || /\dQD$/.test(tail) ? tail.replace(/^\d+/, "") : "";
    m = [variant, ...rest].filter(Boolean).join(" ");
    if (!m) m = /^[A-Z]{2,}$/.test(tail) ? tail : "Standard";
  }
  for (const [re, to] of MODEL_WORDS) m = m.replace(re, to).trim();
  if (cfg.drop && m.startsWith(`${cfg.drop} `)) m = m.slice(cfg.drop.length + 1);
  if (cfg.drop === "SW") m = m.replace(/^SW(?=\d)/, "");
  if (cfg.prefix && /^\d/.test(m)) m = `${cfg.prefix}${m}`;
  return m;
}

/** "1.5~150, 2~100(#) / 6~150, 8~100(lb)" → "No.1.5-150m · No.2-100m · 6lb-150m · 8lb-100m". */
function lineText(raw: string, kind: "mono" | "pe"): string {
  const v = raw.trim();
  if (!v || v === "-" || v === "N/A") return "";
  return v
    .replace(/(\d)m(?=[\s,(\]/]|$)/g, "$1")
    .split(/\s+\/\s+/)
    .flatMap((group) => {
      const unit = group.match(/\((lb|#|Fl)\)\s*$/)?.[1] ?? (kind === "pe" ? "PE" : "#");
      return group
        .replace(/\((lb|#|Fl)\)\s*$/, "")
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean)
        .map((item) => {
          const spare = /^\[.*\]$/.test(item);
          const [size, metres] = item.replace(/^\[|\]$/g, "").split("~");
          const text =
            metres == null
              ? size
              : unit === "lb"
                ? `${size}lb-${metres}m`
                : unit === "Fl"
                  ? `${size}lb fluoro-${metres}m`
                  : unit === "PE" || kind === "pe"
                    ? `PE${size}-${metres}m`
                    : `No.${size}-${metres}m`;
          return spare ? `[${text}]` : text;
        });
    })
    .join(" · ");
}

/** Japanese material and tech terms → English, longest first. */
const TERMS: [string, string][] = [
  ["フルメタルAL製Monocoque", "full-metal aluminium Monocoque"],
  ["1部品Monocoque", "one-piece Monocoque"],
  ["オイルBB(マグシールド非搭載)", "Oil-lubricated bearings (no Magsealed)"],
  ["超々ジュラルミン", "Super Duralumin "],
  ["G1ジュラルミン", "G1 Duralumin"],
  ["ボディ+ボディカバー", "body + body cover"],
  ["ボディ+カバー", "body + cover"],
  ["亜鉛ダイカスト", "Zinc die-cast"],
  ["亜鉛ギア", "Zinc gear"],
  ["アルミマシンカット", "Aluminium machine-cut"],
  ["マシンカットデジギア", "Machine-cut Digigear"],
  ["マシンカット", "Machine-cut"],
  ["薄肉アルミ", "Thin-wall aluminium spool"],
  ["アルミスプール", "Aluminium spool"],
  ["アルミギア", "Aluminium gear"],
  ["フルアルミ", "Full aluminium"],
  ["アルミ", "Aluminium"],
  ["マグネシウム", "Magnesium"],
  ["樹脂", "Resin"],
  ["防水パッキン", "Waterproof gaskets"],
  ["2°LCスプール", "2° LC spool"],
  ["QDモデルはQuickDrag", "QuickDrag on QD models"],
  ["QDモデル", "QD models"],
  ["ノーマルノブ付属", "standard knob included"],
  ["クロスラップ", "Cross Wrap"],
  ["ワンウェイオシレーション", "One-way oscillation"],
  ["ATD Tough一部", "ATD Tough on some sizes"],
  ["5000番はATD Tough", "ATD Tough on 5000"],
  ["3000以上ATD Tough", "ATD Tough on 3000 and up"],
  ["3000LBD・3000XH-LBDはATD Tough", "ATD Tough on 3000LBD and 3000XH-LBD"],
  ["HDはAL", "aluminium on HD"],
  ["STはHydroDry", "HydroDry on ST"],
  ["3箇所", "3 points"],
];

/** Shouty daiwa.my words ("TOUGH DIGIGEAR") in title case; acronyms stay as they are. */
const KEEP_CAPS = new Set(["ZAION", "ATD", "MQ", "ABS", "LC", "AL", "DS4", "CRBB", "DLC", "LT", "QD", "MC", "SW", "G1", "BB", "UTD", "DRD", "LBD", "LBQD", "BITURBO"]);

function english(text: string): string {
  let t = text;
  for (const [jp, en] of TERMS) t = t.split(jp).join(en);
  return t
    .replace(/\bMg\b/g, "Magnesium")
    .replace(/\bAL\b/g, "Aluminium")
    .replace(/Alumin(?:um|ium)/gi, (w) => (w[0] === "A" ? "Aluminium" : "aluminium"))
    .replace(/;/g, ",")
    .replace(/~/g, "–")
    .replace(/(\S)\(/g, "$1 (")
    .replace(/\b[A-Z][A-Z-]{2,}\b/g, (w) => (KEEP_CAPS.has(w) || KEEP_CAPS.has(w.split("-")[0]) ? w : w[0] + w.slice(1).toLowerCase().replace(/-l$/, "-L")))
    .replace(/\s{2,}/g, " ")
    .trim();
}

/** Splits on a separator that is not inside brackets. */
function splitTop(text: string, sep: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let cur = "";
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === "(") depth++;
    if (c === ")") depth--;
    if (depth === 0 && text.startsWith(sep, i)) {
      out.push(cur);
      cur = "";
      i += sep.length - 1;
    } else cur += c;
  }
  out.push(cur);
  return out.map((s) => s.trim()).filter(Boolean);
}

/** The one materials column → body, rotor, sealing and the rest of the tech list. */
function materials(raw: string, fromMy: boolean) {
  const parts = splitTop(raw, fromMy ? "," : " / ").map(english);
  let body = "";
  let rotor = "";
  const seal: string[] = [];
  const tech: string[] = [];
  for (const p of parts) {
    const shared = p.match(/^(.*?)\s*\(body & rotor\)$/i);
    const both = p.match(/^(.*?\b(?:body|monocoque)\b.*?)\s+&\s+(.*rotor.*)$/i);
    if (/magseal|hydrodry|gasket|oil-lubricated/i.test(p)) seal.push(p);
    else if (shared && !body) body = rotor = shared[1];
    else if (both && !body) {
      body = both[1];
      // "DS4 Body & Rotor (body + cover)": the rotor is the body's material.
      rotor = /^(air)?rotor/i.test(both[2]) ? `${both[1].replace(/\s*body.*$/i, "")} ${both[2].replace(/\s*\(body \+ cover\)/, "")}` : both[2];
    } else if (/\b(body|monocoque|mq)\b/i.test(p) && !/stopperless/i.test(p) && !body) body = p;
    else if (/rotor/i.test(p) && !rotor) rotor = p;
    // A bare material first in the list is the body ("ZAION V / Airdrive Design / ...").
    else if (!body && tech.length === 0 && /^(ZAION|Magnesium|Aluminium|DS4)\b/.test(p) && p.split(" ").length <= 3) body = p;
    else if (p !== "LT") tech.push(p);
  }
  // No rotor named: the front-unit design stands in for it ("Airdrive Design", "Powerdrive Design").
  if (!rotor) {
    const i = tech.findIndex((t) => /^(Airdrive|Powerdrive) Design$/i.test(t));
    if (i >= 0) rotor = tech.splice(i, 1)[0];
  }
  return { body, rotor, water: seal.join(", ") || "None listed", tech: tech.join("; ") };
}

/** Daiwa rows in the Shimano column layout, duplicates merged and series in lineup order. */
function normalise(rows: Row[]): Row[] {
  const out: Row[] = [];
  for (const r of rows) {
    const cfg = SERIES[r.Series];
    if (!cfg) throw new Error(`Daiwa factsheet: no English name for series "${r.Series}"`);
    if (/^No spec/i.test(r.Model)) continue;
    const fromMy = r.Market_Availability.startsWith("MY");
    const hasJdm = r.Market_Availability.includes("JDM");
    const hasMy = r.Market_Availability.includes("MY");
    const mat = materials(r.Body_Rotor_Gear_Materials, fromMy);
    const price = r.JDM_MSRP_JPY.replace(/,/g, "");
    out.push({
      Market_Availability: `${hasJdm && hasMy ? "JDM & MY" : hasMy ? "MY" : "JDM Only"} (${statusOf(r["2026_Status"])})`,
      Category: cfg.category ?? categoryOf(r.Category),
      Series: cfg.name,
      Model: modelCode(r.Model, cfg, fromMy),
      Gear_Ratio: r.Gear_Ratio,
      Practical_Drag_kg: "",
      // "15(実用耐力)" is the usable drag on surf reels; "8(最大ブレーキ力14)" is drag 8 with a 14kg lever brake.
      Max_Drag_kg: r.Max_Drag_kg.match(/^\d+(\.\d+)?/)?.[0] ?? "",
      Weight_g: r.Weight_g,
      Spool_Dia_mm: "",
      Spool_Stroke_mm: "",
      Nylon_Line: lineText(r.Nylon_Fluoro_Line, "mono"),
      Fluoro_Line: "",
      PE_Braided: lineText(r.PE_Braided, "pe"),
      Max_Retrieve_cm: r.Retrieve_cm,
      Handle_mm: r.Handle_mm,
      Bearings_BB_RB: r.Bearings_BB_RB === "N/A" ? "" : r.Bearings_BB_RB,
      Body_Material: mat.body,
      Rotor_Material: mat.rotor,
      Gear_Drag_Tech: mat.tech,
      Waterproofing: mat.water,
      // daiwa.my sometimes gives its own code and the JAN together ("00061091 / JAN 4550…"); keep the first.
      JDM_Code: r.JAN_or_Code === "N/A" ? "" : r.JAN_or_Code.split(" / ")[0],
      JDM_MSRP_JPY: /^\d+$/.test(price) ? price : r.JDM_MSRP_JPY === "オープン価格" ? "Open price" : "",
      Malaysia_Est_Retail_RM: /RM\s?\d/.test(r.Malaysia_Est_Retail_RM) ? r.Malaysia_Est_Retail_RM : "",
      Source_URL: /\/product\//.test(r.Source_URL) ? r.Source_URL : "",
      fromMy: fromMy ? "1" : "",
    });
  }

  // A daiwa.my row for a reel Daiwa Japan also lists is the same reel: keep the Japanese row (it has
  // the JAN code, list price and handle length) and mark it as sold in both markets.
  const jdmByModel = new Map(out.filter((r) => !r.fromMy).map((r) => [`${r.Series}|${r.Model}`, r]));
  const merged = out.filter((r) => {
    const twin = r.fromMy && jdmByModel.get(`${r.Series}|${r.Model}`);
    if (!twin) return true;
    twin.Market_Availability = twin.Market_Availability.replace(/^JDM Only/, "JDM & MY");
    return false;
  });

  // Series order: as the factsheet first names them, with daiwa.my-only series moved next to their Japanese sibling.
  const order: string[] = [];
  for (const r of merged) if (!order.includes(r.Series)) order.push(r.Series);
  for (const cfg of Object.values(SERIES)) {
    if (!cfg.after || !order.includes(cfg.name)) continue;
    order.splice(order.indexOf(cfg.name), 1);
    order.splice(order.indexOf(cfg.after) + 1, 0, cfg.name);
  }
  return order.flatMap((name) => merged.filter((r) => r.Series === name));
}

export function loadDaiwaFactsheet(file: string): FactsheetSeries[] {
  return seriesFromRows(normalise(readRows(file)), readPrices(file));
}
