(function () {
  "use strict";
  var R = 1.45;
  var FOCUS = {

    "scada-synoptics-1": [.42, .4, 1], "scada-synoptics-2": [.35, .4, 1], "scada-synoptics-3": [.62, .4, 1], "scada-synoptics-4": [.45, .4, 1],
    "sc2-lib-r1": [.72, .4, 1], "sc2-lib-r2": [.76, .4, 1], "sc2-lib-r3": [.76, .4, 1], "sc2-lib-r4": [.48, .4, 1], "sc2-lib-r5": [.3, .4, 1],
    "scada-alarms-live": [.27, .4, 1], "scada-alarms-open": [.15, .4, 1], "scada-alarms-3": [.2, .55, 1], "scada-alarms-4": [.25, .5, 1], "scada-alarms-5": [.4, .7, 1],
    "sc5-trend-11": [.35, .45, 1], "sc5-trend-12": [.4, .45, 1], "scada-trends-2": [.75, .4, 1], "scada-trends-3": [.3, .5, 1], "scada-trends-5": [.25, .5, 1],
    "scada-historian-1": [.43, .5, 1], "scada-historian-2": [.66, .5, 1], "sc5-hist-13": [.3, .4, 1], "sc5-hist-14": [.42, .4, 1],
    "sc2-sym-01": [.36, .45, 1], "sc2-sym-02": [.62, .4, 1], "sc2-sym-05": [.2, .5, 1], "sc2-sym-06": [.22, .45, 1], "sc2-sym-07": [.22, .45, 1], "sc2-sym-09": [.27, .35, 1],
    "sc2-dup-01": [.3, .42, 1], "sc2-dup-02": [.62, .42, 1], "sc2-dup-04": [.26, .35, 1], "sc2-dup-05": [.42, .45, 1],
    "sc2-lay-01": [.78, .35, 1], "sc2-lay-03": [.78, .35, 1], "sc2-lay-04": [.88, .38, 1], "sc2-lay-06": [.47, .7, 1],
    "sc2-pre-01": [.3, .45, 1], "sc2-pre-02": [.38, .45, 1],
    "sc2-ctl-01": [.55, .4, 1], "sc2-ctl-02": [.72, .45, 1], "sc2-ctl-03": [.6, .35, 1], "sc2-ctl-04": [.55, .4, 1], "sc2-ctl-06": [.78, .45, 1],
    "tl5-01": [.38, .55, 1], "tl5-02": [.38, .55, 1], "tl5-03": [.38, .55, 1], "tl5-04": [.38, .55, 1], "tl5-05": [.38, .55, 1], "tl5-06": [.38, .55, 1], "tl5-goto": [.58, .7, 1],
    "scada-taglens-1": [.3, .35, 1], "scada-taglens-2": [.3, .4, 1], "scada-taglens-3": [.3, .4, 1], "scada-taglens-4": [.8, .5, 1],
    "scada-rights-1": [.35, .3, R], "scada-rights-2": [.3, .3, R], "scada-rights-3": [.45, .45, R], "scada-rights-4": [.24, .25, R], "scada-rights-5": [.28, .3, 1],

    "emsp-01": [.3, .4, 1], "eps6-oeecard": [.42, .35, 1], "eps6-period": [.42, .35, 1],
    "emsm-line-far": [.25, .4, 1], "emsm-line-close": [.25, .4, 1], "eps6-backlog": [.24, .4, 1],
    "emsp-05": [.25, .4, 1], "rp5-m1": [.22, .4, 1], "eps6-p01": [.41, .35, 1], "eps6-p02": [.42, .35, 1],
    "emsm-quality-far": [.24, .4, 1], "emsm-quality-close": [.24, .4, 1], "emsp-08": [.24, .4, 1],
    "emsp-06": [.4, .4, 1], "eps6-hours": [.45, .4, 1], "eps6-cause": [.32, .4, 1],
    "nrg-plant-far": [.3, .4, 1], "nrg-plant-close": [.3, .4, 1], "nrg-plant-night": [.25, .4, 1],
    "eps7-nrg-en-day": [.22, .4, 1], "eps7-nrg-en-week": [.22, .4, 1], "eps7-nrg-en-month": [.22, .4, 1],
    "repn-11": [.27, .2, R], "eps6-h-hours": [.27, .2, R], "eps6-h-open": [.27, .3, 1.3], "eps-handover-3": [.27, .6, R],

    "cmms-type-1": [.45, .4, 1], "cmms-type-2": [.7, .4, 1], "cmms-type-3": [.42, .4, 1],
    "cm2-m02": [.33, .4, 1], "cmms-meters-2": [.3, .4, 1], "cmms-meters-3": [.4, .4, 1],
    "cmms-fault-1": [.3, .4, 1], "cmms-fault-2": [.5, .45, 1.2], "cmms-fault-3": [.45, .4, 1],
    "cm2-m04": [.35, .4, 1], "cm2-t01": [.5, .3, 1], "cm2-t02": [.5, .4, 1], "cm2-t03": [.5, .5, 1],
    "cm2-m05": [.3, .4, 1], "cm2-m10": [.38, .4, 1],
    "cmms-record-1": [.27, .14, R], "cmms-record-2": [.27, .25, 1.3], "cmms-record-3": [.27, .3, 1.3], "cmms-record-4": [.24, .4, 1],
    "cm2-m09": [.35, .4, 1], "cm5-s01": [.38, .4, 1], "cm5-s02": [.45, .4, 1], "cm5-s03": [.45, .4, 1],

    "repn-08": [.27, .4, R], "repn-09": [.27, .3, R], "repn-10": [.27, .25, R], "repn-12": [.27, .3, R], "repn-13": [.27, .5, R],
    "repb-01": [.5, .4, 1.3], "repb-02": [.75, .4, 1], "repb-03": [.78, .4, 1], "repb-04": [.5, .5, 1.3],
    "rep-design-1": [.3, .4, 1], "rep-design-2": [.48, .4, 1.2], "rep-design-3": [.45, .4, 1],
    "rep-seal-1": [.27, .6, R], "rep-seal-2": [.21, .25, 1.3], "rep-seal-3": [.27, .14, R],
    "rp5-m2": [.25, .4, 1], "rp5-m3": [.25, .4, 1], "rp5-m4": [.22, .4, 1],
    "rep-letter-1": [.38, .4, 1], "rep-letter-2": [.4, .3, 1.2], "rep-letter-3": [.44, .4, 1],
    "rep-sheets-3": [.24, .4, 1], "rep-sheets-4": [.27, .25, 1.3],
    "rep-phone-1": [.4, .35, 1.1], "rep-phone-2": [.5, .3, 1], "rep-phone-3": [.5, .35, 1],
    "rep-energy-1": [.42, .4, 1], "rep-energy-2": [.3, .4, 1], "rep-energy-3": [.45, .4, 1], "rep-energy-4": [.5, .4, 1.2]
  };
  var extra = window.SOP_PHONE_FOCUS || {};
  for (var k in extra) if (Object.prototype.hasOwnProperty.call(extra, k)) FOCUS[k] = extra[k];
  var DEF = [0.32, 0.4, 1];
  var mq = window.matchMedia("(max-width: 600px)");
  function $$(r, s) { return Array.prototype.slice.call(r.querySelectorAll(s)); }
  function key(im) {
    var s = (im.getAttribute("src") || "").split("?")[0].split("/").pop() || "";
    return s.replace(/\.(webp|png|jpe?g|avif)$/i, "").replace(/-m$/, "");
  }
  function stages() {
    return $$(document, ".fx .stage").filter(function (st) {
      if (/\b(droadst|emgst|phst|d2p)\b/.test(st.className)) return false;
      if (st.closest(".fx-ba,.fx-droad,.fx-emg")) return false;
      return st.querySelector("img.f") && (st.classList.contains("calmst") || st.classList.contains("r169"));
    });
  }
  function place(st) {
    var W = st.clientWidth, H = st.clientHeight;
    if (!W || !H) return;
    $$(st, "img.f").forEach(function (im) {
      if (im.classList.contains("pan")) return;
      var nw = +im.getAttribute("width") || im.naturalWidth, nh = +im.getAttribute("height") || im.naturalHeight;
      if (!nw || !nh) return;
      var f = FOCUS[key(im)] || DEF, ar = nw / nh;
      var ih = Math.max(H, W / ar) * (f[2] || 1), iw = ih * ar;
      var left = Math.min(0, Math.max(W - iw, W / 2 - f[0] * iw));
      var top = Math.min(0, Math.max(H - ih, H / 2 - f[1] * ih));
      var s = im.style;
      s.inset = "auto"; s.right = "auto"; s.bottom = "auto";
      s.left = left.toFixed(1) + "px"; s.top = top.toFixed(1) + "px";
      s.width = iw.toFixed(1) + "px"; s.height = ih.toFixed(1) + "px";
      s.maxWidth = "none"; s.objectFit = "fill";
      if (!im.hasAttribute("data-pc-sizes")) {
        im.setAttribute("data-pc-sizes", im.getAttribute("sizes") || "");
        im.setAttribute("sizes", "(max-width: 600px) " + Math.min(400, Math.round(iw / (window.innerWidth || W) * 100)) + "vw, " + (im.getAttribute("data-pc-sizes") || "100vw"));
      }
    });
  }
  function clear(st) {
    $$(st, "img.f").forEach(function (im) {
      ["inset", "right", "bottom", "left", "top", "width", "height", "maxWidth", "objectFit"].forEach(function (p) { im.style[p] = ""; });
      if (im.hasAttribute("data-pc-sizes")) { var o = im.getAttribute("data-pc-sizes"); if (o) im.setAttribute("sizes", o); else im.removeAttribute("sizes"); im.removeAttribute("data-pc-sizes"); }
    });
  }

  function rowOf(t) { return t.querySelector(".tab, .st7"); }
  function fades(t) {
    var max = t.scrollWidth - t.clientWidth;
    t.classList.toggle("pc-l", max > 4 && t.scrollLeft > 4);
    t.classList.toggle("pc-r", max > 4 && t.scrollLeft < max - 4);
  }
  function fit(t) {
    if (!mq.matches) { t.classList.remove("pc-wrap", "pc-scroll", "pc-l", "pc-r"); return; }
    var b = rowOf(t); if (!b) return;
    t.classList.remove("pc-scroll", "pc-l", "pc-r"); t.classList.add("pc-wrap");
    var bh = b.offsetHeight, gap = parseFloat(getComputedStyle(t).rowGap) || 6;
    var lines = Math.round((t.clientHeight + gap) / (bh + gap));
    if (lines > 2) { t.classList.remove("pc-wrap"); t.classList.add("pc-scroll"); fades(t); }
  }
  function follow(t) {
    if (!t.classList.contains("pc-scroll")) return;
    var a = t.querySelector(".tab.on, .st7.on"); if (!a) return;
    t.scrollTo({ left: Math.max(0, a.offsetLeft - (t.clientWidth - a.offsetWidth) / 2), behavior: "smooth" });
  }
  var rows = [];
  function all() {
    var on = mq.matches;
    stages().forEach(function (st) { st.classList.toggle("pcs", on); if (on) place(st); else clear(st); });
    rows.forEach(fit);
  }
  function init() {
    rows = $$(document, ".fx .tabs, .fx .steps7");
    rows.forEach(function (t) {
      t.addEventListener("scroll", function () { fades(t); }, { passive: true });
      new MutationObserver(function () { follow(t); }).observe(t, { subtree: true, attributes: true, attributeFilter: ["class"] });
    });
    all();
    var tm; window.addEventListener("resize", function () { clearTimeout(tm); tm = setTimeout(all, 120); });
    if (mq.addEventListener) mq.addEventListener("change", all); else if (mq.addListener) mq.addListener(all);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { rows.forEach(fit); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
