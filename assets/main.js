/* Masum Alam · personal site scripts */
(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Footer year ---------- */
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Header border on scroll ---------- */
  const header = document.getElementById('site-header');
  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Mobile menu ---------- */
  const toggle = document.querySelector('.nav-toggle');
  const links = document.getElementById('nav-links');
  const closeMenu = () => { links.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); };
  toggle.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
  });
  links.addEventListener('click', (e) => { if (e.target.closest('a')) closeMenu(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });

  /* ---------- Active section in nav ---------- */
  const navAnchors = [...links.querySelectorAll('a[href^="#"]')];
  const sections = navAnchors.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navAnchors.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach((s) => spy.observe(s));

  /* ---------- Reveal on scroll ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  if (reduceMotion.matches || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('in'));
  } else {
    const ro = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { entry.target.classList.add('in'); ro.unobserve(entry.target); }
      });
    }, { rootMargin: '0px 0px -24px 0px', threshold: 0 });
    revealEls.forEach((el) => ro.observe(el));
  }

  /* ---------- Tabbed deep dive (microswimmers) ----------
     Without JavaScript every panel shows, stacked. With it, one panel
     shows at a time and its animation plays only while on screen.      */
  document.querySelectorAll('.deep-dive').forEach((dd) => {
    const tabs = [...dd.querySelectorAll('[role="tab"]')];
    const panels = tabs.map((t) => document.getElementById(t.getAttribute('aria-controls')));
    const onScreen = new Map();

    const syncMedia = () => {
      panels.forEach((panel) => {
        const active = !panel.hidden;
        panel.querySelectorAll('video').forEach((v) => {
          const shouldPlay = active && onScreen.get(v) && !reduceMotion.matches && !document.hidden && !v.dataset.userPaused;
          if (shouldPlay && v.paused) { v.muted = true; v.play().catch(() => {}); }
          else if (!shouldPlay && !v.paused) v.pause();
        });
      });
    };

    const select = (i, focus) => {
      tabs.forEach((t, j) => {
        const on = i === j;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        panels[j].hidden = !on;
      });
      if (focus) tabs[i].focus();
      syncMedia();
    };

    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(i, false));
      t.addEventListener('keydown', (e) => {
        const n = tabs.length;
        const to = { ArrowRight: (i + 1) % n, ArrowLeft: (i - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
        if (to !== undefined) { e.preventDefault(); select(to, true); }
      });
    });

    // Remember when a visitor pauses a clip so it is not restarted for them.
    const panelHidden = (v) => v.closest('[role="tabpanel"]').hidden;
    dd.querySelectorAll('video').forEach((v) => {
      v.addEventListener('pause', () => {
        if (onScreen.get(v) && !panelHidden(v) && !document.hidden) v.dataset.userPaused = '1';
      });
      v.addEventListener('play', () => { delete v.dataset.userPaused; });
    });

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((en) => onScreen.set(en.target, en.isIntersecting));
        syncMedia();
      }, { threshold: 0.35 });
      dd.querySelectorAll('video').forEach((v) => io.observe(v));
    }
    document.addEventListener('visibilitychange', syncMedia);

    select(Math.max(0, tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true')), false);
  });

  /* ---------- Hero: tracer particles in flow past a cylinder ----------
     Potential flow around a cylinder (uniform stream + doublet), with a
     small travelling-wave perturbation behind it to suggest a wake.     */
  const canvas = document.getElementById('flow');
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext('2d');

  let w = 0, h = 0, cx = 0, cy = 0, R = 40, t = 0;
  let particles = [];
  let rafId = null, visible = true;
  const TRAIL = 30;
  let colors = readColors();

  function readColors() {
    const s = getComputedStyle(document.documentElement);
    return {
      flow: s.getPropertyValue('--flow').trim() || 'rgba(13,107,136,0.4)',
      cyl: s.getPropertyValue('--cyl').trim() || 'rgba(13,107,136,0.07)',
      edge: s.getPropertyValue('--cyl-edge').trim() || 'rgba(13,107,136,0.35)',
    };
  }

  function inside(x, y) {
    const dx = x - cx, dy = y - cy;
    return dx * dx + dy * dy < (R * 1.04) * (R * 1.04);
  }

  function spawn(anywhere) {
    let x, y, tries = 0;
    do {
      x = anywhere ? Math.random() * w : -Math.random() * 30;
      y = Math.random() * h;
    } while (inside(x, y) && ++tries < 20);
    return { x, y, age: 0, life: 260 + Math.random() * 420, trail: [] };
  }

  function velocity(x, y) {
    const dx = (x - cx) / R, dy = (y - cy) / R;
    const r2 = dx * dx + dy * dy;
    const r4 = r2 * r2;
    let u = 1 - (dx * dx - dy * dy) / r4;
    let v = -(2 * dx * dy) / r4;
    if (dx > 0.8) {
      const ramp = Math.min(1, (dx - 0.8) / 1.6);
      v += 0.42 * ramp * Math.sin(dx * 1.7 - t * 0.03) * Math.exp(-(dy * dy) / 2.4);
    }
    return [u, v];
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = rect.width; h = rect.height;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const narrow = w < 760;
    cx = narrow ? w * 0.62 : w * 0.73;
    cy = narrow ? h * 0.8 : h * 0.52;
    R = Math.max(26, Math.min(h * 0.14, 78));
    const count = Math.round(Math.min(420, (w * h) / 2600));
    particles = Array.from({ length: count }, () => spawn(true));
  }

  function step() {
    const speed = 1.35 * Math.max(0.85, Math.min(1.6, w / 1000));
    for (const p of particles) {
      const [u, v] = velocity(p.x, p.y);
      p.x += u * speed;
      p.y += v * speed;
      p.age++;
      p.trail.push(p.x, p.y);
      if (p.trail.length > TRAIL * 2) p.trail.splice(0, 2);
      if (p.x > w + 20 || p.y < -20 || p.y > h + 20 || inside(p.x, p.y)) {
        Object.assign(p, spawn(false));
      } else if (p.age > p.life) {
        Object.assign(p, spawn(true));
      }
    }
    t++;
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.fillStyle = colors.cyl;
    ctx.fill();
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = colors.edge;
    ctx.stroke();

    ctx.beginPath();
    for (const p of particles) {
      const tr = p.trail;
      if (tr.length < 4) continue;
      ctx.moveTo(tr[0], tr[1]);
      for (let i = 2; i < tr.length; i += 2) ctx.lineTo(tr[i], tr[i + 1]);
    }
    ctx.lineWidth = 1.35;
    ctx.lineCap = 'round';
    ctx.strokeStyle = colors.flow;
    ctx.stroke();
  }

  function loop() {
    step();
    draw();
    rafId = requestAnimationFrame(loop);
  }

  function start() {
    if (rafId || !visible || document.hidden || reduceMotion.matches) return;
    rafId = requestAnimationFrame(loop);
  }
  function stop() {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = null;
  }

  function renderStatic() {
    for (let i = 0; i < 40; i++) step();
    draw();
  }

  function init() {
    stop();
    resize();
    if (reduceMotion.matches) renderStatic(); else start();
  }

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(init, 150);
  });
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
    visible ? start() : stop();
  }).observe(canvas);

  const scheme = window.matchMedia('(prefers-color-scheme: dark)');
  const onScheme = () => { colors = readColors(); if (reduceMotion.matches) draw(); };
  scheme.addEventListener ? scheme.addEventListener('change', onScheme) : scheme.addListener(onScheme);
  reduceMotion.addEventListener ? reduceMotion.addEventListener('change', init) : reduceMotion.addListener(init);

  init();
})();
