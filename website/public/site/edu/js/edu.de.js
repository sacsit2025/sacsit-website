
(function () {
  "use strict";
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var PAUSE = '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="2" width="3.6" height="12" rx="1"/><rect x="9.4" y="2" width="3.6" height="12" rx="1"/></svg>';
  var PLAY = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.2v11.6c0 .6.6.9 1.1.6l9-5.8c.4-.3.4-.9 0-1.2l-9-5.8C4.6 1.3 4 1.6 4 2.2z"/></svg>';
  function $$(root, sel) { return Array.prototype.slice.call(root.querySelectorAll(sel)); }
  function setPP(b, p) { if (!b) return; b.innerHTML = p ? PLAY : PAUSE; b.setAttribute("aria-label", p ? "Play" : "Pause"); b.title = p ? "Play" : "Pause"; }
  var stages = [];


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
  function reg(fx, every, tick) {
    var s = { fx: fx, every: every, tick: tick, last: performance.now(), user: reduce, vis: !IO, paused: true };
    stages.push(s);
    function sync() { s.paused = s.user || !s.vis; fx.classList.toggle("paused", s.paused); }
    sync();
    var pp = fx.querySelector(".fxbar .pp");
    setPP(pp, s.user);
    if (pp) pp.addEventListener("click", function () {
      s.user = !s.user; s.last = performance.now();
      sync(); setPP(pp, s.user);
      if (s.onToggle) s.onToggle(s.paused);
    });
    if (IO) inView(fx, function (on, gone) {
      if (gone) { if (s.reset) s.reset(); rewind(fx); }
      if (on && !s.vis) s.last = performance.now();
      s.vis = on; sync();
    });
    return s;
  }
  setInterval(function () { var now = performance.now(); stages.forEach(function (s) { if (!s.paused && s.every && now - s.last >= s.every) { s.last = now; s.tick(); } }); }, 120);
  function bar(fx, n, go) {
    var dots = fx.querySelector(".dots"), cap = fx.querySelector(".fxcap");
    if (dots && !dots.children.length && n > 1) for (var k = 0; k < n; k++) (function (k) {
      var b = document.createElement("button"); b.type = "button"; b.textContent = String(k + 1); b.setAttribute("aria-label", "Screen " + (k + 1));
      b.addEventListener("click", function () { go(k); }); dots.appendChild(b);
    })(k);
    return function (i, text) {
      if (dots) $$(dots, "button").forEach(function (b, k) { b.classList.toggle("on", k === i); b.setAttribute("aria-current", k === i ? "true" : "false"); });
      if (cap) cap.innerHTML = text ? "<b>" + (i + 1) + "/" + n + "</b>" + text : "";
    };
  }
  function capOf(el) { return el ? (el.getAttribute("data-cap") || el.getAttribute("alt") || "") : ""; }



  var hero = document.getElementById("hero"), ph = document.getElementById("heroPhoto");
  if (hero && ph) {
    var im = ph.querySelector("img"), t = 0, started = false, last = 0;
    var phase = function (photo) { ph.classList.toggle("off", !photo); hero.classList.toggle("lab", photo); if (photo) { ph.classList.remove("on"); void ph.offsetWidth; ph.classList.add("on"); } };
    phase(true);
    var start = function () { if (started) return; started = true; phase(true); last = performance.now(); };
    if (im.complete) start(); else { im.addEventListener("load", start); im.addEventListener("error", start); }
    setInterval(function () {
      if (!started) return;
      var now = performance.now();
      if (hero.classList.contains("paused")) { last = now; return; }
      if (now - last >= 1000) { last = now; t = (t + 1) % 14; if (t === 1) phase(false); if (t === 13) phase(true); }
    }, 100);
  }

   
  var cf = document.querySelector('[data-edu="class"]');
  if (cf) {
    var every = +cf.getAttribute("data-every") || 2000; cf.style.setProperty("--every", every + "ms");
    var stage = cf.querySelector(".stage"), laps = $$(cf, ".lscr img"), phs = $$(cf, ".phone img"), ring = cf.querySelector(".ring"), tabs = $$(cf, ".st7");
    var DP = [
      { step: 0, lap: 0, r: null, cap: "The manager's desk: Maintenance › Machines, worst first" },
      { step: 0, lap: 0, r: [6.3, 58.5, 91.5, 8.5], cap: "M-111 in breakdown: 245 h between breakdowns, $1,500 of downtime in 30 days" },
      { step: 1, ph: 0, cap: "The technician's phone: each step, a measure checked against its limits" },
      { step: 2, ph: 1, cap: "Der Abschluss: die Zeit von der Uhr, der Maschinenstillstand, die Teile, was gefunden wurde" },
      { step: 3, lap: 1, r: null, cap: "Das Geld: was die Instandhaltung ausgab, was die Störungen kosteten, Maschine für Maschine" },
      { step: 3, lap: 1, r: [63.3, 76, 33.5, 7.5], cap: "M-111: $1,500 of downtime in 30 days. Students compute it, then check it against SOP" }
    ];
    var i = 0, s;
    var show = bar(cf, DP.length, function (k) { go(k); s.last = performance.now(); });
    var go = function (k) {
      i = (k + DP.length) % DP.length; var d = DP[i], onPhone = d.ph != null;
      stage.classList.toggle("ph", onPhone);
      if (!onPhone) {
        laps.forEach(function (l, j) { l.classList.toggle("on", j === d.lap); });
        if (d.r) { ring.style.left = d.r[0] + "%"; ring.style.top = d.r[1] + "%"; ring.style.width = d.r[2] + "%"; ring.style.height = d.r[3] + "%"; ring.classList.add("on"); } else ring.classList.remove("on");
      } else { phs.forEach(function (p, j) { p.classList.toggle("on", j === d.ph); }); ring.classList.remove("on"); }
      tabs.forEach(function (tb, j) {
        tb.classList.toggle("on", j === d.step); tb.classList.toggle("done", j < d.step); tb.setAttribute("aria-selected", j === d.step ? "true" : "false");
        var bi = tb.querySelector("i"); if (bi && j === d.step) { bi.style.animation = "none"; void bi.offsetWidth; bi.style.animation = ""; }
      });
      show(i, d.cap);
    };
    tabs.forEach(function (tb, j) { tb.addEventListener("click", function () { for (var k = 0; k < DP.length; k++) if (DP[k].step === j) { go(k); break; } s.last = performance.now(); }); });
    stage.addEventListener("click", function () { go(i + 1); s.last = performance.now(); });
    s = reg(cf, every, function () { go(i + 1); });
    s.reset = function () { go(0); };
    go(0);
  }

   
  var ff = document.querySelector('[data-edu="fan"]');
  if (ff) {
    var pages = $$(ff, ".pg"), order = pages.map(function (p, k) { return k; }), sf;
    var Q = [[-50, 0, 0], [-36, 2, 5], [-64, 3, -6], [-50, 4, 2]];
    var showF = bar(ff, pages.length, function (k) { while (order[0] !== k) order.push(order.shift()); lay(); sf.last = performance.now(); });
    var lay = function () {
      order.forEach(function (id, k) { var el = pages[id], q = Q[Math.min(k, Q.length - 1)]; el.style.transform = "translateX(" + q[0] + "%) translateY(" + q[1] + "%) rotate(" + q[2] + "deg)"; el.style.zIndex = 10 - k; });
      showF(order[0], capOf(pages[order[0]].querySelector("img")));
    };
    var next = function () { var top = pages[order[0]]; top.classList.add("out"); setTimeout(function () { top.classList.remove("out"); order.push(order.shift()); lay(); }, 450); };
    ff.querySelector(".fan").addEventListener("click", function () { next(); sf.last = performance.now(); });
    sf = reg(ff, +ff.getAttribute("data-every") || 2000, next);
    sf.reset = function () { order = pages.map(function (p, k) { return k; }); lay(); };
    lay();
  }

   
  var btn = document.querySelector(".sheetbtn");
  var dlP = window.claude && window.claude.use ? window.claude.use("downloads") : null;
  if (btn && dlP) btn.addEventListener("click", function (ev) {
    ev.preventDefault();
    var note = btn.closest(".words").querySelector(".note");
    dlP.then(function (dl) {
      if (!dl) { note.textContent = "Der Download ist in dieser Ansicht nicht verfügbar."; return; }
      return fetch(btn.getAttribute("href")).then(function (r) { return r.blob(); }).then(function (blob) {
        return dl.save({ filename: "SOP-for-Education-sample-lab-sheet.pdf", data: blob });
      });
    }).catch(function (err) {
      if (err && err.code === "declined") return;
      note.textContent = err && err.code === "rate_limited" ? "Ein Speichervorgang ist bereits offen: versuchen Sie es gleich noch einmal." : "Der Download ist in dieser Ansicht nicht verfügbar.";
    });
  });
})();
