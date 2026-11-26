#!/usr/bin/env node
// HTML 파일에 deck-kit.js를 넣는다. 사용법: node cli.mjs 교안.html [-o 결과.html] [--copy 선택자] [--pages 선택자] [--lang en] [--start list]
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join, basename } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const MARK = "<!--html-deck-kit-->";
const MARK_END = "<!--/html-deck-kit-->";

export function inject(html, opts = {}) {
  const js = readFileSync(join(here, "deck-kit.js"), "utf8").replace(/<\/script/gi, "<\\/script");
  const attrs = ["copy", "pages", "lang", "start"].filter((k) => opts[k]).map((k) => ` data-${k}="${String(opts[k]).replace(/"/g, "&quot;")}"`).join("");
  // 다시 돌려도 한 번만 들어가게 이전 주입을 걷어낸다
  html = html.replace(new RegExp(`${MARK}[\\s\\S]*?${MARK_END}\\n?`, "g"), "");
  const tag = `${MARK}<script${attrs}>\n${js}\n</script>${MARK_END}\n`;
  if (/<\/body>/i.test(html)) return html.replace(/<\/body>/i, () => tag + "</body>");
  return html + "\n" + tag;
}

function main(argv) {
  const a = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    if (k === "-o" || k === "--out") a.out = argv[++i];
    else if (k.startsWith("--")) a[k.slice(2)] = argv[++i];
    else a._.push(k);
  }
  if (a.help || !a._[0]) { console.log("사용법: node cli.mjs 교안.html [-o 결과.html] [--copy 선택자] [--pages 선택자] [--lang en] [--start list]"); process.exit(a._[0] ? 0 : 2); }
  const src = readFileSync(a._[0], "utf8");
  const out = a.out || a._[0].replace(/\.html?$/i, "") + ".deck.html";
  const res = inject(src, a);
  writeFileSync(out, res);
  const n = (src.match(new RegExp("<" + (a.pages || "section") + "[\\s>]", "gi")) || []).length;
  console.log(`저장: ${out} (${basename(a._[0])}에서 쪽 후보 ${n}개, ${res.length - src.length}바이트 추가)`);
}
if (process.argv[1] && basename(process.argv[1]) === "cli.mjs") main(process.argv.slice(2));
