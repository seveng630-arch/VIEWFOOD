/* ============================================================
   VIEWFOOD · animations.js
   Lenis smooth scroll synced to GSAP ScrollTrigger.
   Every reveal has a CSS fallback and once:true, and dark
   sections trigger at top 88% so they never read as blank.
   ============================================================ */

(function () {
  'use strict';

  if (typeof VFApp === 'undefined') return;

  const A = VFApp;
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const hasGSAP = typeof window.gsap !== 'undefined';
  const hasST = hasGSAP && typeof window.ScrollTrigger !== 'undefined';

  if (!hasGSAP) {
    root.classList.add('no-gsap');
  }

  /* ── Lenis ─────────────────────────────────────────────── */

  let lenis = null;

  function initLenis() {
    if (reduce) return;
    const LenisCtor = window.Lenis || (window.lenis && window.lenis.default);
    if (!LenisCtor) return;

    lenis = new LenisCtor({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.6,
      wheelMultiplier: 0.95
    });

    if (hasST && window.ScrollTrigger) {
      lenis.on('scroll', window.ScrollTrigger.update);
      window.gsap.ticker.add((time) => lenis.raf(time * 1000));
      window.gsap.ticker.lagSmoothing(0);
    } else {
      function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
      }
      requestAnimationFrame(raf);
    }
  }

  /* ── Programmatic scroll (used by anchors) ─────────────── */

  const scrollAPI = {
    scrollTo(target, offset) {
      const y = target.getBoundingClientRect().top + window.pageYOffset + (offset || 0);
      if (lenis) {
        lenis.scrollTo(y, { duration: 1.25 });
        return;
      }
      window.scrollTo({ top: y, behavior: 'smooth' });
    },
    stop() { if (lenis) lenis.stop(); },
    start() { if (lenis) lenis.start(); }
  };
  window.VFScroll = scrollAPI;

  // Modal open/close needs Lenis to yield.
  const drawer = document.getElementById('dishDrawer');
  if (drawer && window.MutationObserver) {
    new MutationObserver(() => {
      const open = drawer.getAttribute('aria-hidden') === 'false';
      if (open) scrollAPI.stop(); else scrollAPI.start();
    }).observe(drawer, { attributes: true, attributeFilter: ['aria-hidden'] });
  }

  /* ── Split a headline into masked lines ────────────────── */

  function prepareHeroLines() {
    const lines = document.querySelectorAll('.hero__title .line__inner');
    if (!lines.length || !hasGSAP || reduce) return;
    window.gsap.set(lines, { yPercent: 110, opacity: 0 });
  }

  function heroIntro() {
    if (!hasGSAP || reduce) { return; }
    const gsap = window.gsap;
    const tl = gsap.timeline({ delay: 0.15 });

    tl.to('.hero__title .line__inner', {
      yPercent: 0,
      opacity: 1,
      duration: 1.15,
      ease: 'expo.out',
      stagger: 0.085
    }, 0);

    tl.from('.hero__coords', { opacity: 0, y: 10, duration: 0.7, ease: 'power2.out' }, 0.1);
    tl.from('.hero__lede', { opacity: 0, y: 18, duration: 0.9, ease: 'power2.out' }, 0.5);
    tl.from('.hero__actions > *', { opacity: 0, y: 14, duration: 0.7, ease: 'power2.out', stagger: 0.07 }, 0.62);
    tl.from('.hero__facts > div', { opacity: 0, y: 12, duration: 0.7, ease: 'power2.out', stagger: 0.06 }, 0.74);
    tl.from('.hero__frame', { clipPath: 'inset(0 0 100% 0)', duration: 1.4, ease: 'expo.inOut' }, 0.2);
    tl.from('.hero__frame img', { scale: 1.16, duration: 1.7, ease: 'expo.out' }, 0.2);
    tl.from('.hero__caption, .hero__foot', { opacity: 0, duration: 0.8, ease: 'power2.out' }, 0.9);
  }

  /* ── Scroll reveals ────────────────────────────────────── */

  function scrollReveals() {
    if (!hasST || reduce) return;
    const gsap = window.gsap;
    const ST = window.ScrollTrigger;
    gsap.registerPlugin(ST);

    /* Masked heading reveals — light sections */
    A.$$('.sec-head:not(.sec-head--dark) .sec-head__title').forEach((node) => {
      if (node.closest('[data-reveal-skip]')) return;
      ST.create({
        trigger: node,
        start: 'top 90%',
        once: true,
        onEnter: () => {
          gsap.fromTo(node,
            { y: 24, opacity: 0 },
            { y: 0, opacity: 1, duration: 1.05, ease: 'expo.out', overwrite: true }
          );
        }
      });
    });

    /* Generic reveal attribute */
    A.$$('[data-reveal]').forEach((node) => {
      const mode = node.getAttribute('data-reveal') || 'up';
      const dark = !!node.closest('.section--dark');
      const trigger = dark
        ? { start: 'top 88%' }     // early, so dark sections never sit blank
        : { start: 'top 90%' };

      ST.create({
        trigger: node,
        start: trigger.start,
        once: true,
        onEnter: () => {
          if (mode === 'fade') {
            gsap.fromTo(node,
              { opacity: 0, y: 18 },
              { opacity: 1, y: 0, duration: 1.1, ease: 'expo.out', overwrite: true }
            );
          } else {
            gsap.fromTo(node,
              { y: 32, opacity: 0 },
              { y: 0, opacity: 1, duration: 1, ease: 'expo.out', overwrite: true }
            );
          }
        }
      });
    });

    /* Staggered lists inside each section */
    const groupSelectors = [
      { sel: '.hero__facts > div', parent: '.hero' },
      { sel: '.craft__stats > div', parent: '.craft' },
      { sel: '.fishery-list li', parent: '.province' }
    ];

    groupSelectors.forEach((group) => {
      const parent = document.querySelector(group.parent);
      if (!parent) return;
      const kids = A.$$(group.sel, parent);
      if (!kids.length) return;
      ST.create({
        trigger: parent,
        start: 'top 84%',
        once: true,
        onEnter: () => {
          gsap.fromTo(kids,
            { opacity: 0, y: 14 },
            { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out', stagger: 0.05, overwrite: true }
          );
        }
      });
    });

    /* Section 003 dark — headline and lede get their own early trigger */
    const craftHead = document.querySelector('.craft .sec-head__title');
    if (craftHead) {
      const items = [
        document.querySelector('.craft .sec-head__title'),
        document.querySelector('.craft .sec-head__lede')
      ].filter(Boolean);
      ST.create({
        trigger: '.craft',
        start: 'top 88%',
        once: true,
        onEnter: () => {
          gsap.fromTo(items,
            { y: 26, opacity: 0 },
            { y: 0, opacity: 1, duration: 1.05, ease: 'expo.out', stagger: 0.08, overwrite: true }
          );
        }
      });
    }

    /* Section 005 dark — same treatment */
    const bookHead = document.querySelector('.book .sec-head__title');
    if (bookHead) {
      const items = [
        document.querySelector('.book .sec-head__title'),
        document.querySelector('.book .sec-head__lede')
      ].filter(Boolean);
      ST.create({
        trigger: '.book',
        start: 'top 88%',
        once: true,
        onEnter: () => {
          gsap.fromTo(items,
            { y: 26, opacity: 0 },
            { y: 0, opacity: 1, duration: 1.05, ease: 'expo.out', stagger: 0.08, overwrite: true }
          );
        }
      });
    }

    /* Parallax on framed images */
    A.$$('[data-parallax]').forEach((node) => {
      const strength = parseFloat(node.getAttribute('data-parallax')) || 0.06;
      const img = node.querySelector('img');
      if (!img) return;
      gsap.fromTo(img,
        { yPercent: -strength * 100 },
        {
          yPercent: strength * 100,
          ease: 'none',
          scrollTrigger: {
            trigger: node,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.6
          }
        }
      );
    });

    /* Section rail + header tone — driven by each section */
    A.$$('section[data-section]').forEach((section) => {
      const name = section.getAttribute('data-section');
      const tone = section.getAttribute('data-tone') || 'light';
      const index = section.getAttribute('data-index') || '001';

      ST.create({
        trigger: section,
        start: 'top 45%',
        end: 'bottom 45%',
        onToggle: (self) => {
          if (!self.isActive) return;
          A.$$('[data-rail]').forEach((link) => {
            link.classList.toggle('is-active', link.getAttribute('data-rail') === name);
          });
          A.$$('[data-nav]').forEach((link) => {
            link.classList.toggle('is-current', link.getAttribute('data-nav') === name);
          });
          const rail = document.getElementById('sectionRail');
          const current = document.getElementById('railCurrent');
          if (rail) rail.setAttribute('data-tone', tone);
          if (current) current.textContent = index;
          document.body.setAttribute('data-tone', tone);
        }
      });
    });

    ST.refresh();
  }

  /* ── Scroll-scrubbed lede opacity ──────────────────────── */

  function scrubbedText() {
    if (!hasST || reduce) return;
    const gsap = window.gsap;
    A.$$('.sec-head__lede').forEach((node) => {
      gsap.fromTo(node,
        { opacity: 0.32 },
        {
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: node,
            start: 'top 92%',
            end: 'top 58%',
            scrub: 0.5
          }
        }
      );
    });
  }

  /* ── Marquee pause on touch ────────────────────────────── */

  function marqueeTouch() {
    const marquees = A.$$('.marquee');
    marquees.forEach((m) => {
      const track = m.querySelector('.marquee__track');
      if (!track) return;
      let paused = false;

      const pause = () => { paused = true; m.classList.add('is-paused'); };
      const play = () => { if (!paused) return; paused = false; m.classList.remove('is-paused'); };

      let startY = 0;
      let startX = 0;
      let moved = false;

      m.addEventListener('touchstart', (e) => {
        const t = e.touches[0];
        startX = t.clientX;
        startY = t.clientY;
        moved = false;
        pause();
      }, { passive: true });

      m.addEventListener('touchmove', (e) => {
        const t = e.touches[0];
        if (Math.abs(t.clientX - startX) > 8 || Math.abs(t.clientY - startY) > 8) moved = true;
      }, { passive: true });

      m.addEventListener('touchend', () => {
        // Resume shortly after the finger lifts, so the reader can still scan.
        setTimeout(play, moved ? 400 : 1800);
      }, { passive: true });

      m.addEventListener('touchcancel', () => setTimeout(play, 400), { passive: true });
    });
  }

  /* ── Accordion height choreography ────────────────────── */

  function accordion() {
    const wrap = document.getElementById('craftAccordion');
    if (!wrap) return;

    function build() {
      wrap.innerHTML = '';
      VF.CRAFT.forEach((item, i) => {
        const data = item[stateLang()] || item.en;
        const body = stateLang() === 'id' ? item.id_body : item.en_body;
        const specs = (item.specs[stateLang()] || item.specs.en);

        const row = document.createElement('div');
        row.className = 'acc-item' + (i === 0 ? ' is-open' : '');

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'acc-item__btn';
        btn.setAttribute('aria-expanded', i === 0 ? 'true' : 'false');

        const num = document.createElement('span');
        num.className = 'acc-item__num';
        num.textContent = item.num;

        const title = document.createElement('span');
        title.className = 'acc-item__title';
        title.textContent = data.title;

        const plus = document.createElement('span');
        plus.className = 'acc-item__plus';
        plus.setAttribute('aria-hidden', 'true');

        btn.appendChild(num);
        btn.appendChild(title);
        btn.appendChild(plus);

        const panel = document.createElement('div');
        panel.className = 'acc-item__panel';

        const inner = document.createElement('div');
        inner.className = 'acc-item__inner';

        const text = document.createElement('p');
        text.className = 'acc-item__text';
        text.textContent = body;

        const specWrap = document.createElement('p');
        specWrap.className = 'acc-item__specs';
        specs.forEach((s) => {
          const span = document.createElement('span');
          span.textContent = s;
          specWrap.appendChild(span);
        });

        inner.appendChild(text);
        inner.appendChild(specWrap);
        panel.appendChild(inner);

        row.appendChild(btn);
        row.appendChild(panel);
        wrap.appendChild(row);
      });

      measure(false);
      bind();
    }

    function panelHeight(panel) {
      return panel.firstElementChild ? panel.firstElementChild.offsetHeight : 0;
    }

    function measure(animate) {
      const rows = A.$$('.acc-item', wrap);
      rows.forEach((row) => {
        const panel = row.querySelector('.acc-item__panel');
        const open = row.classList.contains('is-open');
        if (!panel) return;
        if (open) {
          if (animate) panel.style.height = 'auto';
          panel.style.height = panelHeight(panel) + 'px';
        } else {
          panel.style.height = '0px';
        }
      });
    }

    function bind() {
      const rows = A.$$('.acc-item', wrap);
      rows.forEach((row) => {
        const btn = row.querySelector('.acc-item__btn');
        if (!btn) return;
        btn.addEventListener('click', () => {
          const isOpen = row.classList.contains('is-open');
          rows.forEach((other) => {
            other.classList.remove('is-open');
            const panel = other.querySelector('.acc-item__panel');
            const b = other.querySelector('.acc-item__btn');
            if (panel) panel.style.height = '0px';
            if (b) b.setAttribute('aria-expanded', 'false');
          });
          if (!isOpen) {
            row.classList.add('is-open');
            btn.setAttribute('aria-expanded', 'true');
            const panel = row.querySelector('.acc-item__panel');
            if (panel) panel.style.height = panelHeight(panel) + 'px';
          }
          if (hasST) window.ScrollTrigger.refresh();
        });
      });
    }

    build();

    // Rebuild on language change so titles, bodies, and specs all swap.
    A.onRender(function () {
      const stamp = stateLang();
      if (wrap.getAttribute('data-lang') === stamp) return;
      wrap.setAttribute('data-lang', stamp);
      build();
    });

    let resizeTimer = null;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => measure(false), 140);
    });
  }

  function stateLang() {
    return (A.state && A.state.lang) || 'en';
  }

  /* ── Reviews marquee ──────────────────────────────────── */

  function buildReviews() {
    const trackA = document.getElementById('trackA');
    const trackB = document.getElementById('trackB');
    if (!trackA || !trackB) return;

    const rowA = VF.REVIEWS.slice(0, 10);
    const rowB = VF.REVIEWS.slice(10, 20);
    const lang = stateLang();

    function card(rev) {
      const node = document.createElement('article');
      node.className = 'review-card';

      const top = document.createElement('div');
      top.className = 'review-card__top';
      const code = document.createElement('span');
      code.className = 'review-card__code';
      code.textContent = rev.code;
      const score = document.createElement('span');
      score.className = 'review-card__score';
      score.textContent = '5.0 / 5.0';
      top.appendChild(code);
      top.appendChild(score);

      const quote = document.createElement('p');
      quote.className = 'review-card__quote';
      quote.textContent = rev[lang] || rev.en;

      const foot = document.createElement('div');
      foot.className = 'review-card__foot';
      const name = document.createElement('span');
      name.className = 'review-card__name';
      name.textContent = rev.name;
      const city = document.createElement('span');
      city.className = 'review-card__city';
      city.textContent = rev.city;
      const dish = document.createElement('span');
      dish.className = 'review-card__dish';
      dish.textContent = (lang === 'id' ? 'PESANAN: ' : 'ORDERED: ') + rev.dish;
      foot.appendChild(name);
      foot.appendChild(city);
      foot.appendChild(dish);

      node.appendChild(top);
      node.appendChild(quote);
      node.appendChild(foot);
      return node;
    }

    // Duplicated content gives the seamless loop a 50% translate target.
    [trackA, trackB].forEach((track, i) => {
      track.innerHTML = '';
      const source = i === 0 ? rowA : rowB;
      for (let pass = 0; pass < 2; pass++) {
        source.forEach((rev) => track.appendChild(card(rev)));
      }
    });
  }

  /* ── Fisheries list ───────────────────────────────────── */

  function buildFisheries() {
    const list = document.getElementById('fisheryList');
    if (!list) return;
    const lang = stateLang();
    list.innerHTML = '';
    VF.FISHERIES.forEach((f) => {
      const li = document.createElement('li');
      const num = document.createElement('span');
      num.className = 'f-num';
      num.textContent = f.num;
      const name = document.createElement('span');
      name.className = 'f-name';
      name.textContent = (f[lang] || f.en).name;
      const port = document.createElement('span');
      port.className = 'f-port';
      port.textContent = (f.port[lang] || f.port.en);
      li.appendChild(num);
      li.appendChild(name);
      li.appendChild(port);
      list.appendChild(li);
    });
  }

  /* ── Mobile reading progress ──────────────────────────── */

  function progressBar() {
    const bar = document.querySelector('#scrollProgress > span');
    if (!bar) return;
    function update() {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? Math.min(1, Math.max(0, window.pageYOffset / max)) : 0;
      bar.style.width = (pct * 100).toFixed(2) + '%';
    }
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* ── Header hide on scroll-down ───────────────────────── */

  function headerBehaviour() {
    const header = document.getElementById('siteHeader');
    if (!header) return;
    let last = window.pageYOffset;
    let ticking = false;

    window.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.pageYOffset;
        const goingDown = y > last;
        const pastHero = y > 220;
        const drawerOpen = document.getElementById('mobileDrawer').classList.contains('is-open');
        if (goingDown && pastHero && !drawerOpen) header.classList.add('is-hidden');
        else header.classList.remove('is-hidden');
        last = y;
        ticking = false;
      });
    }, { passive: true });
  }

  /* ── Boot ──────────────────────────────────────────────── */

  function boot() {
    initLenis();
    prepareHeroLines();
    heroIntro();
    scrollReveals();
    scrubbedText();
    accordion();
    buildReviews();
    buildFisheries();
    marqueeTouch();
    progressBar();
    headerBehaviour();

    // Fonts can shift layout after first paint; refresh triggers once settled.
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (hasST) window.ScrollTrigger.refresh();
      });
    }

    // Rebuild language-dependent lists when the app re-renders.
    A.onRender(function () {
      const lang = stateLang();
      if (document.body.getAttribute('data-lang-built') === lang) return;
      document.body.setAttribute('data-lang-built', lang);
      buildReviews();
      buildFisheries();
    });
    document.body.setAttribute('data-lang-built', stateLang());

    window.addEventListener('load', () => {
      if (hasST) window.ScrollTrigger.refresh();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
