/* the frame of the new site: the menu, the form, the motion switch (28 Dec 2026) */
(() => {
  const d = document, h = d.querySelector('.nh'), dd = [...h.querySelectorAll('.dd')], mb = h.querySelector('.mb'), wide = () => innerWidth > 1100;
  let y0 = scrollY; const see = () => { const y = scrollY; h.classList.toggle('so1', y > 60 || h.querySelector('.dd.op') !== null); if (Math.abs(y - y0) > 6) { h.classList.toggle('up1', y > y0 && y > 300 && !h.classList.contains('mn') && !h.querySelector('.dd.op')); y0 = y; } };
  addEventListener('scroll', see, { passive: true }); see();
  const close = x => dd.forEach(k => { if (k !== x) { k.classList.remove('op'); k.firstElementChild.setAttribute('aria-expanded', 'false'); } });
  dd.forEach(k => { const b = k.firstElementChild, set = o => { if (o) close(k); k.classList.toggle('op', o); b.setAttribute('aria-expanded', o); see(); }; let t = 0;
    b.addEventListener('click', ev => { if (ev.detail === 0 || !wide() || !matchMedia('(hover:hover)').matches) set(!k.classList.contains('op')); else set(true); });
    k.addEventListener('mouseenter', () => { if (wide()) { clearTimeout(t); set(true); } }); k.addEventListener('mouseleave', () => { if (wide()) t = setTimeout(() => set(false), 180); }); });
  const menu = o => { h.classList.toggle('mn', o); mb.setAttribute('aria-expanded', o); d.documentElement.style.overflow = o ? 'hidden' : ''; if (!o) close(); };
  mb.addEventListener('click', () => menu(!h.classList.contains('mn'))); addEventListener('keydown', ev => { if (ev.key === 'Escape') { menu(false); close(); see(); } });
  d.addEventListener('click', ev => { if (!h.contains(ev.target)) { close(); see(); } }); h.addEventListener('click', ev => { if (ev.target.closest('.nv a')) menu(false); }); addEventListener('resize', () => { if (wide()) menu(false); });
  const here = location.pathname.replace(/\/$/, '') || '/'; h.querySelectorAll('.nv a').forEach(a => { if (a.getAttribute('href') === here) a.setAttribute('aria-current', 'page'); });
  try { localStorage.removeItem('sopCalm'); } catch (_) {} /* the old switch froze every page of a visitor: gone, and forgotten */
  
  const tp = d.createElement('button'); tp.className = 'tp1'; tp.type = 'button'; tp.setAttribute('aria-label', "Retour en haut"); tp.innerHTML = "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M12 20V5M5 12l7-7 7 7\"/><\/svg><span>Haut<\/span>"; d.body.append(tp);
  tp.addEventListener('click', () => { scrollTo({ top: 0, behavior: 'smooth' }); h.querySelector('.lk').focus({ preventScroll: true }); }); const tps = () => tp.classList.toggle('on', scrollY > innerHeight * 1.2 && !h.classList.contains('mn')); addEventListener('scroll', tps, { passive: true }); tps();
  d.querySelectorAll('.m-at').forEach(s => { const m = s.dataset.u + '@' + s.dataset.d, a = d.createElement('a'); a.href = 'mailto:' + m; a.textContent = m; s.replaceWith(a); });
  /* an ad's promo code (?code=XMAS26) goes with the visitor, from page to page, to the portal's sign-up: the free demo then opens at once */
  try { const q = (new URLSearchParams(location.search).get('code') || '').trim().toUpperCase(); if (/^[A-Z0-9][A-Z0-9-]{3,15}$/.test(q)) sessionStorage.setItem('sopCode', q); } catch (_) {}
  let pc = ''; try { pc = sessionStorage.getItem('sopCode') || ''; } catch (_) {}
  if (pc) d.querySelectorAll('a[href^="https://portal.sacsit.com/signup"]').forEach(a => { const u = new URL(a.href); u.searchParams.set('code', pc); a.href = u.href; });
  if (pc) [...d.querySelectorAll('main .two')].filter(b => b.querySelector('a[href*="portal.sacsit.com/signup"]')).forEach(b => { const p = d.createElement('p'); p.className = 'fd1'; p.textContent = `Démo gratuite de 3 jours, avec votre code ${pc}`; b.insertAdjacentElement('afterend', p); }); /* the words of the ad, found again beside the button */
  const f = d.querySelector('form.sf'); if (!f) return; const t0 = Date.now(), an = f.querySelector('.an'), bt = f.querySelector('button'), say = s => { an.textContent = s; };
  const live = /(^|\.)sacsit\.com$/.test(location.hostname);
  f.addEventListener('submit', async ev => { ev.preventDefault(); const v = Object.fromEntries(new FormData(f)); if (!v.name.trim() || !v.email.trim() || !v.message.trim()) return say("Votre nom, votre e-mail et une ligne sur votre besoin."); if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.email)) return say("Cette adresse e-mail ne semble pas correcte.");
    if (!live) return say("Ceci est un aperçu : rien n’a été envoyé."); bt.disabled = true; say("Envoi…");
    try { const r = await fetch('/api/contact', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...v, elapsed: Date.now() - t0, turnstile: 'dev-stub' }) }); if (!r.ok) throw 0; if (window.gtag) gtag('event', 'contact_sent', { form_name: /education/.test(location.pathname) ? 'education' : 'build-with-you' }); f.reset(); say("Merci. Votre message nous est parvenu. Nous vous répondons par e-mail."); } catch (_) { say("Le message n’est pas passé. Écrivez à info@sacsit.com et nous le reprendrons là-bas."); } bt.disabled = false; });
})();
