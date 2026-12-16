
(function () {
  var HOLD = 5000;    
  var FADE = 1500;    
  var ZOOM = 1.06;    

  var hero = document.querySelector('.hx3.hx-v2');
  var box = hero && hero.querySelector('.hx-bgp');
  var first = box && box.querySelector('img.hxp');
  if (!first || !first.animate) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

   
  var more = [
    { cls: 'hxp-w', alt: 'Un ingénieur de terrain avec une tablette devant un puits de pétrole, à côté des armoires de commande',
      files: [['/site/home/img/hero-woman-hs01-960.webp', 960], ['/site/home/img/hero-woman-hs01-1920.webp', 1920], ['/site/home/img/hero-woman-hs01-2560.webp', 2560]] },
    { cls: 'hxp-a', alt: 'Des opérateurs au bureau de la salle de contrôle lors de la relève, la ligne de production derrière la vitre',
      files: [['/site/home/img/hero-a-scr-960.webp', 960], ['/site/home/img/hero-a-scr-1920.webp', 1920], ['/site/home/img/hero-a-scr-2560.webp', 2560]] }
  ];
  var TOTAL = 1 + more.length;
  var slides = [first], cur = 0, z = 1, live = [], timer = 0, due = 0, left = HOLD, onScreen = true, running = false;

  var track = function (a) {
    live.push(a);
    a.finished.then(function () { live = live.filter(function (x) { return x !== a; }); }, function () {});
    if (!running) a.pause();
    return a;
  };
  var push = function (img) {
    img._kb = track(img.animate([{ transform: 'scale(1)' }, { transform: 'scale(' + ZOOM + ')' }],
      { duration: HOLD + 2 * FADE, easing: 'linear', fill: 'forwards' }));
  };
  var schedule = function (ms) {
    clearTimeout(timer);
    due = Date.now() + ms;
    timer = setTimeout(step, ms);
  };
  var step = function () {
    var n = cur + 1 < TOTAL ? cur + 1 : 0;
    if (!slides[n]) { schedule(400); return; }           
    show(n);
  };
   
  var dots = [], row = document.createElement('div');
  row.className = 'hx-dots'; row.setAttribute('role', 'group'); row.setAttribute('aria-label', 'Photos');
  for (var a = 0; a < TOTAL; a++) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'hx-d' + (a === 0 ? ' on' : ''); b.setAttribute('aria-label', 'Image ' + (a + 1) + ' of ' + TOTAL);
    if (a === 0) b.setAttribute('aria-current', 'true');
    b.appendChild(document.createElement('i'));
    (function (a) { b.addEventListener('click', function () { if (a !== cur && slides[a]) show(a); }); })(a);
    row.appendChild(b); dots.push(b);
  }
  hero.appendChild(row);
  var show = function (n) {
    dots.forEach(function (d, a) { d.classList.toggle('on', a === n); if (a === n) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
    var prev = slides[cur], next = slides[n];
    cur = n;
    next.style.zIndex = ++z;
    push(next);
    var f = track(next.animate([{ opacity: 0 }, { opacity: 1 }], { duration: FADE, easing: 'ease-in-out', fill: 'forwards' }));
    f.finished.then(function () {
      next.classList.add('on'); f.cancel();
      slides.forEach(function (x) { if (x && x !== slides[cur]) x.classList.remove('on'); });
      if (prev._kb) { prev._kb.cancel(); prev._kb = null; }
    }, function () {});
    schedule(FADE + HOLD);
  };
  var update = function () {
    var go = onScreen && !document.hidden;
    if (go === running) return;
    running = go;
    if (go) { live.forEach(function (a) { a.play(); }); schedule(left); }
    else { clearTimeout(timer); left = Math.max(0, due - Date.now()); live.forEach(function (a) { a.pause(); }); }
  };

   
  var load = function (i) {
    if (i >= more.length) return;
    var d = more[i], img = document.createElement('img');
    img.className = 'hxp ' + d.cls;
    img.alt = d.alt;
    img.decoding = 'async';
    img.setAttribute('sizes', first.getAttribute('sizes') || '100vw');
    img.setAttribute('srcset', d.files.map(function (x) { return x[0] + ' ' + x[1] + 'w'; }).join(', '));
    img.src = d.files[d.files.length - 1][0];
    var done = function () { box.appendChild(img); slides[i + 1] = img; load(i + 1); };
    (img.decode ? img.decode() : Promise.resolve()).then(done, function () { load(i + 1); });
  };
  if (document.readyState === 'complete') load(0); else addEventListener('load', function () { load(0); });

  push(first);
  due = Date.now() + HOLD;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (e) { onScreen = e[0].isIntersecting; update(); }).observe(hero);
  }
  document.addEventListener('visibilitychange', update);
  update();
})();
