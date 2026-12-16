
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
    var tabs = $$(fx, ".tab, .st7");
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
    var K = ["w-diag", "w-iris", "w-sweep"];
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
    var s = reg(fx, 0, null);
    s.reset = function () { tt = 0; cx = .5; cy = .45; pick(0); };
    var show = bar(fx, n, function (k) { pick(k); tt = k * 15; });
    function pick(k) { which = k; B.forEach(function (b, j) { b.classList.toggle("on", j === k); }); Z.forEach(function (z, j) { z.classList.toggle("on", j === k); }); show(k, capOf(B[k])); }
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
        var tx = .5 + .34 * Math.sin(tt * .45), ty = .5 + .3 * Math.sin(tt * .7 + 1.1);
        cx += (tx - cx) * .04; cy += (ty - cy) * .04;
        var k = Math.floor(tt / 15) % n; if (k !== which) pick(k);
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
    } catch (e) { if (window.console) console.warn("effect", k, e); }
  });
})();
