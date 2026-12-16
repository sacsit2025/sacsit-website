(function () {
  var card = document.querySelector('.hx3 .hxc');
  if (!card) return;
  var NS = 'http://www.w3.org/2000/svg';
  var ai = card.querySelector('.hxc-ai');
  var mods = Array.prototype.slice.call(card.querySelectorAll('.hxc-mods a'));
  var base = card.querySelector('.hxc-base');
  var up = card.querySelector('.hxc-wire.hxc-high .hxc-svg');
  var down = card.querySelector('.hxc-wire.hxc-low .hxc-svg');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function path(svg, d, cls, cap) {
    var p = document.createElementNS(NS, 'path');
    p.setAttribute('d', d);
    p.setAttribute('class', cls);
    if (cap) p.setAttribute('data-cap', cap);
    svg.appendChild(p);
    return p;
  }

  function draw() {
    if (!up || !down) return;
    up.innerHTML = '';
    down.innerHTML = '';

    var uw = up.parentNode.clientWidth, h = up.parentNode.clientHeight;
    var dw = down.parentNode.clientWidth, dh = down.parentNode.clientHeight;
    if (!uw) return;
    up.setAttribute('viewBox', '0 0 ' + uw + ' ' + h);
    down.setAttribute('viewBox', '0 0 ' + dw + ' ' + dh);
    var cx = uw / 2;
    var badge = card.querySelector('.hxc-mods .hxc-ic');
    var end = h - (badge ? (parseFloat(getComputedStyle(badge).height) || 0) / 2 : 0) + 1;
    mods.forEach(function (a, i) {
      var x = a.offsetLeft + a.offsetWidth / 2;
      var d = 'M' + cx + ' 0 C ' + cx + ' ' + (end * 0.62) + ', ' + x + ' ' + (end * 0.38) + ', ' + x + ' ' + end;
      var cap = a.getAttribute('data-cap');
      path(up, d, 'w', cap);
      if (!reduce) {
        var p = path(up, d, 'p');
        p.style.animationDelay = (i * 0.37) + 's';
      }
      var d2 = 'M' + x + ' 0 V ' + dh;
      path(down, d2, 'w', cap);
      if (!reduce) {
        var q = path(down, d2, 'p');
        q.style.animationDelay = (1.3 + i * 0.37) + 's';
      }
    });
    sync();
  }

  function sync() {
    mods.forEach(function (a) {
      var on = a.classList.contains('is-lit');
      var cap = a.getAttribute('data-cap');
      card.querySelectorAll('.hxc-svg .w[data-cap="' + cap + '"]').forEach(function (p) {
        p.classList.toggle('on', on);
      });
    });
  }

  if (window.MutationObserver) {
    var mo = new MutationObserver(sync);
    mods.forEach(function (a) { mo.observe(a, { attributes: true, attributeFilter: ['class'] }); });
  }

  var t;
  window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(draw, 120); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
  window.addEventListener('load', draw);
  draw();
})();
