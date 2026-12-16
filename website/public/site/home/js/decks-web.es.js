
(function () {
  var root = document.getElementById('web');
  if (!root) return;
  var svg = root.querySelector('.wb-svg');
  var pp = root.querySelector('.wb-pp');
  var steps = [].slice.call(root.querySelectorAll('.wb-steps li'));
  var segs = [].slice.call(root.querySelectorAll('.wb-seg button'));
  var kSites = root.querySelector('[data-k="sites"]'), kPeople = root.querySelector('[data-k="people"]');
  var arcD = root.querySelector('.wb-dial .arc'), ndl = root.querySelector('.wb-dial .ndl');
  var NS = 'http://www.w3.org/2000/svg';
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var LOOP = 20, WIN = [[0, 7], [7, 13], [13, 20]];
  var MAXS = [20, 50, 100], NSITES = 100, NARC = 20, RING = [170, 320, 470];
  var SX = 600, SY = 246;
  var AM = '#ee9f46', CY = '#46c3ee';

  
  var LAND = [
    [78, [[-120, -70], [-70, -20], [60, 100]]], [73, [[-125, -75], [-60, -22], [70, 140]]],
    [68, [[-165, -140], [-140, -80], [-52, -25], [15, 30], [30, 180]]],
    [62, [[-165, -140], [-140, -95], [-80, -75], [-50, -42], [5, 30], [30, 175]]],
    [57, [[-130, -92], [-78, -60], [-6, -2], [8, 25], [35, 140], [155, 162]]],
    [52, [[-128, -56], [-10, 1], [0, 40], [40, 140]]], [47, [[-124, -65], [-5, 40], [40, 135], [141, 145]]],
    [42, [[-124, -70], [-9, 3], [10, 28], [27, 45], [45, 130], [140, 142]]],
    [36, [[-120, -76], [-6, 10], [35, 60], [60, 122], [127, 140]]], [31, [[-115, -81], [-10, 32], [35, 60], [60, 122]]],
    [26, [[-110, -98], [-15, 35], [37, 56], [68, 120]]], [21, [[-105, -87], [-17, 38], [40, 58], [70, 88], [95, 110]]],
    [16, [[-92, -84], [-17, 40], [43, 52], [74, 80], [98, 108]]], [10, [[-84, -62], [-15, 44], [76, 79], [98, 106], [122, 126]]],
    [5, [[-77, -52], [-8, 48], [100, 118]]], [0, [[-80, -50], [9, 42], [98, 120]]],
    [-5, [[-81, -35], [12, 40], [105, 120], [132, 150]]], [-10, [[-78, -36], [13, 40], [130, 142]]],
    [-16, [[-75, -39], [12, 40], [44, 50], [123, 146]]], [-21, [[-70, -40], [14, 35], [44, 48], [114, 150]]],
    [-26, [[-70, -47], [15, 33], [114, 153]]], [-31, [[-72, -51], [17, 30], [115, 153]]],
    [-36, [[-73, -57], [137, 150]]], [-42, [[-74, -63], [172, 175]]], [-47, [[-75, -66], [167, 170]]], [-52, [[-74, -68]]]
  ];
  function xy(lon, lat) { return [40 + (lon + 180) / 360 * 1120, 30 + (80 - lat) / 136 * 440]; }

  
  var SITES = [[-97, 31, 'Línea de embotellado', 'end'], [10, 52, 'Planta de cemento', 'start'], [117, -28, 'Estación de bombeo', 'end'],
    [-63, -33], [121, 31], [-118, 36], [100, 15], [31, -26]];
  var PEOPLE = [[-3, 40, 'Sala de control', 'end'], [55, 25, 'Maintenance · phone', 'start'], [-88, 42, 'Director de planta', 'end'],
    [-46, -23, 'Quality', 'end'], [151, -34], [140, 36], [-99, 19], [104, 1], [127, 37], [37, 56], [-122, 47], [114, 22],
    [18, 59], [47, -19], [-80, 9], [174, -37], [-3, 53], [77, 28], [-75, -12], [28, 64], [135, -25], [-38, -8]];

  
  
  (function () {
    var seed = 7, rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    var land = [];
    LAND.forEach(function (b) { b[1].forEach(function (sp) { for (var lon = sp[0]; lon <= sp[1]; lon += 3.6) land.push([lon, b[0]]); }); });
    var near = SITES.concat(PEOPLE);
    var tries = 0;
    while (SITES.length < NSITES && tries++ < 20000) {
      var c = land[Math.floor(rnd() * land.length)], lon = c[0] + (rnd() - .5) * 2, lat = c[1] + (rnd() - .5) * 2;
      if (lon > -48 && lon < 48 && lat > -8 && lat < 31) continue;          
      if (lat > 72) continue;
      var ok = near.every(function (q) { return Math.abs(q[0] - lon) > (q[2] ? 9 : 4) || Math.abs(q[1] - lat) > (q[2] ? 5 : 3); });
      if (!ok) continue;
      var d = [lon, lat]; d[4] = 1; SITES.push(d); near.push(d);
    }
  })();

  function el(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }

  
  var gLand = el('g', { 'class': 'land' }, svg);
  LAND.forEach(function (b) {
    [0, 1].forEach(function (sub) {
      var la = b[0] - sub * 2.6;
      b[1].forEach(function (s) { for (var lon = s[0] + (sub ? 1.8 : 0); lon <= s[1]; lon += 3.6) { var p = xy(lon, la); el('circle', { cx: p[0].toFixed(1), cy: p[1].toFixed(1), r: 2.1 }, gLand); } });
    });
  });
  var rings = RING.map(function (r) { return el('circle', { 'class': 'ring', cx: SX, cy: SY, r: r, 'stroke-width': 1.5 }, svg); });
  var gArcs = el('g', {}, svg), gPulse = el('g', {}, svg), gPts = el('g', {}, svg), gChips = el('g', {}, svg);
  function chip(x, y, txt, col, anchor) {
    var w = 13 + txt.length * 7.6, rx = anchor === 'start' ? x + 14 : x - 14 - w;
    var g = el('g', { 'class': 'chip' }, gChips);
    el('rect', { x: rx.toFixed(0), y: (y - 13).toFixed(0), width: w.toFixed(0), height: 26, rx: 13, stroke: col }, g);
    var t = el('text', { x: (rx + 12).toFixed(0), y: (y + 5).toFixed(0) }, g); t.textContent = txt;
    return g;
  }
  function make(list, kind) {
    return list.map(function (d, i) {
      var p = xy(d[0], d[1]), x = p[0], y = p[1];
      var cx = (SX + x) / 2, cy = Math.min(SY, y) - (d[2] ? 80 : 60);
      var arc = (kind === 's' && i >= NARC) ? null : el('path', { 'class': 'arc ' + kind, d: 'M' + SX + ' ' + SY + ' Q' + cx.toFixed(0) + ' ' + cy.toFixed(0) + ' ' + x.toFixed(1) + ' ' + y.toFixed(1), pathLength: 1 }, gArcs);
      var pt = el('g', { 'class': 'pt' }, gPts);
      if (kind === 's' && d[4]) {
        el('rect', { x: (x - 8).toFixed(1), y: (y - 8).toFixed(1), width: 16, height: 16, rx: 4, fill: AM, 'fill-opacity': .16 }, pt);
        el('rect', { 'class': 'core', x: (x - 4.5).toFixed(1), y: (y - 3.5).toFixed(1), width: 9, height: 7, rx: 1.6, fill: AM, stroke: AM }, pt);
      } else if (kind === 's') {
        el('rect', { x: (x - 13).toFixed(1), y: (y - 13).toFixed(1), width: 26, height: 26, rx: 6, fill: AM, 'fill-opacity': .2 }, pt);
        el('rect', { 'class': 'core', x: (x - 8).toFixed(1), y: (y - 6).toFixed(1), width: 16, height: 12, rx: 2.5, fill: AM, stroke: AM }, pt);
        el('path', { d: 'M' + (x - 4).toFixed(1) + ' ' + (y - 2).toFixed(1) + 'h8M' + (x - 4).toFixed(1) + ' ' + (y + 2).toFixed(1) + 'h5', stroke: '#0a1a28', 'stroke-width': 1.6, 'stroke-linecap': 'round' }, pt);
      } else {
        el('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: d[2] ? 14 : 9, fill: CY, 'fill-opacity': .2 }, pt);
        el('circle', { 'class': 'core', cx: x.toFixed(1), cy: y.toFixed(1), r: d[2] ? 6 : 4, fill: CY, stroke: CY }, pt);
      }
      var pu = el('circle', { 'class': 'pulse', r: kind === 's' ? 3.6 : 3.2, fill: kind === 's' ? '#ffd29e' : '#e6f8ff' }, gPulse);
      var ch = d[2] ? chip(x, y, d[2], kind === 's' ? AM : CY, d[3]) : null;
      return { arc: arc, pt: pt, pu: pu, ch: ch, kind: kind, off: (i * .37) % 1, len: 0, on: false };
    });
  }
  var sites = make(SITES, 's'), people = make(PEOPLE, 'p');
  var all = sites.concat(people);
  var srv = el('g', { 'class': 'srv' }, svg);
  el('rect', { 'class': 'h', x: SX - 135, y: SY - 52, width: 270, height: 104, rx: 14 }, srv);
  el('rect', { 'class': 'b', x: SX - 135, y: SY - 52, width: 270, height: 104, rx: 14 }, srv);
  el('text', { 'class': 't1', x: SX - 112, y: SY - 12 }, srv).textContent = 'SOP server';
  el('text', { 'class': 't2', x: SX - 112, y: SY + 14 }, srv).textContent = 'PostgreSQL · abierto en la web';
  el('text', { 'class': 't3', x: SX - 112, y: SY + 36 }, srv).textContent = 'ONE SERVER · EVERY USER';

  
  var held = -1;
  function sizeAt(t) { return held >= 0 ? held : t < WIN[1][0] ? 0 : t < WIN[2][0] ? 1 : 2; }
  function countAt(t, max, lead) {
    var s = sizeAt(t);
    if (held >= 0) return max[s];
    var a = WIN[s][0] + .6 + lead, b = WIN[s][1] - 1.6, prev = s ? max[s - 1] : 0;
    if (t < a) return prev;
    return Math.min(max[s], prev + Math.ceil((t - a) / Math.max(.1, b - a) * (max[s] - prev)));
  }
  function set(t, live) {
    var s = sizeAt(t), ns = countAt(t, MAXS, 0), np = ns ? Math.max(1, Math.ceil(ns * PEOPLE.length / NSITES)) : 0;
    rings.forEach(function (r, i) { r.classList.toggle('on', i <= s); });
    sites.forEach(function (o, i) { show(o, i < ns); });
    people.forEach(function (o, i) { show(o, i < np); });
    segs.forEach(function (b, i) { b.classList.toggle('on', i === s); b.setAttribute('aria-pressed', i === s ? 'true' : 'false'); });
    ndl.style.transform = 'rotate(' + [-54, 0, 54][s] + 'deg)';
    arcD.style.strokeDashoffset = [.72, .5, .2][s];
    var st = held >= 0 ? s : t < WIN[1][0] ? 0 : t < WIN[2][0] ? 1 : 2;
    steps.forEach(function (li, i) { li.classList.toggle('on', i === st); });
    kSites.textContent = ns;
    kPeople.textContent = (ns * 100).toLocaleString('en-US');          
  }
  function show(o, on) {
    if (on === o.on) return;
    o.on = on;
    if (o.arc) o.arc.classList.toggle('on', on); o.pt.classList.toggle('on', on); if (o.ch) o.ch.classList.toggle('on', on);
    if (!on) o.pu.style.opacity = 0;
  }
  function pulses(t) {
    all.forEach(function (o) {
      if (!o.on || reduce || !o.arc) { o.pu.style.opacity = 0; return; }
      if (!o.len) o.len = o.arc.getTotalLength();
      var u = ((t / 2.4) + o.off) % 1, f = o.kind === 's' ? 1 - u : u;
      var p = o.arc.getPointAtLength(f * o.len);
      o.pu.setAttribute('cx', p.x.toFixed(1)); o.pu.setAttribute('cy', p.y.toFixed(1));
      o.pu.style.opacity = Math.min(1, Math.min(u, 1 - u) * 6).toFixed(2);
    });
  }

  
  var t = 0, last = 0, paused = false, onScreen = false;
  function frame(ts) {
    var dt = last ? Math.min(.1, (ts - last) / 1000) : 0; last = ts;
    if (onScreen && !paused && !document.hidden) { t = (t + dt) % LOOP; set(t, true); pulses(t); }
    requestAnimationFrame(frame);
  }
  pp.addEventListener('click', function () {
    paused = !paused; pp.setAttribute('aria-pressed', paused ? 'true' : 'false'); pp.textContent = paused ? 'Play' : 'Pause';
  });
  segs.forEach(function (b, i) { b.addEventListener('click', function () { held = held === i ? -1 : i; set(t, false); }); });
  
  function lay() {
    var n = svg.getBoundingClientRect().width < 700;
    svg.classList.toggle('n', n);
    svg.setAttribute('viewBox', n ? '70 26 1060 456' : '0 0 1200 500');
    srv.setAttribute('transform', n ? 'translate(' + SX + ' ' + SY + ') scale(1.9) translate(' + -SX + ' ' + -SY + ')' : '');
  }
  lay();
  var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(lay, 150); });
  window.WEBX = { seek: function (x) { t = x % LOOP; set(t, false); pulses(t); }, layout: function () { return svg.getBoundingClientRect().width < 700 ? 'narrow' : 'wide'; } };
  if (reduce) { held = 2; set(LOOP - 1, false); pp.style.display = 'none'; return; }
  set(0, false);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (e) { onScreen = e[0].isIntersecting; }, { threshold: .2 }).observe(root);
  } else onScreen = true;
  requestAnimationFrame(frame);
})();
