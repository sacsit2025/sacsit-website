(function () {
  "use strict";
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var PAUSE = '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="2" width="3.6" height="12" rx="1"/><rect x="9.4" y="2" width="3.6" height="12" rx="1"/></svg>';
  var PLAY = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.2v11.6c0 .6.6.9 1.1.6l9-5.8c.4-.3.4-.9 0-1.2l-9-5.8C4.6 1.3 4 1.6 4 2.2z"/></svg>';
  function $$(r, s) { return Array.prototype.slice.call(r.querySelectorAll(s)); }

  var IO = !reduce && "IntersectionObserver" in window;
  function inView(el, cb) {
    var T = []; for (var k = 0; k <= 20; k++) T.push(k / 20);
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var H = window.innerHeight || document.documentElement.clientHeight;
        cb(e.isIntersecting && (e.intersectionRatio >= .4 || e.intersectionRect.height >= .4 * H), !e.isIntersecting);
      });
    }, { threshold: T }).observe(el);
  }
  function rewind(el) {
    if (!el.getAnimations) return;
    el.getAnimations({ subtree: true }).forEach(function (a) { if (a.animationName) try { a.currentTime = 0; } catch (e) {} });
  }
  function pp(root, s) {
    var b = root.querySelector(".pp");
    s.vis = !IO;
    function paint() { root.classList.toggle("paused", !s.run || !s.vis); if (b) { b.innerHTML = s.run ? PAUSE : PLAY; b.setAttribute("aria-label", s.run ? "Pause" : "Play"); b.title = s.run ? "Pause" : "Play"; } }
    if (b) b.addEventListener("click", function () { s.run = !s.run; paint(); });
    if (IO) inView(root, function (on, gone) { if (gone) { if (s.reset) s.reset(); rewind(root); } s.vis = on; paint(); });
    paint();
  }
  var loops = [];
  (function frame(t) { for (var i = 0; i < loops.length; i++) loops[i](t); requestAnimationFrame(frame); })(performance.now());
  function swipe(el, next, prev) {
    var x0 = null, y0 = 0;
    el.addEventListener("pointerdown", function (e) { x0 = e.clientX; y0 = e.clientY; });
    el.addEventListener("pointerup", function (e) {
      if (x0 === null) return; var dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { if (dx < 0) next(); else prev(); }
    });
  }

  $$(document, '[data-fx="vhero"]').forEach(function (root) {
    var S = $$(root, ".vshow .pic img").filter(function (im, k) { if (k < 4) return true; im.parentNode.removeChild(im); return false; }), n = S.length, cap = root.querySelector(".vshow figcaption"), pic = root.querySelector(".vshow .pic");
    var PH = 3000, EV = 5500, FADE = 900;
    var s = { run: !reduce }, i = -1, tt = 0, last = 0;
    var D = root.querySelector(".vdots");
    D.innerHTML = '<button type="button" aria-label="The photo"></button>' + S.map(function (im, k) { return '<button type="button" aria-label="Screen ' + (k + 1) + '"></button>'; }).join("");
    var B = $$(D, "button");
    function show(k) {
      i = k; tt = 0;
      root.classList.toggle("scr-on", k >= 0);
      S.forEach(function (im, j) { im.classList.toggle("on", j === k); });
      B.forEach(function (b, j) { b.classList.toggle("on", j === k + 1); b.setAttribute("aria-pressed", String(j === k + 1)); });
      if (cap) cap.innerHTML = k >= 0 ? (S[k].getAttribute("data-cap") || "") : "";
    }
    B.forEach(function (b, j) { b.addEventListener("click", function () { show(j - 1); }); });
    swipe(pic, function () { show((i + 1) % n); }, function () { show(i <= 0 ? n - 1 : i - 1); });
    pp(root, s);
    s.reset = function () { show(-1); };
    loops.push(function (t) {
      var dt = Math.min(64, t - (last || t)); last = t;
      if (!s.run || !s.vis) return;
      tt += dt;
      var hold = i < 0 ? PH : (i === 0 ? EV + FADE * .6 : EV);
      if (tt >= hold) show(i + 1 >= n ? -1 : i + 1);
    });
    if (reduce) show(0); else show(-1);
  });

  $$(document, '[data-fx="vask"]').forEach(function (root) {
    var Q = JSON.parse(root.querySelector("script[type='application/json']").textContent);
    var q = root.querySelector(".askb .q"), who = root.querySelector(".who"), ah = root.querySelector(".ah"), kn = root.querySelector(".kn"),
      why = root.querySelector(".why"), sh = root.querySelector(".shot"), S = $$(root, ".shot img"), picks = $$(root, ".qpick button"),
      cp = root.querySelector(".ctl .cp");
    var s = { run: !reduce }, qi = 0, shown = -1, last = 0, TY = 32, tt = reduce ? 1e9 : 0;
    function fill(k) {
      var d = Q[k]; who.textContent = d.who; ah.textContent = d.h;
      kn.innerHTML = d.k.map(function (x) { return '<span class="bld"><b>' + x[0] + "</b>" + x[1] + "</span>"; }).join("");
      why.textContent = d.w;
      S.forEach(function (e, j) { e.classList.toggle("on", j === k); });
      picks.forEach(function (b, j) { b.classList.toggle("on", j === k); b.setAttribute("aria-pressed", String(j === k)); });
      if (cp) cp.innerHTML = d.c; shown = k;
    }
    s.reset = function () { qi = 0; tt = 0; };
    function T0() { return Q[qi].q.length * TY; }
    function draw() {
      if (shown !== qi) fill(qi);
      var d = Q[qi]; q.textContent = d.q.slice(0, Math.min(d.q.length, Math.floor(tt / TY)));
      var a = tt - T0() - 300;
      who.classList.toggle("in", a > 0); ah.classList.toggle("in", a > 0);
      $$(kn, "span").forEach(function (c, j) { c.classList.toggle("in", a > 350 + j * 260); });
      sh.classList.toggle("in", a > 900);
      why.classList.toggle("in", a > 1700);
    }
    pp(root, s);
    loops.push(function (t) {
      var dt = Math.min(64, t - (last || t)); last = t;
      if (s.run && s.vis) { tt += dt; if (tt > T0() + 300 + 1700 + 5600) { tt = 0; qi = (qi + 1) % Q.length; } }
      draw();
    });
    picks.forEach(function (b, j) { b.addEventListener("click", function () { qi = j; tt = s.run ? 0 : 1e9; }); });
    sh.addEventListener("click", function () { qi = (qi + 1) % Q.length; tt = s.run ? 0 : 1e9; });
  });
})();

(function () {
  Array.prototype.slice.call(document.querySelectorAll('[data-fx="droad"][data-cap]')).forEach(function (f) {
    var c = f.querySelector(".fxcap"); if (c) c.textContent = f.getAttribute("data-cap");
  });
})();
