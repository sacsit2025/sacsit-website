(function () {
  var rows = document.querySelectorAll(".tabs");
  function upd(t) {
    var max = t.scrollWidth - t.clientWidth;
    t.classList.toggle("fl", t.scrollLeft > 4);
    t.classList.toggle("fr", max > 4 && t.scrollLeft < max - 4);
  }
  Array.prototype.forEach.call(rows, function (t) {
    upd(t);
    t.addEventListener("scroll", function () { upd(t); }, { passive: true });
    window.addEventListener("resize", function () { upd(t); });
    new MutationObserver(function () {
      if (t.scrollWidth <= t.clientWidth) return;
      var a = t.querySelector(".tab.on");
      if (!a) return;
      var left = a.offsetLeft - (t.clientWidth - a.offsetWidth) / 2;
      t.scrollTo({ left: Math.max(0, left), behavior: "smooth" });
    }).observe(t, { subtree: true, attributes: true, attributeFilter: ["class"] });
  });
})();
