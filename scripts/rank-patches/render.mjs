// Redraws the rank patches into public/game/patches and the avatars into public/game/avatars.
// Run: node scripts/rank-patches/render.mjs [level, stars-1 to stars-5, or avatar-1 to avatar-10 ...]
// Needs Chrome (set CHROME if it is somewhere else). The drawing itself is in draw.js and avatars.js.
import { spawn } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const here = import.meta.dirname, out = join(here, "../../public/game/patches"), PORT = 9355;
const levels = process.argv.slice(2);
const chrome = spawn(process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe", ["--headless=new", `--remote-debugging-port=${PORT}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), "patches-"))}`, "about:blank"], { stdio: "ignore" });
const list = async () => { for (let i = 0; i < 60; i++) { try { return await (await fetch(`http://127.0.0.1:${PORT}/json/version`)).json(); } catch { await new Promise((r) => setTimeout(r, 200)); } } throw new Error("Chrome did not start"); };
const ws = new WebSocket((await list()).webSocketDebuggerUrl);
await new Promise((r) => { ws.onopen = r; });
let id = 0; const waiting = {};
ws.onmessage = (m) => { const d = JSON.parse(m.data); waiting[d.id]?.(d); };
const send = (method, params = {}, sessionId) => new Promise((r) => { waiting[++id] = r; ws.send(JSON.stringify({ id, method, params, sessionId })); });
for (const dir of [out, join(out, "../avatars")]) mkdirSync(dir, { recursive: true });
const source = ["draw.js", "avatars.js"].map((f) => readFileSync(join(here, f), "utf8")).join("\n"), todo = levels.length ? levels : [...Array.from({ length: 13 }, (_, i) => i + 1), ...Array.from({ length: 5 }, (_, i) => `stars-${i + 1}`), ...Array.from({ length: 10 }, (_, i) => `avatar-${i + 1}`)];
const rings = levels.length ? [] : ["steel", "bronze", "silver", "gold", "master"];
const save = (name, url) => writeFileSync(join(out, name), Buffer.from(url.split(",")[1], "base64"));
// Four tabs at a time.
await Promise.all(Array.from({ length: 4 }, async () => {
  const { targetId } = (await send("Target.createTarget", { url: "about:blank", newWindow: true })).result;
  const { sessionId } = (await send("Target.attachToTarget", { targetId, flatten: true })).result;
  await send("Runtime.evaluate", { expression: source }, sessionId);
  for (let n = todo.shift(); n; n = todo.shift()) {
    const avatar = /^avatar-(\d+)$/.exec(n)?.[1];
    const { result } = await send("Runtime.evaluate", { expression: avatar ? `sewAvatar(${avatar})` : `sewPatch(${Number(n) || JSON.stringify(n)})`, returnByValue: true }, sessionId);
    if (result.exceptionDetails) { console.error(`Patch ${n}:`, result.exceptionDetails.exception?.description); process.exitCode = 1; continue; }
    if (avatar) { save(`../avatars/${avatar}.webp`, result.result.value); continue; }
    save(`${n}.webp`, result.result.value.big);
    save(`${n}-small.webp`, result.result.value.small);
  }
  for (let metal = rings.shift(); metal; metal = rings.shift()) {
    const { result } = await send("Runtime.evaluate", { expression: `sewRing("${metal}")`, returnByValue: true }, sessionId);
    if (result.exceptionDetails) { console.error(metal, result.exceptionDetails.exception?.description); process.exitCode = 1; continue; }
    save(`ring-${metal}.webp`, result.result.value);
  }
}));
await Promise.race([send("Browser.close"), new Promise((r) => setTimeout(r, 1500))]);
ws.close(); chrome.kill();
