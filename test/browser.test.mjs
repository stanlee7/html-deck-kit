// 브라우저 시험. playwright-core가 있어야 한다: PLAYWRIGHT_CORE=/경로/node_modules/playwright-core node test/browser.test.mjs
import { createServer } from "node:http";
import { readFileSync, mkdirSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, join } from "node:path";
import assert from "node:assert/strict";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const core = process.env.PLAYWRIGHT_CORE;
if (!core) { console.log("PLAYWRIGHT_CORE가 없어 브라우저 시험을 건너뜁니다."); process.exit(0); }
const pw = await import(pathToFileURL(join(core, "index.js")).href);
const chromium = pw.chromium || pw.default.chromium;

const html = readFileSync(join(root, "docs/index.html"));
const srv = createServer((_, r) => { r.setHeader("content-type", "text/html; charset=utf-8"); r.end(html); }).listen(0, "127.0.0.1");
await new Promise((r) => srv.once("listening", r));
const url = `http://127.0.0.1:${srv.address().port}/`;
const shots = process.env.SHOTS ? join(root, "docs/img") : null;
if (shots) mkdirSync(shots, { recursive: true });
const rows = [];
const ok = (name, cond, extra = "") => { rows.push([name, cond ? "통과" : "실패", extra]); assert.ok(cond, name + " " + extra); };

const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
try {
  // 데스크톱: 화살표
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, permissions: ["clipboard-read", "clipboard-write"] });
  const p = await ctx.newPage();
  await p.goto(url);
  const cur = () => p.evaluate(() => document.querySelector("#dk-sel").value);
  ok("처음은 1쪽", (await cur()) === "0");
  await p.keyboard.press("ArrowRight"); await p.keyboard.press("ArrowRight");
  ok("오른쪽 화살표 2번 → 3쪽", (await cur()) === "2" && (await p.evaluate(() => location.hash)) === "#3");
  await p.keyboard.press("ArrowLeft");
  ok("왼쪽 화살표 → 2쪽", (await cur()) === "1");
  await p.keyboard.press("End"); ok("End → 마지막 쪽", (await cur()) === "4");
  const visible = await p.evaluate(() => [...document.querySelectorAll("section")].filter((s) => getComputedStyle(s).display !== "none").length);
  ok("한 번에 한 쪽만 보임", visible === 1, `보이는 쪽 ${visible}`);
  // 해시 기억
  await p.goto(url + "#4"); ok("해시 #4로 열면 4쪽", (await cur()) === "3");
  // 복사 줄바꿈
  await p.goto(url + "#3");
  await p.click("section.dk-on .dk-cp");
  const clip = await p.evaluate(() => navigator.clipboard.readText());
  const want = "다음 표를 읽고 세 줄로 요약해 줘.\n1줄: 가장 큰 숫자\n2줄: 가장 작은 숫자\n\n3줄: 눈에 띄는 점 하나";
  ok("복사 줄바꿈 유지", clip === want, JSON.stringify(clip));
  ok("복사 글자에 버튼 글자 없음", !clip.includes("복사"));
  if (shots) { await p.goto(url + "#3"); await p.waitForTimeout(200); await p.screenshot({ path: join(shots, "desktop-1280.png") }); }
  await ctx.close();

  // 모바일 375: 스와이프와 막대
  const mctx = await browser.newContext({ viewport: { width: 375, height: 700 }, hasTouch: true, isMobile: true });
  const m = await mctx.newPage();
  await m.goto(url + "#3");
  const mcur = () => m.evaluate(() => document.querySelector("#dk-sel").value);
  const swipe = (x1, x2) => m.evaluate(([a, b]) => {
    const t = (type, x) => { const ev = new Event(type, { bubbles: true }); const pt = { clientX: x, clientY: 300 }; ev[type === "touchend" ? "changedTouches" : "touches"] = [pt]; window.dispatchEvent(ev); };
    t("touchstart", a); t("touchend", b);
  }, [x1, x2]);
  await swipe(300, 100); ok("왼쪽으로 밀면 다음 쪽", (await mcur()) === "3");
  await swipe(100, 300); await swipe(100, 300); ok("오른쪽으로 두 번 밀면 이전 쪽 두 번", (await mcur()) === "1");
  await swipe(200, 180); ok("20px 미만은 무시", (await mcur()) === "1");
  const bar = await m.evaluate(() => {
    const b = document.querySelector("#dk-bar"), r = b.getBoundingClientRect();
    const kids = [...b.children].map((c) => c.getBoundingClientRect());
    return { w: r.width, left: Math.min(...kids.map((k) => k.left)), right: Math.max(...kids.map((k) => k.right)), sw: b.scrollWidth, docSw: document.documentElement.scrollWidth, bottom: r.bottom, ih: innerHeight, n: kids.length };
  });
  ok("375px 막대가 화면 안", bar.left >= 0 && bar.right <= 375 && bar.sw <= 375 && bar.docSw <= 375, JSON.stringify(bar));
  const slide = await m.evaluate(() => { const r = document.querySelector("section.dk-on").getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom }; });
  ok("375px에서 쪽이 화면과 막대 안", slide.l >= 0 && slide.r <= 375 && slide.t >= 0 && slide.b <= 700 - 52, JSON.stringify(slide));
  if (shots) { await m.screenshot({ path: join(shots, "mobile-375.png") }); }
  await mctx.close();
} finally { await browser.close(); srv.close(); }
console.log("| 확인 | 결과 | 비고 |\n|---|---|---|\n" + rows.map((r) => `| ${r[0]} | ${r[1]} | ${r[2].slice(0, 60)} |`).join("\n"));
