
(function () {
  var root = document.getElementById('collector');
  if (!root) return;
  var svg = root.querySelector('.cl-svg');
  var steps = [].slice.call(root.querySelectorAll('.cl-steps li'));
  var pp = root.querySelector('.cl-pp');
  var NS = 'http://www.w3.org/2000/svg';
  var LOOP = 14, CUT = 2.5, EMG = 3.7, PWR = 5.2, PWRB = 6.1, BACK = 7.6, DONE = 10.6;
  var N = 1584442450;
  var CY = '#46c3ee', AM = '#ee9f46', RED = '#ff6b6b';
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  var LAYOUTS = {
    wide: {
      vb: [1200, 440], fs: 16,
      plc: [[28, 60], [28, 194], [28, 328]], pw: 124, ph: 52,
      col: [300, 168, 214, 104], colIn: [300, 220], colOut: [514, 220], colBot: [407, 272],
      cal: [407, 132], tray: [300, 300, 214, 32], trayLab: [407, 352],
      link: [[514, 220], [792, 220]], brk: 0.5, msg: [653, 168], msgAnchor: 'middle',
      emg: [566, 286, 176, 72],
      srv: [792, 40, 380, 360], srvT: [816, 80], chart: [816, 116, 332, 182], fin: [982, 140], odo: [816, 350]
    },
    narrow: {
      vb: [400, 700], fs: 15,
      plc: [[14, 14], [146, 14], [278, 14]], pw: 108, ph: 46,
      col: [96, 116, 208, 74], colIn: [200, 116], colOut: [200, 190], colBot: [150, 190],
      cal: [352, 144], tray: [14, 222, 170, 30], trayLab: [99, 272],
      link: [[200, 190], [200, 214], [356, 214], [356, 362]], brk: 0.78, msg: [340, 318], msgAnchor: 'end',
      emg: [196, 232, 128, 62],
      srv: [14, 362, 372, 326], srvT: [34, 392], chart: [34, 424, 332, 168], fin: [200, 446], odo: [34, 632]
    }
  };

  var L, layoutName = '', el = {}, pool = [];
  function mk(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    (parent || svg).appendChild(n);
    return n;
  }
  function txt(x, y, s, attrs, parent) {
    var a = { x: x, y: y }; for (var k in attrs) a[k] = attrs[k];
    var t = mk('text', a, parent); t.textContent = s; return t;
  }
  function plen(pts) { var s = 0; for (var i = 1; i < pts.length; i++) s += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return s; }
  function along(pts, f) {
    var total = plen(pts), d = Math.max(0, Math.min(1, f)) * total;
    for (var i = 1; i < pts.length; i++) {
      var a = pts[i - 1], b = pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (d <= l || i === pts.length - 1) { var u = l ? Math.min(1, d / l) : 0; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; }
      d -= l;
    }
    return pts[pts.length - 1];
  }
  function ptsAttr(pts) { return pts.map(function (p) { return p[0] + ',' + p[1]; }).join(' '); }
  function sig(u) { return 0.52 + 0.2 * Math.sin(u * 9.4) + 0.09 * Math.sin(u * 23 + 1.3) + 0.05 * Math.sin(u * 51 + 0.4); }
  function grp(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

  function build() {
    var name = svg.getBoundingClientRect().width < 640 ? 'narrow' : 'wide';
    if (name === layoutName) return;
    layoutName = name; L = LAYOUTS[name];
    var wide = name === 'wide';
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    svg.setAttribute('viewBox', '0 0 ' + L.vb[0] + ' ' + L.vb[1]);
    var fs = L.fs;
    var defs = mk('defs', {});
    defs.innerHTML = '<filter id="clGlow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
      '<linearGradient id="clCurve" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#46c3ee" stop-opacity=".32"/><stop offset="1" stop-color="#46c3ee" stop-opacity="0"/></linearGradient>';
    
    el.plcLines = [];
    L.plc.forEach(function (p) {
      var cy = p[1] + L.ph / 2;
      var from = wide ? [p[0] + L.pw, cy] : [p[0] + L.pw / 2, p[1] + L.ph];
      var pts = [from, L.colIn];
      el.plcLines.push(pts);
      mk('polyline', { points: ptsAttr(pts), fill: 'none', stroke: 'rgba(70,195,238,.55)', 'stroke-width': 2, 'stroke-dasharray': '5 5' });
    });
    el.rates = [];
    L.plc.forEach(function (p) {
      mk('rect', { x: p[0], y: p[1], width: L.pw, height: L.ph, rx: 8, fill: 'rgba(20,32,47,.9)', stroke: 'rgba(127,211,242,.45)' });
      txt(p[0] + L.pw / 2, p[1] + L.ph / 2 - fs * 0.12, 'PLC', { 'text-anchor': 'middle', fill: '#bee6f5', 'font-size': fs * 0.9, 'font-weight': 600, 'letter-spacing': '.08em' });
      el.rates.push(txt(p[0] + L.pw / 2, p[1] + L.ph / 2 + fs * 0.95, '5,000 / s', { 'text-anchor': 'middle', 'class': 'mono', fill: CY, 'font-size': fs * 0.82, 'font-weight': 600 }));
    });
    
    el.link = mk('polyline', { points: ptsAttr(L.link), fill: 'none', stroke: 'rgba(70,195,238,.75)', 'stroke-width': 2.5, 'stroke-dasharray': '6 6' });
    var bp = along(L.link, L.brk);
    el.brk = mk('g', { opacity: 0 });
    mk('circle', { cx: bp[0], cy: bp[1], r: 15, fill: 'rgba(255,107,107,.14)', stroke: RED, 'stroke-width': 1.5 }, el.brk);
    mk('path', { d: 'M' + (bp[0] - 6) + ' ' + (bp[1] - 6) + 'l12 12M' + (bp[0] + 6) + ' ' + (bp[1] - 6) + 'l-12 12', stroke: RED, 'stroke-width': 2.6, 'stroke-linecap': 'round' }, el.brk);
    el.msg = txt(L.msg[0], L.msg[1], '', { 'text-anchor': L.msgAnchor, 'font-size': fs * 0.95, 'font-weight': 600, fill: RED });
    el.msg2 = txt(L.msg[0], L.msg[1] + fs * 1.3, '', { 'text-anchor': L.msgAnchor, 'font-size': fs * 0.82, fill: '#bee6f5' });
    
    var c = L.col;
    el.col = mk('rect', { x: c[0], y: c[1], width: c[2], height: c[3], rx: 10, fill: CY });
    el.colT = txt(c[0] + c[2] / 2, c[1] + c[3] / 2 - (wide ? 4 : 2), 'Collector', { 'text-anchor': 'middle', fill: '#14202f', 'font-size': fs * 1.3, 'font-weight': 600 });
    el.colS = txt(c[0] + c[2] / 2, c[1] + c[3] / 2 + fs * 1.15, 'at the site, beside the PLCs', { 'text-anchor': 'middle', fill: '#14202f', 'font-size': fs * 0.78, opacity: 0.8 });
    
    var bx = c[0] + c[2] - 22, by = c[1] + 8;
    el.bolt = mk('path', { d: 'M' + (bx + 9) + ' ' + by + 'l-9 15h7l-4 13 12-17h-7l5-11z', fill: AM, stroke: '#14202f', 'stroke-width': 1, opacity: 0 });
    
    el.cal1 = txt(L.cal[0], L.cal[1], 'Per PLC', { 'text-anchor': 'middle', fill: '#fff', 'font-size': fs * (wide ? 1.6 : 1.1), 'font-weight': 600 });
    el.cal2 = txt(L.cal[0], L.cal[1] + fs * (wide ? 1.3 : 1.15), 'each PLC on its own connection, side by side', { 'text-anchor': 'middle', fill: '#9fc3d6', 'font-size': fs * (wide ? 0.8 : 0.72) });
    
    var t = L.tray, cw = (t[2] - 12) / 10;
    el.trayBox = mk('rect', { x: t[0], y: t[1], width: t[2], height: t[3], rx: 6, fill: 'rgba(4,11,19,.6)', stroke: 'rgba(127,211,242,.35)' });
    el.cells = [];
    for (var i = 0; i < 10; i++) el.cells.push(mk('rect', { x: t[0] + 6 + i * cw + 1.5, y: t[1] + 5, width: cw - 3, height: t[3] - 10, rx: 2.5, fill: CY, opacity: 0 }));
    el.tray1 = mk('text', { x: L.trayLab[0], y: L.trayLab[1], 'text-anchor': 'middle', 'font-size': fs * 0.95, fill: '#fff', 'font-weight': 600 });
    var t1 = mk('tspan', { 'class': 'mono', fill: '#fff' }, el.tray1); t1.textContent = '10 GiB';
    var t2 = mk('tspan', { fill: '#cfe9f5', 'font-weight': 500 }, el.tray1); t2.textContent = ' disk buffer';
    txt(L.trayLab[0], L.trayLab[1] + fs * 1.2, wide ? 'about 42 million readings, crash-safe' : '≈ 42 M readings, crash-safe', { 'text-anchor': 'middle', fill: '#9fc3d6', 'font-size': fs * 0.76 });
    
    var e = L.emg;
    el.emg = mk('g', { opacity: 0.35 });
    el.emgBox = mk('rect', { x: e[0], y: e[1], width: e[2], height: e[3], rx: 8, fill: 'rgba(8,25,40,.7)', stroke: 'rgba(127,211,242,.35)' }, el.emg);
    var ix = e[0] + 12, iy = e[1] + 14;
    mk('rect', { x: ix, y: iy, width: 30, height: 21, rx: 2.5, fill: 'none', stroke: CY, 'stroke-width': 1.6 }, el.emg);
    mk('path', { d: 'M' + (ix + 10) + ' ' + (iy + 27) + 'h10M' + (ix + 15) + ' ' + (iy + 21) + 'v6', stroke: CY, 'stroke-width': 1.6 }, el.emg);
    txt(ix + 40, iy + 10, 'Emergency', { fill: '#fff', 'font-size': fs * 0.82, 'font-weight': 600 }, el.emg);
    txt(ix + 40, iy + 10 + fs * 1.05, 'screen', { fill: '#fff', 'font-size': fs * 0.82, 'font-weight': 600 }, el.emg);
    txt(e[0] + e[2] / 2, e[1] + e[3] - 9, 'on the plant network', { 'text-anchor': 'middle', fill: '#bee6f5', 'font-size': fs * 0.7 }, el.emg);
    
    var s = L.srv;
    mk('rect', { x: s[0], y: s[1], width: s[2], height: s[3], rx: 14, fill: '#0a2234', stroke: CY, 'stroke-width': 1.5 });
    txt(L.srvT[0], L.srvT[1], 'SOP server', { fill: '#fff', 'font-size': fs * 1.25, 'font-weight': 500 });
    txt(L.srvT[0], L.srvT[1] + fs * 1.3, 'Infrastructure locale ou cloud', { fill: '#9fc3d6', 'font-size': fs * 0.8 });
    txt(s[0] + s[2] - 20, L.srvT[1], 'THE HISTORY', { 'text-anchor': 'end', fill: AM, 'font-size': fs * 0.66, 'letter-spacing': '.12em', 'font-weight': 600 });
    var ch = L.chart;
    mk('rect', { x: ch[0], y: ch[1], width: ch[2], height: ch[3], rx: 4, fill: 'rgba(4,11,19,.55)', stroke: 'rgba(127,211,242,.18)' });
    for (var g = 1; g < 4; g++) mk('line', { x1: ch[0], x2: ch[0] + ch[2], y1: ch[1] + g * ch[3] / 4, y2: ch[1] + g * ch[3] / 4, stroke: 'rgba(127,211,242,.08)' });
    el.gap = mk('rect', { x: ch[0], y: ch[1] + 4, width: 0, height: ch[3] - 8, fill: 'rgba(255,107,107,.08)', stroke: RED, 'stroke-dasharray': '4 4', 'stroke-width': 1.2, opacity: 0 });
    el.gapT = txt(0, ch[1] + ch[3] / 2, '', { 'text-anchor': 'middle', 'font-size': fs * 0.75, fill: RED, 'font-weight': 600 });
    el.area = mk('path', { d: '', fill: 'url(#clCurve)' });
    el.curve = mk('path', { d: '', fill: 'none', stroke: CY, 'stroke-width': 2.4, 'stroke-linejoin': 'round', filter: 'url(#clGlow)' });
    el.now = mk('line', { x1: 0, x2: 0, y1: ch[1], y2: ch[1] + ch[3], stroke: 'rgba(255,255,255,.35)', 'stroke-width': 1 });
    el.fin = txt(L.fin[0], L.fin[1], 'Chaque mesure une fois, dans l\'ordre', { 'text-anchor': 'middle', fill: '#fff', 'font-size': fs * 0.88, 'font-weight': 600, opacity: 0 });
    
    el.odo = txt(L.odo[0], L.odo[1], '0', { 'class': 'mono', fill: '#fff', 'font-size': fs * (wide ? 1.85 : 1.6), 'font-weight': 600 });
    el.odoL = txt(L.odo[0], L.odo[1] + fs * 1.4, wide ? 'values from ONE PLC in 8 hours, every one equal' : 'values from ONE PLC in 8 h, all equal', { fill: '#9fc3d6', 'font-size': fs * (wide ? 0.8 : 0.74) });
    el.odoOk = txt(s[0] + s[2] - 20, L.odo[1], '', { 'text-anchor': 'end', fill: CY, 'font-size': fs * 0.8, 'font-weight': 600 });
    
    pool = [];
    for (var k = 0; k < 90; k++) pool.push(mk('circle', { r: wide ? 4.2 : 4, fill: '#fff', opacity: 0 }));
  }

  function stream(t, a, b, per, dur, out, path, color, batch) {
    var k0 = Math.floor((t - dur - a) / per), k1 = Math.floor((t - a) / per);
    for (var k = Math.max(0, k0); k <= k1; k++) {
      var s = a + k * per;
      if (s < a || s >= b) continue;
      var f = (t - s) / dur;
      if (f < 0 || f >= 1) continue;
      var n = batch || 1;
      for (var j = 0; j < n; j++) out.push({ p: along(path, f - j * 0.045), c: color });
    }
  }

  function draw(t) {
    if (!L) return;
    t = ((t % LOOP) + LOOP) % LOOP;
    var cut = t >= CUT && t < BACK, drain = t >= BACK && t < DONE;
    var off = t >= PWR && t < PWRB, after = t >= PWRB && t < BACK;
    var dots = [];
    
    if (!off) el.plcLines.forEach(function (pts, i) { stream(t + i * 0.23, -LOOP, 2 * LOOP, 0.62, 1.1, dots, pts, '#fff'); });
    stream(t, -LOOP, CUT, 0.45, 0.95, dots, L.link, '#fff');
    stream(t, DONE, 2 * LOOP, 0.45, 0.95, dots, L.link, '#fff');
    
    var fill = 0, drained = 0;
    if (cut) {
      var act = (Math.min(t, PWR) - CUT) + Math.max(0, t - PWRB), tot = (PWR - CUT) + (BACK - PWRB);
      fill = Math.min(9, Math.floor(act / tot * 9.6));
      var cellX = L.tray[0] + 6 + (Math.min(fill, 9) + 0.5) * (L.tray[2] - 12) / 10;
      if (!off) { stream(t, CUT, PWR, 0.45, 0.5, dots, [L.colBot, [cellX, L.tray[1] + 6]], AM); stream(t, PWRB, BACK, 0.45, 0.5, dots, [L.colBot, [cellX, L.tray[1] + 6]], AM); }
    }
    if (drain) {
      fill = 9;
      drained = Math.min(9, Math.floor((t - BACK) / (DONE - BACK - 0.35) * 9));
      stream(t, BACK + 0.1, DONE - 0.3, 0.42, 0.75, dots, L.link, AM, 5);
    }
    el.cells.forEach(function (c, i) {
      var on = (cut && i < fill) || (drain && i >= drained && i < fill);
      c.setAttribute('opacity', on ? (i === fill - 1 && cut && !off ? 0.75 : 1) : 0);
      c.setAttribute('fill', drain ? AM : CY);
    });
    el.trayBox.setAttribute('stroke', off || (after && t < PWRB + 0.9) ? AM : 'rgba(127,211,242,.35)');
    for (var i = 0; i < pool.length; i++) {
      var d = dots[i], n = pool[i];
      if (!d) { n.setAttribute('opacity', 0); continue; }
      n.setAttribute('cx', d.p[0].toFixed(1)); n.setAttribute('cy', d.p[1].toFixed(1));
      n.setAttribute('fill', d.c); n.setAttribute('opacity', 1);
      n.setAttribute('filter', d.c === '#fff' ? '' : 'url(#clGlow)');
    }
    
    el.brk.setAttribute('opacity', cut ? 1 : 0);
    el.link.setAttribute('stroke', cut ? 'rgba(255,107,107,.45)' : 'rgba(70,195,238,.75)');
    if (cut) { el.msg.textContent = 'Serveur injoignable'; el.msg.setAttribute('fill', RED); el.msg2.textContent = 'the collector keeps reading'; }
    else if (drain) { el.msg.textContent = 'Liaison rétablie'; el.msg.setAttribute('fill', AM); el.msg2.textContent = 'it retries every second'; }
    else { el.msg.textContent = ''; el.msg2.textContent = ''; }
    
    el.col.setAttribute('fill', off ? '#1d3747' : CY);
    el.colT.setAttribute('fill', off ? '#5d7f92' : '#14202f');
    el.colS.setAttribute('fill', off ? '#5d7f92' : '#14202f');
    el.col.setAttribute('filter', !off && (cut || drain) ? 'url(#clGlow)' : '');
    el.bolt.setAttribute('opacity', off ? (Math.floor(t * 6) % 2 ? 1 : 0.4) : 0);
    
    var nw = layoutName !== 'wide';
    if (off) { el.cal1.textContent = 'Coupure de courant'; el.cal1.setAttribute('fill', AM); el.cal2.textContent = nw ? 'mid-write' : 'even in the middle of a write'; }
    else if (after) { el.cal1.textContent = '50 of 50'; el.cal1.setAttribute('fill', AM); el.cal2.textContent = nw ? 'back alone' : 'power cuts: back on its own'; }
    else { el.cal1.textContent = 'Per PLC'; el.cal1.setAttribute('fill', '#fff'); el.cal2.textContent = layoutName === 'wide' ? 'each PLC on its own connection, side by side' : 'side by side'; }
    
    var emg = t >= EMG && t < BACK && !off && !(t >= PWRB && t < PWRB + 0.6);
    el.emg.setAttribute('opacity', emg ? 1 : 0.35);
    el.emgBox.setAttribute('stroke', emg ? CY : 'rgba(127,211,242,.35)');
    
    var ch = L.chart, X = function (u) { return ch[0] + (u / LOOP) * ch[2]; };
    var got = t < CUT ? t : cut ? CUT : drain ? CUT + (t - BACK) / (DONE - BACK) * (DONE - CUT) : t;
    got = Math.min(got, t);
    var pts = [];
    for (var u = 0; u <= got + 1e-6; u += 0.06) pts.push([X(u), ch[1] + ch[3] * (1 - sig(u / LOOP))]);
    if (pts.length) pts.push([X(got), ch[1] + ch[3] * (1 - sig(got / LOOP))]);
    var dpath = pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('');
    var fade = t > LOOP - 0.6 ? (LOOP - t) / 0.6 : 1;
    el.curve.setAttribute('d', dpath); el.curve.setAttribute('opacity', fade);
    el.area.setAttribute('d', pts.length ? dpath + 'L' + X(got).toFixed(1) + ' ' + (ch[1] + ch[3]) + 'L' + X(0) + ' ' + (ch[1] + ch[3]) + 'Z' : '');
    el.area.setAttribute('opacity', fade);
    var hole = t - got > 0.05;
    el.gap.setAttribute('opacity', hole ? 1 : 0);
    el.gap.setAttribute('x', X(got).toFixed(1)); el.gap.setAttribute('width', Math.max(0, X(t) - X(got)).toFixed(1));
    el.gap.setAttribute('stroke', drain ? AM : RED); el.gap.setAttribute('fill', drain ? 'rgba(238,159,70,.08)' : 'rgba(255,107,107,.08)');
    el.gapT.textContent = hole && X(t) - X(got) > 70 ? (drain ? 'filling' : 'waiting') : '';
    el.gapT.setAttribute('x', ((X(got) + X(t)) / 2).toFixed(1)); el.gapT.setAttribute('fill', drain ? AM : RED);
    el.now.setAttribute('x1', X(t).toFixed(1)); el.now.setAttribute('x2', X(t).toFixed(1));
    el.fin.setAttribute('opacity', t >= DONE && t < LOOP - 0.3 ? 1 : 0);
    
    var v = t >= DONE ? N : N * (1 - Math.pow(1 - t / DONE, 3));
    el.odo.textContent = grp(v);
    el.odo.setAttribute('opacity', fade);
    el.odoOk.textContent = t >= DONE ? '✓ all equal' : '≈ 55,000 / s';
    el.rates.forEach(function (r) { r.setAttribute('opacity', off ? 0.3 : 1); });
    
    var st = t < CUT ? 0 : t < PWR ? 1 : t < BACK ? 2 : 3;
    steps.forEach(function (li, i) { li.classList.toggle('on', i === st); });
  }

  
  var runs = [].slice.call(root.querySelectorAll('.cl-math-run b'));
  function tickMath(t) {
    runs.forEach(function (b, i) {
      var v = +b.getAttribute('data-v'), s = +b.getAttribute('data-s'), p = +b.getAttribute('data-p');
      var x = i === 0 ? v + t * s * 10 : v + s * 4 * Math.sin(t * (0.9 + i * 0.4) + i);
      b.textContent = x.toFixed(p) + b.getAttribute('data-u');
    });
  }

  var t0 = 0, clock = 0, running = false, onScreen = true, paused = false, raf = 0;
  function frame(now) {
    if (!running) return;
    if (!t0) t0 = now - clock * 1000;
    clock = ((now - t0) / 1000) % LOOP;
    draw(clock);
    tickMath(clock);
    raf = requestAnimationFrame(frame);
  }
  function update() {
    var go = !reduce && !paused && onScreen && !document.hidden;
    if (go === running) return;
    running = go;
    if (go) { t0 = 0; raf = requestAnimationFrame(frame); } else cancelAnimationFrame(raf);
  }
  build();
  draw(reduce ? 12.2 : 0.9);
  if (pp) {
    if (reduce) pp.hidden = true;
    pp.addEventListener('click', function () { paused = !paused; pp.textContent = paused ? 'Play' : 'Pause'; pp.setAttribute('aria-pressed', paused); update(); });
  }
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { onScreen = es[0].isIntersecting; update(); }, { threshold: 0.05 }).observe(svg);
  document.addEventListener('visibilitychange', update);
  addEventListener('resize', function () { var before = layoutName; build(); if (before !== layoutName) draw(clock); });
  window.CLX = { seek: function (t) { paused = true; update(); clock = t; draw(t); }, layout: function () { return layoutName; } };
  update();
})();



