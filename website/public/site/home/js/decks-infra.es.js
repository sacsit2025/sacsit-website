(function () {
  var root = document.getElementById('infra');
  if (!root) return;
  var svg = root.querySelector('.in-svg');
  var steps = [].slice.call(root.querySelectorAll('.in-steps li'));
  var pp = root.querySelector('.in-pp');
  var NS = 'http://www.w3.org/2000/svg';
  var LOOP = 16, S2 = 4, S3 = 8, S4 = 11.5, FAIL = 12.2, TAKE = 13.2;
  var CY = '#46c3ee', AM = '#ee9f46', RED = '#ff6b6b', GR = '#6ee7a8', SKY = '#bee6f5';
  var MODS = [['SCADA', CY], ['MES', AM], ['CMMS', GR], ['Reports', '#a78bfa'], ['Quality', '#f472b6'], ['Designer', SKY]];
  var LOCKS = ['Permisos en cada fila', 'Sus propios secretos', 'Actualizaciones firmadas', 'Puertas de administración cerradas'];
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  var LAYOUTS = {
    wide: {
      vb: [1200, 520], fs: 15,
      col: [[16, 110], [16, 233], [16, 356]], cw: 132, ch: 54,
      colPath: function (i) { var y = [137, 260, 383][i]; return [[148, y], [200, y], [200, 300], [286, 300]]; },
      shield: [232, 26, 670, 474], srv: [250, 44, 634, 438], title: [272, 78], sub: [272, 98],
      mods: { x: 272, y: 112, w: 90, h: 38, gap: 10, cols: 6 },
      modPath: function (cx, cy) { return [[cx, cy], [cx, 166], [406, 166], [406, 206]]; },
      app: [286, 206, 240, 150], hist: [606, 206, 240, 150],
      door: [532, 262, 68, 28], doorPath: [[606, 276], [526, 276]],
      hPath: [[270, 300], [270, 372], [726, 372], [726, 356]],
      live: [[406, 206], [406, 166], [906, 166], [930, 166]],
      phoneLive: [[906, 166], [906, 392], [1076, 392]],
      ha: { y: 396, h: 66, duty: [290, 170], stby: [500, 170], lab: [700, 434] },
      locks: [[262, 14, 'top'], [484, 14, 'top'], [690, 14, 'top'], [464, 488, 'bot']], lockW: [176, 136, 134, 166],
      knock: [[1190, 6], [902, 70]],
      screen: [930, 96, 254, 168], phone: [1076, 300, 96, 186]
    },
    narrow: {
      vb: [400, 1060], fs: 14,
      col: [[14, 12], [146, 12], [278, 12]], cw: 108, ch: 44,
      colPath: function (i) { var x = [68, 200, 332][i]; return [[x, 56], [x, 80], [200, 80], [200, 100], [30, 100], [30, 350], [40, 350]]; },
      shield: [8, 108, 384, 712], srv: [20, 122, 360, 684], title: [40, 156], sub: [40, 176],
      mods: { x: 40, y: 192, w: 100, h: 34, gap: 10, cols: 3 },
      modPath: function (cx, cy, row) { return row === 1 ? [[cx, cy], [cx, 294]] : null; },
      app: [40, 304, 320, 140], hist: [40, 508, 320, 150],
      door: [166, 462, 68, 28], doorPath: [[200, 506], [200, 452]],
      hPath: [[30, 350], [30, 578], [40, 578]],
      live: [[360, 350], [386, 350], [386, 878], [140, 878], [140, 890]],
      phoneLive: [[340, 878], [340, 890]],
      ha: { y: 696, h: 62, duty: [40, 150], stby: [210, 150], lab: [200, 770] },
      locks: [[22, 808, 'bot'], [206, 808, 'bot'], [22, 842, 'bot'], [206, 842, 'bot']], lockW: [176, 172, 176, 172],
      knock: [[396, 60], [388, 112]],
      screen: [14, 890, 252, 156], phone: [292, 890, 96, 156]
    }
  };

  var L, layoutName = '', el = {}, dots = [];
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
  function line(pts, color, op, w) { return mk('polyline', { points: ptsAttr(pts), fill: 'none', stroke: color, 'stroke-opacity': op, 'stroke-width': w || 2, 'stroke-linejoin': 'round' }); }
  function flow(pts, color, n, speed, r, gate) {
    for (var i = 0; i < n; i++) dots.push({ pts: pts, color: color, ph: i / n, sp: speed, gate: gate, c: mk('circle', { r: r || 3.4, fill: color, filter: 'url(#inGlow)' }) });
  }
  function cyl(b, title, sub, color) {
    var x = b[0], y = b[1], w = b[2], h = b[3], ry = 13;
    var g = mk('g', {});
    mk('path', { d: 'M' + x + ' ' + y + 'v' + h + 'a' + w / 2 + ' ' + ry + ' 0 0 0 ' + w + ' 0v-' + h, fill: 'rgba(70,195,238,.07)', stroke: color, 'stroke-width': 1.6 }, g);
    mk('ellipse', { cx: x + w / 2, cy: y, rx: w / 2, ry: ry, fill: '#10283d', stroke: color, 'stroke-width': 1.6 }, g);
    txt(x + 18, y + 36, title, { fill: '#fff', 'font-size': L.fs + 3, 'font-weight': 600 }, g);
    txt(x + 18, y + 54, sub, { fill: color, 'font-size': 12, class: 'mono' }, g);
    return g;
  }
  function lockIcon(x, y, color, parent) {
    var g = mk('g', { transform: 'translate(' + x + ',' + y + ')' }, parent);
    mk('rect', { x: 0, y: 5, width: 11, height: 8, rx: 1.6, fill: color }, g);
    mk('path', { d: 'M2.5 5V3.4a3 3 0 0 1 6 0V5', fill: 'none', stroke: color, 'stroke-width': 1.6 }, g);
    return g;
  }

  function build() {
    var name = svg.getBoundingClientRect().width < 640 ? 'narrow' : 'wide';
    if (name === layoutName) return;
    layoutName = name; L = LAYOUTS[name]; dots = []; el = {};
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    svg.setAttribute('viewBox', '0 0 ' + L.vb[0] + ' ' + L.vb[1]);
    var fs = L.fs, wide = name === 'wide';
    mk('defs', {}).innerHTML = '<filter id="inGlow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="2.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>';

    L.col.forEach(function (p, i) {
      line(L.colPath(i), CY, 0.35, 2);
      mk('rect', { x: p[0], y: p[1], width: L.cw, height: L.ch, rx: 9, fill: '#0f2a3f', stroke: CY, 'stroke-opacity': .55, 'stroke-width': 1.4 });
      txt(p[0] + L.cw / 2, p[1] + L.ch / 2 + 5, 'Collector', { fill: '#fff', 'font-size': fs, 'font-weight': 500, 'text-anchor': 'middle' });
    });

    var sh = L.shield;
    el.shield = mk('rect', { x: sh[0], y: sh[1], width: sh[2], height: sh[3], rx: 24, fill: 'none', stroke: CY, 'stroke-opacity': .35, 'stroke-width': 2, 'stroke-dasharray': '6 7' });
    var s = L.srv;
    el.srv = mk('rect', { x: s[0], y: s[1], width: s[2], height: s[3], rx: 16, fill: '#0b2032', stroke: CY, 'stroke-opacity': .6, 'stroke-width': 1.6 });
    txt(L.title[0], L.title[1], 'SOP server', { fill: '#fff', 'font-size': fs + 6, 'font-weight': 600 });
    txt(L.sub[0], L.sub[1], 'LOCAL OR CLOUD', { fill: '#8fb3c7', 'font-size': 11, class: 'mono', 'letter-spacing': '.12em' });

    line(L.hPath, CY, 0.3, 2);
    line(L.doorPath, GR, 0.35, 3);
    line(L.live, CY, 0.35, 2);
    line(L.phoneLive, CY, 0.35, 2);

    var m = L.mods; el.mods = [];
    MODS.forEach(function (md, j) {
      var cx = m.x + (j % m.cols) * (m.w + m.gap), cy = m.y + Math.floor(j / m.cols) * (m.h + 8);
      var path = L.modPath(cx + m.w / 2, cy + m.h, Math.floor(j / m.cols));
      if (path) line(path, md[1], 0.3, 1.6);
      var g = mk('g', {});
      mk('rect', { x: cx, y: cy, width: m.w, height: m.h, rx: 8, fill: 'rgba(255,255,255,.05)', stroke: md[1], 'stroke-opacity': .8, 'stroke-width': 1.4 }, g);
      mk('circle', { cx: cx + 12, cy: cy + m.h / 2, r: 3.5, fill: md[1] }, g);
      txt(cx + 22, cy + m.h / 2 + 5, md[0], { fill: '#fff', 'font-size': fs - 1, 'font-weight': 500 }, g);
      el.mods.push(g);
      if (path) { flow(path, md[1], 1, 0.55 + j * 0.04, 3, 'mods'); flow(path.slice().reverse(), md[1], 1, 0.5 + j * 0.05, 2.6, 'mods'); }
    });

    cyl(L.app, 'App database', 'PostgreSQL 17', CY);
    var a = L.app, rows = 4, rx0 = a[0] + 18, rw = a[2] - 36, ry0 = a[1] + 70;
    el.rowLocks = [];
    for (var r = 0; r < rows; r++) {
      var yy = ry0 + r * 17;
      mk('rect', { x: rx0, y: yy, width: rw, height: 11, rx: 3, fill: 'rgba(190,230,245,.10)' });
      for (var c = 1; c < 4; c++) mk('rect', { x: rx0 + 20 + c * (rw - 20) / 4, y: yy + 3, width: (rw - 20) / 4 - 12, height: 5, rx: 2, fill: 'rgba(190,230,245,.22)' });
      el.rowLocks.push(lockIcon(rx0 + 3, yy - 1.5, GR));
    }

    cyl(L.hist, 'Historian', 'TimescaleDB', AM);
    var h = L.hist, lx = h[0] + 18, lw = h[2] - 36, ly = h[1] + 70;
    el.layers = [];
    [['raw', 1], ['1 min', 0.72], ['1 h', 0.46]].forEach(function (lr, i) {
      var y = ly + i * 19;
      txt(lx, y + 10, lr[0], { fill: SKY, 'font-size': 11, class: 'mono' });
      mk('rect', { x: lx + 46, y: y + 1, width: lw - 46, height: 11, rx: 3, fill: 'rgba(238,159,70,.12)' });
      el.layers.push({ bar: mk('rect', { x: lx + 46, y: y + 1, width: 0, height: 11, rx: 3, fill: AM, 'fill-opacity': .75 }), full: (lw - 46) * lr[1] });
    });
    el.histNote = txt(lx, h[1] + h[3] - 8, '7 d → compressed · 12 months kept', { fill: '#fff', 'font-size': wide ? 11.5 : 12, class: 'mono' });

    var d = L.door;
    el.door = mk('rect', { x: d[0], y: d[1], width: d[2], height: d[3], rx: 8, fill: '#0b2032', stroke: GR, 'stroke-width': 1.6 });
    if (wide) txt(d[0] + d[2] / 2, d[1] - 8, 'one door', { fill: GR, 'font-size': 11, class: 'mono', 'text-anchor': 'middle' });
    else txt(d[0] + d[2] + 10, d[1] + d[3] / 2 + 4, 'one door', { fill: GR, 'font-size': 11, class: 'mono' });
    var dcx = d[0] + d[2] / 2, dcy = d[1] + d[3] / 2;
    mk('path', { d: wide ? 'M' + (dcx + 9) + ' ' + dcy + 'h-18m5 -4l-5 4l5 4' : 'M' + dcx + ' ' + (dcy + 8) + 'v-16m-4 5l4 -5l4 5', fill: 'none', stroke: GR, 'stroke-width': 1.6 });

    var ha = L.ha; el.ha = {};
    ['duty', 'stby'].forEach(function (k) {
      var x = ha[k][0], w = ha[k][1];
      var g = mk('g', {});
      var box = mk('rect', { x: x, y: ha.y, width: w, height: ha.h, rx: 10, fill: 'rgba(255,255,255,.04)', stroke: k === 'duty' ? CY : '#5f8599', 'stroke-width': 1.5 }, g);
      for (var i = 0; i < 3; i++) mk('rect', { x: x + 14, y: ha.y + 12 + i * 15, width: 34, height: 9, rx: 2, fill: 'rgba(190,230,245,.18)' }, g);
      var led = mk('circle', { cx: x + 60, cy: ha.y + 16, r: 4.5, fill: k === 'duty' ? GR : '#5f8599' }, g);
      var t1 = txt(x + 72, ha.y + 28, k === 'duty' ? 'Duty' : 'Standby', { fill: '#fff', 'font-size': fs, 'font-weight': 600 }, g);
      var t2 = txt(x + 72, ha.y + 48, k === 'duty' ? 'on duty' : 'ready', { fill: '#8fb3c7', 'font-size': 11, class: 'mono' }, g);
      el.ha[k] = { box: box, led: led, t1: t1, t2: t2 };
    });
    el.beat = mk('path', { d: '', fill: 'none', stroke: GR, 'stroke-width': 2 });
    if (wide) txt(ha.lab[0], ha.lab[1], 'HA pair', { fill: SKY, 'font-size': 12, class: 'mono' });

    el.locks = [];
    L.locks.forEach(function (p, i) {
      var g = mk('g', { opacity: .35 }), w = L.lockW[i];
      mk('rect', { x: p[0], y: p[1], width: w, height: 24, rx: 12, fill: '#0a1a28', stroke: GR, 'stroke-width': 1.4 }, g);
      lockIcon(p[0] + 10, p[1] + 5, GR, g);
      txt(p[0] + 28, p[1] + 16.5, LOCKS[i], { fill: '#fff', 'font-size': 12.5, 'font-weight': 500 }, g);
      el.locks.push(g);
    });
    el.knock = mk('circle', { r: 6, fill: RED, filter: 'url(#inGlow)', opacity: 0 });
    el.knockT = txt(L.knock[1][0] - 8, L.knock[1][1] + (wide ? 28 : 34), 'refused', { fill: RED, 'font-size': 12, class: 'mono', 'text-anchor': 'end', opacity: 0 });

    var sc = L.screen;
    mk('rect', { x: sc[0], y: sc[1], width: sc[2], height: sc[3], rx: 10, fill: '#eef4f8', stroke: '#9fc6da', 'stroke-width': 1.5 });
    mk('rect', { x: sc[0], y: sc[1], width: sc[2], height: 20, rx: 10, fill: '#14202f' });
    mk('rect', { x: sc[0] + sc[2] / 2 - 26, y: sc[1] + sc[3], width: 52, height: 12, fill: '#2a3a4c' });
    txt(sc[0] + 12, sc[1] + 14, 'LIVE', { fill: GR, 'font-size': 10, class: 'mono' });
    el.val = txt(sc[0] + sc[2] - 12, sc[1] + 48, '14.9 m³/h', { fill: '#14202f', 'font-size': 20, 'font-weight': 600, class: 'mono', 'text-anchor': 'end' });
    el.trendBox = [sc[0] + 12, sc[1] + 62, sc[2] - 24, sc[3] - 74];
    mk('rect', { x: el.trendBox[0], y: el.trendBox[1], width: el.trendBox[2], height: el.trendBox[3], rx: 4, fill: '#ffffff', stroke: '#d5dce3' });
    el.trend = mk('polyline', { points: '', fill: 'none', stroke: '#1e7fa6', 'stroke-width': 2.2 });
    var ph = L.phone;
    mk('rect', { x: ph[0], y: ph[1], width: ph[2], height: ph[3], rx: 14, fill: '#eef4f8', stroke: '#9fc6da', 'stroke-width': 1.5 });
    el.pv = [];
    for (var k2 = 0; k2 < 3; k2++) {
      var py = ph[1] + 30 + k2 * ((ph[3] - 44) / 3);
      mk('rect', { x: ph[0] + 10, y: py - 14, width: ph[2] - 20, height: 26, rx: 6, fill: '#ffffff', stroke: '#d5dce3' });
      el.pv.push(txt(ph[0] + ph[2] / 2, py + 4, '', { fill: '#14202f', 'font-size': 13, 'font-weight': 600, class: 'mono', 'text-anchor': 'middle' }));
    }

    L.col.forEach(function (p, i) { flow(L.colPath(i), CY, 3, 0.42, 3.4, 'in'); });
    flow(L.hPath, AM, 3, 0.38, 3.4, 'in');
    flow(L.doorPath, GR, 2, 0.9, 3.4, 'door');
    flow(L.live, CY, 3, 0.45, 3.2, 'in');
    flow(L.phoneLive, CY, 2, 0.6, 3, 'in');
  }

  function sm(a, b, t) { var u = Math.max(0, Math.min(1, (t - a) / (b - a))); return u * u * (3 - 2 * u); }
  function wave(u) { return 0.5 + 0.22 * Math.sin(u * 8.2) + 0.1 * Math.sin(u * 21 + 1.1) + 0.05 * Math.sin(u * 47); }

  function draw(t) {
    build();
    var down = t >= FAIL && t < TAKE;

    dots.forEach(function (d) {
      var on = d.gate === 'door' ? (t >= S2 - 0.2 && t < S3 + 1) : d.gate === 'mods' ? (t < S2 + 0.5 || t > S3) : true;
      if (down && d.gate !== 'mods') on = false;
      var f = ((t * d.sp) + d.ph) % 1, p = along(d.pts, f);
      d.c.setAttribute('cx', p[0]); d.c.setAttribute('cy', p[1]);
      d.c.setAttribute('opacity', on ? (f < 0.06 ? f / 0.06 : f > 0.94 ? (1 - f) / 0.06 : 1) : 0);
    });

    el.mods.forEach(function (g, j) { var k = sm(0.2 + j * 0.35, 0.6 + j * 0.35, t); g.setAttribute('opacity', 0.45 + 0.55 * k); });

    el.layers.forEach(function (ly, i) { ly.bar.setAttribute('width', Math.max(0, ly.full * sm(S2 + i * 0.7, S2 + 1.4 + i * 0.7, t))); });
    el.histNote.setAttribute('opacity', 0.35 + 0.65 * sm(S2 + 2, S2 + 2.6, t));
    var doorOn = t >= S2 && t < S3 + 1;
    el.door.setAttribute('stroke-width', doorOn ? 2.6 : 1.4);
    el.door.setAttribute('fill', doorOn ? 'rgba(110,231,168,.16)' : '#0b2032');

    var tb = el.trendBox, n = 64, drawn = Math.round(n * (t < S2 ? 0.18 : 0.18 + 0.82 * sm(S2, S2 + 2.4, t))), pts = [];
    for (var i = 0; i < drawn; i++) { var u = i / (n - 1); pts.push((tb[0] + 4 + u * (tb[2] - 8)).toFixed(1) + ',' + (tb[1] + tb[3] - 6 - wave(u * 3 + t * 0.15) * (tb[3] - 12)).toFixed(1)); }
    el.trend.setAttribute('points', pts.join(' '));
    var v = 14.9 + 0.6 * Math.sin(t * 1.7) + 0.2 * Math.sin(t * 4.1);
    el.val.textContent = (down ? 14.9 : v).toFixed(1) + ' m³/h';
    var pvv = [(62 + 2 * Math.sin(t)).toFixed(1) + ' %', (182.6 + 0.6 * Math.sin(t * 1.3)).toFixed(1) + ' °C', Math.round(1284 + t * 3) + ''];
    el.pv.forEach(function (p, k) { p.textContent = pvv[k]; });

    el.locks.forEach(function (g, k) { g.setAttribute('opacity', 0.35 + 0.65 * sm(S3 + k * 0.45, S3 + 0.4 + k * 0.45, t)); });
    el.rowLocks.forEach(function (g, k) { g.setAttribute('opacity', 0.25 + 0.75 * sm(S3 + k * 0.15, S3 + 0.3 + k * 0.15, t)); });
    var kn = L.knock, kt = t - (S3 + 1.9);
    if (kt > 0 && kt < 1.6) {
      var go = Math.min(1, kt / 0.6), back = Math.max(0, (kt - 0.6) / 1.0);
      var x = kn[0][0] + (kn[1][0] - kn[0][0]) * go - (kn[1][0] - kn[0][0]) * 0.35 * back, y = kn[0][1] + (kn[1][1] - kn[0][1]) * go - (kn[1][1] - kn[0][1]) * 0.35 * back;
      el.knock.setAttribute('cx', x); el.knock.setAttribute('cy', y); el.knock.setAttribute('opacity', 1 - back);
    } else el.knock.setAttribute('opacity', 0);
    var hit = kt > 0.55 && kt < 2.4;
    el.knockT.setAttribute('opacity', hit ? 1 : 0);
    el.shield.setAttribute('stroke', hit ? GR : CY);
    el.shield.setAttribute('stroke-opacity', hit ? 0.9 : (t >= S3 && t < S4 ? 0.6 : 0.35));

    var D = el.ha.duty, B = el.ha.stby, took = t >= TAKE;
    if (t < FAIL) {
      D.box.setAttribute('stroke', CY); D.led.setAttribute('fill', GR); D.t1.textContent = 'Duty'; D.t2.textContent = 'on duty';
      B.box.setAttribute('stroke', '#5f8599'); B.led.setAttribute('fill', '#5f8599'); B.t2.textContent = 'ready';
    } else {
      D.box.setAttribute('stroke', RED); D.led.setAttribute('fill', RED); D.t2.textContent = 'stopped';
      B.box.setAttribute('stroke', took ? AM : '#5f8599'); B.led.setAttribute('fill', took ? GR : '#5f8599'); B.t2.textContent = took ? 'took over' : 'ready';
    }
    var ha = L.ha, x0 = ha.duty[0] + ha.duty[1], x1 = ha.stby[0], ym = ha.y + ha.h / 2, beat = '';
    if (t < FAIL) {
      var ph = (t * 1.2) % 1, mid = x0 + (x1 - x0) * ph;
      beat = 'M' + x0 + ' ' + ym + 'H' + (mid - 6) + 'l3 -9l4 16l3 -7H' + x1;
    } else beat = 'M' + x0 + ' ' + ym + 'H' + (x0 + (x1 - x0) * 0.4) + 'M' + (x0 + (x1 - x0) * 0.6) + ' ' + ym + 'H' + x1;
    el.beat.setAttribute('d', beat);
    el.beat.setAttribute('stroke', t < FAIL ? GR : RED);
    el.beat.setAttribute('stroke-dasharray', t < FAIL ? '' : '3 4');

    var at = t < S2 ? 0 : t < S3 ? 1 : t < S4 ? 2 : 3;
    steps.forEach(function (li, k) { li.classList.toggle('on', k === at); });
  }

  var bar = root.querySelector('.in-bar i'), cloud = root.querySelector('.in-way.cloud'), arc = root.querySelector('.in-clock .arc'),
    hand = root.querySelector('.in-clock .hand'), minEl = root.querySelector('[data-min]');
  function ways(t) {
    var u = (t % 8) / 8, f = Math.min(1, u / 0.7);
    if (bar) bar.style.width = (f * 100).toFixed(1) + '%';
    if (cloud) cloud.classList.toggle('done', u >= 0.7);
    if (arc) arc.style.strokeDashoffset = (169.6 * (1 - f)).toFixed(1);
    if (hand) hand.style.transform = 'rotate(' + (f * 180).toFixed(1) + 'deg)';
    if (minEl) minEl.textContent = String(Math.round(f * 30));
  }

  var t0 = performance.now(), paused = false, seen = true, pauseAt = 0, raf = 0;
  function frame(now) {
    raf = 0;
    if (paused || !seen || document.hidden) return;
    var t = ((now - t0) / 1000) % LOOP;
    draw(t); ways((now - t0) / 1000);
    raf = requestAnimationFrame(frame);
  }
  function run() { if (!raf && !reduce) raf = requestAnimationFrame(frame); }
  if (pp) pp.addEventListener('click', function () {
    paused = !paused;
    pp.setAttribute('aria-pressed', String(paused)); pp.textContent = paused ? 'Play' : 'Pause';
    if (paused) pauseAt = performance.now(); else { t0 += performance.now() - pauseAt; run(); }
  });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { seen = e[0].isIntersecting; if (seen) run(); }).observe(svg);
  document.addEventListener('visibilitychange', run);
  addEventListener('resize', function () { var before = layoutName; build(); if (before !== layoutName && (reduce || paused)) draw(reduce ? 10.2 : 0); });
  if (reduce) { draw(10.2); ways(5.6); if (pp) pp.hidden = true; } else { draw(0); ways(0); run(); }
  window.INX = { seek: function (t) { paused = true; draw(t); ways(t); }, layout: function () { return layoutName; } };
})();
