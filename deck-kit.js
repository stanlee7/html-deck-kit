/*! html-deck-kit 0.1.0 | MIT | https://github.com/stanlee7/html-deck-kit
 * 어떤 HTML이든 <section> 하나를 한 쪽으로 보고 넘겨 보게 하고, 복사 버튼을 붙인다.
 * 사용: <script src="deck-kit.js"></script>  (옵션은 script 태그의 data- 속성)
 *   data-copy="선택자"  복사 버튼을 붙일 요소 (기본 ".req, [data-copy]")
 *   data-pages="선택자" 한 쪽으로 볼 요소 (기본 "section")
 *   data-lang="en"      막대 글자를 영어로 (기본 ko)
 *   data-start="list"   처음부터 이어 보기로 시작 (기본은 한 쪽씩)
 */
(function () {
  "use strict";
  var me = document.currentScript;
  var cfg = function (k, d) { return (me && me.getAttribute("data-" + k)) || d; };
  var LANG = cfg("lang", "ko") === "en"
    ? { prev: "Prev", next: "Next", copy: "Copy", copied: "Copied", list: "Scroll view", one: "One page", full: "Fullscreen", fullOff: "Exit fullscreen", pick: "Pick a page" }
    : { prev: "이전", next: "다음", copy: "복사", copied: "복사됨", list: "이어 보기", one: "한 쪽씩", full: "전체화면", fullOff: "전체화면 끄기", pick: "쪽 고르기" };

  function boot() {
    if (document.getElementById("dk-bar")) return;
    var B = document.body;
    var P = [].slice.call(document.querySelectorAll(cfg("pages", "section")));
    var pageSel = cfg("pages", "section");

    var css = [
      "@media screen{",
      "body.dk-deck{overflow:hidden;height:100vh;background:#2b3038;margin:0}",
      "body.dk-deck " + pageSel + "{display:none!important}",
      "body.dk-deck " + pageSel + ".dk-on{display:block!important;position:fixed;left:50%;top:calc(50% - 26px);margin:0;transform:translate(-50%,-50%) scale(var(--dk-s,1));transform-origin:center;box-sizing:border-box}",
      "body.dk-deck.dk-full " + pageSel + ".dk-on{top:50%}",
      "#dk-bar{position:fixed;left:0;right:0;bottom:0;height:52px;display:flex;align-items:center;justify-content:center;gap:8px;background:#1d2127;color:#fff;font:600 15px system-ui,-apple-system,'Apple SD Gothic Neo','Noto Sans KR',sans-serif;z-index:2147483000;transition:opacity .25s;box-sizing:border-box}",
      "#dk-bar button,#dk-bar select{font:inherit;color:#fff;background:#353b45;border:0;border-radius:6px;height:36px;padding:0 14px;cursor:pointer}",
      "#dk-bar button:hover,#dk-bar select:hover{background:#474f5c}",
      "#dk-bar button:focus-visible,#dk-bar select:focus-visible{outline:2px solid #8fb4ff;outline-offset:1px}",
      "#dk-bar button:disabled{opacity:.35;cursor:default}",
      "#dk-bar select{max-width:46vw}",
      "#dk-bar .dk-sp{flex:0 0 18px}",
      "#dk-bar i{font-style:normal}",
      "body.dk-list{padding-bottom:60px}",
      "body.dk-full.dk-idle #dk-bar{opacity:0}",
      "body.dk-full.dk-idle{cursor:none}",
      "@media (max-width:600px){#dk-bar{gap:4px;font-size:13px}#dk-bar button,#dk-bar select{padding:0 9px}#dk-bar i{display:none}#dk-bar select{max-width:30vw}#dk-bar .dk-sp{flex-basis:0}}",
      "}",
      "@media print{#dk-bar,.dk-cp{display:none!important}}",
      ".dk-cp{position:absolute;top:6px;right:6px;font:700 13px system-ui,-apple-system,'Apple SD Gothic Neo',sans-serif;color:#fff;background:#2459d6;border:0;border-radius:5px;padding:4px 10px;cursor:pointer;z-index:2}",
      ".dk-cp:hover{filter:brightness(1.2)}.dk-cp:focus-visible{outline:2px solid #111;outline-offset:2px}.dk-cp.dk-ok{background:#1e7a45}",
      ".dk-host{position:relative;padding-right:84px}"
    ].join("\n");
    var st = document.createElement("style"); st.id = "dk-style"; st.textContent = css; document.head.appendChild(st);
    if (!document.querySelector('meta[name="viewport"]')) {
      var mv = document.createElement("meta"); mv.name = "viewport"; mv.content = "width=device-width,initial-scale=1"; document.head.appendChild(mv);
    }

    // 복사 버튼: 줄바꿈(br, pre, 블록 경계)을 지켜 글자만 복사
    function textOf(el) {
      var c = el.cloneNode(true);
      [].forEach.call(c.querySelectorAll(".dk-cp"), function (x) { x.remove(); });
      [].forEach.call(c.querySelectorAll("br"), function (x) { x.replaceWith("\n"); });
      [].forEach.call(c.querySelectorAll("p,div,li,tr,h1,h2,h3,h4,h5,h6"), function (x) { x.appendChild(document.createTextNode("\n")); });
      return c.textContent.replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
    }
    [].forEach.call(document.querySelectorAll(cfg("copy", ".req, [data-copy]")), function (r) {
      var b = document.createElement("button"); b.type = "button"; b.className = "dk-cp"; b.textContent = LANG.copy;
      r.classList.add("dk-host");
      b.addEventListener("click", function () {
        var t = textOf(r);
        function done() { b.textContent = LANG.copied; b.classList.add("dk-ok"); setTimeout(function () { b.textContent = LANG.copy; b.classList.remove("dk-ok"); }, 1500); }
        function fb() { var a = document.createElement("textarea"); a.value = t; a.style.position = "fixed"; a.style.opacity = "0"; document.body.appendChild(a); a.select(); try { document.execCommand("copy"); done(); } catch (e) {} a.remove(); }
        if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).then(done, fb); else fb();
      });
      r.appendChild(b);
    });
    window.__dkLastCopy = textOf; // 시험용

    if (!P.length) return;
    var cur = 0;
    var bar = document.createElement("div"); bar.id = "dk-bar";
    bar.innerHTML = '<button id="dk-prev" title="' + LANG.prev + ' (←)">◀<i> ' + LANG.prev + '</i></button>' +
      '<select id="dk-sel" title="' + LANG.pick + '"></select>' +
      '<button id="dk-next" title="' + LANG.next + ' (→)"><i>' + LANG.next + ' </i>▶</button><span class="dk-sp"></span>' +
      '<button id="dk-mode"></button><button id="dk-full" title="' + LANG.full + ' (F)"></button>';
    B.appendChild(bar);
    var sel = bar.querySelector("#dk-sel");
    P.forEach(function (p, i) {
      var h = p.querySelector("h1,h2,h3"), o = document.createElement("option"); o.value = i;
      o.textContent = (i + 1) + "  " + (h ? h.textContent.replace(/\s+/g, " ").trim().slice(0, 34) : "");
      sel.appendChild(o);
    });

    // 각 쪽의 원래 크기를 재어 화면에 맞춘다
    var size = [];
    function measure() {
      var wasDeck = B.classList.contains("dk-deck"); B.classList.remove("dk-deck");
      size = P.map(function (p) { return { w: p.offsetWidth || 960, h: p.offsetHeight || 540 }; });
      if (wasDeck) B.classList.add("dk-deck");
    }
    function fit() {
      if (!B.classList.contains("dk-deck")) { B.style.removeProperty("--dk-s"); return; }
      var s = size[cur], full = B.classList.contains("dk-full");
      var aw = innerWidth - 16, ah = innerHeight - (full ? 8 : 60);
      B.style.setProperty("--dk-s", Math.min(aw / s.w, ah / s.h, 4));
    }
    function go(i) {
      cur = Math.max(0, Math.min(P.length - 1, i));
      P.forEach(function (p, k) { p.classList.toggle("dk-on", k === cur); });
      sel.value = cur;
      bar.querySelector("#dk-prev").disabled = cur === 0;
      bar.querySelector("#dk-next").disabled = cur === P.length - 1;
      if (!B.classList.contains("dk-deck")) P[cur].scrollIntoView({ block: "start" });
      try { history.replaceState(null, "", "#" + (cur + 1)); } catch (e) {}
      fit();
    }
    function mode(deck) {
      B.classList.toggle("dk-deck", deck); B.classList.toggle("dk-list", !deck);
      bar.querySelector("#dk-mode").textContent = deck ? LANG.list : LANG.one;
      go(cur);
    }
    function isFull() { return !!(document.fullscreenElement || document.webkitFullscreenElement); }
    function full() {
      var d = document, e = d.documentElement;
      if (isFull()) (d.exitFullscreen || d.webkitExitFullscreen).call(d);
      else { if (!B.classList.contains("dk-deck")) mode(true); var rq = e.requestFullscreen || e.webkitRequestFullscreen; if (rq) rq.call(e); }
    }
    var idle;
    function poke() { B.classList.remove("dk-idle"); clearTimeout(idle); if (B.classList.contains("dk-full")) idle = setTimeout(function () { B.classList.add("dk-idle"); }, 2500); }
    function onFs() { var on = isFull(); B.classList.toggle("dk-full", on); bar.querySelector("#dk-full").textContent = on ? LANG.fullOff : LANG.full; fit(); poke(); }
    document.addEventListener("fullscreenchange", onFs); document.addEventListener("webkitfullscreenchange", onFs);
    addEventListener("mousemove", poke);
    bar.querySelector("#dk-prev").onclick = function () { go(cur - 1); };
    bar.querySelector("#dk-next").onclick = function () { go(cur + 1); };
    sel.onchange = function () { go(+sel.value); sel.blur(); };
    bar.querySelector("#dk-mode").onclick = function () { mode(!B.classList.contains("dk-deck")); };
    bar.querySelector("#dk-full").onclick = full;
    bar.querySelector("#dk-full").textContent = LANG.full;

    addEventListener("keydown", function (e) {
      if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.target.isContentEditable || e.metaKey || e.ctrlKey || e.altKey) return;
      var k = e.key, deck = B.classList.contains("dk-deck");
      if (!deck && k !== "f" && k !== "F") return;
      if (k === "ArrowRight" || k === "PageDown") { e.preventDefault(); go(cur + 1); }
      else if (k === "ArrowLeft" || k === "PageUp") { e.preventDefault(); go(cur - 1); }
      else if (k === "Home") go(0); else if (k === "End") go(P.length - 1);
      else if (k === "f" || k === "F") full();
    });
    var tx = null, ty = null;
    addEventListener("touchstart", function (e) { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
    addEventListener("touchend", function (e) {
      if (tx === null || !B.classList.contains("dk-deck")) return;
      var dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty; tx = null;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) go(cur + (dx < 0 ? 1 : -1));
    });
    addEventListener("scroll", function () {
      if (B.classList.contains("dk-deck")) return;
      var y = innerHeight / 3;
      for (var i = P.length - 1; i >= 0; i--) if (P[i].getBoundingClientRect().top < y) { if (i !== cur) { cur = i; sel.value = i; } break; }
    }, { passive: true });
    addEventListener("resize", function () { measure(); fit(); });
    addEventListener("hashchange", function () {
      var n = parseInt(location.hash.slice(1), 10);
      if (n > 0 && n - 1 !== cur) go(Math.min(n, P.length) - 1);
    });

    var h0 = parseInt(location.hash.slice(1), 10);
    cur = h0 > 0 ? Math.min(h0, P.length) - 1 : 0;
    measure();
    mode(cfg("start", "one") !== "list");
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