(function () {
  var root = document.getElementById('collector');
  if (!root) return;
  var svg = root.querySelector('.cl-dsvg');
  var NS = 'http://www.w3.org/2000/svg';
  var CY = '#46c3ee';
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DEV = [
    { n: 'S7 family', s: 'SIEMENS · OVER ISO-ON-TCP', i: 'plc', w: 2 },
    { n: 'Allen-Bradley', s: 'LOGIX · PLC-5 · SLC', i: 'plc' },
    { n: 'Omron', s: 'NJ · NX', i: 'plc' },
    { n: 'Modbus', s: 'TCP · RTU · ASCII', i: 'net' },
    { n: 'M-Bus', s: 'ENERGY METERS', i: 'meter' },
    { n: 'OPC UA', s: 'READ · WRITE', i: 'srv' },
    { n: 'OPC DA', s: 'WINDOWS', i: 'srv' }
  ];
  function mk(tag, a, parent) { var e = document.createElementNS(NS, tag); for (var k in a) e.setAttribute(k, a[k]); (parent || svg).appendChild(e); return e; }
  function tx(x, y, t, a, parent) { var e = mk('text', Object.assign({ x: x, y: y }, a), parent); e.textContent = t; return e; }
  function icon(kind, x, y, c) {
    var g = mk('g', { fill: 'none', stroke: c, 'stroke-width': 1.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    if (kind === 'plc') { mk('rect', { x: x, y: y, width: 22, height: 18, rx: 2.5 }, g); mk('path', { d: 'M' + (x + 4) + ' ' + (y + 5) + 'h3M' + (x + 4) + ' ' + (y + 9) + 'h3M' + (x + 4) + ' ' + (y + 13) + 'h3M' + (x + 11) + ' ' + (y + 4) + 'v10M' + (x + 16) + ' ' + (y + 4) + 'v10' }, g); }
    else if (kind === 'net') { mk('circle', { cx: x + 4, cy: y + 9, r: 3 }, g); mk('circle', { cx: x + 18, cy: y + 3, r: 3 }, g); mk('circle', { cx: x + 18, cy: y + 15, r: 3 }, g); mk('path', { d: 'M' + (x + 7) + ' ' + (y + 8) + 'l8-4M' + (x + 7) + ' ' + (y + 10) + 'l8 4' }, g); }
    else if (kind === 'meter') { mk('circle', { cx: x + 11, cy: y + 9, r: 9 }, g); mk('path', { d: 'M' + (x + 11) + ' ' + (y + 9) + 'l5-4' }, g); }
    else { mk('rect', { x: x, y: y, width: 22, height: 7.5, rx: 2 }, g); mk('rect', { x: x, y: y + 10.5, width: 22, height: 7.5, rx: 2 }, g); mk('path', { d: 'M' + (x + 4) + ' ' + (y + 3.7) + 'h2M' + (x + 4) + ' ' + (y + 14.2) + 'h2' }, g); }
  }
  var paths = [], dots = [], layout = '';
  function build() {
    if (!svg) return;
    var wide = svg.getBoundingClientRect().width >= 640;
    var name = wide ? 'wide' : 'narrow';
    if (name === layout) return; layout = name;
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    paths = []; dots = [];
    var W = wide ? 1200 : 400, H = wide ? 300 : 690;
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    var col, srv, cards = [];
    if (wide) {
      var x = 10, sw = (1180 - 7 * 12) / 8;
      DEV.forEach(function (d) { var w = sw * (d.w || 1) + 12 * ((d.w || 1) - 1); cards.push({ d: d, x: x, y: 10, w: w, h: 104 }); x += w + 12; });
      col = { x: 420, y: 196, w: 360, h: 58 }; srv = { x: 930, y: 204, w: 200, h: 42 };
    } else {
      cards.push({ d: DEV[0], x: 10, y: 8, w: 380, h: 78 });
      for (var i = 1; i < DEV.length; i++) { var r = Math.floor((i - 1) / 2), c = (i - 1) % 2; cards.push({ d: DEV[i], x: c ? 210 : 10, y: 100 + r * 86, w: 180, h: 74 }); }
      col = { x: 90, y: 384, w: 220, h: 54 }; srv = { x: 130, y: 486, w: 140, h: 40 };
    }
    cards.forEach(function (k, i) {
      var cx = k.x + k.w / 2, from, pts;
      if (wide) { from = [cx, k.y + k.h]; var tx0 = col.x + 30 + i * (col.w - 60) / (cards.length - 1); pts = 'M' + from[0] + ' ' + from[1] + ' C' + from[0] + ' ' + (from[1] + 50) + ' ' + tx0 + ' ' + (col.y - 50) + ' ' + tx0 + ' ' + col.y; }
      else if (i === 0) { pts = 'M200 ' + (k.y + k.h) + ' V' + col.y; }
      else { var ex = k.x < 200 ? k.x + k.w : k.x, ey = k.y + k.h / 2; pts = 'M' + ex + ' ' + ey + ' H200 V' + col.y; }
      var p = mk('path', { d: pts, fill: 'none', stroke: 'rgba(70,195,238,.45)', 'stroke-width': 1.8, 'stroke-dasharray': '4 5' });
      paths.push(p);
    });
    var out = wide ? 'M' + (col.x + col.w) + ' ' + (col.y + col.h / 2) + ' H' + srv.x : 'M200 ' + (col.y + col.h) + ' V' + srv.y;
    paths.push(mk('path', { d: out, fill: 'none', stroke: 'rgba(70,195,238,.75)', 'stroke-width': 2.4, 'stroke-dasharray': '6 6' }));
    cards.forEach(function (k) {
      var big = k.d.w === 2;
      mk('rect', { x: k.x, y: k.y, width: k.w, height: k.h, rx: 11, fill: big ? 'rgba(70,195,238,.13)' : 'rgba(14,36,54,.92)', stroke: big ? CY : 'rgba(127,211,242,.38)', 'stroke-width': big ? 1.6 : 1 });
      icon(k.d.i, k.x + 14, k.y + 14, CY);
      var led = mk('circle', { cx: k.x + k.w - 14, cy: k.y + 14, r: 3.2, fill: '#7ee08a' });
      led.style.animation = 'clBlink 1.6s steps(2,end) ' + (Math.random() * 1.5).toFixed(2) + 's infinite';
      tx(k.x + 14, k.y + k.h - (wide ? 30 : 26), k.d.n, { fill: '#fff', 'font-size': big ? (wide ? 30 : 24) : (wide ? 18 : 16), 'font-weight': 600 });
      tx(k.x + 14, k.y + k.h - (wide ? 12 : 10), k.d.s, { 'class': 'mono', fill: CY, 'font-size': wide ? 10 : 9, 'letter-spacing': '.08em' });
    });
    mk('rect', { x: col.x, y: col.y, width: col.w, height: col.h, rx: 11, fill: CY });
    tx(col.x + col.w / 2, col.y + col.h / 2 + 7, 'Collector', { 'text-anchor': 'middle', fill: '#14202f', 'font-size': wide ? 22 : 19, 'font-weight': 600 });
    mk('rect', { x: srv.x, y: srv.y, width: srv.w, height: srv.h, rx: 10, fill: '#0a2234', stroke: CY, 'stroke-width': 1.4 });
    tx(srv.x + srv.w / 2, srv.y + srv.h / 2 + 6, 'SOP server', { 'text-anchor': 'middle', fill: '#fff', 'font-size': wide ? 17 : 15, 'font-weight': 500 });

    var sb = wide ? { x: 10, y: 176, w: 360, h: 116 } : { x: 10, y: 548, w: 380, h: 132 };
    var AM = '#f3c969', g0 = mk('g', { 'class': 'cl-soon' });
    mk('rect', { x: sb.x, y: sb.y, width: sb.w, height: sb.h, rx: 11, fill: 'rgba(14,36,54,.45)', stroke: 'rgba(243,201,105,.45)', 'stroke-width': 1.2, 'stroke-dasharray': '5 5' }, g0);
    mk('rect', { x: sb.x + 12, y: sb.y + 10, width: 178, height: 20, rx: 10, fill: 'rgba(243,201,105,.14)', stroke: 'rgba(243,201,105,.6)' }, g0);
    tx(sb.x + 101, sb.y + 24, 'SOON · FEBRUARY 2027', { 'class': 'mono', 'text-anchor': 'middle', fill: AM, 'font-size': 10.5, 'letter-spacing': '.08em', 'font-weight': 600 }, g0);
    var ly = sb.y + (wide ? 40 : 44);
    mk('rect', { x: sb.x + 12, y: ly, width: 112, height: 32, rx: 7, fill: 'none', stroke: 'rgba(255,255,255,.5)', 'stroke-width': 1.3 }, g0);
    mk('path', { d: 'M' + (sb.x + 20) + ' ' + (ly + 9) + ' q 10 -7 22 0', fill: 'none', stroke: AM, 'stroke-width': 1.6, 'stroke-linecap': 'round' }, g0);
    var wm = tx(sb.x + 22, ly + 24, '', { fill: '#fff', 'font-size': 19, 'font-weight': 700, 'letter-spacing': '.01em' }, g0);
    var t1 = document.createElementNS(NS, 'tspan'); t1.textContent = 'BAC'; wm.appendChild(t1);
    var t2 = document.createElementNS(NS, 'tspan'); t2.textContent = 'net'; t2.setAttribute('font-weight', '400'); t2.setAttribute('font-style', 'italic'); t2.setAttribute('fill', 'rgba(255,255,255,.78)'); wm.appendChild(t2);
    tx(sb.x + 138, ly + 23, 'BACnet/IP', { fill: 'rgba(255,255,255,.88)', 'font-size': wide ? 19 : 18, 'font-weight': 600 }, g0);
    var iy = sb.y + sb.h - (wide ? 36 : 40), cw = wide ? 162 : 172;
    ['IEC 60870-5-104', 'IEC 61850'].forEach(function (n, i) {
      var cx0 = sb.x + 12 + i * (cw + 10);
      mk('rect', { x: cx0, y: iy, width: cw, height: 26, rx: 7, fill: 'rgba(243,201,105,.06)', stroke: 'rgba(243,201,105,.45)', 'stroke-dasharray': '3 3' }, g0);
      mk('path', { d: 'M' + (cx0 + 15) + ' ' + (iy + 6) + 'l-4 8h5l-3 7', fill: 'none', stroke: AM, 'stroke-width': 1.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g0);
      tx(cx0 + 26, iy + 17.5, n, { 'class': 'mono', fill: 'rgba(255,255,255,.85)', 'font-size': 11.5, 'letter-spacing': '.03em' }, g0);
    });
    paths.forEach(function (p, i) { for (var j = 0; j < 2; j++) dots.push({ p: p, len: p.getTotalLength(), off: (i * 0.137 + j * 0.5) % 1, sp: i === paths.length - 1 ? 0.55 : 0.32 + (i % 3) * 0.06, c: mk('circle', { r: wide ? 3.6 : 3.2, fill: '#fff', opacity: 0 }) }); });
  }
  function drawDots(t) {
    dots.forEach(function (d) { var f = (d.off + t * d.sp) % 1; var pt = d.p.getPointAtLength(f * d.len); d.c.setAttribute('cx', pt.x.toFixed(1)); d.c.setAttribute('cy', pt.y.toFixed(1)); d.c.setAttribute('opacity', f < 0.06 ? f / 0.06 : f > 0.94 ? (1 - f) / 0.06 : 1); });
  }
  
  var sim = root.querySelector('.cl-sim');
  var tags = [].slice.call(root.querySelectorAll('.cl-tags b'));
  var T = {}; [].slice.call(root.querySelectorAll('.cl-tiles span[data-k]')).forEach(function (e) { T[e.getAttribute('data-k')] = e; });
  function grp(n, p) { var s = n.toFixed(p), i = s.indexOf('.'), a = i < 0 ? s : s.slice(0, i), b = i < 0 ? '' : s.slice(i); return a.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + b; }
  function two(n) { return (n < 10 ? '0' : '') + n; }
  function tick(t) {
    if (sim) sim.classList.toggle('real', Math.floor(t / 4.2) % 2 === 1);
    tags.forEach(function (b, i) { var v = +b.getAttribute('data-v'), a = +b.getAttribute('data-a'), p = +b.getAttribute('data-p'); b.textContent = (v + a * Math.sin(t * (0.7 + i * 0.37) + i * 2)).toFixed(p); });
    if (T.much) T.much.textContent = grp(12480.6 + t * 0.41, 1) + ' m³';
    if (T.many) T.many.textContent = grp(1284 + Math.floor(t / 2.3), 0);
    if (T.long) { var s = 6 * 3600 + 42 * 60 + 15 + Math.floor(t); T.long.textContent = two(Math.floor(s / 3600)) + ':' + two(Math.floor(s / 60) % 60) + ':' + two(s % 60); }
    if (T.fast) T.fast.textContent = '−' + (1.8 + 0.25 * Math.sin(t * 0.9)).toFixed(1) + ' %/min';
    if (T.calm) T.calm.textContent = (14.9 + 0.05 * Math.sin(t * 0.4)).toFixed(1) + ' m³/h';
    if (T.comb) T.comb.textContent = (418.2 + 3.1 * Math.sin(t * 0.8)).toFixed(1) + ' kW';
    if (T.edge) { var e = 14 * 3600 + 2 * 60 + 7 + 6 * Math.floor(t / 6); T.edge.textContent = '↑ ' + two(Math.floor(e / 3600)) + ':' + two(Math.floor(e / 60) % 60) + ':' + two(e % 60); }
    if (T.logic) T.logic.textContent = Math.floor(t / 5) % 2 ? 'OFF' : 'ON · 5 s';
  }
  build();
  var on = true, t0 = performance.now(), raf = 0, last = -1;
  function frame(now) {
    var t = (now - t0) / 1000;
    drawDots(t);
    if (Math.floor(t * 2) !== last) { last = Math.floor(t * 2); tick(t); }
    raf = requestAnimationFrame(frame);
  }
  function update() { cancelAnimationFrame(raf); if (!reduce && on && !document.hidden) raf = requestAnimationFrame(frame); }
  drawDots(0.3); tick(0);
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { on = es[0].isIntersecting; update(); }, { threshold: 0.02 }).observe(root);
  document.addEventListener('visibilitychange', update);
  addEventListener('resize', function () { var b = layout; build(); if (b !== layout) drawDots(0.3); });
  window.CLD = { at: function (t) { cancelAnimationFrame(raf); on = false; drawDots(t); tick(t); } };
  update();
})();
