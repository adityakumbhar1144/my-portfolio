/* Aditya Kumbhar — portfolio v3
   Preloader · menu · text/scroll animations · cursor · form */
(() => {
  const doc = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer:fine)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  const store = {
    get: k => { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
    set: (k, v) => { try { sessionStorage.setItem(k, v); } catch (e) {} },
    del: k => { try { sessionStorage.removeItem(k); } catch (e) {} }
  };

  /* ---------- Intro: preloader (home, once per session) or curtain-out ---------- */
  const pre = $('.preloader');
  const startReady = () => doc.classList.add('ready');
  function runPreloader() {
    const count = $('.pre-count'), bar = $('.pre-bar');
    let n = 0;
    const dur = reduce ? 200 : 1700, t0 = performance.now();
    const tick = now => {
      const t = clamp((now - t0) / dur, 0, 1);
      n = Math.round(100 * (1 - Math.pow(1 - t, 2.4)));
      count.textContent = String(n).padStart(2, '0');
      bar.style.width = n + '%';
      if (t < 1) return requestAnimationFrame(tick);
      store.set('ak-pre', '1');
      setTimeout(() => {
        pre.classList.add('done');
        setTimeout(() => { doc.classList.remove('preload'); startReady(); }, 650);
      }, 220);
    };
    requestAnimationFrame(tick);
  }
  if (pre && doc.classList.contains('preload')) {
    runPreloader();
    setTimeout(() => { doc.classList.remove('preload'); startReady(); }, 6000); // failsafe
  } else {
    startReady();
  }

  /* ---------- Menu ---------- */
  const menu = $('#menu'), btn = $('.menu-btn');
  function closeMenu() {
    if (!menu) return;
    menu.classList.remove('open'); document.body.classList.remove('no-scroll');
    btn.setAttribute('aria-expanded', 'false'); menu.setAttribute('aria-hidden', 'true');
    btn.setAttribute('aria-label', 'Open menu');
  }
  btn && btn.addEventListener('click', () => {
    const open = !menu.classList.contains('open');
    menu.classList.toggle('open', open); document.body.classList.toggle('no-scroll', open);
    btn.setAttribute('aria-expanded', String(open)); menu.setAttribute('aria-hidden', String(!open));
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    $('.site-header').classList.remove('hide');
  });
  addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
  $$('a', menu || document.createElement('div')).forEach(a => a.addEventListener('click', () => {
    if (new URL(a.href, location.href).pathname === location.pathname) closeMenu();
  }));

  /* ---------- Active section in nav ---------- */
  if ('IntersectionObserver' in window) {
    const links = $$('.top-links a');
    const so = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) links.forEach(a => a.toggleAttribute('aria-current', a.getAttribute('href') === '#' + e.target.id));
    }), { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id]').forEach(s => so.observe(s));
  }

  /* ---------- Split text ---------- */
  // Words wrapped for scroll-scrub highlight
  $$('[data-scrub]').forEach(el => {
    const walk = node => [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(part => {
          if (!part.trim()) { frag.append(part); return; }
          const s = document.createElement('span'); s.className = 'w'; s.textContent = part; frag.append(s);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) walk(n);
    });
    walk(el);
  });
  const scrubs = $$('[data-scrub]').map(el => ({ el, words: $$('.w', el) }));

  /* ---------- Reveal on scroll ---------- */
  const revealEls = $$('.reveal, .wipe');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver((es, o) => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); o.unobserve(e.target); }
    }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach(el => io.observe(el));
  } else revealEls.forEach(el => el.classList.add('in'));

  /* ---------- Counters ---------- */
  const pad = (n, w) => String(n).padStart(w || 1, '0');
  function count(el) {
    const target = +el.dataset.count, w = +el.dataset.pad || 0;
    if (reduce || el.dataset.plain) { el.textContent = pad(target, w); return; }
    const t0 = performance.now();
    const tick = now => {
      const t = clamp((now - t0) / 1500, 0, 1);
      el.textContent = pad(Math.round(target * (1 - Math.pow(1 - t, 3))), w);
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  if ('IntersectionObserver' in window) {
    const co = new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { count(e.target); o.unobserve(e.target); } }), { threshold: 0.7 });
    $$('[data-count]').forEach(el => co.observe(el));
  }

  /* ---------- Scroll loop: progress, header, scrub, parallax, marquee skew ---------- */
  const bar = $('.progress'), header = $('.site-header');
  const parallax = $$('[data-parallax]');
  const marquees = $$('.marquee-track');
  let lastY = scrollY, vel = 0, ticking = false;
  function frame() {
    ticking = false;
    const y = scrollY, vh = innerHeight;
    const max = doc.scrollHeight - vh;
    if (bar) bar.style.width = (max > 0 ? (y / max) * 100 : 0) + '%';
    if (header && !menu.classList.contains('open')) header.classList.toggle('hide', y > lastY && y > 160);
    vel += ((y - lastY) - vel) * 0.2; lastY = y;
    if (!reduce) {
      scrubs.forEach(({ el, words }) => {
        const r = el.getBoundingClientRect();
        const p = clamp((vh * 0.82 - r.top) / (r.height + vh * 0.35), 0, 1);
        const lit = Math.round(p * words.length * 1.15);
        words.forEach((w, i) => w.classList.toggle('on', i < lit));
      });
      parallax.forEach(el => {
        const r = el.parentElement.getBoundingClientRect();
        if (r.bottom < -100 || r.top > vh + 100) return;
        const k = +el.dataset.parallax || 0.1;
        el.style.transform = `translate3d(0, ${(-(r.top + r.height / 2 - vh / 2) * k).toFixed(1)}px, 0)`;
      });
      const skew = clamp(vel * -0.18, -6, 6);
      marquees.forEach(m => { m.style.transform = m.style.transform; m.parentElement.style.transform = `skewX(${skew.toFixed(2)}deg)`; });
    } else scrubs.forEach(({ words }) => words.forEach(w => w.classList.add('on')));
    if (Math.abs(vel) > 0.05) requestAnimationFrame(frame);
  }
  const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', req, { passive: true }); addEventListener('resize', req);
  frame();

  /* ---------- Custom cursor ---------- */
  if (fine && !reduce) {
    const c = document.createElement('div'); c.className = 'cursor'; c.innerHTML = '<span>View</span>';
    const d = document.createElement('div'); d.className = 'cursor-dot';
    document.body.append(c, d);
    let x = 0, y = 0, cx = 0, cy = 0;
    addEventListener('pointermove', e => {
      x = e.clientX; y = e.clientY; c.classList.add('on'); d.classList.add('on');
      d.style.transform = `translate(${x}px,${y}px)`;
    }, { passive: true });
    document.addEventListener('pointerleave', () => { c.classList.remove('on'); d.classList.remove('on'); });
    (function loop() { cx += (x - cx) * 0.16; cy += (y - cy) * 0.16; c.style.transform = `translate(${cx}px,${cy}px)`; requestAnimationFrame(loop); })();
    document.addEventListener('pointerover', e => {
      const t = e.target;
      c.classList.toggle('view', !!t.closest('[data-cursor="view"]'));
      c.classList.toggle('link', !t.closest('[data-cursor="view"]') && !!t.closest('a, button, input, textarea'));
    });
  }

  /* ---------- Magnetic buttons ---------- */
  if (fine && !reduce) {
    $$('.magnetic').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.22}px, ${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  /* ---------- Live clock (IST) ---------- */
  const clocks = $$('[data-clock]');
  if (clocks.length) {
    const fmt = new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: false });
    const upd = () => clocks.forEach(c => { c.textContent = fmt.format(new Date()); });
    upd(); setInterval(upd, 20000);
  }

  /* ---------- Copy email ---------- */
  $$('[data-copy]').forEach(b => b.addEventListener('click', async () => {
    const old = b.dataset.label || b.textContent;
    try { await navigator.clipboard.writeText(b.dataset.copy); b.firstChild.textContent = 'Copied ✓ '; }
    catch (e) { b.firstChild.textContent = b.dataset.copy + ' '; }
    setTimeout(() => { b.firstChild.textContent = old + ' '; }, 1800);
  }));

  /* ---------- Contact form (Netlify Forms, enhanced with fetch) ---------- */
  const form = $('#contactForm');
  if (form) {
    const status = $('.form-status', form), submit = $('button[type=submit]', form);
    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      submit.disabled = true; status.textContent = 'Sending…';
      try {
        const body = new URLSearchParams(new FormData(form)).toString();
        const res = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body });
        if (!res.ok) throw new Error(res.status);
        form.reset(); status.textContent = 'Thanks! Your message is on its way — I\'ll reply soon.';
      } catch (err) {
        status.innerHTML = 'Couldn\'t send from here. Please email me at <a href="mailto:__CONTACT_EMAIL__"><u>__CONTACT_EMAIL__</u></a>.';
      } finally { submit.disabled = false; }
    });
  }

  const y = $('#year'); if (y) y.textContent = new Date().getFullYear();
})();
