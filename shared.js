/* SHQ Legal live prototype — shared motion system
   Ported from the approved homepage prototype: Lenis smooth scroll (1.15s, quartic ease-out),
   headroom header, viewport reveals with 70ms group stagger, self-drawing line icons,
   line-by-line ink reveal tied to scroll, and hover-slowing marquees. */
window.SHQ = (function () {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  if (!reduce && 'IntersectionObserver' in window) document.documentElement.classList.add('motion');

  /* ---------- page transitions ---------- */
  const root = document.documentElement;
  if (!reduce) {
    root.classList.add('pt');
    // reveal once the page's own script has drawn its content and the fonts are ready (never wait longer than 700ms)
    let shown = false;
    const show = () => { if (shown) return; shown = true; requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('pt-in'))); };
    addEventListener('DOMContentLoaded', () => { (document.fonts ? document.fonts.ready : Promise.resolve()).then(show); setTimeout(show, 700); });
    addEventListener('pageshow', e => { if (e.persisted) { root.classList.remove('pt-out'); root.classList.add('pt-in'); } });
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href]');
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || !/\.html$/.test(url.pathname) || (url.pathname === location.pathname && url.hash)) return;
      e.preventDefault(); root.classList.remove('pt-in'); root.classList.add('pt-out');
      setTimeout(() => { location.href = url.href; }, 280);
    });
  }

  /* ---------- shared header + footer markup ---------- */
  const LOGO = '<svg width="222" height="51" viewBox="0 0 222 51" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M57.304 0H2.12C.95 0 0 .95 0 2.125v46.75C0 50.05.95 51 2.12 51h55.18c1.17 0 2.12-.95 2.12-2.125V2.125C59.43.95 58.48 0 57.3 0Z" fill="#D5E7FF"/><g fill="#212F66"><path d="M26.85 27.31c2.4.18 4.02 2.13 4.53 3.06l1.58 2.23 3.92-2.23c-2.25-6.27-7.33-7.24-10.03-7.34v4.28Z"/><path d="M31.4 30.31c-2.44-3.86-4.86-2.93-10.96-3.03-.63-2.41-2.07-3.37-4.06-4.21 14.7-1.6 18.27 2.83 18.8 4.83.03 2.55-1.35 6.27-3.78 2.41Z"/><path d="M53.91 30.37v4.24H41.36V16.15h5.07v14.22h7.48Z"/><path d="M37.84 31.19c1.2-1.53 1.87-3.5 1.87-5.81 0-5.54-3.9-9.23-9.72-9.23-.65 0-1.27.05-1.86.13v4.35c.55-.22 1.17-.34 1.85-.34 2.77 0 4.64 2.04 4.64 5.1 0 .6-.07 1.17-.22 1.68h-5.43l2.47 3.2c-.46.15-.94.22-1.46.22-.67 0-1.3-.12-1.85-.34v4.34c.6.09 1.22.13 1.86.13 1.56 0 2.97-.26 4.21-.75l.52.75h5.67l-2.55-3.43Z"/><path d="M21.73 16.15v6.91h-5.4c2.24.74 3.46 2.07 4.08 4.24h1.32v7.31h5.08V16.15h-5.08Z"/><path d="M5.5 21.87c-.06 5.82 11.33 6.28 16.38 5.45v-4.59c-.44.01-2.42.07-5.94.31-3.51.24-5.23-.07-5.67-1.17-1.4-3.1 5.07-2.28 8.41-1.75v-3.9h-4.81c-3.2 0-8.31-.17-8.37 5.65Z"/><path d="M16.62 20.14v2.65h-4.47v-1.73l4.47-.92Z"/><path d="M18.57 29.26v5.38h-4.84v-5.38c0-1.23-.99-1.77-2.13-2.23l-.42-2.08h5.1l1.3 1.84c1.01.34.99 2.47.99 2.47Z"/></g><path class="word" d="M74.24 37.93c-3.12 0-6.05-.92-7.99-2.84l1.34-2.32c1.88 1.69 4.14 2.36 6.46 2.36 3.37 0 5.44-1.37 5.44-3.57 0-2.33-2.29-3.35-5.57-4.3l-1.46-.42c-3.57-.99-6.43-2.55-6.43-6.34 0-4.08 3.34-6.79 8.37-6.79 3.09 0 5.6.92 7.61 2.71l-1.53 2.36c-1.69-1.5-3.63-2.26-6.08-2.26-2.93 0-4.84 1.4-4.84 3.47 0 2.26 2.07 3.09 4.49 3.79l1.53.42c3.5 1.02 7.45 2.8 7.45 7.04 0 4.02-3.53 6.69-8.79 6.69Zm28.74-23.9h3.38v23.58h-3.38V27.03H89.36v10.58h-3.41V14.03h3.41v10.16h13.62V14.03Zm31.07 23.58h-4.04l-1.56-1.66c-1.91 1.28-4.33 1.98-7.07 1.98-7.23 0-12.07-4.84-12.07-12.11s4.84-12.11 12.07-12.11c7.19 0 12.03 4.84 12.03 12.11 0 3.32-1.02 6.12-2.77 8.19l3.41 3.6Zm-12.67-2.49c1.91 0 3.6-.51 4.93-1.47l-4.17-4.49h3.88l2.29 2.42c1.02-1.53 1.59-3.51 1.59-5.77 0-5.58-3.44-9.31-8.53-9.31-5.13 0-8.53 3.73-8.53 9.31s3.4 9.31 8.53 9.31Zm26.75-2.14h10v4.62h-15.6V14.03h5.6v18.96Zm27.6-4.33c0 .73-.06 1.56-.13 2.17h-11.9c.32 1.78 1.27 2.87 3.34 2.87 1.46 0 2.67-.61 3.5-1.6l4.2 2.04c-1.5 2.26-4.27 3.79-7.64 3.79-5.48 0-9.14-3.51-9.14-8.83 0-5.48 3.54-9.18 8.88-9.18 5.32 0 8.88 3.47 8.88 8.73Zm-8.88-4.49c-1.78 0-2.77 1.08-3.12 3.03h6.33c-.35-1.98-1.4-3.03-3.21-3.03Zm23.02-3.92h5.19v15.55c0 5.52-4.2 9.15-10.63 9.15-3.09 0-5.83-.73-7.77-2.13l1.18-4.24c1.97 1.31 4.17 1.75 6.46 1.75 3.22 0 5.35-1.81 5.35-4.56v-.16c-1.18 1.47-2.9 2.33-5.16 2.33-4.58 0-8.28-3.67-8.28-9.08 0-5.39 3.7-8.93 8.28-8.93 2.36 0 4.11.89 5.29 2.45l.09-2.13Zm-4.14 13.04c2.36 0 3.92-1.75 3.92-4.37s-1.56-4.37-3.92-4.37-3.92 1.75-3.92 4.34c0 2.64 1.56 4.4 3.92 4.4Zm18.96-13.36c4.58 0 7.67 2.68 7.67 6.79v10.9h-5.22l-.06-1.98c-1.15 1.5-2.9 2.3-4.71 2.3-3.69 0-6.14-2.23-6.14-5.58 0-3.41 2.99-5.67 7.51-5.67.99 0 2.1.1 3.22.32-.07-1.85-1.37-2.84-3.66-2.84-1.47 0-2.64.38-3.69 1.12l-2.29-3.19c1.97-1.43 4.23-2.17 7.38-2.17Zm-.76 14.15c1.62 0 2.99-1.27 3.02-3.44-.89-.16-1.75-.25-2.51-.25-1.59 0-2.61.76-2.61 1.88 0 1.11.64 1.81 2.1 1.81Zm10.63 3.54V12.75h5.41v24.86h-5.41Z"/></svg>';
  const ARROW_NE = '<svg width="19" height="19" viewBox="0 0 19 19" fill="none" aria-hidden="true"><path d="M7.13 5.27s5.49-.43 6.26.34c.78.77.35 6.27.35 6.27M13.06 5.94l-7.92 7.92" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const CHEV = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M12 6s-2.95 4-4 4-4-4-4-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function header(active) {
    const el = document.getElementById('hdr');
    el.innerHTML = '<div class="hdr-in"><a href="index.html" class="logo" aria-label="SHQ Legal home">' + LOGO + '</a>' +
      '<nav class="nav" aria-label="Primary"><div class="nav-links">' +
      '<div class="dd"><button class="' + (active === 'about' ? 'active' : '') + '" aria-haspopup="true">About Us ' + CHEV + '</button>' +
      '<div class="dd-menu"><a href="about.html" class="' + (active === 'about' ? 'cur' : '') + '">The Firm</a><a href="careers.html" class="' + (active === 'careers' ? 'cur' : '') + '">Careers</a></div></div>' +
      '<a href="practice-areas.html" class="' + (active === 'practice' ? 'active' : '') + '">Practice Area</a><a href="our-people.html" class="' + (active === 'people' ? 'active' : '') + '">Our People</a><a href="index.html#industries">Sectors</a>' +
      '<div class="dd"><button aria-haspopup="true">Resources ' + CHEV + '</button><div class="dd-menu"><a href="index.html#insights">Publications</a><a href="#">Deals</a><a href="#">Events</a><a href="#">Videos</a><a href="#">Newsroom</a><a href="#">Stories</a><a href="index.html#newsletter">Nexus by SHQ Legal Newsletter</a></div></div>' +
      '</div><a href="' + (active === 'about' ? '#contact' : 'about.html#contact') + '" class="btn btn-contact">Contact Us ' + ARROW_NE + '</a><button class="burger" aria-label="Open menu">Menu</button></nav></div>';
  }
  function footer() {
    const el = document.getElementById('ft');
    el.innerHTML = '<div class="ft-cols"><div class="ft-brand"><div class="b"><a href="index.html" class="logo" aria-label="SHQ Legal">' + LOGO + '</a><small>Your Legal Intelligence for Business Excellence.</small><div class="soc"><a href="#">LinkedIn</a><a href="#">Instagram</a><a href="#">X</a></div></div><p class="reg">SHQ Legal is registered and regulated by the Securities and Exchange Commission, Nigeria</p></div>' +
      '<div class="ft-col"><h5>QUICKLINKS</h5><ul><li><a href="about.html">About Us</a></li><li><a href="practice-areas.html">Practice Areas</a></li><li><a href="our-people.html">Our People</a></li><li><a href="index.html#insights">Resources</a></li><li><a href="about.html#contact">Contact Us</a></li></ul></div>' +
      '<div class="ft-col w"><h5>GET IN TOUCH</h5><ul><li>8 Norman Williams Street,<br>South-West Ikoyi, Lagos, Nigeria.</li><li>+234 913 936 2545</li><li>+234 916 863 2124</li><li><a href="mailto:info@shqlegal.com">info@shqlegal.com</a></li><li>Monday–Friday · 9am–5pm</li></ul></div></div>' +
      '<div class="ft-line"></div><div class="ft-low"><span class="aff">Affiliated Practice: <a href="#">&nbsp;Structure HQ</a> <svg width="22" height="22" viewBox="0 0 22 22" fill="none"><path d="M6.31 13.6l9.24-5.34M14.08 13.73l1.47-5.47-5.47-1.46" stroke="white" stroke-linecap="round" stroke-linejoin="round"/></svg></span><div class="legal"><a href="#">Privacy</a><span>·</span><a href="#">Terms &amp; Conditions</a><span>·</span><a href="#">Cookies</a><span>·</span><a href="#">Data Protection</a><span>·</span><a href="#">Accessibility</a></div><span>© 2026 SHQ Legal. All rights reserved.</span></div>' +
      '<div class="badges"><img src="img/badge-sec.png" alt="Securities and Exchange Commission, Nigeria"><img src="img/badge-fmdq.png" alt="FMDQ"><img src="img/badge-ndpc.png" alt="NDPC"><b>ESQ 40 UNDER 40</b></div>' +
      '<svg class="mark" viewBox="0 0 903 264" fill="none" aria-hidden="true"><g opacity=".3" fill="#212F66"><path d="M398 208c44.8 3.4 75.1 39.7 84.6 56.9l29.4 41.6 73.1-41.6C543.2 148.2 448.3 130.1 398 128.3V208Z"/><path d="M483 264c-45.5-72-90.8-54.6-204.5-56.5-11.7-45-38.6-62.8-75.8-78.4 274.4-29.7 341 52.8 350.8 90 .7 47.6-25 117-70.5 44.9Z"/><path d="M903 265.1v79.1H668.8V0h94.6v265.1H903Z"/><path d="M603.1 280.3c22.3-28.5 34.8-65.2 34.8-108.2C638 68.8 565.2 0 456.6 0c-12 0-23.6.9-34.7 2.5v80.9c10.3-4.2 21.9-6.4 34.4-6.4 51.8 0 86.7 38 86.7 95.1 0 11.3-1.3 21.7-4 31.2H437.9l46 59.8c-8.5 2.7-17.4 4.1-27.2 4.1-12.6 0-24.1-2.2-34.4-6.4v80.9c11.1 1.6 22.7 2.5 34.7 2.5 29 0 55.4-5 78.6-14l9.6 14h105.8l-47.5-63.8Z"/><path d="M302.6 0v128.8H201.8c41.7 13.8 64.6 38.6 76.2 79.1h24.6v136.3h94.8V0h-94.8Z"/><path d="M-.3 106.5C-1.4 215.1 211 223.6 305.3 208.2v-85.6c-8.3.2-45.2 1.3-110.8 5.8-65.6 4.5-97.7-1.3-105.7-21.8C62.6 48.6 183.4 64.1 245.7 73.9V1.1h-89.8C96.2 1.1.9-2-.3 106.5Z"/><path d="M243.5 244.3v100.3h-90.3V244.3c0-23-18.4-32.9-39.7-41.5l-7.8-38.8h95.1l24.4 34.4c18.9 6.3 18.3 45.9 18.3 45.9Z"/></g></svg>';
  }

  /* ---------- smooth scroll ---------- */
  let lenis = null;
  function smooth() {
    if (reduce || !window.Lenis) return null;
    lenis = new Lenis({ duration: 1.15, easing: t => 1 - Math.pow(1 - t, 4), smoothWheel: true });
    const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href^="#"]'); if (!a) return;
      const id = a.getAttribute('href'); if (id.length < 2) return;
      const t = document.querySelector(id); if (!t) return;
      e.preventDefault();
      lenis.scrollTo(t, { offset: -32, duration: 1.6, easing: t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2) });
    });
    if (location.hash) { const t = document.querySelector(location.hash); if (t) setTimeout(() => lenis.scrollTo(t, { immediate: true, offset: -32 }), 60); }
    return lenis;
  }
  const onScroll = fn => { if (lenis) lenis.on('scroll', () => fn(scrollY)); else addEventListener('scroll', () => fn(scrollY), { passive: true }); fn(scrollY); };

  /* ---------- header: solid after the hero, hide on the way down, return on the way up ---------- */
  function headroom(heroSel, solidAt) {
    const nav = document.getElementById('hdr'), hero = document.querySelector(heroSel);
    let lastY = scrollY, acc = 0;
    onScroll(y => {
      const heroEnd = hero ? hero.offsetTop + hero.offsetHeight - nav.offsetHeight : 80;
      nav.classList.toggle('solid', y > (solidAt ? solidAt() : heroEnd));
      const d = y - lastY; lastY = y;
      if (y <= heroEnd + 10) { nav.classList.remove('hidden'); acc = 0; return; }
      acc = (d > 0) === (acc > 0) ? acc + d : d;
      if (acc > 12) nav.classList.add('hidden'); else if (acc < -12) nav.classList.remove('hidden');
    });
    nav.addEventListener('focusin', () => nav.classList.remove('hidden'));
  }

  /* ---------- reveals ---------- */
  function reveals() {
    document.querySelectorAll('[data-rg]').forEach(g => g.querySelectorAll(':scope > [data-rv]').forEach((el, i) => el.style.setProperty('--i', i)));
    const draw = (root) => root.querySelectorAll('.ic').forEach((ic, k) => setTimeout(() => ic.classList.add('drawn'), 250 + k * 120));
    if (!document.documentElement.classList.contains('motion')) { document.querySelectorAll('[data-rv]').forEach(e => e.classList.add('in')); document.querySelectorAll('.ic').forEach(i => i.classList.add('drawn')); return; }
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      if (e.target.matches('[data-rg="all"]')) e.target.querySelectorAll(':scope > [data-rv]').forEach(c => { c.classList.add('in'); });
      else e.target.classList.add('in');
      draw(e.target); if (e.target.matches('.ic')) e.target.classList.add('drawn');
      io.unobserve(e.target);
    }), { rootMargin: '0px 0px -10% 0px', threshold: 0.08 });
    // rails that run past the viewport edge reveal as one group when the rail itself enters
    document.querySelectorAll('[data-rg="all"]').forEach(el => io.observe(el));
    document.querySelectorAll('[data-rv], .ic-wrap').forEach(el => { if (!el.closest('[data-rg="all"]')) io.observe(el); });
  }

  /* ---------- ink: grey → ink, line by line, tied to scroll (homepage algorithm) ---------- */
  function ink(container, opts) {
    opts = opts || {};
    const from = opts.from || [12, 13, 29], start = opts.start ?? 0.78, end = opts.end ?? 0.42, lo = opts.lo ?? 0.4, keep = opts.keepFirst || 0;
    container.querySelectorAll('p').forEach(p => {
      if (p.dataset.inked) return; p.dataset.inked = 1;
      p.innerHTML = p.textContent.trim().split(/\s+/).map(w => '<span class="w">' + w + '</span>').join(' ');
    });
    let lines = [];
    function measure() {
      lines = []; let last = null, cur = null;
      container.querySelectorAll('.w').forEach(w => { const t = Math.round(w.getBoundingClientRect().top + scrollY); if (t !== last) { cur = []; lines.push(cur); last = t; } cur.push(w); });
    }
    function paint(p) {
      const n = lines.length;
      lines.forEach((line, i) => {
        const local = i < keep ? 1 : clamp(p * (n + 1.2) - i, 0, 1);
        const e = local * local * (3 - 2 * local);
        const c = 'rgba(' + from.join(',') + ',' + (lo + (1 - lo) * e).toFixed(3) + ')';
        for (const w of line) w.style.color = c;
      });
    }
    function update() {
      const r = container.getBoundingClientRect(), vh = innerHeight;
      // progress 0 when the block's top reaches 78% of the viewport, 1 when its bottom reaches 42%
      paint(opts.progress ? clamp(opts.progress(), 0, 1) : clamp((vh * start - r.top) / Math.max(1, r.height + vh * (start - end)), 0, 1));
    }
    measure();
    if (reduce) { paint(1); return; }
    onScroll(update);
    addEventListener('resize', () => { measure(); update(); });
    if (document.fonts) document.fonts.ready.then(() => { measure(); update(); });
  }

  /* ---------- marquee: constant drift, slows on hover ---------- */
  function marquee(track, pxPerSec, sets, hoverFactor) {
    const m = { x: 0, cur: pxPerSec, hover: false, period: 0 };
    const measure = () => { m.period = track.scrollWidth / sets; };
    if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
      track.addEventListener('mouseenter', () => m.hover = true); track.addEventListener('mouseleave', () => m.hover = false);
    }
    let last = performance.now(), vis = true;
    new IntersectionObserver(([e]) => vis = e.isIntersecting).observe(track);
    function tick(now) {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (vis && !reduce) {
        const want = m.hover ? pxPerSec * hoverFactor : pxPerSec;
        m.cur += (want - m.cur) * Math.min(1, dt * 3);
        m.x -= m.cur * dt;
        if (m.period && -m.x >= m.period) m.x += m.period;
        track.style.transform = 'translate3d(' + m.x.toFixed(2) + 'px,0,0)';
      }
      requestAnimationFrame(tick);
    }
    measure(); addEventListener('resize', measure); addEventListener('load', measure);
    requestAnimationFrame(tick);
  }

  /* ---------- Nexus newsletter pop-up: once per visitor, after a delay or on exit intent ----------
     Shown at most once per browser (remembered in localStorage). Add ?popup=reset to the address to see it again. */
  function nexusPopup(opts) {
    opts = opts || {}; const delay = opts.delay ?? 12000, KEY = 'shq-nexus-popup-seen';
    let seen = false;
    try { if (/[?&]popup=reset/.test(location.search)) localStorage.removeItem(KEY); seen = localStorage.getItem(KEY) === '1'; } catch (e) {}
    if (seen) return;
    const el = document.createElement('div'); el.className = 'nx-ov'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'nxT');
    el.innerHTML = '<div class="nx-bd"></div><div class="nx-m"><button class="nx-x" aria-label="Close">' +
      '<svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>' +
      '<div class="nx-body" id="nxBody"><h2 id="nxT">Empower your decisions with <em>confidence</em>.</h2><p>Join a community of businesses and high-net-worth individuals receiving expert legal insight, regulatory alerts and market intelligence.</p>' +
      '<form class="nx-f" novalidate><div class="nx-field"><input type="email" placeholder="Enter Email Address *" aria-label="Email address"><button class="btn" type="submit">Subscribe to Nexus by SHQ Legal</button></div>' +
      '<label class="nx-c"><input type="checkbox"> I agree to receive Nexus and consent to the processing of my data under the Privacy Policy. *</label><p class="nx-msg" role="status"></p></form></div></div>';
    let shown = false, timer = null;
    const mark = () => { try { localStorage.setItem(KEY, '1'); } catch (e) {} };
    function open() { if (shown) return; shown = true; clearTimeout(timer); document.body.appendChild(el); mark();
      requestAnimationFrame(() => el.classList.add('on')); if (lenis) lenis.stop(); setTimeout(() => el.querySelector('input[type=email]').focus({ preventScroll: true }), 400); }
    function close() { el.classList.remove('on'); if (lenis) lenis.start(); setTimeout(() => el.remove(), 450); document.removeEventListener('keydown', esc); }
    const esc = e => { if (e.key === 'Escape') close(); };
    el.querySelector('.nx-x').addEventListener('click', close); el.querySelector('.nx-bd').addEventListener('click', close); document.addEventListener('keydown', esc);
    el.querySelector('form').addEventListener('submit', e => { e.preventDefault();
      const v = el.querySelector('input[type=email]').value.trim(), ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), ag = el.querySelector('.nx-c input').checked, msg = el.querySelector('.nx-msg');
      if (!ok || !ag) { msg.textContent = !ok ? 'Please enter a valid email address.' : 'Please tick the consent box to continue.'; return; }
      el.querySelector('#nxBody').innerHTML = '<h2 id="nxT">Check your <em>inbox</em>.</h2><p>We have sent a confirmation link to <b>' + v.replace(/</g, '&lt;') + '</b>. Confirm your address to start receiving Nexus.</p><p class="nx-note">Prototype: nothing was sent.</p>'; });
    timer = setTimeout(open, delay);
    document.addEventListener('mouseout', e => { if (!e.relatedTarget && e.clientY <= 0 && performance.now() > 4000) open(); });
  }

  return { reduce, nexusPopup, clamp, header, footer, smooth, onScroll, headroom, reveals, ink, marquee, get lenis() { return lenis; }, ARROW_NE };
})();
