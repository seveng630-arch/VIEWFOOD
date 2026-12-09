/* ============================================================
   VIEWFOOD · app.js
   Global state (language, currency, filters, pre-order, audio),
   menu rendering, dish drawer, i18n, printing, kitchen status.
   Loaded before booking.js and animations.js.
   ============================================================ */

const VFApp = (function () {
  'use strict';

  const inits = [];
  const renderHooks = [];

  const STORE_KEY = 'viewfood.v1';

  const state = {
    lang: 'en',
    currency: 'AUD',
    cat: 'all',
    diet: 'all',
    query: '',
    order: {},
    booking: {
      dateKey: null,
      slot: null,
      guests: 2,
      zone: 'window',
      name: '',
      notes: ''
    }
  };

  /* ── DOM helpers ───────────────────────────────────────── */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  }
  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  /* ── Persistence ───────────────────────────────────────── */
  function save() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify({
        lang: state.lang,
        currency: state.currency,
        order: state.order,
        booking: {
          guests: state.booking.guests,
          zone: state.booking.zone,
          name: state.booking.name,
          notes: state.booking.notes
        }
      }));
    } catch (e) { /* storage unavailable — continue in memory */ }
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return;
      const d = JSON.parse(raw);
      if (d.lang === 'en' || d.lang === 'id') state.lang = d.lang;
      if (d.currency && VF.CURRENCY_META[d.currency]) state.currency = d.currency;
      if (d.order && typeof d.order === 'object') {
        Object.keys(d.order).forEach((code) => {
          const qty = parseInt(d.order[code], 10);
          if (qty > 0 && VF.DISHES.some((x) => x.code === code)) {
            state.order[code] = Math.min(qty, 20);
          }
        });
      }
      if (d.booking) {
        const b = d.booking;
        if (Number.isFinite(b.guests)) state.booking.guests = Math.min(14, Math.max(1, b.guests));
        if (VF.ZONES.some((z) => z.slug === b.zone)) state.booking.zone = b.zone;
        if (typeof b.name === 'string') state.booking.name = b.name.slice(0, 64);
        if (typeof b.notes === 'string') state.booking.notes = b.notes.slice(0, 280);
      }
    } catch (e) { /* corrupt store — ignore */ }
  }

  /* ── Translation ───────────────────────────────────────── */
  function t(key, vars) {
    const table = VF.I18N[state.lang] || VF.I18N.en;
    let str = table[key];
    if (str === undefined) str = VF.I18N.en[key];
    if (str === undefined) return key;
    if (vars) {
      Object.keys(vars).forEach((k) => {
        str = str.split('{' + k + '}').join(vars[k]);
      });
    }
    return str;
  }

  function tCat(catId) {
    const c = VF.CATEGORIES.find((x) => x.id === catId);
    if (!c) return String(catId).toUpperCase();
    return state.lang === 'id' ? c.id_name : c.en;
  }

  function tagLabel(tag) {
    if (state.lang === 'id') {
      if (tag === 'RAW') return 'MENTAH';
      if (tag === 'DF') return 'TANPA SUSU';
      if (tag === 'SIGNATURE') return 'SIGNATUR';
      return tag;
    }
    return tag;
  }

  /* ── Toast ─────────────────────────────────────────────── */
  let toastTimer = null;
  function toast(message) {
    const node = $('#toast');
    if (!node) return;
    node.textContent = message;
    node.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => node.classList.remove('is-visible'), 3400);
  }

  /* ── Date vocabulary ───────────────────────────────────── */
  const DAYS = {
    en: ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'],
    id: ['MIN', 'SEN', 'SEL', 'RAB', 'KAM', 'JUM', 'SAB']
  };
  const WEEK = {
    en: ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'],
    id: ['SEN', 'SEL', 'RAB', 'KAM', 'JUM', 'SAB', 'MIN']
  };
  const MONTHS_SHORT = {
    en: ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'],
    id: ['JAN', 'FEB', 'MAR', 'APR', 'MEI', 'JUN', 'JUL', 'AGU', 'SEP', 'OKT', 'NOV', 'DES']
  };

  function awstNow() {
    const now = new Date();
    return new Date(now.getTime() + now.getTimezoneOffset() * 60000 + 8 * 3600000);
  }

  /* ── Currency ──────────────────────────────────────────── */
  function price(aud) {
    return vfFormatPrice(aud, state.currency);
  }

  function applyCurrency(code, announce) {
    if (!VF.CURRENCY_META[code]) return;
    state.currency = code;
    document.documentElement.setAttribute('data-currency', code);

    $$('[data-currency]').forEach((btn) => {
      const on = btn.getAttribute('data-currency') === code;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', String(on));
    });

    refreshPrices();
    runRenderHooks();
    save();
    if (announce) toast(t('toast.currency', { code: code }));
  }

  function refreshPrices() {
    $$('[data-price-for]').forEach((node) => {
      const dish = VF.DISHES.find((d) => d.code === node.getAttribute('data-price-for'));
      if (dish) node.textContent = price(dish.price);
    });
  }

  /* ── Language ──────────────────────────────────────────── */
  function applyLanguage(next, announce) {
    state.lang = next === 'id' ? 'id' : 'en';
    document.documentElement.lang = state.lang;

    $$('[data-lang]').forEach((btn) => {
      const on = btn.getAttribute('data-lang') === state.lang;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', String(on));
    });

    translateStatic();
    renderMenu();
    runRenderHooks();
    save();
    if (announce) toast(t(state.lang === 'id' ? 'toast.langId' : 'toast.lang'));
  }

  function translateStatic() {
    $$('[data-i18n]').forEach((node) => {
      const str = t(node.getAttribute('data-i18n'));
      if (str.indexOf('<br') !== -1) node.innerHTML = str;
      else node.textContent = str;
    });
    $$('[data-i18n-placeholder]').forEach((node) => {
      node.setAttribute('placeholder', t(node.getAttribute('data-i18n-placeholder')));
    });
    $$('[data-i18n-aria]').forEach((node) => {
      node.setAttribute('aria-label', t(node.getAttribute('data-i18n-aria')));
    });
    updateAudioLabels();
    updateKitchenStatus();
    updateSearchAffordance();
  }

  /* ── Menu: tabs / pills / rows ─────────────────────────── */
  function buildTabs() {
    const wrap = $('#menuTabs');
    if (!wrap) return;
    wrap.innerHTML = '';
    VF.CATEGORIES.forEach((cat, i) => {
      const btn = el('button', 'tabs__btn' + (i === 0 ? ' is-active' : ''));
      btn.type = 'button';
      btn.setAttribute('role', 'tab');
      btn.setAttribute('data-cat-btn', cat.id);
      btn.setAttribute('aria-selected', String(i === 0));
      btn.appendChild(el('span', null, state.lang === 'id' ? cat.id_name : cat.en));
      btn.appendChild(el('span', 'tabs__count', '[' + cat.count + ']'));
      wrap.appendChild(btn);
    });
  }

  function buildPills() {
    const wrap = $('#dietPills');
    if (!wrap) return;
    wrap.innerHTML = '';
    ['all', 'GF', 'SIGNATURE'].forEach((id, i) => {
      const btn = el('button', 'pill' + (i === 0 ? ' is-active' : ''), pillLabel(id));
      btn.type = 'button';
      btn.setAttribute('data-diet-btn', id);
      wrap.appendChild(btn);
    });
  }

  function pillLabel(id) {
    if (id === 'GF') return state.lang === 'id' ? 'BEBAS GLUTEN' : 'GLUTEN-FREE';
    if (id === 'SIGNATURE') return state.lang === 'id' ? 'SIGNATUR' : 'SIGNATURE';
    return state.lang === 'id' ? 'SEMUA' : 'ALL';
  }

  function buildDishRow(dish) {
    const data = dish[state.lang] || dish.en;
    const row = el('article', 'dish');
    row.setAttribute('data-code', dish.code);

    const meta = el('div', 'dish__meta');
    meta.appendChild(el('span', 'dish__kcal mono', dish.kcal));
    dish.tags.forEach((tag) => {
      meta.appendChild(el('span', 'tag' + (tag === 'SIGNATURE' ? ' tag--signature' : ''), tagLabel(tag)));
    });

    const main = el('div', 'dish__main');
    main.appendChild(el('h3', 'dish__title', data.title));
    main.appendChild(el('p', 'dish__desc', data.desc));
    main.appendChild(meta);

    const side = el('div', 'dish__side');
    const priceNode = el('span', 'dish__price mono', price(dish.price));
    priceNode.setAttribute('data-price-for', dish.code);

    const inOrder = !!state.order[dish.code];
    const addBtn = el('button', 'dish__addbtn' + (inOrder ? ' is-added' : ''),
      inOrder ? t('menu.added') : t('menu.add'));
    addBtn.type = 'button';
    addBtn.setAttribute('data-add', dish.code);

    side.appendChild(priceNode);
    side.appendChild(addBtn);

    const hit = el('button', 'dish__hit');
    hit.type = 'button';
    hit.setAttribute('data-open-dish', dish.code);
    hit.setAttribute('aria-label',
      data.title + ' — ' + (state.lang === 'id' ? 'buka catatan hidangan' : 'open the dish record'));

    row.appendChild(el('span', 'dish__code mono', dish.code));
    row.appendChild(main);
    row.appendChild(side);
    row.appendChild(hit);
    return row;
  }

  function renderMenu() {
    const list = $('#menuList');
    if (!list) return;

    list.innerHTML = '';
    const frag = document.createDocumentFragment();
    VF.DISHES.forEach((dish) => frag.appendChild(buildDishRow(dish)));
    list.appendChild(frag);

    buildTabs();
    buildPills();
    applyFilters(true);
  }

  function matchesDish(dish) {
    if (state.cat !== 'all' && dish.cat !== state.cat) return false;
    if (state.diet === 'GF' && dish.tags.indexOf('GF') === -1) return false;
    if (state.diet === 'SIGNATURE' && dish.tags.indexOf('SIGNATURE') === -1) return false;
    if (state.query) {
      const hay = [
        dish.code,
        dish.en.title, dish.en.desc,
        dish.id.title, dish.id.desc,
        dish.tags.join(' ')
      ].join(' ').toLowerCase();
      if (hay.indexOf(state.query) === -1) return false;
    }
    return true;
  }

  function applyFilters(initial) {
    const list = $('#menuList');
    if (!list) return;
    let visible = 0;

    $$('.dish', list).forEach((row) => {
      const dish = VF.DISHES.find((d) => d.code === row.getAttribute('data-code'));
      const show = dish ? matchesDish(dish) : false;
      row.classList.toggle('is-hidden', !show);
      if (show) {
        visible += 1;
        if (!initial) {
          row.classList.remove('is-entering');
          void row.offsetWidth;
          row.classList.add('is-entering');
        }
      }
    });

    const empty = $('#menuEmpty');
    if (empty) empty.hidden = visible !== 0;

    const count = $('#menuDishCount');
    if (count) count.textContent = t('menu.dishCount', { n: visible });

    syncFilterUI();
    updatePlateStudy();
  }

  function syncFilterUI() {
    $$('[data-cat-btn]').forEach((btn) => {
      const on = btn.getAttribute('data-cat-btn') === state.cat;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-selected', String(on));
    });
    $$('[data-diet-btn]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.getAttribute('data-diet-btn') === state.diet);
    });
    const row = $('.filter-row');
    if (row) row.setAttribute('data-active-filters',
      String((state.cat !== 'all') + (state.diet !== 'all') + (state.query ? 1 : 0)));
  }

  function resetFilters() {
    state.cat = 'all';
    state.diet = 'all';
    state.query = '';
    const search = $('#menuSearch');
    if (search) {
      search.value = '';
      updateSearchAffordance();
    }
    renderMenu();
  }

  function updateSearchAffordance() {
    const search = $('#menuSearch');
    if (!search) return;
    const wrap = search.closest('.search');
    if (!wrap) return;
    wrap.classList.toggle('has-value', search.value.length > 0);
    const clear = $('#searchClear');
    if (clear) clear.textContent = t('menu.searchClear');
  }

  /* ── Plate study crossfade ─────────────────────────────── */
  let activePlate = null;

  function updatePlateStudy() {
    let key = 'raw';
    if (state.cat !== 'all') {
      const cat = VF.CATEGORIES.find((c) => c.id === state.cat);
      key = (cat && cat.plate) || 'raw';
    }

    const data = VF.PLATE_STUDIES[key][state.lang];
    const cat = $('#plateCat');
    const cap = $('#plateCaption');
    if (cat) cat.textContent = data.cat;
    if (cap) cap.textContent = data.caption;

    if (key === activePlate) return;
    activePlate = key;

    $$('.plate__img').forEach((img) => {
      img.classList.toggle('is-active', img.getAttribute('data-plate') === key);
    });
  }

  /* ── Dish drawer ───────────────────────────────────────── */
  let activeDish = null;
  let drawerQty = 1;
  let lastFocus = null;

  function openDrawer(code) {
    const dish = VF.DISHES.find((d) => d.code === code);
    const drawer = $('#dishDrawer');
    if (!dish || !drawer) return;

    activeDish = code;
    drawerQty = state.order[code] || 1;
    const data = dish[state.lang] || dish.en;

    lastFocus = document.activeElement;
    drawer.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    $('#drawerCode').textContent = dish.code;
    $('#drawerTitle').textContent = data.title;
    $('#drawerDesc').textContent = data.desc;
    $('#drawerKcal').textContent = dish.kcal;
    $('#drawerSection').textContent = tCat(dish.cat);
    $('#drawerPrice').textContent = price(dish.price);
    $('#drawerOrigin').textContent = data.origin;
    $('#drawerPairing').textContent = data.pairing;
    $('#drawerQty').textContent = String(drawerQty);
    $('#drawerAdd').textContent = state.order[code] ? t('menu.added') : t('drawer.add');

    const list = $('#drawerAllergens');
    list.innerHTML = '';
    VF.ALLERGENS.forEach((a) => {
      const present = dish.allergens.indexOf(a.key) !== -1;
      const li = el('li', present ? 'is-present' : 'is-absent', state.lang === 'id' ? a.id_name : a.en);
      list.appendChild(li);
    });

    const scroll = $('.drawer__scroll', drawer);
    if (scroll) scroll.scrollTop = 0;

    setTimeout(() => {
      const close = $('.drawer__close', drawer);
      if (close) close.focus();
    }, 80);
  }

  function closeDrawer() {
    const drawer = $('#dishDrawer');
    if (!drawer || drawer.getAttribute('aria-hidden') === 'true') return;
    drawer.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    activeDish = null;
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
  }

  function stepDrawerQty(delta) {
    drawerQty = Math.min(20, Math.max(1, drawerQty + delta));
    const node = $('#drawerQty');
    if (node) node.textContent = String(drawerQty);
  }

  /* ── Pre-order ─────────────────────────────────────────── */
  function addToOrder(code, qty) {
    const dish = VF.DISHES.find((d) => d.code === code);
    if (!dish) return;
    const add = qty === undefined ? 1 : qty;
    state.order[code] = Math.min(20, (state.order[code] || 0) + add);
    if (state.order[code] <= 0) delete state.order[code];
    afterOrderChange();
    toast(t('toast.added', { dish: dish[state.lang].title }));
  }

  function setOrderQty(code, qty) {
    if (!VF.DISHES.some((d) => d.code === code)) return;
    if (qty <= 0) delete state.order[code];
    else state.order[code] = Math.min(20, qty);
    afterOrderChange();
  }

  function afterOrderChange() {
    save();
    $$('[data-add]').forEach((btn) => {
      const has = !!state.order[btn.getAttribute('data-add')];
      btn.classList.toggle('is-added', has);
      btn.textContent = has ? t('menu.added') : t('menu.add');
    });
    if (activeDish) {
      const addBtn = $('#drawerAdd');
      if (addBtn) addBtn.textContent = state.order[activeDish] ? t('menu.added') : t('drawer.add');
    }
    runRenderHooks();
  }

  function orderTotals() {
    let subtotal = 0;
    let items = 0;
    Object.keys(state.order).forEach((code) => {
      const dish = VF.DISHES.find((d) => d.code === code);
      if (!dish) return;
      subtotal += dish.price * state.order[code];
      items += state.order[code];
    });
    const gst = subtotal * VF.GST_RATE;
    return { subtotal: subtotal, gst: gst, total: subtotal + gst, items: items };
  }

  function orderList() {
    return Object.keys(state.order)
      .map((code) => ({ dish: VF.DISHES.find((d) => d.code === code), qty: state.order[code] }))
      .filter((x) => !!x.dish);
  }

  /* ── Ambient ocean (Web Audio) ─────────────────────────── */
  const audio = { ctx: null, master: null, running: false };

  function buildOcean() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    const ctx = new AC();

    // Brown noise, generated once: the surf body.
    const seconds = 7;
    const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * seconds), ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let brown = 0;
    for (let i = 0; i < data.length; i++) {
      const white = Math.random() * 2 - 1;
      brown = (brown + 0.019 * white) / 1.019;
      data[i] = brown * 3.4;
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;

    const highpass = ctx.createBiquadFilter();
    highpass.type = 'highpass';
    highpass.frequency.value = 85;

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 640;
    lowpass.Q.value = 0.85;

    const swellGain = ctx.createGain();
    swellGain.gain.value = 0.52;

    const master = ctx.createGain();
    master.gain.value = 0.0001;

    // Slow swell: amplitude
    const ampLfo = ctx.createOscillator();
    ampLfo.type = 'sine';
    ampLfo.frequency.value = 0.052;
    const ampDepth = ctx.createGain();
    ampDepth.gain.value = 0.33;
    ampLfo.connect(ampDepth);
    ampDepth.connect(swellGain.gain);

    // Slower movement: filter cutoff, so the wave "breathes"
    const filterLfo = ctx.createOscillator();
    filterLfo.type = 'sine';
    filterLfo.frequency.value = 0.029;
    const filterDepth = ctx.createGain();
    filterDepth.gain.value = 230;
    filterLfo.connect(filterDepth);
    filterDepth.connect(lowpass.frequency);

    src.connect(highpass);
    highpass.connect(lowpass);
    lowpass.connect(swellGain);
    swellGain.connect(master);
    master.connect(ctx.destination);

    src.start(0);
    ampLfo.start(0);
    filterLfo.start(0);

    audio.ctx = ctx;
    audio.master = master;
    return true;
  }

  function toggleAudio() {
    if (!audio.ctx && !buildOcean()) {
      toast('Web Audio is not available in this browser.');
      return;
    }
    if (audio.ctx.state === 'suspended') audio.ctx.resume();

    audio.running = !audio.running;
    const now = audio.ctx.currentTime;
    const target = audio.running ? 0.17 : 0.0001;
    const gain = audio.master.gain;
    gain.cancelScheduledValues(now);
    gain.setValueAtTime(Math.max(gain.value, 0.0001), now);
    gain.exponentialRampToValueAtTime(target, now + 1.5);

    ['#audioToggle', '#audioToggleMobile'].forEach((sel) => {
      const btn = $(sel);
      if (btn) btn.setAttribute('aria-pressed', String(audio.running));
    });
    updateAudioLabels();
    toast(t(audio.running ? 'toast.audioOn' : 'toast.audioOff'));
  }

  function updateAudioLabels() {
    ['#audioToggle', '#audioToggleMobile'].forEach((sel) => {
      const btn = $(sel);
      if (!btn) return;
      btn.setAttribute('aria-label', t(audio.running ? 'header.audioStop' : 'header.audioStart'));
      const label = $('.audio-toggle__label', btn);
      if (label) {
        label.textContent = audio.running
          ? (state.lang === 'id' ? 'AKTIF' : 'ON')
          : (state.lang === 'id' ? 'SUARA' : 'SOUND');
      }
    });
  }

  /* ── Kitchen status, AWST ──────────────────────────────── */
  function updateKitchenStatus() {
    const node = $('#kitchenStatus');
    const text = $('#statusText');
    if (!node || !text) return;

    const d = awstNow();
    const day = d.getUTCDay();
    const mins = d.getUTCHours() * 60 + d.getUTCMinutes();
    const lunch = mins >= 720 && mins < 900;
    const dinner = mins >= 1050 && mins < 1350;
    const tradingDay = day !== 1;

    if (tradingDay && (lunch || dinner)) {
      node.setAttribute('data-state', 'open');
      text.textContent = t('header.open');
      return;
    }

    node.setAttribute('data-state', 'closed');

    let nextDay;
    if (tradingDay && mins < 720) {
      nextDay = day;
    } else if (tradingDay && mins >= 900 && mins < 1050) {
      nextDay = day;
    } else {
      nextDay = (day + 1) % 7;
      if (nextDay === 1) nextDay = 2;
    }

    const key = (tradingDay && mins >= 900 && mins < 1050) ? 'header.quiet' : 'header.closed';
    text.textContent = t(key, { DAY: (DAYS[state.lang] || DAYS.en)[nextDay] });
  }

  /* ── Print documents ───────────────────────────────────── */
  function printDoc(node) {
    if (!node) return;
    const kind = node.id === 'printPass' ? 'pass' : 'menu';
    document.body.setAttribute('data-print', kind);

    const cleanup = () => {
      document.body.removeAttribute('data-print');
      window.removeEventListener('afterprint', cleanup);
    };
    window.addEventListener('afterprint', cleanup);

    // Fallback for browsers that never fire afterprint on cancel.
    setTimeout(cleanup, 4000);
    window.print();
  }

  function buildMenuDoc() {
    const wrap = $('#printMenu');
    if (!wrap) return;
    const today = awstNow();
    const stamp = (DAYS.en[today.getUTCDay()]) + ' ' +
      String(today.getUTCDate()).padStart(2, '0') + ' ' +
      MONTHS_SHORT.en[today.getUTCMonth()] + ' ' + today.getUTCFullYear();

    let html = '<div class="pd">';
    html += '<div class="pd__head">';
    html += '<p class="pd__brand">VIEWFOOD<span class="pd__sub">PROTOTYPE</span></p>';
    html += '<div class="pd__doctitle"><h1>' + t('print.menuTitle') + '</h1>';
    html += '<p class="pd__meta">' + t('print.menuSub') + '<br />' + stamp + ' · ' + state.currency + '</p></div>';
    html += '</div>';

    html += '<div class="pd-menu__intro">';
    html += '<p class="pd-menu__lede">' + t('print.menuLede') + '</p>';
    html += '<p class="pd-menu__note">' + t('print.menuNote') + '</p>';
    html += '</div>';

    VF.CATEGORIES.filter((c) => c.id !== 'all').forEach((cat) => {
      const dishes = VF.DISHES.filter((d) => d.cat === cat.id);
      html += '<section class="pd-menu__section">';
      html += '<div class="pd-menu__section-head">';
      html += '<p class="pd-menu__section-title">' + (state.lang === 'id' ? cat.id_name : cat.en) + '</p>';
      html += '<p class="pd-menu__section-count">' + String(dishes.length).padStart(2, '0') + '</p>';
      html += '</div>';
      dishes.forEach((dish) => {
        const data = dish[state.lang] || dish.en;
        html += '<div class="pd-dish">';
        html += '<p class="pd-dish__code">' + dish.code + '</p>';
        html += '<div><p class="pd-dish__title">' + data.title + '</p>';
        html += '<p class="pd-dish__desc">' + data.desc + '</p>';
        html += '<p class="pd-dish__tags">' + dish.tags.map(tagLabel).join(' · ') + ' · ' + dish.kcal + '</p></div>';
        html += '<p class="pd-dish__price">' + price(dish.price) + '</p>';
        html += '</div>';
      });
      html += '</section>';
    });

    html += '<div class="pd__foot">';
    html += '<p>' + t('print.menuFootA') + '</p>';
    html += '<p>' + t('print.menuFootB') + '</p>';
    html += '<p>' + t('print.legendText') + '</p>';
    html += '</div></div>';

    wrap.innerHTML = html;
  }

  /* ── Init fragments ────────────────────────────────────── */
  function initHeader() {
    const burger = $('#burger');
    const drawer = $('#mobileDrawer');
    if (!burger || !drawer) return;

    function setDrawer(open) {
      drawer.classList.toggle('is-open', open);
      drawer.setAttribute('aria-hidden', String(!open));
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', t(open ? 'header.menuClose' : 'header.menuOpen'));
    }

    burger.addEventListener('click', () => setDrawer(!drawer.classList.contains('is-open')));
    $$('[data-drawer-link]').forEach((link) => link.addEventListener('click', () => setDrawer(false)));

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        setDrawer(false);
        closeDrawer();
      }
      if (e.key === 'Tab' && drawer.classList.contains('is-open')) {
        // Keep the drawer's tab ring inside the drawer.
        const focusables = $$('a[href], button', drawer);
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth >= 1024) setDrawer(false);
    });
  }

  function initGlobalClicks() {
    document.addEventListener('click', (e) => {
      const langBtn = e.target.closest('[data-lang]');
      if (langBtn) {
        const next = langBtn.getAttribute('data-lang');
        if (next !== state.lang) applyLanguage(next, true);
        return;
      }
      const curBtn = e.target.closest('[data-currency]');
      if (curBtn) {
        const next = curBtn.getAttribute('data-currency');
        if (next !== state.currency) applyCurrency(next, true);
      }
    });
  }

  function initMenuControls() {
    const tabs = $('#menuTabs');
    if (tabs) {
      tabs.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-cat-btn]');
        if (!btn) return;
        state.cat = btn.getAttribute('data-cat-btn');
        applyFilters(false);
      });
    }

    const pills = $('#dietPills');
    if (pills) {
      pills.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-diet-btn]');
        if (!btn) return;
        const next = btn.getAttribute('data-diet-btn');
        state.diet = state.diet === next ? 'all' : next;
        applyFilters(false);
      });
    }

    const search = $('#menuSearch');
    if (search) {
      let debounce = null;
      search.addEventListener('input', () => {
        updateSearchAffordance();
        clearTimeout(debounce);
        debounce = setTimeout(() => {
          state.query = search.value.trim().toLowerCase();
          applyFilters(false);
        }, 130);
      });
    }

    const clear = $('#searchClear');
    if (clear) {
      clear.addEventListener('click', () => {
        const search = $('#menuSearch');
        if (!search) return;
        search.value = '';
        state.query = '';
        updateSearchAffordance();
        applyFilters(false);
        search.focus();
      });
    }

    const reset = $('#resetFilters');
    if (reset) reset.addEventListener('click', resetFilters);

    const list = $('#menuList');
    if (list) {
      list.addEventListener('click', (e) => {
        const add = e.target.closest('[data-add]');
        if (add) {
          e.stopPropagation();
          addToOrder(add.getAttribute('data-add'), 1);
          return;
        }
        const hit = e.target.closest('[data-open-dish]');
        if (hit) openDrawer(hit.getAttribute('data-open-dish'));
      });
    }

    const drawer = $('#dishDrawer');
    if (drawer) {
      $$('[data-drawer-close]', drawer).forEach((node) => node.addEventListener('click', closeDrawer));
      $$('[data-drawer-step]', drawer).forEach((btn) => {
        btn.addEventListener('click', () => stepDrawerQty(parseInt(btn.getAttribute('data-drawer-step'), 10)));
      });
      const addBtn = $('#drawerAdd');
      if (addBtn) {
        addBtn.addEventListener('click', () => {
          if (!activeDish) return;
          const dish = VF.DISHES.find((d) => d.code === activeDish);
          const code = activeDish;
          state.order[code] = Math.min(20, (state.order[code] || 0) + drawerQty);
          afterOrderChange();
          toast(t('toast.added', { dish: dish[state.lang].title }));
          closeDrawer();
        });
      }
    }

    const printBtn = $('#printMenuBtn');
    if (printBtn) {
      printBtn.addEventListener('click', () => {
        buildMenuDoc();
        toast(t('toast.printMenu'));
        setTimeout(() => printDoc($('#printMenu')), 280);
      });
    }
  }

  function initAudio() {
    ['#audioToggle', '#audioToggleMobile'].forEach((sel) => {
      const btn = $(sel);
      if (btn) btn.addEventListener('click', toggleAudio);
    });
  }

  function initAnchors() {
    document.addEventListener('click', (e) => {
      const link = e.target.closest('a[href^="#"]');
      if (!link) return;
      const id = link.getAttribute('href').slice(1);
      if (!id) return;
      const target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      const headerH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 72;
      if (window.VFScroll) window.VFScroll.scrollTo(target, -Math.round(headerH));
      else target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  function initMisc() {
    const year = $('#footerYear');
    if (year) year.textContent = String(awstNow().getUTCFullYear());
    buildMenuDoc();
    updateKitchenStatus();
    updateAudioLabels();
    setInterval(updateKitchenStatus, 60000);
  }

  /* ── Hooks ─────────────────────────────────────────────── */
  function onRender(fn) { renderHooks.push(fn); }
  function registerInit(fn) { inits.push(fn); }
  function runRenderHooks() {
    renderHooks.forEach((fn) => {
      try { fn(); } catch (err) { console.error('[VIEWFOOD] render hook failed', err); }
    });
  }

  /* ── Boot ──────────────────────────────────────────────── */
  function boot() {
    load();

    initHeader();
    initGlobalClicks();
    initMenuControls();
    initAudio();
    initAnchors();
    initMisc();

    // Currency first (prices), then language (rebuilds rows at the right prices).
    applyCurrency(state.currency, false);
    applyLanguage(state.lang, false);

    inits.forEach((fn) => {
      try { fn(); } catch (err) { console.error('[VIEWFOOD] init failed', err); }
    });

    runRenderHooks();

    document.body.classList.add('is-ready');
    window.addEventListener('beforeunload', save);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  return {
    state: state,
    t: t,
    tCat: tCat,
    tagLabel: tagLabel,
    price: price,
    toast: toast,
    openDrawer: openDrawer,
    closeDrawer: closeDrawer,
    addToOrder: addToOrder,
    setOrderQty: setOrderQty,
    orderList: orderList,
    orderTotals: orderTotals,
    afterOrderChange: afterOrderChange,
    renderMenu: renderMenu,
    applyFilters: applyFilters,
    updatePlateStudy: updatePlateStudy,
    refreshPrices: refreshPrices,
    applyLanguage: applyLanguage,
    applyCurrency: applyCurrency,
    buildMenuDoc: buildMenuDoc,
    printDoc: printDoc,
    onRender: onRender,
    registerInit: registerInit,
    runRenderHooks: runRenderHooks,
    save: save,
    awstNow: awstNow,
    DAYS: DAYS,
    WEEK: WEEK,
    MONTHS_SHORT: MONTHS_SHORT,
    $: $,
    $$: $$
  };
})();
