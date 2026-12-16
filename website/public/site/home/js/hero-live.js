(function () {
  var stage = document.querySelector('.hx3 .hx-stage');
  if (!stage) return;

  var glass = '2', frost = true;
  var hero2 = document.querySelector('.hx3.hx-v2'), card2 = hero2 && hero2.querySelector('.hxc');
  if (hero2 && card2) {

    var alignR = function () {
      var r = 0;
      [].forEach.call(document.querySelectorAll('header a'), function (a) {
        if (/try it today/i.test(a.textContent)) { var b = a.getBoundingClientRect(); if (b.width > 0 && b.right > r) r = b.right; }
      });
      if (!r || innerWidth < 1181) { card2.style.width = ''; return; }
      hero2.style.setProperty('--hx-r', Math.max(16, Math.round(hero2.getBoundingClientRect().right - r)) + 'px');

      var off = hero2.querySelector('.hx-offer');
      card2.style.width = '';
      if (off) {
        var room = (r - off.getBoundingClientRect().right - 26) / 1.094;
        if (card2.offsetWidth > room) card2.style.width = Math.max(470, Math.floor(room)) + 'px';
      }
    };
    alignR(); addEventListener('resize', alignR); addEventListener('load', alignR);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(alignR);
  }
  var sec = stage.querySelector('.hx-sec span');
  var count = stage.querySelector('.hx-count');
  var screens = [].slice.call(stage.querySelectorAll('.hx-scr[data-mod]'));
  var order = ['scada', 'ems', 'eps'];
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var START = 192, LOOP = 47;
  var t0 = Date.now(), moment = 0, live = true, timers = [], lightTimer = 0;

  function fmt(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  function tick() {
    var s = ((Date.now() - t0) / 1000) % LOOP;
    var shown = 12 + Math.floor(s);
    if (sec) sec.textContent = shown < 10 ? '0' + shown : String(shown);
    if (count) count.textContent = fmt(Math.round(400 * (START + s) / 60));
  }
  function light() {
    var mod = order[moment % order.length];
    screens.forEach(function (el) { el.classList.toggle('on', el.getAttribute('data-mod') === mod); });
    var cap = (glass === '2' ? { eps: 'scada', ems: 'reporting', scada: 'ems' } : { scada: 'ems', ems: 'scada', eps: 'eps' })[mod];
    [].forEach.call(document.querySelectorAll('.hx3 [data-cap]'), function (el) {
      el.classList.toggle('is-lit', el.getAttribute('data-cap') === cap);
    });
    moment++;
  }
  function start() {
    if (timers.length) return;
    stage.classList.remove('paused');
    timers.push(setInterval(tick, 150));
    if (!lightTimer) lightTimer = setInterval(light, 4000);
  }
  function stop() {
    timers.forEach(clearInterval); timers = [];
    if (!frost && lightTimer) { clearInterval(lightTimer); lightTimer = 0; }
    stage.classList.add('paused');
  }

  tick(); light();
  if (still) return;
  if (frost) lightTimer = setInterval(light, 4000);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      live = es[0].isIntersecting; live ? start() : stop();
    }, { threshold: 0.05 }).observe(stage);
  } else start();
  document.addEventListener('visibilitychange', function () { document.hidden ? stop() : (live && start()); });
})();
