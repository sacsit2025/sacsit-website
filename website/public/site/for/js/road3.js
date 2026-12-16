(function () {
  var root = document.querySelector('[data-fx="road3"]');
  if (!root) return;
  var steps = [].slice.call(root.querySelectorAll('.r3-step'));
  var shots = [].slice.call(root.querySelectorAll('.r3-img'));
  var cap = root.querySelector('.r3-cap');
  var pp = root.closest('section').querySelector('.r3-pp');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cur = 0, held = -1, paused = false, timer = null, lastStep = -1;
  var vis = reduce || !('IntersectionObserver' in window);
  function paint() { root.classList.toggle('paused', paused || !vis); }
  function inView(el, cb) {
    var T = []; for (var k = 0; k <= 20; k++) T.push(k / 20);
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var H = window.innerHeight || document.documentElement.clientHeight;
        cb(e.isIntersecting && (e.intersectionRatio >= .4 || e.intersectionRect.height >= .4 * H), !e.isIntersecting);
      });
    }, { threshold: T }).observe(el);
  }

  function stepOf(k) { return +shots[k].getAttribute('data-step'); }
  function subOf(k) { return +shots[k].getAttribute('data-sub'); }
  function ms(k) { return Math.max(5500, +shots[k].getAttribute('data-ms') || 0); }
  function stepShots(s) { return shots.map(function (_, k) { return k; }).filter(function (k) { return stepOf(k) === s; }); }

  function show(k) {
    cur = k;
    var s = stepOf(k), sub = subOf(k);
    shots.forEach(function (im, j) { im.classList.toggle('on', j === k); });
    steps.forEach(function (st, j) {
      var on = j === s;
      st.classList.toggle('on', on);
      st.setAttribute('aria-selected', on ? 'true' : 'false');
      st.tabIndex = on ? 0 : -1;
      [].slice.call(st.querySelectorAll('.r3-subs li')).forEach(function (li, i) { li.classList.toggle('on', on && i === sub); });
    });
    root.classList.toggle('live', shots[k].hasAttribute('data-live'));
    cap.innerHTML = '<time>' + shots[k].getAttribute('data-when') + '</time><span>' + shots[k].getAttribute('data-cap') + '</span>';
    if (s !== lastStep || (held >= 0 && k === stepShots(s)[0])) bar(s);
    lastStep = s;
    schedule();
  }

  function bar(s) {
    steps.forEach(function (st) { st.classList.remove('run', 'held'); });
    if (reduce) return;
    var st = steps[s];
    if (held >= 0) { st.classList.add('held'); return; }
    st.style.setProperty('--r3-dur', stepShots(s).reduce(function (a, k) { return a + ms(k); }, 0) + 'ms');
    void st.offsetWidth;
    st.classList.add('run');
  }

  function schedule() {
    clearTimeout(timer);
    if (reduce || paused || !vis || document.hidden) return;
    timer = setTimeout(next, ms(cur));
  }

  function next() {
    if (held >= 0) {
      var list = stepShots(held), i = list.indexOf(cur);
      show(list[(i + 1) % list.length]);
    } else {
      show((cur + 1) % shots.length);
    }
  }

  steps.forEach(function (st, s) {
    function pick() { held = s; lastStep = -1; show(stepShots(s)[0]); }
    st.addEventListener('click', pick);
    st.addEventListener('keydown', function (e) {
      var k = e.key, j = null;
      if (k === 'Enter' || k === ' ') { e.preventDefault(); pick(); return; }
      if (k === 'ArrowRight') j = (s + 1) % steps.length;
      else if (k === 'ArrowLeft') j = (s - 1 + steps.length) % steps.length;
      if (j === null) return;
      e.preventDefault(); held = j; lastStep = -1; show(stepShots(j)[0]); steps[j].focus();
    });
  });

  if (pp) pp.addEventListener('click', function () {
    paused = !paused;
    paint();
    pp.setAttribute('aria-pressed', paused ? 'true' : 'false');
    pp.textContent = paused ? 'Play' : 'Pause';
    if (!paused) schedule(); else clearTimeout(timer);
  });

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) clearTimeout(timer); else schedule();
  });

  window.addEventListener('load', function () {
    root.querySelectorAll('img[loading="lazy"]').forEach(function (im) { im.loading = 'eager'; });
  });

  if (!vis) inView(root, function (on, gone) {
    if (gone) { vis = false; paint(); clearTimeout(timer); held = -1; lastStep = -1; show(0); return; }
    if (on && !vis) { vis = true; paint(); lastStep = -1; show(stepShots(held >= 0 ? held : stepOf(cur))[0]); }
    else if (!on && vis) { vis = false; paint(); clearTimeout(timer); }
  });
  paint();
  show(reduce ? shots.length - 1 : 0);
})();
