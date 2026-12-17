(function () {
  "use strict";
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var PAUSE = '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="2" width="3.6" height="12" rx="1"/><rect x="9.4" y="2" width="3.6" height="12" rx="1"/></svg>';
  var PLAY = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.2v11.6c0 .6.6.9 1.1.6l9-5.8c.4-.3.4-.9 0-1.2l-9-5.8C4.6 1.3 4 1.6 4 2.2z"/></svg>';
  var stages = [];
  var loops = [];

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
  function $$(root, sel) { return Array.prototype.slice.call(root.querySelectorAll(sel)); }
  function setPP(b, p) { if (!b) return; b.innerHTML = p ? PLAY : PAUSE; b.setAttribute("aria-label", p ? "Play" : "Pause"); b.title = p ? "Play" : "Pause"; }
  function reg(fx, every, tick) {
    var s = { fx: fx, every: every, tick: tick, last: performance.now(), user: reduce, vis: !IO, paused: true };
    stages.push(s);
    function sync() { s.paused = s.user || !s.vis; fx.classList.toggle("paused", s.paused); }
    sync();
    var pp = fx.querySelector(".pp");
    setPP(pp, s.user);
    if (pp) pp.addEventListener("click", function () {
      s.user = !s.user; s.held = false; s.last = performance.now();
      sync(); setPP(pp, s.user);
      if (s.onToggle) s.onToggle(s.paused);
    });
    s.hold = function () { s.user = true; s.held = true; s.last = performance.now(); sync(); setPP(pp, true); };
    if (IO) inView(fx, function (on, gone) {
      if (gone) { if (s.reset) s.reset(); rewind(fx); if (s.held) { s.held = false; s.user = reduce; sync(); setPP(pp, s.user); } }
      if (on && !s.vis) s.last = performance.now() - (s.lead || 0);
      s.vis = on; sync();
    });
    return s;
  }
  setInterval(function () {
    var now = performance.now();
    for (var i = 0; i < stages.length; i++) {
      var s = stages[i];
      if (!s.paused && s.every && now - s.last >= s.every) { s.last = now; s.tick(); }
    }
  }, 120);
  (function frame(t) { for (var i = 0; i < loops.length; i++) loops[i](t); requestAnimationFrame(frame); })(performance.now());

  function bar(fx, n, go) {
    var dots = fx.querySelector(".dots"), cap = fx.querySelector(".fxcap");
    if (dots && !dots.children.length && n > 1) {
      for (var k = 0; k < n; k++) {
        var b = document.createElement("button");
        b.type = "button"; b.textContent = String(k + 1); b.setAttribute("aria-label", "Screen " + (k + 1));
        (function (k) { b.addEventListener("click", function () { go(k, true); }); })(k);
        dots.appendChild(b);
      }
    }
    return function (i, text) {
      if (dots) $$(dots, "button").forEach(function (b, k) { b.classList.toggle("on", k === i); b.setAttribute("aria-current", k === i ? "true" : "false"); });
      if (cap) cap.innerHTML = text ? "<b>" + (i + 1) + "/" + n + "</b>" + text : "";
    };
  }

  function swipe(el, next, prev) {
    var x0 = null, y0 = 0;
    el.addEventListener("pointerdown", function (e) { x0 = e.clientX; y0 = e.clientY; });
    el.addEventListener("pointerup", function (e) {
      if (x0 === null) return; var dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { if (dx < 0) next(); else prev(); }
    });
  }
  function capOf(el) { return el.getAttribute("data-cap") || el.getAttribute("alt") || ""; }

  function slides(fx, kind) {
    var stage = fx.querySelector(".stage"), F = $$(stage, ".f"), n = F.length, i = 0;
    var every = +fx.getAttribute("data-every") || 5600;
    fx.style.setProperty("--every", every + "ms");
    var tabs = $$(fx, ".tab, .st7, .phl");
    var s;
    var show = bar(fx, n, function (k) { go(k); if (s) s.last = performance.now(); });
    function go(k) {
      var p = i; i = (k + n) % n;
      F.forEach(function (f, j) {
        var on = j === i;
        f.classList.toggle("prev", j === p && p !== i);
        if (kind === "kb" && on) { f.style.animation = "none"; void f.offsetWidth; f.style.animation = ""; }
        f.classList.toggle("on", on);
      });
      tabs.forEach(function (t, j) {
        t.classList.toggle("on", j === i); t.classList.toggle("done", j < i);
        t.setAttribute("aria-selected", j === i ? "true" : "false");
        var bi = t.querySelector("i"); if (bi && j === i) { bi.style.animation = "none"; void bi.offsetWidth; bi.style.animation = ""; }
        if (j === i) keepIn(t);
      });
      show(i, capOf(F[i]));
      if (fx._onGo) fx._onGo(i);
    }
    tabs.forEach(function (t, j) { t.addEventListener("click", function () { go(j); s.last = performance.now(); if (s.hold) s.hold(); }); });
    s = reg(fx, every, function () { go(i + 1); });
    s.lead = fx.classList.contains("calm") ? (+fx.getAttribute("data-calm-fade") || CALM_FADE) : 0;
    s.reset = function () { go(0); };
    swipe(stage, function () { go(i + 1); s.last = performance.now(); }, function () { go(i - 1); s.last = performance.now(); });
    go(0);
    return { go: go, s: s, n: n, cur: function () { return i; } };
  }

  function wipes(fx) {
    var stage = fx.querySelector(".stage"), F = $$(stage, ".f"), n = F.length, i = 0, w = 0, s;
    var K = (fx.getAttribute("data-wk") || "").split(",").filter(Boolean);
    if (!K.length) K = ["w-diag", "w-iris", "w-sweep"];
    if (fx.classList.contains("bigfx")) K = ["w-zoom", "w-diag", "w-split", "w-iris", "w-sweep"];
    var show = bar(fx, n, function (k) { go(k); s.last = performance.now(); });
    function go(k) {
      var p = i; i = (k + n) % n; w = (w + 1) % K.length;
      F.forEach(function (f, j) { f.className = "f" + (j === i ? " cur " + (p === i ? "" : K[w]) : "") + (j === p && p !== i ? " prev" : ""); });
      show(i, capOf(F[i]));
    }
    s = reg(fx, +fx.getAttribute("data-every") || 4200, function () { go(i + 1); });
    s.reset = function () { i = 0; F.forEach(function (f, j) { f.className = "f" + (j === 0 ? " cur" : ""); }); show(0, capOf(F[0])); };
    swipe(stage, function () { go(i + 1); s.last = performance.now(); }, function () { go(i - 1); s.last = performance.now(); });
    F.forEach(function (f, j) { f.className = "f" + (j === 0 ? " cur" : ""); });
    show(0, capOf(F[0]));
  }

  function deck(fx) {
    var box = fx.querySelector(".deck"), C = $$(box, ".dk"), n = C.length, order = C.map(function (c, k) { return k; }), s;
    var rep = box.classList.contains("rep"), base = rep ? "translateX(-50%) " : "";
    var P = [[0, 0, 0, 1], [16, 12, -2, .965], [32, 24, 2, .93], [48, 36, -1.5, .9], [64, 48, 1, .87]];
    var show = bar(fx, n, function (k) { while (order[0] !== k) order.push(order.shift()); lay(); s.last = performance.now(); });
    function lay() {
      order.forEach(function (id, k) { var c = C[id], p = P[Math.min(k, P.length - 1)]; c.style.transform = base + "translate(" + p[0] + "px," + p[1] + "px) rotate(" + p[2] + "deg) scale(" + p[3] + ")"; c.style.zIndex = 20 - k; c.style.opacity = k > 3 ? 0 : 1; });
      var top = C[order[0]].querySelector("img"); show(order[0], capOf(top));
    }
    function next() { var top = C[order[0]]; top.classList.add("out"); setTimeout(function () { top.classList.remove("out"); order.push(order.shift()); lay(); }, 600); }
    function prev() { order.unshift(order.pop()); lay(); }
    box.addEventListener("click", function () { next(); s.last = performance.now(); });
    s = reg(fx, +fx.getAttribute("data-every") || 4200, next);
    s.reset = function () { order = C.map(function (c, k) { return k; }); lay(); };
    swipe(box, function () { next(); s.last = performance.now(); }, function () { prev(); s.last = performance.now(); });
    lay();
  }

  function coverflow(fx) {
    var box = fx.querySelector(".flow"), C = $$(box, ".card"), n = C.length, i = 0, s;
    var small = matchMedia("(max-width: 820px)");
    var show = bar(fx, n, function (k) { i = k; lay(); s.last = performance.now(); });
    function lay() {
      var step = small.matches ? 58 : 50;
      C.forEach(function (c, k) {
        var off = k - i; if (off > n / 2) off -= n; if (off < -n / 2) off += n; var a = Math.abs(off);
        c.style.transform = "translate(-50%,-50%) translateX(" + off * step + "%) translateZ(" + (-a * 220) + "px) rotateY(" + (-off * 34) + "deg)";
        c.style.zIndex = 10 - a; c.style.opacity = a > 2 ? 0 : (a > 1 ? .45 : 1);
      });
      show(i, capOf(C[i].querySelector("img")));
    }
    box.addEventListener("click", function (e) { var c = e.target.closest(".card"); if (c) { i = C.indexOf(c); lay(); s.last = performance.now(); } });
    s = reg(fx, +fx.getAttribute("data-every") || 3600, function () { i = (i + 1) % n; lay(); });
    s.reset = function () { i = 0; lay(); };
    swipe(box, function () { i = (i + 1) % n; lay(); s.last = performance.now(); }, function () { i = (i - 1 + n) % n; lay(); s.last = performance.now(); });
    if (small.addEventListener) small.addEventListener("change", lay);
    lay();
  }

  function d2p(fx) {
    var stage = fx.querySelector(".stage"), P = $$(stage, ".phone img"), D = $$(stage, ".lap img"), steps = D.length + P.length, i = 0, s;
    var caps = D.map(capOf).concat(P.map(capOf));
    var show = bar(fx, steps, function (k) { go(k); s.last = performance.now(); });
    function go(k) {
      i = (k + steps) % steps;
      var onPhone = i >= D.length;
      stage.classList.toggle("ph", onPhone);
      D.forEach(function (d, j) { d.style.opacity = (onPhone ? D.length - 1 : i) === j ? 1 : 0; });
      P.forEach(function (p, j) { p.classList.toggle("on", onPhone && j === i - D.length); });
      show(i, caps[i]);
    }
    s = reg(fx, +fx.getAttribute("data-every") || 3800, function () { go(i + 1); });
    s.reset = function () { go(0); };
    swipe(stage, function () { go(i + 1); s.last = performance.now(); }, function () { go(i - 1); s.last = performance.now(); });
    go(0);
  }

  function ba(fx) {
    var el = fx.querySelector(".ba"), drag = false, t = 0, last = 0, v = 50;
    var s = reg(fx, 0, null);
    s.reset = function () { t = 0; set(50); };
    function set(p) { v = Math.max(0, Math.min(100, p)); el.style.setProperty("--p", v + "%"); }
    function at(e) { var r = el.getBoundingClientRect(); set((e.clientX - r.left) / r.width * 100); }
    el.addEventListener("pointerdown", function (e) { drag = true; el.setPointerCapture(e.pointerId); at(e); });
    el.addEventListener("pointermove", function (e) { if (drag) at(e); });
    el.addEventListener("pointerup", function () { drag = false; });
    loops.push(function (now) { var dt = Math.min(64, now - (last || now)); last = now; if (!s.paused && !drag) { t += dt / 1000; set(50 + 34 * Math.sin(t * .55)); } });
  }

  function loupe(fx) {
    var st = fx.querySelector(".stage"), L = st.querySelector(".lens"), B = $$(st, ".lb"), Z = $$(L, "img"), n = B.length;
    var K = +st.getAttribute("data-k") || 2.4, tt = 0, last = 0, cx = .5, cy = .45, drag = false, which = 0, sw = 0, sh = 0;
    var s = reg(fx, 0, null), PER = (+fx.getAttribute("data-every") || 15000) / 1000, SP = PER < 6 ? 2.2 : 1;
    s.reset = function () { tt = 0; cx = .5; cy = .45; pick(0); };
    if (PER < 6) fx.classList.add("fast");
    var show = bar(fx, n, function (k) { pick(k); tt = k * PER; });
    function pick(k) { var was = which; which = k; B.forEach(function (b, j) { b.classList.toggle("was", j === was && was !== k); if (j === k) { b.style.setProperty("--ix", (cx * 100).toFixed(1) + "%"); b.style.setProperty("--iy", (cy * 100).toFixed(1) + "%"); } b.classList.toggle("on", j === k); }); Z.forEach(function (z, j) { z.classList.toggle("on", j === k); }); show(k, capOf(B[k])); }
    function place() {
      var W = st.clientWidth, H = st.clientHeight, r = L.offsetWidth / 2;
      if (W !== sw || H !== sh) { sw = W; sh = H; Z.forEach(function (z) { z.style.width = W * K + "px"; z.style.height = H * K + "px"; }); }
      L.style.transform = "translate(" + (cx * W - r) + "px," + (cy * H - r) + "px)";
      Z.forEach(function (z) { z.style.transform = "translate(" + (r - cx * W * K) + "px," + (r - cy * H * K) + "px)"; });
    }
    loops.push(function (now) {
      var dt = Math.min(64, now - (last || now)); last = now;
      if (!s.paused && !drag) {
        tt += dt / 1000;
        var tx = .5 + .34 * Math.sin(tt * .45 * SP), ty = .5 + .3 * Math.sin(tt * .7 * SP + 1.1);
        cx += (tx - cx) * .04 * SP; cy += (ty - cy) * .04 * SP;
        var k = Math.floor(tt / PER) % n; if (k !== which) pick(k);
      }
      place();
    });
    function at(e) { var R = st.getBoundingClientRect(); cx = Math.max(.04, Math.min(.96, (e.clientX - R.left) / R.width)); cy = Math.max(.06, Math.min(.94, (e.clientY - R.top) / R.height)); }
    st.addEventListener("pointerdown", function (e) { drag = true; st.setPointerCapture(e.pointerId); at(e); });
    st.addEventListener("pointermove", function (e) { if (drag) at(e); });
    st.addEventListener("pointerup", function () { drag = false; });
    st.addEventListener("pointercancel", function () { drag = false; });
    pick(0);
  }

  function trace(fx) {
    var tr = fx.querySelector(".trace"), G = tr.querySelector(".glw"), N = $$(tr, ".tn"), V = tr.querySelector(".vchip");
    var stage = fx.querySelector(".stage"), F = $$(stage, ".f"), n = F.length;
    var STEP = +fx.getAttribute("data-every") || 4200, RUN = STEP * (n - 1), HOLD = STEP, tt = 0, last = 0, cur = -1;
    var xs = N.map(function (nd) { return parseFloat(nd.style.left) / 100; });
    var s = reg(fx, 0, null);
    s.reset = function () { tt = 0; };
    function tOf(k) { return RUN * (xs[k] - xs[0]) / (xs[n - 1] - xs[0]) + 1; }
    var show = bar(fx, n, function (k) { tt = tOf(k); });
    function setCur(k) { if (k === cur) return; cur = k; F.forEach(function (f, j) { f.classList.toggle("on", j === k); }); show(k, capOf(F[k])); }
    N.forEach(function (nd, k) { nd.addEventListener("click", function () { tt = tOf(k); }); });
    if (reduce) tt = 0;
    loops.push(function (now) {
      var dt = Math.min(64, now - (last || now)); last = now;
      if (!s.paused) { tt += dt; if (tt > RUN + HOLD) tt = 0; }
      var f = Math.min(1, tt / RUN), x = xs[0] + (xs[n - 1] - xs[0]) * f;
      var W = tr.clientWidth, H = tr.clientHeight;
      G.style.transform = "scaleX(" + f + ")";
      var k = 0; for (var j = 0; j < n; j++) { var hit = x >= xs[j] - .002; N[j].classList.toggle("hit", hit); if (hit) k = j; }
      setCur(k);
      if (V) { V.style.transform = "translate(" + (x * W + 12) + "px," + (H * .5 - 36) + "px)"; V.style.opacity = f >= 1 ? 0 : 1; }
    });
    setCur(0);
  }

  function typed(fx) {
    var q = fx.querySelector(".q"), text = q.getAttribute("data-q") || "", stage = fx.querySelector(".stage"), F = $$(stage, ".f"), n = F.length;
    var TY = 70, T0 = text.length * TY + 500, PER = +fx.getAttribute("data-every") || 4200, TOT = T0 + PER * n + 600, tt = 0, last = 0, cur = -2;
    var s = reg(fx, 0, null);
    if (reduce) tt = T0 + 10;
    s.reset = function () { tt = 0; };
    var show = bar(fx, n, function (k) { tt = T0 + PER * k + 10; });
    loops.push(function (now) {
      var dt = Math.min(64, now - (last || now)); last = now;
      if (!s.paused) { tt += dt; if (tt > TOT) tt = 0; }
      q.textContent = text.slice(0, Math.min(text.length, Math.floor(tt / TY)));
      var k = tt < T0 ? -1 : Math.min(n - 1, Math.floor((tt - T0) / PER));
      if (k !== cur) { var pv = cur; cur = k; F.forEach(function (f, j) { f.classList.toggle("prev", pv >= 0 && j === pv && pv !== k); f.classList.toggle("on", j === Math.max(0, k)); }); show(Math.max(0, k), capOf(F[Math.max(0, k)])); }
    });
  }

  function tilt(fx) {
    var st = fx.querySelector(".tiltwrap"), t3 = fx.querySelector(".t3");
    var sl = slides(fx, "tilt");
    fx.classList.add("idle");
    st.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return;
      var r = st.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      fx.classList.remove("idle"); t3.style.transform = "rotateY(" + ((x - .5) * 12) + "deg) rotateX(" + (-(y - .5) * 8) + "deg)";
      t3.style.setProperty("--gx", x * 100 + "%"); t3.style.setProperty("--gy", y * 100 + "%");
    });
    st.addEventListener("pointerleave", function () { t3.style.transform = ""; fx.classList.add("idle"); });
    return sl;
  }

  function stateOf(fx) { for (var i = 0; i < stages.length; i++) if (stages[i].fx === fx) return stages[i]; return null; }
  function panMax(img, stage) { return Math.max(0, 2 * img.offsetTop + img.offsetHeight - stage.clientHeight); }
  function ease(p) { return p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; }

  function panTabs(fx) {
    var stage = fx.querySelector(".stage"), every = +fx.getAttribute("data-every") || 5600, el = 0, last = 0, HOLD = 1100;
    fx._onGo = function () { el = 0; };
    loops.push(function (now) {
      var dt = Math.min(64, now - (last || now)); last = now;
      var s = stateOf(fx); if (s && !s.paused) el += dt;
      var img = stage.querySelector(".f.pan.on"); if (!img) return;
      var p = ease(Math.max(0, Math.min(1, (el - HOLD) / (every - 2 * HOLD))));
      img.style.transform = "translateY(" + (-panMax(img, stage) * p).toFixed(1) + "px)";
    });
  }

  function scroll(fx) {
    var stage = fx.querySelector(".stage"), img = stage.querySelector(".f.pan"), s = reg(fx, 0, null);
    var HOLD = 1800, RUN = +fx.getAttribute("data-every") || 26000, END = 2600, FADE = 500, el = 0, last = 0;
    var cap = fx.querySelector(".fxcap"); if (cap) cap.textContent = capOf(img);
    s.reset = function () { el = 0; };
    loops.push(function (now) {
      var dt = Math.min(64, now - (last || now)); last = now;
      if (!s.paused) el += dt;
      if (el > HOLD + RUN + END + FADE) el = 0;
      img.classList.toggle("rst", el > HOLD + RUN + END);
      var p = ease(Math.max(0, Math.min(1, (el - HOLD) / RUN)));
      img.style.transform = "translateY(" + (-panMax(img, stage) * p).toFixed(1) + "px)";
    });
  }

  function plain(fx) { reg(fx, 0, null); }

  function setTabs(tabs, i) {
    tabs.forEach(function (t, j) {
      t.classList.toggle("on", j === i); t.classList.toggle("done", j < i);
      t.setAttribute("aria-selected", j === i ? "true" : "false");
      var bi = t.querySelector("i"); if (bi && j === i) { bi.style.animation = "none"; void bi.offsetWidth; bi.style.animation = ""; }
      if (j === i) keepIn(t);
    });
  }
  function keepIn(t) {
    var P = t.parentNode; if (!P || P.scrollWidth <= P.clientWidth + 2) return;
    var tr = t.getBoundingClientRect(), pr = P.getBoundingClientRect();
    var d = (tr.left + tr.width / 2) - (pr.left + pr.width / 2);
    if (Math.abs(d) > 4) P.scrollTo({ left: P.scrollLeft + d, behavior: "smooth" });
  }
  function lerp(a, b, e) { return a + (b - a) * e; }

  function twall(fx) {
    var st = fx.querySelector(".stage"), P = st.querySelector(".twp"), T = $$(P, ".tile"), n = T.length;
    var tabs = $$(fx, ".tab"), every = +fx.getAttribute("data-every") || 2000, FLY = Math.min(760, every * .4);
    var COLS = n > 4 ? 3 : 2, i = 0, from = 0, el = 0, last = 0, W = 0, H = 0, G = 0;
    fx.style.setProperty("--every", every + "ms");
    var s = reg(fx, 0, null);
    var show = bar(fx, n, function (k) { go(k); });
    function lay() {
      W = st.clientWidth; H = st.clientHeight; G = W * .07;
      T.forEach(function (t, k) {
        var c = k % COLS, r = Math.floor(k / COLS);
        t.style.width = W + "px"; t.style.height = H + "px"; t.style.left = c * (W + G) + "px"; t.style.top = r * (H + G) + "px";
      });
    }
    s.reset = function () { go(0); from = 0; };
    function ctr(k) { var c = k % COLS, r = Math.floor(k / COLS); return [c * (W + G) + W / 2, r * (H + G) + H / 2]; }
    function go(k) {
      from = i; i = (k + n) % n; el = 0;
      T.forEach(function (t, j) { t.classList.toggle("on", j === i); });
      setTabs(tabs, i);
      show(i, capOf(T[i]));
    }
    tabs.forEach(function (t, j) { t.addEventListener("click", function () { go(j); }); });
    swipe(st, function () { go(i + 1); }, function () { go(i - 1); });
    loops.push(function (now) {
      var dt = Math.min(64, now - (last || now)); last = now;
      if (st.clientWidth !== W || st.clientHeight !== H) lay();
      if (!s.paused) { el += dt; if (el >= every) go(i + 1); }
      var e = ease(Math.min(1, el / FLY)), a = ctr(from), b = ctr(i);
      var ox = lerp(a[0], b[0], e), oy = lerp(a[1], b[1], e), dip = from === i ? 0 : Math.sin(Math.PI * e);
      var sc = .84 - .4 * dip, ry = -8 - 12 * dip, rx = 4 + 6 * dip;
      P.style.transformOrigin = ox + "px " + oy + "px";
      P.style.transform = "translate(" + (W / 2 - ox).toFixed(1) + "px," + (H / 2 - oy).toFixed(1) + "px) scale(" + sc.toFixed(4) + ") rotateX(" + rx.toFixed(2) + "deg) rotateY(" + ry.toFixed(2) + "deg)";
    });
    lay(); go(0);
  }

  function cam(fx) {
    var st = fx.querySelector(".stage"), Wp = st.querySelector(".camw"), F = $$(Wp, ".f"), R = Wp.querySelector(".ring");
    var S = JSON.parse(fx.getAttribute("data-shots") || "[]"), n = S.length, i = 0, el = 0, last = 0, FLY = 650;
    var from = S[0].z, cur = S[0].z, ST = $$(fx, ".st7"), sf = -1;
    var s = reg(fx, 0, null);
    var show = bar(fx, n, function (k) { go(k); });
    ST.forEach(function (t, j) { t.addEventListener("click", function () { for (var m = 0; m < n; m++) if (S[m].f === j) { go(m); return; } }); });
    function steps() {
      var f = S[i].f; if (f === sf || !ST.length) return; sf = f;
      var t = 0; for (var m = i; m < n && S[m].f === f; m++) t += S[m].ms;
      fx.style.setProperty("--every", t + "ms");
      setTabs(ST, f);
    }
    s.reset = function () { go(0); from = S[0].z; cur = S[0].z; };
    function cl(z) { var k = Math.max(1, z[2]), h = .5 / k; return [Math.min(1 - h, Math.max(h, z[0])), Math.min(1 - h, Math.max(h, z[1])), k]; }
    function mix(a, b, e) { return [lerp(a[0], b[0], e), lerp(a[1], b[1], e), Math.exp(lerp(Math.log(a[2]), Math.log(b[2]), e))]; }
    function go(k) {
      from = cur.slice(); i = (k + n) % n; el = 0;
      F.forEach(function (im, j) { im.classList.toggle("on", j === S[i].f); });
      R.style.transition = "none"; R.classList.remove("on"); void R.offsetWidth; R.style.transition = "";
      var r = S[i].ring;
      if (r) { R.style.left = r[0] * 100 + "%"; R.style.top = r[1] * 100 + "%"; R.style.width = r[2] * 100 + "%"; R.style.height = r[3] * 100 + "%"; }
      show(i, S[i].cap || "");
      if (i === 0 || S[i].f !== S[(i + n - 1) % n].f || k !== i) sf = -1;
      steps();
    }
    swipe(st, function () { go(i + 1); }, function () { go(i - 1); });
    loops.push(function (now) {
      var dt = Math.min(64, now - (last || now)); last = now;
      if (!s.paused) { el += dt; if (el >= S[i].ms) go(i + 1); }
      var sh = S[i], b = cl(sh.z), z = mix(cl(from), b, ease(Math.min(1, el / FLY)));
      if (sh.to && el > FLY) z = mix(b, cl(sh.to), ease(Math.min(1, (el - FLY) / Math.max(1, sh.ms - FLY - 150))));
      cur = z;
      var W = st.clientWidth, H = st.clientHeight;
      Wp.style.transform = "translate(" + (W / 2 - z[0] * W * z[2]).toFixed(1) + "px," + (H / 2 - z[1] * H * z[2]).toFixed(1) + "px) scale(" + z[2].toFixed(4) + ")";
      if (sh.ring) { R.style.borderWidth = (3 / z[2]).toFixed(2) + "px"; R.style.borderRadius = (6 / z[2]).toFixed(2) + "px"; R.classList.toggle("on", el > FLY * .85 || s.paused); }
    });
    go(0);
  }

  function flip(fx) {
    var st = fx.querySelector(".stage"), C = st.querySelector(".flipc"), A = $$(C, ".face.fr img"), B = $$(C, ".face.bk img"), n = A.length, i = 0, back = false, s;
    var show = bar(fx, n, function (k) { go(k); s.last = performance.now(); });
    function go(k) {
      k = (k + n) % n; if (k === i) return;
      var L = back ? A : B;
      L.forEach(function (im, j) { im.classList.toggle("on", j === k); });
      back = !back; C.classList.toggle("b", back); i = k;
      show(i, capOf(A[i]));
    }
    st.addEventListener("click", function () { go(i + 1); s.last = performance.now(); });
    s = reg(fx, +fx.getAttribute("data-every") || 2200, function () { go(i + 1); });
    s.reset = function () { go(0); };
    swipe(st, function () { go(i + 1); s.last = performance.now(); }, function () { go(i - 1); s.last = performance.now(); });
    A.forEach(function (im, j) { im.classList.toggle("on", j === 0); });
    show(0, capOf(A[0]));
  }

  var NS = "http://www.w3.org/2000/svg";
  function pulse(svg, r) {
    var g = document.createElementNS(NS, "g"), o = { g: g, c: [] };
    [[2.3, "ph"], [1, "pz"], [.78, "pt"], [.6, "pt"], [.45, "pt"]].forEach(function (d) {
      var c = document.createElementNS(NS, "circle"); c.setAttribute("r", (r * d[0]).toFixed(1)); c.setAttribute("class", d[1]); g.appendChild(c); o.c.push(c);
    });
    g.style.display = "none"; svg.appendChild(g); return o;
  }
  function plen(p) { if (!p._len) { try { p._len = p.getTotalLength(); } catch (e) { p._len = 0; } } return p._len; }
  function at(p, f) { var L = plen(p); return L ? p.getPointAtLength(Math.max(0, Math.min(1, f)) * L) : { x: 0, y: 0 }; }
  function flash(el) { if (!el) return; el.classList.remove("fl"); void el.getBBox; el.getBoundingClientRect(); el.classList.add("fl"); }
  function shown(svg) { return svg.getBoundingClientRect().width > 0; }

  function droad(fx) {
    var s = reg(fx, 0, null), last = 0, t = 0;
    s.reset = function () { t = 0; };
    var TA = 110, TB = 330, TC = 120, END = TA + TB + TC, PER = 1650, OFF = 550, TR = [0, 26, 52, 78];
    var V = [[214.6, .4, 1, " °C"], [12480, 60, 0, " /h"], [4.21, .04, 2, " bar"]];
    function fmt(k) {
      var v = V[k], x = v[0].toFixed(v[2]);
      if (k === 1) x = x.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
      return x + v[3];
    }
    function onPhone(k, wide) {
      var x = fmt(k);
      return wide ? x.replace(" °C", "°").replace(" /h", "").replace(" bar", " b") : x.replace(" °C", "").replace(" /h", "").replace(" bar", "");
    }
    var cap = fx.querySelector(".fxcap");
    if (cap) cap.textContent = "Un servidor lejano, tres fábricas, cada pantalla: cada valor recorre todo el camino en bastante menos de un segundo";
    var G = $$(fx, ".stage > svg").map(function (svg) {
      var vb = svg.viewBox.baseVal, r = vb.width > 1000 ? 8 : 4.2, o = { svg: svg, a: [], b: [], c: $$(svg, '[data-leg="c"]'), main: [], sc: [], prev: [-1, -1, -1] };
      for (var k = 0; k < 3; k++) {
        o.a[k] = svg.querySelector('[data-leg="a"][data-site="' + k + '"]');
        o.b[k] = svg.querySelector('[data-leg="b"][data-site="' + k + '"]');
        o.main[k] = pulse(svg, r);
        o.sc[k] = o.c.map(function () { return pulse(svg, r * .85); });
      }
      o.q = function (sel) { return svg.querySelector(sel); };
      return o;
    });
    function place(o, k, u) {
      var P = o.main[k], Q = o.sc[k];
      var vis = false, vis2 = false;
      TR.forEach(function (d, j) {
        var uu = u - d, ci = j === 0 ? [0, 1] : [j + 1];
        var pa = null, pc = null;
        if (uu >= 0 && uu < TA) pa = at(o.a[k], uu / TA);
        else if (uu >= TA && uu < TA + TB) pa = at(o.b[k], (uu - TA) / TB);
        else if (uu >= TA + TB && uu < END) pc = (uu - TA - TB) / TC;
        ci.forEach(function (c) {
          if (pa) { P.c[c].setAttribute("cx", pa.x.toFixed(1)); P.c[c].setAttribute("cy", pa.y.toFixed(1)); P.c[c].style.opacity = 1; vis = true; }
          else P.c[c].style.opacity = 0;
          Q.forEach(function (q, m) {
            if (pc !== null) { var pt = at(o.c[m], pc); q.c[c].setAttribute("cx", pt.x.toFixed(1)); q.c[c].setAttribute("cy", pt.y.toFixed(1)); q.c[c].style.opacity = 1; vis2 = true; }
            else q.c[c].style.opacity = 0;
          });
        });
      });
      P.g.style.display = vis ? "" : "none";
      Q.forEach(function (q) { q.g.style.display = vis2 ? "" : "none"; });
    }
    function events(o, k, p, u) {
      if (p < 0 || u < p) {
        var v = V[k]; v[0] += (Math.random() - .5) * 2 * v[1];
        var e = o.q('[data-v="plc' + k + '"]'); if (e) { e.textContent = fmt(k); flash(e); }
        flash(o.q('[data-n="plc' + k + '"]'));
      }
      if (p < TA && u >= TA) flash(o.q('[data-n="col' + k + '"]'));
      if (p < TA + TB && u >= TA + TB) flash(o.q('[data-n="srv"]'));
      if (p < END && u >= END) {
        for (var m = 0; m < 3; m++) {
          var x = o.q('[data-v="s' + m + '-' + k + '"]');
          if (x) { x.textContent = m === 2 ? onPhone(k, o.svg.viewBox.baseVal.width > 1000) : fmt(k); flash(x); }
          flash(o.q('[data-n="scr' + m + '"]'));
        }
      }
    }
    loops.push(function (now) {
      var dt = Math.min(64, now - (last || now)); last = now;
      if (!s.paused) t += dt;
      G.forEach(function (o) {
        if (!shown(o.svg)) return;
        for (var k = 0; k < 3; k++) {
          var u = ((t - k * OFF) % PER + PER) % PER;
          if (!s.paused) events(o, k, o.prev[k], u);
          o.prev[k] = u;
          place(o, k, u);
        }
      });
    });
  }

  function emg(fx) {
    var s = reg(fx, 0, null), last = 0, t = 0;
    s.reset = function () { t = 0; };
    var D = [5500, 5500, 5500, 5500, 5500], T0 = [], TOT = 0, ph = -1;
    D.forEach(function (d) { T0.push(TOT); TOT += d; });
    var SHORT = ["Normal: the server serves every screen", "Se corta el enlace: servidor inaccesible", "El collector toma el relevo de las pantallas",
      "¿Servidor fuera de alcance? La fábrica conserva su pantalla.", "Vuelve el enlace: el historial se pone al día"];
    var show = bar(fx, D.length, function (k) { t = T0[k] + 1; });
    if (reduce) t = T0[3] + 1500;
    var temp = 86.4, speed = 412, ang = 0, lvl = .58, tr = [], trT = 0;
    for (var k = 0; k < 44; k++) tr.push(86.4 + Math.sin(k / 4) * .6);
    var G = $$(fx, ".stage > svg").map(function (svg) {
      var r = svg.viewBox.baseVal.width > 1000 ? 8 : 4.2, q = function (x) { return svg.querySelector(x); };
      return { svg: svg, fa: q('[data-leg="fa"]'), wan: q('[data-leg="wan"]'), lan: [q('[data-leg="lan0"]'), q('[data-leg="lan1"]')],
        p: pulse(svg, r), l: [pulse(svg, r * .85), pulse(svg, r * .85)], rot: $$(svg, ".rot"), lv: $$(svg, ".lvl"),
        t0: $$(svg, '[data-e="t0"]'), t1: $$(svg, '[data-e="t1"]'), trd: $$(svg, '[data-e="tr"]'), prev: -1, q: q };
    });
    function put(P, pt) { P.g.style.display = pt ? "" : "none"; if (!pt) return; P.c.forEach(function (c) { c.setAttribute("cx", pt.x.toFixed(1)); c.setAttribute("cy", pt.y.toFixed(1)); }); }
    function setPh(k) {
      if (k === ph) return; ph = k;
      fx.setAttribute("data-ph", k);
      fx.classList.toggle("frz", k === 1 || k === 2);
      if (k === 2) { fx.classList.remove("swp"); void fx.offsetWidth; fx.classList.add("swp"); setTimeout(function () { if (ph === 2 || ph === 3) fx.classList.add("em"); }, 480); }
      if (k === 4) { fx.classList.remove("swp"); void fx.offsetWidth; fx.classList.add("swp"); setTimeout(function () { fx.classList.remove("em"); }, 480); }
      if (k === 0) fx.classList.remove("em", "swp");
      if (k === 3) fx.classList.add("em");
      var narrow = matchMedia("(max-width: 640px)").matches;
      show(k, narrow ? SHORT[k] : ["Normal", "Servidor perdido", "El collector toma el relevo", "La pantalla de emergencia", "Back"][k]);
    }
    function arrive(o) {
      temp = Math.max(85.4, Math.min(88.2, temp + (Math.random() - .5) * .5)); speed = Math.max(404, Math.min(420, speed + (Math.random() - .5) * 4));
      o.t0.forEach(function (e) { e.textContent = temp.toFixed(1) + " °C"; flash(e); });
      o.t1.forEach(function (e) { e.textContent = Math.round(speed) + " m/min"; flash(e); });
    }
    loops.push(function (now) {
      var dt = Math.min(64, now - (last || now)); last = now;
      if (!s.paused) { t += dt; if (t >= TOT) t -= TOT; }
      var k = 0; while (k < D.length - 1 && t >= T0[k + 1]) k++;
      setPh(k);
      var u = t - T0[k], alive = k === 0 || k === 3 || k === 4;
      if (alive && !s.paused) { ang = (ang + dt * .42) % 360; lvl = .58 + .14 * Math.sin(now / 1500); trT += dt; }
      G.forEach(function (o) {
        if (!shown(o.svg)) return;
        o.rot.forEach(function (g) { g.setAttribute("transform", "rotate(" + ang.toFixed(1) + " 194 168)"); });
        o.lv.forEach(function (r) { var h = 126 * lvl; r.setAttribute("y", (188 - h).toFixed(1)); r.setAttribute("height", h.toFixed(1)); });
        if (trT > 140 && alive) { trT = 0; tr.push(temp + (Math.random() - .5) * .3); tr.shift(); }
        o.trd.forEach(function (pl) { pl.setAttribute("points", tr.map(function (v, j) { return (28 + j * 8).toFixed(1) + "," + (104 - (v - 85) * 34).toFixed(1); }).join(" ")); });

        var C, w, pt = null, l = null;
        if (k === 0 || k === 4) {
          C = 1500; w = u % C;
          if (w < 120) pt = at(o.fa, w / 120);
          else if (w < 450) pt = at(o.wan, (w - 120) / 330);
          else if (w < 780) pt = at(o.wan, 1 - (w - 450) / 330);
          else if (w < 920) l = (w - 780) / 140;
          if (o.prev >= 0 && o.prev < 920 && w >= 920) arrive(o);
        } else if (k === 3) {
          C = 900; w = u % C;
          if (w < 120) pt = at(o.fa, w / 120);
          else if (w < 260) l = (w - 120) / 140;
          if (o.prev >= 0 && o.prev < 260 && w >= 260) arrive(o);
        } else if (k === 1) {
          C = 1500; w = u % C;
          if (w < 120) pt = at(o.fa, w / 120); else if (w < 400) pt = at(o.wan, Math.min(.5, (w - 120) / 330));
        } else {
          C = 1100; w = u % C;
          if (w < 120) pt = at(o.fa, w / 120);
        }
        o.prev = w;
        put(o.p, pt);
        o.p.c[1].classList.toggle("bad", k === 1 && w > 330);
        o.l.forEach(function (P, j) { put(P, l === null ? null : at(o.lan[j], l)); });
      });
    });
    setPh(0);
  }

  var CALM = 3000, CALM_FADE = 1000, MAXS = 4;
  var CALM_REB = { wipes: 1, deck: 1, coverflow: 1, d2p: 1, loupe: 1, tilt: 1, twall: 1, cam: 1, flip: 1 };
  var CALM_SLIDE = { kb: 1, tabs: 1, steps: 1, phone: 1, typed: 1 };
  (function () {
    var css = ".fx.calm .stage .f{opacity:0!important;transform:none!important;animation:none!important;clip-path:none!important;-webkit-clip-path:none!important;filter:none!important;transition:opacity var(--calmfade,1s) var(--calmease,ease-in-out)!important;z-index:0!important}" +
      ".fx.calm .stage .f.on{opacity:1!important;z-index:2!important}" +
      ".fx.calm .stage .f.prev:not(.on){opacity:0!important;z-index:1!important;transition:opacity 0s linear var(--calmfade,1s)!important}" +
      ".fx.calm .stage.calmst{background:var(--deep,#14202f)}" +
      ".fx.calm .stage.calmst.calmlt{background:linear-gradient(#e9eef3,#dfe6ed)}" +
      "@media (max-width:820px){.fx.calm .tabs{-webkit-mask-image:linear-gradient(90deg,transparent,#000 14px,#000 calc(100% - 28px),transparent);mask-image:linear-gradient(90deg,transparent,#000 14px,#000 calc(100% - 28px),transparent)}}";
    var st = document.createElement("style"); st.setAttribute("data-calm", ""); st.textContent = css; document.head.appendChild(st);
  })();
  function calmShots(fx, k, stage) {
    var L = [];
    if (k === "deck") L = $$(stage, ".dk").map(function (c) { return c.querySelector("img"); });
    else if (k === "coverflow") L = $$(stage, ".card").map(function (c) { return c.querySelector("img"); });
    else if (k === "twall") L = $$(stage, "img.tile");
    else if (k === "flip") L = $$(stage, ".face.fr img");
    else if (k === "d2p") L = $$(stage, ".lap img").concat($$(stage, ".phone img"));
    else if (k === "cam") {
      var F = $$(stage, ".camw .f"), S = [], seen = {};
      try { S = JSON.parse(fx.getAttribute("data-shots") || "[]"); } catch (e) {}
      S.forEach(function (x) { var f = F[x.f]; if (f && !seen[x.f]) { seen[x.f] = 1; if (x.cap) f.setAttribute("data-cap", x.cap); L.push(f); } });
      if (!L.length) L = F;
    }
    else L = $$(stage, ".f");
    return L.filter(Boolean);
  }
  function calmKeep(fx, k, stage, n) {
    var mx = +fx.getAttribute("data-max") || MAXS;
    var K = (fx.getAttribute("data-keep") || "").split(",").filter(function (x) { return x.trim() !== ""; }).map(Number)
      .filter(function (j) { return j >= 0 && j < n; });
    if (K.length) return K.slice(0, mx);
    var I = [];
    if (k === "d2p") {
      var nd = $$(stage, ".lap img").length, np = n - nd, kp = Math.min(2, np), kd = Math.min(nd, mx - kp);
      for (var a = 0; a < kd; a++) I.push(a);
      for (var b = 0; b < mx - kd && b < np; b++) I.push(nd + b);
      return I;
    }
    for (var j = 0; j < n && j < mx; j++) I.push(j);
    return I;
  }
  function calm(fx, k) {
    if (!(CALM_REB[k] || CALM_SLIDE[k])) return k;
    var stage = fx.querySelector(".stage"); if (!stage) return k;
    var L = calmShots(fx, k, stage), I = calmKeep(fx, k, stage, L.length);

    var T = $$(fx, ".tab, .st7, .phl");
    if (T.length === L.length) {
      T.forEach(function (t, j) { if (I.indexOf(j) < 0 && t.parentNode) t.parentNode.removeChild(t); });
      I.forEach(function (j) { var t = T[j]; if (t.parentNode) t.parentNode.appendChild(t); });
    }
    var K = I.map(function (j) { return L[j]; });
    if (CALM_REB[k]) {
      var lt = /\b(lt|rep|paperdesk)\b/.test(stage.className);
      var N = K.map(function (im) {
        var c = document.createElement("img");
        ["src", "srcset", "sizes", "width", "height", "alt", "data-cap"].forEach(function (a) { var v = im.getAttribute(a); if (v !== null) c.setAttribute(a, v); });
        if (!c.getAttribute("data-cap")) c.setAttribute("data-cap", capOf(im));
        c.className = "f"; c.setAttribute("decoding", "async"); c.setAttribute("loading", "lazy");
        return c;
      });
      stage.innerHTML = ""; N.forEach(function (c) { stage.appendChild(c); });
      stage.className = "stage r169 calmst" + (lt ? " calmlt" : "");
      fx.className = fx.className.split(/\s+/).filter(function (c) { return c && !/^(fx-|trx|zk$|fast$|idle$|bigfx$)/.test(c); }).join(" ") + " fx-steps";
      k = "steps";
    } else {
      L.forEach(function (f, j) { if (I.indexOf(j) < 0 && f.parentNode) f.parentNode.removeChild(f); });
      K.forEach(function (f) { f.classList.remove("pan", "on", "prev"); if (f.parentNode) f.parentNode.appendChild(f); });
      fx.className = fx.className.split(/\s+/).filter(function (c) { return c && !/^(trx|zk$|fast$)/.test(c); }).join(" ");
    }
    fx.classList.add("calm");

    var cyc = +fx.getAttribute("data-calm") || CALM, fade = +fx.getAttribute("data-calm-fade") || CALM_FADE;
    fx.style.setProperty("--calmfade", fade + "ms"); fx.style.setProperty("--calmease", "ease-in-out");
    fx.setAttribute("data-every", String(cyc));

    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (es) {
        if (es[0].isIntersecting) { $$(fx, 'img[loading="lazy"]').forEach(function (im) { im.loading = "eager"; }); io.disconnect(); }
      }, { rootMargin: "900px 0px" });
      io.observe(fx);
    }
    return k;
  }

  function scrolled() { document.body.setAttribute("data-scrolled", (window.scrollY || 0) > 40 ? "1" : "0"); }
  window.addEventListener("scroll", scrolled, { passive: true });
  scrolled();

  $$(document, "[data-fx]").forEach(function (fx) {
    var k = fx.getAttribute("data-fx");
    try {
      k = calm(fx, k);
      if (k === "kb" || k === "tabs" || k === "steps") { if (fx.querySelector(".f.pan")) panTabs(fx); slides(fx, k); }
      else if (k === "scroll") scroll(fx);
      else if (k === "wipes") wipes(fx);
      else if (k === "deck") deck(fx);
      else if (k === "coverflow") coverflow(fx);
      else if (k === "d2p") d2p(fx);
      else if (k === "ba") ba(fx);
      else if (k === "loupe") loupe(fx);
      else if (k === "trace") trace(fx);
      else if (k === "typed") typed(fx);
      else if (k === "tilt") tilt(fx);
      else if (k === "wall" || k === "road") plain(fx);
      else if (k === "phone") slides(fx, k);
      else if (k === "twall") twall(fx);
      else if (k === "cam") cam(fx);
      else if (k === "flip") flip(fx);
      else if (k === "droad") droad(fx);
      else if (k === "emg") emg(fx);
    } catch (e) { if (window.console) console.warn("effect", k, e); }
  });
})();
