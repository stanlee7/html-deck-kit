import test from "node:test";
import assert from "node:assert/strict";
import { inject } from "../cli.mjs";

const src = "<!doctype html><html><body><section><h1>a</h1></section></body></html>";
test("body 끝에 한 번 들어간다", () => {
  const o = inject(src);
  assert.equal((o.match(/<!--html-deck-kit-->/g) || []).length, 1);
  assert.ok(o.indexOf("<!--html-deck-kit-->") < o.indexOf("</body>"));
});
test("다시 돌려도 한 번만", () => {
  assert.equal(inject(inject(src)), inject(src));
});
test("옵션이 data 속성으로", () => {
  const o = inject(src, { lang: "en", copy: ".x" });
  assert.match(o, /<script data-copy="\.x" data-lang="en">/);
});
test("원본 내용은 그대로", () => {
  assert.ok(inject(src).startsWith("<!doctype html><html><body><section><h1>a</h1></section>"));
});
