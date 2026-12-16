
(function () {
  var sec = document.querySelector('#platform.pf');
  if (!sec) return;
  var wrap = sec.querySelector('.pf-wrap');
  var stage = sec.querySelector('.pf-stage');
  var floors = [].slice.call(sec.querySelectorAll('.pf-floor'));
  var N = floors.length;
  var sets = floors.map(function (f) {
    var first = f.querySelector('.pf-slab .pf-scr'), alts = [].slice.call(f.querySelectorAll('.pf-slab .pf-alt'));
    var caps = [first].concat(alts).map(function (im) { return im ? im.getAttribute('data-cap') || '' : ''; });
    return {els: [first].concat(alts), alts: alts, caps: caps, n: 1 + alts.length, j: -1, t: 0, pc: f.querySelector('.pf-pc')};
  });


  sets.forEach(function (s, i) {
    if (s.n < 2) return;
    var row = document.createElement('div');
    row.className = 'pf-dots'; row.setAttribute('role', 'group'); row.setAttribute('aria-label', 'Pictures');
    s.dots = [];
    for (var a = 0; a < s.n; a++) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'pf-d'; b.setAttribute('aria-label', 'Image ' + (a + 1) + ' of ' + s.n);
      b.appendChild(document.createElement('i'));
      (function (a) { b.addEventListener('click', function (e) { e.stopPropagation(); jump(i, a); }); })(a);
      row.appendChild(b); s.dots.push(b);
    }
    var after = s.pc || floors[i].querySelector('.pf-cap');
    after.parentNode.insertBefore(row, after.nextSibling);
  });
  var spine = sec.querySelector('.pf-spine');
  var fill = spine.querySelector('.pf-fill');
  var pulse = spine.querySelector('.pf-pulse');
  var nodes = [].slice.call(spine.querySelectorAll('.pf-node'));
  var base = sec.querySelector('.pf-base');
  var pp = sec.querySelector('.pf-pp');
  var mqDesk = window.matchMedia('(min-width: 900px)');
  var mqRed = window.matchMedia('(prefers-reduced-motion: reduce)');
  var STEP = 2000;                 
  var k = 1, geo = null;
  var active = -1, paused = false, inView = false, started = false;
  var tclock = 0, sclock = 0, last = 0, stepAt = 0;
  var legs = [], leg = {from: -1, to: -1, dur: 1, fade: 0, t0: 0}, pend = null;

  function desk() { return mqDesk.matches; }

  
  
  function showPic(i, j, snap) {
    var s = sets[i], prev = s.j;
    if (prev === j && !snap) return;
    clearTimeout(s.t);
    if (snap || prev < 0 || j !== prev + 1) {
      s.els.forEach(function (el, a) {
        el.classList.add('snap');
        el.classList.remove('sink');
        if (a === 0) el.classList.toggle('hid', j > 0); else el.classList.toggle('on', a === j);
      });
      void floors[i].offsetWidth;
      s.els.forEach(function (el) { el.classList.remove('snap'); });
    } else {
      var out = s.els[prev];
      s.els[j].classList.add('on');
      out.classList.add('sink');
      s.t = setTimeout(function () {
        out.classList.add('snap');
        out.classList.remove('sink');
        if (prev === 0) out.classList.add('hid'); else out.classList.remove('on');
        void out.offsetWidth;
        out.classList.remove('snap');
      }, 1050);
    }
    if (s.pc && prev !== j) {
      s.pc.textContent = s.caps[j] || '';
      if (!snap && s.pc.animate) s.pc.animate([{opacity: 0}, {opacity: 1}], {duration: 500, easing: 'ease-out'});
    }
    s.j = j;
    if (s.dots) s.dots.forEach(function (d, a) { d.classList.toggle('on', a === j); if (a === j) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
  }
  function reduced() { return mqRed.matches; }

  
  function rel(el) {
    var r = el.getBoundingClientRect(), s = stage.getBoundingClientRect();
    return {x: (r.left + r.width / 2 - s.left) / k, y: (r.top + r.height / 2 - s.top) / k};
  }
  function fit() {
    if (desk()) {
      k = Math.min(1, wrap.clientWidth / 1360);
      stage.style.setProperty('--k', k);
      wrap.style.setProperty('--k', k);
      wrap.style.height = Math.round(640 * k) + 'px';
    } else {
      k = 1; stage.style.removeProperty('--k'); wrap.style.removeProperty('--k'); wrap.style.height = '';
    }
    measure();
  }
  function measure() {
    var d = desk();
    var pts = floors.map(function (f) { return rel(f.querySelector(d ? '.pf-slot .pf-port' : '.pf-lab .pf-dot')); });
    var ys = pts.map(function (p) { return p.y; });
    var x = pts[0].x, topY, baseY;
    if (d) {
      topY = ys[N - 1] - 104; baseY = ys[0] + 92;
       
      var lw = Math.max(150, Math.round(x - 34));
      floors.forEach(function (f, i) { f.style.setProperty('--ly', ys[i] + 'px'); f.querySelector('.pf-lab').style.width = lw + 'px'; });
      base.style.left = x + 'px'; base.style.top = baseY + 'px'; base.querySelector('p').style.width = lw + 'px';
    } else {
      base.style.left = ''; base.style.top = ''; base.querySelector('p').style.width = '';
      floors.forEach(function (f) { f.querySelector('.pf-lab').style.width = ''; });
      topY = Math.min.apply(null, ys) - 26;
      baseY = rel(base.querySelector('.pf-db')).y;
    }
    geo = {x: x, ys: ys, topY: topY, baseY: baseY};
    spine.style.left = x + 'px';
    spine.style.top = topY + 'px';
    spine.style.height = (baseY - topY) + 'px';
    nodes.forEach(function (n, i) { n.style.top = (ys[i] - topY) + 'px'; });
  }

  
  function yOf(p) { return typeof p === 'object' ? p.y : p < 0 ? geo.baseY : p >= N ? geo.topY : geo.ys[p]; }
  function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function nextLeg(t0) { var L = legs.shift(); if (!L) return false; L.t0 = t0; L.fade = L.fade || 0; leg = L; return true; }
  function pulseNow() {
    var p = Math.min(1, (tclock - leg.t0) / leg.dur);
    while (p >= 1 && legs.length) { nextLeg(leg.t0 + leg.dur); p = Math.min(1, (tclock - leg.t0) / leg.dur); }
    var a = yOf(leg.from), b = yOf(leg.to);
    var y = a + (b - a) * ease(p);
    var alpha = leg.fade < 0 ? 1 - p : leg.fade > 0 ? Math.min(1, p * 1.6) : (leg.to === -1 ? 0 : 1);
    return {y: y, a: alpha};
  }
  function draw() {
    var s = pulseNow(), yy = s.y - geo.topY;
    pulse.style.transform = 'translate(-50%,' + yy.toFixed(1) + 'px)';
    pulse.style.opacity = s.a;
    fill.style.top = yy.toFixed(1) + 'px';
    fill.style.height = Math.max(0, geo.baseY - s.y).toFixed(1) + 'px';
    fill.style.opacity = s.a;
  }

  
  function go(i, how) {
    if (i === active) return;
    var prev = active, here = {y: pulseNow().y}, delay;
    active = i;
    showPic(i, 0, true);
    floors.forEach(function (f, j) {
      f.querySelector('.pf-lab').setAttribute('aria-pressed', j === i ? 'true' : 'false');
    });
    nodes.forEach(function (n, j) { n.classList.toggle('on', j === i); });
    legs = [];
    if (reduced()) { legs = [{from: i, to: i, dur: 1}]; delay = 0; }
    else if (prev < 0) { legs = [{from: -1, to: i, dur: 1000 + 160 * i, fade: 1}]; delay = 520 + 100 * i; }
    else if (how === 'auto' && i < prev) { legs = [{from: here, to: N, dur: 350, fade: -1}, {from: -1, to: i, dur: 550, fade: 1}]; delay = 250; }
    else if (how === 'auto') { legs = [{from: here, to: i, dur: 700}]; delay = 120; }
    else { var d = 520 + 140 * Math.abs(i - prev); legs = [{from: here, to: i, dur: d}]; delay = d * .45; }
    nextLeg(tclock);
    pend = {i: i, at: tclock + delay};
    if (delay <= 0) settle();
    stepAt = sclock;
  }
  function settle() {
    if (!pend) return;
    var i = pend.i; pend = null;
    floors.forEach(function (f, j) {
      if (j !== i && f.classList.contains('out')) {
        f.classList.remove('out'); f.classList.add('back');
        clearTimeout(f._bt); f._bt = setTimeout(function () { f.classList.remove('back'); if (active !== j) showPic(j, 0, true); }, 900);
      }
    });
    floors[i].classList.remove('back');
    floors[i].classList.add('out');
  }

  function running() { return started && inView && !paused && !reduced(); }
  function frame(ts) {
    var dt = last ? Math.min(100, ts - last) : 0; last = ts;
    tclock += dt;
    if (running()) sclock += dt;
    if (pend && tclock >= pend.at) settle();
    if (running() && active >= 0) {
      var el = sclock - stepAt, sa = sets[active];
      if (el >= STEP * sa.n) go((active + 1) % N, 'auto');
      else showPic(active, Math.min(sa.n - 1, Math.floor(el / STEP)));
    }
    if (inView && !desk()) measure();          
    draw();
    sec.classList.toggle('still', !running());
    requestAnimationFrame(frame);
  }

  function jump(i, a) {
    if (i !== active) go(i, 'user');
    stepAt = sclock - a * STEP;
    showPic(i, a, true);
  }

  
  floors.forEach(function (f, i) {
    f.querySelector('.pf-lab').addEventListener('click', function () { go(i, 'user'); });
    f.querySelector('.pf-slab').addEventListener('click', function (e) {
      if (!f.classList.contains('out')) { e.preventDefault(); go(i, 'user'); }
    });
  });
  pp.addEventListener('click', function () {
    paused = !paused;
    pp.setAttribute('aria-pressed', paused ? 'true' : 'false');
    pp.querySelector('span').textContent = paused ? 'Play' : 'Pause';
    if (!paused) stepAt = sclock;
  });

  
  
  sets.forEach(function (s, i) { showPic(i, 0, true); });
  sec.classList.add('boot');
  floors[0].classList.remove('out');
  floors[0].querySelector('.pf-lab').setAttribute('aria-pressed', 'false');
  fit();
  if (reduced()) { started = true; go(0, 'user'); sec.querySelector('.pf-ctl').style.display = 'none'; }
  void stage.offsetWidth;
  requestAnimationFrame(function () { requestAnimationFrame(function () { sec.classList.remove('boot'); }); });
  draw();
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        inView = e.isIntersecting && e.intersectionRatio >= .25;
        if (inView && !started) {
          started = true;
          sets.forEach(function (s) { s.alts.forEach(function (el) { [el].concat([].slice.call(el.querySelectorAll('img'))).forEach(function (im) { if (im.tagName === 'IMG') im.loading = 'eager'; }); }); });
          go(0, 'first');
        }
      });
    }, {threshold: [0, .25, .5]}).observe(sec);
  } else { inView = true; started = true; go(0, 'first'); }
  var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(fit, 120); });
  if (mqDesk.addEventListener) mqDesk.addEventListener('change', fit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  window.addEventListener('load', fit);
  requestAnimationFrame(frame);
})();
