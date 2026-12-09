/* ============================================================
   VIEWFOOD · booking.js
   Bespoke hairline calendar, service slots, guest stepper,
   zone sync, pre-order ledger, WhatsApp handoff, reservation
   pass, and both print documents.
   ============================================================ */

(function () {
  'use strict';

  if (typeof VF === 'undefined' || typeof VFApp === 'undefined') return;

  const A = VFApp;
  const state = A.state;
  const S = state.booking;

  const MAX_DAYS_AHEAD = 60;
  const PASS_PREFIX = 'VF-FRE-';

  /* ── Deterministic pseudo-random per date ──────────────── */
  function hashDate(key) {
    let h = 2166136261;
    for (let i = 0; i < key.length; i++) {
      h ^= key.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0) / 4294967295;
  }

  function toKey(d) {
    return d.getUTCFullYear() + '-' +
      String(d.getUTCMonth() + 1).padStart(2, '0') + '-' +
      String(d.getUTCDate()).padStart(2, '0');
  }

  function parseKey(key) {
    if (!key) return null;
    const parts = key.split('-').map(Number);
    if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) return null;
    return new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  }

  function awstToday() {
    const d = A.awstNow();
    return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  }

  function dayOfWeek(d) { return d.getUTCDay(); }

  function isClosed(d) { return dayOfWeek(d) === 1; }

  function isWithinWindow(d) {
    const today = awstToday();
    const diff = Math.round((d - today) / 86400000);
    return diff >= 0 && diff <= MAX_DAYS_AHEAD;
  }

  function isSoldOut(key) {
    return hashDate(key + '|vf') > 0.83;
  }

  function slotsTaken(key) {
    // Some dates have one or more services exhausted.
    const h = hashDate(key + '|slots');
    if (h > 0.93) return ['21:00'];
    if (h > 0.86) return ['12:00', '21:00'];
    if (h > 0.78) return ['19:30'];
    return [];
  }

  /* ── Calendar state ────────────────────────────────────── */
  let viewYear = 0;
  let viewMonth = 0;

  function initView() {
    const today = awstToday();
    viewYear = today.getUTCFullYear();
    viewMonth = today.getUTCMonth();

    // Restore or default the selected date.
    const saved = S.dateKey ? parseKey(S.dateKey) : null;
    if (saved && isWithinWindow(saved) && !isClosed(saved) && !isSoldOut(S.dateKey)) {
      viewYear = saved.getUTCFullYear();
      viewMonth = saved.getUTCMonth();
    } else {
      // Default to the first open day, so the card is never in a dead state.
      let probe = new Date(today);
      for (let i = 0; i < MAX_DAYS_AHEAD; i++) {
        const key = toKey(probe);
        if (!isClosed(probe) && !isSoldOut(key)) {
          S.dateKey = key;
          viewYear = probe.getUTCFullYear();
          viewMonth = probe.getUTCMonth();
          break;
        }
        probe = new Date(probe.getTime() + 86400000);
      }
    }
  }

  function monthBounds() {
    const today = awstToday();
    const min = { y: today.getUTCFullYear(), m: today.getUTCMonth() };
    const maxD = new Date(today.getTime() + MAX_DAYS_AHEAD * 86400000);
    return { min: min, max: { y: maxD.getUTCFullYear(), m: maxD.getUTCMonth() } };
  }

  function canGoPrev() {
    const b = monthBounds();
    return (viewYear > b.min.y) || (viewYear === b.min.y && viewMonth > b.min.m);
  }

  function canGoNext() {
    const b = monthBounds();
    return (viewYear < b.max.y) || (viewYear === b.max.y && viewMonth < b.max.m);
  }

  function shiftMonth(delta) {
    let y = viewYear;
    let m = viewMonth + delta;
    if (m > 11) { m = 0; y += 1; }
    if (m < 0) { m = 11; y -= 1; }
    viewYear = y; viewMonth = m;
    renderCalendar();
  }

  function monthLabel() {
    return A.t('book.month' + viewMonth) + ' ' + viewYear;
  }

  /* ── Calendar render ───────────────────────────────────── */
  function renderWeekHeader() {
    const wrap = A.$('#calWeek');
    if (!wrap) return;
    const days = A.WEEK[state.lang] || A.WEEK.en;
    wrap.innerHTML = '';
    days.forEach((d) => {
      const span = document.createElement('span');
      span.textContent = d;
      wrap.appendChild(span);
    });
  }

  function renderCalendar() {
    const grid = A.$('#calGrid');
    const title = A.$('#calTitle');
    const prev = A.$('#calPrev');
    const next = A.$('#calNext');
    if (!grid) return;

    renderWeekHeader();
    if (title) title.textContent = monthLabel();
    if (prev) prev.disabled = !canGoPrev();
    if (next) next.disabled = !canGoNext();

    const today = awstToday();
    const first = new Date(Date.UTC(viewYear, viewMonth, 1));
    const daysInMonth = new Date(Date.UTC(viewYear, viewMonth + 1, 0)).getUTCDate();
    // Monday-first grid offset
    const jsDay = first.getUTCDay(); // 0 = Sun
    const offset = (jsDay + 6) % 7;

    grid.innerHTML = '';

    for (let i = 0; i < offset; i++) {
      const blank = document.createElement('div');
      blank.className = 'cal__cell is-empty';
      grid.appendChild(blank);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const d = new Date(Date.UTC(viewYear, viewMonth, day));
      const key = toKey(d);
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = 'cal__cell';
      cell.textContent = String(day).padStart(2, '0');
      cell.setAttribute('data-date', key);

      if (d.getTime() === today.getTime()) cell.classList.add('is-today');

      let disabled = false;
      if (!isWithinWindow(d)) {
        cell.classList.add('is-past');
        disabled = true;
      } else if (isClosed(d)) {
        cell.classList.add('is-closed');
        cell.setAttribute('title', state.lang === 'id' ? 'Senin tutup' : 'Closed Mondays');
        disabled = true;
      } else if (isSoldOut(key)) {
        cell.classList.add('is-soldout');
        cell.setAttribute('title', A.t('book.legendSold'));
        disabled = true;
      } else {
        cell.classList.add('is-available');
      }

      if (S.dateKey === key) {
        cell.classList.add('is-selected');
        cell.setAttribute('aria-current', 'date');
      }

      if (disabled) {
        cell.setAttribute('aria-disabled', 'true');
        cell.setAttribute('tabindex', '-1');
      } else {
        cell.setAttribute('aria-pressed', String(S.dateKey === key));
      }

      grid.appendChild(cell);
    }

    // Trailing blanks so the last row holds its shape
    const total = offset + daysInMonth;
    for (let i = total; i % 7 !== 0; i++) {
      const blank = document.createElement('div');
      blank.className = 'cal__cell is-empty';
      grid.appendChild(blank);
    }
  }

  /* ── Slots ─────────────────────────────────────────────── */
  function renderSlots() {
    const wrap = A.$('#slotGrid');
    const note = A.$('#slotNote');
    if (!wrap) return;
    wrap.innerHTML = '';

    if (!S.dateKey) {
      if (note) note.textContent = A.t('book.slotsNoteClosed');
      const msg = document.createElement('p');
      msg.className = 'slots__note';
      msg.textContent = A.t('book.errDate');
      wrap.appendChild(msg);
      return;
    }

    const taken = slotsTaken(S.dateKey);
    VF.SLOTS.forEach((slot) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'slot';
      btn.setAttribute('data-slot', slot.time);

      const full = taken.indexOf(slot.time) !== -1;
      if (full) {
        btn.disabled = true;
        btn.setAttribute('aria-disabled', 'true');
      }
      if (S.slot === slot.time && !full) btn.classList.add('is-active');

      const time = document.createElement('span');
      time.textContent = slot.time;
      const svc = document.createElement('span');
      svc.className = 'slot__service';
      svc.textContent = full ? A.t('book.slotTaken') : A.t('book.' + slot.service);
      btn.appendChild(time);
      btn.appendChild(svc);
      wrap.appendChild(btn);
    });

    // Clear a selection that has become unavailable
    if (S.slot && taken.indexOf(S.slot) !== -1) S.slot = null;

    if (note) {
      note.textContent = S.slot
        ? (state.lang === 'id'
            ? 'Layanan ' + (S.slot < '16:00' ? 'makan siang' : 'makan malam') + ' · ' + S.slot + ' AWST'
            : (S.slot < '16:00' ? 'Lunch service' : 'Dinner service') + ' · ' + S.slot + ' AWST')
        : A.t('book.slotsNote');
    }
  }

  function selectDate(key) {
    const d = parseKey(key);
    if (!d || !isWithinWindow(d) || isClosed(d) || isSoldOut(key)) return;
    S.dateKey = key;
    S.slot = null;
    A.save();
    renderCalendar();
    renderSlots();
    renderPassIfVisible();
    validate(false);
  }

  function selectSlot(time) {
    const taken = S.dateKey ? slotsTaken(S.dateKey) : [];
    if (taken.indexOf(time) !== -1) return;
    S.slot = S.slot === time ? null : time;
    renderSlots();
    renderPassIfVisible();
    validate(false);
  }

  /* ── Guests ────────────────────────────────────────────── */
  function zoneById(id) {
    return VF.ZONES.find((z) => z.slug === id) || VF.ZONES[0];
  }

  function clampGuests() {
    const zone = zoneById(S.zone);
    S.guests = Math.min(zone.max, Math.max(zone.min, S.guests));
  }

  function renderGuests() {
    const node = A.$('#guestValue');
    if (node) node.textContent = String(S.guests);
    const stepper = A.$('#guestStepper');
    if (!stepper) return;
    const zone = zoneById(S.zone);
    const minus = stepper.querySelector('[data-step="-1"]');
    const plus = stepper.querySelector('[data-step="1"]');
    if (minus) minus.disabled = S.guests <= zone.min;
    if (plus) plus.disabled = S.guests >= zone.max;
  }

  function stepGuests(delta) {
    const zone = zoneById(S.zone);
    S.guests = Math.min(zone.max, Math.max(zone.min, S.guests + delta));
    A.save();
    renderGuests();
    renderPassIfVisible();
    validate(false);
  }

  /* ── Zones ─────────────────────────────────────────────── */
  function renderZoneCards() {
    const grid = A.$('#zoneGrid');
    if (!grid) return;
    grid.innerHTML = '';

    VF.ZONES.forEach((zone) => {
      const data = zone[state.lang] || zone.en;
      const card = document.createElement('article');
      card.className = 'zone' + (S.zone === zone.slug ? ' is-selected' : '');
      card.setAttribute('data-zone', zone.slug);

      const media = document.createElement('div');
      media.className = 'zone__media';
      const img = document.createElement('img');
      img.src = zone.img;
      img.alt = data.name;
      img.loading = 'lazy';
      img.decoding = 'async';
      const letter = document.createElement('span');
      letter.className = 'zone__letter';
      letter.textContent = 'ZONE ' + zone.letter;
      media.appendChild(img);
      media.appendChild(letter);

      const body = document.createElement('div');
      body.className = 'zone__body';

      const head = document.createElement('div');
      head.className = 'zone__head';
      const name = document.createElement('h3');
      name.className = 'zone__name';
      name.textContent = data.name;
      const cap = document.createElement('span');
      cap.className = 'zone__capacity mono';
      cap.textContent = data.capacity;
      head.appendChild(name);
      head.appendChild(cap);

      const desc = document.createElement('p');
      desc.className = 'zone__desc';
      desc.textContent = data.desc;

      const status = document.createElement('p');
      status.className = 'zone__status';
      status.setAttribute('data-state', zone.status);
      const dot = document.createElement('i');
      status.appendChild(dot);
      const statusText = document.createElement('span');
      statusText.textContent = data.status;
      status.appendChild(statusText);

      const pick = document.createElement('span');
      pick.className = 'zone__pick';
      pick.textContent = S.zone === zone.slug ? A.t('spaces.selected') : data.pick;

      body.appendChild(head);
      body.appendChild(desc);
      body.appendChild(status);
      body.appendChild(pick);

      const hit = document.createElement('button');
      hit.type = 'button';
      hit.className = 'dish__hit';
      hit.setAttribute('data-pick-zone', zone.slug);
      hit.setAttribute('aria-label', data.name);

      card.appendChild(media);
      card.appendChild(body);
      card.appendChild(hit);
      grid.appendChild(card);
    });
  }

  function renderZoneSeg() {
    const seg = A.$('#zoneSeg');
    if (!seg) return;
    seg.innerHTML = '';
    VF.ZONES.forEach((zone) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'seg__btn' + (S.zone === zone.slug ? ' is-active' : '');
      btn.setAttribute('data-zone-seg', zone.slug);
      btn.setAttribute('aria-pressed', String(S.zone === zone.slug));
      btn.textContent = 'ZONE ' + zone.letter;
      seg.appendChild(btn);
    });
  }

  function selectZone(id, announce) {
    const zone = zoneById(id);
    if (!zone) return;
    S.zone = zone.slug;
    clampGuests();
    A.save();
    renderZoneCards();
    renderZoneSeg();
    renderGuests();
    renderCalendar();
    renderSlots();
    renderPassIfVisible();
    validate(false);
    if (announce) A.toast(A.t('toast.zoneSet', { zone: zone.letter }));
  }

  /* ── Validation ────────────────────────────────────────── */
  let lastNoticeKey = '';

  function validate(force) {
    const notice = A.$('#bookingNotice');
    if (!notice) return true;

    const zone = zoneById(S.zone);
    let message = '';
    let ok = true;

    if (!S.dateKey) {
      message = A.t('book.errDate'); ok = false;
    } else if (!S.slot) {
      message = A.t('book.errSlot'); ok = false;
    } else if (!A.$('#guestName') || !A.$('#guestName').value.trim()) {
      message = A.t('book.errName'); ok = false;
    } else if (S.guests < zone.min || S.guests > zone.max) {
      message = A.t('book.errGuests', { zone: zone.letter, min: zone.min, max: zone.max }); ok = false;
    } else {
      message = A.t('book.ok');
    }

    if (message !== lastNoticeKey || force) {
      notice.textContent = message;
      lastNoticeKey = message;
    }
    return ok;
  }

  /* ── Pre-order ledger ──────────────────────────────────── */
  function renderOrder() {
    const lines = A.$('#orderLines');
    const empty = A.$('#orderEmpty');
    const count = A.$('#orderCount');
    const headline = A.$('#orderHeadline');
    if (!lines) return;

    const items = A.orderList();
    const totals = A.orderTotals();

    lines.innerHTML = '';
    items.forEach((entry) => {
      const dish = entry.dish;
      const data = dish[state.lang] || dish.en;
      const row = document.createElement('div');
      row.className = 'order__line';

      const main = document.createElement('div');
      const name = document.createElement('p');
      name.className = 'order__line-name';
      name.textContent = data.title;
      const meta = document.createElement('p');
      meta.className = 'order__line-meta';
      meta.textContent = dish.code + ' · ' + A.price(dish.price);
      main.appendChild(name);
      main.appendChild(meta);

      const qtyWrap = document.createElement('div');
      qtyWrap.className = 'order__qty';
      const minus = document.createElement('button');
      minus.type = 'button';
      minus.setAttribute('data-order-step', '-1');
      minus.setAttribute('data-order-code', dish.code);
      minus.setAttribute('aria-label', 'Fewer');
      minus.textContent = '−';
      const val = document.createElement('span');
      val.textContent = String(entry.qty);
      const plus = document.createElement('button');
      plus.type = 'button';
      plus.setAttribute('data-order-step', '1');
      plus.setAttribute('data-order-code', dish.code);
      plus.setAttribute('aria-label', 'More');
      plus.textContent = '+';
      qtyWrap.appendChild(minus);
      qtyWrap.appendChild(val);
      qtyWrap.appendChild(plus);

      const linePrice = document.createElement('p');
      linePrice.className = 'order__line-price';
      linePrice.textContent = A.price(dish.price * entry.qty);

      row.appendChild(main);
      row.appendChild(qtyWrap);
      row.appendChild(linePrice);
      lines.appendChild(row);
    });

    if (empty) empty.hidden = items.length !== 0;

    if (count) count.textContent = totals.items + ' ' + A.t('order.items');

    if (headline) {
      if (totals.items === 0) headline.textContent = A.t('order.subtitle');
      else if (totals.items === 1) headline.textContent = A.t('order.subtitleOne');
      else headline.textContent = A.t('order.subtitleMany', { n: totals.items });
    }

    setText('#sumSubtotal', A.price(totals.subtotal));
    setText('#sumGst', A.price(totals.gst));
    setText('#sumTotal', A.price(totals.total));
  }

  function setText(sel, value) {
    const node = A.$(sel);
    if (node) node.textContent = value;
  }

  /* ── Reservation pass ──────────────────────────────────── */
  let passCode = null;
  let passVisible = false;

  function makePassCode() {
    const seed = (S.dateKey || '') + (S.slot || '') + S.zone + S.guests + (S.name || '');
    const h = Math.floor(hashDate(seed + Date.now() % 1e6) * 9000) + 1000;
    return PASS_PREFIX + String(h).padStart(4, '0');
  }

  function dateLabel() {
    const d = parseKey(S.dateKey);
    if (!d) return '—';
    const day = (A.DAYS[state.lang] || A.DAYS.en)[d.getUTCDay()];
    const month = A.t('book.month' + d.getUTCMonth());
    const monthShort = month.charAt(0) + month.slice(1, 3).toLowerCase();
    return day + ' ' + String(d.getUTCDate()).padStart(2, '0') + ' ' + monthShort + ' ' + d.getUTCFullYear();
  }

  function issuePass() {
    if (!validate(true)) {
      A.toast(A.t('toast.needBooking'));
      return;
    }
    passCode = makePassCode();
    renderPass(true);
    A.save();
    A.toast(A.t('toast.passIssued', { code: passCode }));
  }

  function renderPass(animate) {
    const card = A.$('#passCard');
    const order = A.$('#orderCard');
    if (!card) return;

    passVisible = true;
    card.hidden = false;
    if (order) order.hidden = true;

    const zone = zoneById(S.zone);
    const zoneData = zone[state.lang] || zone.en;
    const totals = A.orderTotals();

    setText('#passCode', passCode || makePassCode());
    setText('#passName', (A.$('#guestName') && A.$('#guestName').value.trim()) || '—');
    setText('#passDate', dateLabel());
    setText('#passTime', (S.slot || '—') + ' AWST');
    setText('#passGuests', String(S.guests));
    setText('#passZone', 'ZONE ' + zone.letter + ' — ' + zoneData.name);
    setText('#passTotal', A.price(totals.total));

    const list = A.$('#passItems');
    if (list) {
      list.innerHTML = '';
      const items = A.orderList();
      if (!items.length) {
        const li = document.createElement('li');
        li.className = 'is-none';
        li.textContent = A.t('pass.none');
        list.appendChild(li);
      } else {
        items.forEach((entry) => {
          const li = document.createElement('li');
          const name = document.createElement('span');
          name.textContent = entry.qty + ' × ' + entry.dish[state.lang].title;
          const cost = document.createElement('span');
          cost.textContent = A.price(entry.dish.price * entry.qty);
          li.appendChild(name);
          li.appendChild(cost);
          list.appendChild(li);
        });
      }
    }

    if (animate) {
      card.classList.remove('is-in');
      void card.offsetWidth;
      requestAnimationFrame(() => card.classList.add('is-in'));
    } else {
      card.classList.add('is-in');
    }
  }

  function renderPassIfVisible() {
    if (passVisible) renderPass(false);
  }

  function editBooking() {
    passVisible = false;
    const card = A.$('#passCard');
    const order = A.$('#orderCard');
    if (card) {
      card.classList.remove('is-in');
      card.hidden = true;
    }
    if (order) order.hidden = false;
    validate(true);
  }

  /* ── WhatsApp ──────────────────────────────────────────── */
  function greeting() {
    const h = A.awstNow().getUTCHours();
    if (h < 12) return state.lang === 'id' ? 'Selamat pagi' : 'Good morning';
    if (h < 18) return state.lang === 'id' ? 'Selamat siang' : 'Good afternoon';
    return state.lang === 'id' ? 'Selamat malam' : 'Good evening';
  }

  function buildMessage() {
    const zone = zoneById(S.zone);
    const zoneData = zone[state.lang] || zone.en;
    const totals = A.orderTotals();
    const name = (A.$('#guestName') && A.$('#guestName').value.trim()) || '—';
    const notes = (A.$('#guestNotes') && A.$('#guestNotes').value.trim()) || '';
    const items = A.orderList();

    const L = state.lang;
    const lines = [];

    lines.push(greeting() + ', VIEWFOOD.');
    lines.push('');
    if (L === 'id') {
      lines.push('Saya ingin memesan meja.');
      lines.push('');
      lines.push('— RESERVASI —');
      lines.push('Nama: ' + name);
      lines.push('Tanggal: ' + dateLabel());
      lines.push('Waktu: ' + (S.slot || '—') + ' AWST');
      lines.push('Tamu: ' + S.guests);
      lines.push('Zona: ' + zone.letter + ' — ' + zoneData.name);
    } else {
      lines.push('I would like to book a table.');
      lines.push('');
      lines.push('— RESERVATION —');
      lines.push('Name: ' + name);
      lines.push('Date: ' + dateLabel());
      lines.push('Time: ' + (S.slot || '—') + ' AWST');
      lines.push('Guests: ' + S.guests);
      lines.push('Zone: ' + zone.letter + ' — ' + zoneData.name);
    }

    if (items.length) {
      lines.push('');
      lines.push(L === 'id' ? '— PRE-ORDER —' : '— PRE-ORDER —');
      items.forEach((entry) => {
        const title = entry.dish[state.lang].title;
        lines.push(entry.qty + ' × ' + entry.dish.code + ' ' + title + ' — ' + A.price(entry.dish.price * entry.qty));
      });
      lines.push('');
      lines.push((L === 'id' ? 'Subtotal: ' : 'Subtotal: ') + A.price(totals.subtotal));
      lines.push('GST 10%: ' + A.price(totals.gst));
      lines.push((L === 'id' ? 'Perkiraan total: ' : 'Estimated total: ') + A.price(totals.total));
    } else {
      lines.push('');
      lines.push(L === 'id' ? 'Belum ada pre-order — akan memesan di meja.' : 'No pre-order — will order at the table.');
    }

    if (notes) {
      lines.push('');
      lines.push((L === 'id' ? 'Catatan: ' : 'Notes: ') + notes);
    }

    lines.push('');
    lines.push(L === 'id' ? 'Terima kasih.' : 'Thank you.');

    return lines.join('\n');
  }

  function sendWhatsApp() {
    if (!validate(true)) {
      A.toast(A.t('toast.needBooking'));
      return;
    }
    const text = encodeURIComponent(buildMessage());
    window.open('https://wa.me/' + VF.WHATSAPP + '?text=' + text, '_blank', 'noopener');
  }

  /* ── Pass print document ───────────────────────────────── */
  function buildPassDoc() {
    const wrap = A.$('#printPass');
    if (!wrap) return '';
    const zone = zoneById(S.zone);
    const zoneData = zone[state.lang] || zone.en;
    const totals = A.orderTotals();
    const items = A.orderList();
    const name = (A.$('#guestName') && A.$('#guestName').value.trim()) || '—';
    const code = passCode || makePassCode();
    const stamp = dateLabel();

    let html = '<div class="pd pd-pass">';
    html += '<div class="pd__head"><p class="pd__brand">VIEWFOOD<span class="pd__sub">PROTOTYPE</span></p>';
    html += '<div class="pd__doctitle"><h1>' + A.t('pass.label') + '</h1>';
    html += '<p class="pd__meta">VF-FRE · FREMANTLE HARBOUR · ' + stamp + '</p></div></div>';

    html += '<div class="pd-pass__box">';
    html += '<div class="pd-pass__head"><span class="pd-pass__label">' + A.t('pass.label') + '</span>';
    html += '<span class="pd-pass__code">' + code + '</span></div>';

    html += '<div class="pd-pass__name">' + escapeHtml(name) + '</div>';

    html += '<div class="pd-pass__row">';
    html += '<div><p class="pd-pass__label-sm">' + A.t('print.docDate') + '</p><p class="pd-pass__value">' + escapeHtml(dateLabel()) + '</p></div>';
    html += '<div><p class="pd-pass__label-sm">' + A.t('print.docTime') + '</p><p class="pd-pass__value">' + escapeHtml((S.slot || '—') + ' AWST') + '</p></div>';
    html += '<div><p class="pd-pass__label-sm">' + A.t('print.docGuests') + '</p><p class="pd-pass__value">' + S.guests + '</p></div>';
    html += '</div>';

    html += '<div class="pd-pass__row" style="grid-template-columns:1fr">';
    html += '<div><p class="pd-pass__label-sm">' + A.t('print.docZone') + '</p>';
    html += '<p class="pd-pass__value">ZONE ' + zone.letter + ' — ' + escapeHtml(zoneData.name) + '</p></div>';
    html += '</div>';

    html += '<p class="pd-pass__label-sm">' + A.t('print.docPreorder') + '</p>';
    html += '<ul class="pd-pass__items">';
    if (!items.length) {
      html += '<li><span>' + A.t('print.docNone') + '</span><span></span></li>';
    } else {
      items.forEach((entry) => {
        html += '<li><span>' + entry.qty + ' × ' + escapeHtml(entry.dish[state.lang].title) + '</span>';
        html += '<span>' + A.price(entry.dish.price * entry.qty) + '</span></li>';
      });
    }
    html += '</ul>';

    html += '<div class="pd-pass__total"><span>' + A.t('print.docTotal') + '</span>';
    html += '<span>' + A.price(totals.total) + '</span></div>';

    // Deterministic barcode from the pass code
    html += '<div class="pd-pass__barcode" aria-hidden="true">';
    let seed = 0;
    for (let i = 0; i < code.length; i++) seed += code.charCodeAt(i) * (i + 7);
    for (let i = 0; i < 56; i++) {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      const w = (seed % 3) + 1;
      html += '<i style="width:' + w + 'pt"></i>';
    }
    html += '</div>';

    html += '<p class="pd-pass__fine">' + A.t('print.docFine') + '</p>';
    html += '</div></div>';
    wrap.innerHTML = html;
    return html;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* ── Events ────────────────────────────────────────────── */
  function bindEvents() {
    const grid = A.$('#calGrid');
    if (grid) {
      grid.addEventListener('click', (e) => {
        const cell = e.target.closest('[data-date]');
        if (!cell) return;
        if (cell.getAttribute('aria-disabled') === 'true') {
          A.toast(state.lang === 'id' ? 'Tanggal itu tidak tersedia.' : 'That date is not available.');
          return;
        }
        selectDate(cell.getAttribute('data-date'));
      });
    }

    const prev = A.$('#calPrev');
    const next = A.$('#calNext');
    if (prev) prev.addEventListener('click', () => shiftMonth(-1));
    if (next) next.addEventListener('click', () => shiftMonth(1));

    const slots = A.$('#slotGrid');
    if (slots) {
      slots.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-slot]');
        if (!btn || btn.disabled) return;
        selectSlot(btn.getAttribute('data-slot'));
      });
    }

    const stepper = A.$('#guestStepper');
    if (stepper) {
      stepper.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-step]');
        if (!btn) return;
        stepGuests(parseInt(btn.getAttribute('data-step'), 10));
      });
    }

    const zoneGrid = A.$('#zoneGrid');
    if (zoneGrid) {
      zoneGrid.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-pick-zone]');
        if (!btn) return;
        selectZone(btn.getAttribute('data-pick-zone'), true);
      });
    }

    const zoneSeg = A.$('#zoneSeg');
    if (zoneSeg) {
      zoneSeg.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-zone-seg]');
        if (!btn) return;
        selectZone(btn.getAttribute('data-zone-seg'), false);
      });
    }

    const lines = A.$('#orderLines');
    if (lines) {
      lines.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-order-step]');
        if (!btn) return;
        const code = btn.getAttribute('data-order-code');
        const delta = parseInt(btn.getAttribute('data-order-step'), 10);
        const current = state.order[code] || 0;
        const nextQty = current + delta;
        if (nextQty <= 0) {
          const dish = VF.DISHES.find((d) => d.code === code);
          A.toast(A.t('toast.removed', { dish: dish[state.lang].title }));
        }
        A.setOrderQty(code, nextQty);
        renderPassIfVisible();
        validate(false);
      });
    }

    const nameInput = A.$('#guestName');
    const notesInput = A.$('#guestNotes');
    if (nameInput) {
      nameInput.value = S.name || '';
      nameInput.addEventListener('input', () => {
        S.name = nameInput.value.slice(0, 64);
        nameInput.classList.remove('is-invalid');
        A.save();
        renderPassIfVisible();
        validate(false);
      });
      nameInput.addEventListener('blur', () => {
        if (!nameInput.value.trim()) nameInput.classList.add('is-invalid');
        else nameInput.classList.remove('is-invalid');
      });
    }
    if (notesInput) {
      notesInput.value = S.notes || '';
      notesInput.addEventListener('input', () => {
        S.notes = notesInput.value.slice(0, 280);
        A.save();
      });
    }

    const wa = A.$('#whatsappBtn');
    if (wa) wa.addEventListener('click', sendWhatsApp);

    const pass = A.$('#passBtn');
    if (pass) {
      pass.addEventListener('click', () => {
        issuePass();
        // Persist the guest name into state so the pass survives a reload
        S.name = (A.$('#guestName') && A.$('#guestName').value.trim()) || S.name;
      });
    }

    const edit = A.$('#editPassBtn');
    if (edit) edit.addEventListener('click', editBooking);

    const printPass = A.$('#printPassBtn');
    if (printPass) {
      printPass.addEventListener('click', () => {
        buildPassDoc();
        setTimeout(() => A.printDoc(A.$('#printPass')), 200);
      });
    }

    window.addEventListener('resize', () => {
      // Language-dependent grid header needs a repaint on breakpoint churn only
      renderWeekHeader();
    });
  }

  /* ── Boot ──────────────────────────────────────────────── */
  A.registerInit(function initBooking() {
    initView();
    clampGuests();

    renderWeekHeader();
    renderCalendar();
    renderSlots();
    renderGuests();
    renderZoneCards();
    renderZoneSeg();
    renderOrder();
    bindEvents();
    validate(true);
    buildPassDoc();
  });

  A.onRender(function onRenderBooking() {
    renderOrder();
    renderGuests();
    renderCalendar();
    renderSlots();
    renderZoneCards();
    renderZoneSeg();
    if (!A.$('#passCard') || A.$('#passCard').hidden === false) renderPassIfVisible();
    validate(false);
    buildPassDoc();
  });
})();
