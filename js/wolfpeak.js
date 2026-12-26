/* WolfPeak v2 (WIP): small hands-on illustrations of the systems described on the page. Loaded only on wolfpeak/v2/. */
(() => {
  'use strict';
  const FR = document.documentElement.lang === 'fr';
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Action Objects: the Details panel is editable and "Use item" applies its two Modify Stat effects to live bars */
  const panel = document.querySelector('[data-wp-effect]');
  if (panel) {
    panel.classList.add('wpx');
    const f = (k) => panel.querySelector('[data-f="' + k + '"]');
    const g = (k) => panel.querySelector('[data-g="' + k + '"]');
    const st = { stat: 'Health', mode: 'Restore', amount: 25, over: true, dur: 5 };
    const AMOUNTS = [10, 25, 50], DURS = [1, 2, 5];
    const MODE = { Restore: FR ? 'Restore' : 'Restore', Remove: 'Remove' };
    const paint = () => {
      f('stat').textContent = 'Stat.' + st.stat;
      f('mode').textContent = MODE[st.mode] + ' ▾';
      f('amount').textContent = st.amount.toFixed(1);
      f('over').textContent = st.over ? '☑' : '☐';
      f('dur').textContent = st.dur.toFixed(1) + ' s';
      f('dur').parentElement.classList.toggle('is-off', !st.over); // EditCondition = "bOverTime"
    };
    const bump = (el) => { el.classList.remove('is-set'); void el.offsetWidth; el.classList.add('is-set'); };
    const edit = (k, fn) => {
      const el = f(k);
      el.setAttribute('role', 'button'); el.tabIndex = 0;
      el.title = FR ? 'Cliquer pour changer' : 'Click to change';
      const go = () => { if (k === 'dur' && !st.over) return; fn(); paint(); bump(el); };
      el.addEventListener('click', go);
      el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    };
    edit('stat', () => { st.stat = st.stat === 'Health' ? 'Stamina' : 'Health'; });
    edit('mode', () => { st.mode = st.mode === 'Restore' ? 'Remove' : 'Restore'; });
    edit('amount', () => { st.amount = AMOUNTS[(AMOUNTS.indexOf(st.amount) + 1) % AMOUNTS.length]; });
    edit('over', () => { st.over = !st.over; });
    edit('dur', () => { st.dur = DURS[(DURS.indexOf(st.dur) + 1) % DURS.length]; });
    paint();

    // live preview: two stat bars and a "Use" button
    const pv = document.createElement('div');
    pv.className = 'wpx__pv';
    const bar = (key, label) => '<div class="wpx__stat" data-s="' + key + '"><span class="wpx__lbl">' + label + '</span><span class="wpx__bar"><i></i></span><b>0</b></div>';
    pv.innerHTML = '<div class="wpx__head">' + (FR ? 'Aperçu en jeu' : 'In-game preview') + '<span>' + (FR ? 'Cliquez une valeur pour la changer' : 'Click a value to change it') + '</span></div>'
      + bar('Health', FR ? 'Vie' : 'Health') + bar('Stamina', FR ? 'Endurance' : 'Stamina')
      + '<button type="button" class="btn btn--primary wpx__use">' + (FR ? 'Utiliser Forest Tonic ▷' : 'Use Forest Tonic ▷') + '</button>';
    panel.querySelector('figcaption').before(pv);
    const val = { Health: 50, Stamina: 80 };
    const ui = {};
    pv.querySelectorAll('.wpx__stat').forEach((el) => { ui[el.dataset.s] = el; });
    const show = (k) => {
      const el = ui[k], v = Math.round(val[k]);
      el.querySelector('i').style.width = val[k] + '%';
      el.querySelector('b').textContent = v;
    };
    const pop = (k, d) => {
      const t = document.createElement('span');
      t.className = 'wpx__float ' + (d >= 0 ? 'is-up' : 'is-down');
      t.textContent = (d >= 0 ? '+' : '−') + Math.abs(d);
      ui[k].append(t);
      setTimeout(() => t.remove(), 1100);
      ui[k].classList.remove('is-hit'); void ui[k].offsetWidth; ui[k].classList.add('is-hit');
    };
    const apply = (k, d, secs) => {
      if (!secs || calm) { val[k] = Math.max(0, Math.min(100, val[k] + d)); show(k); pop(k, d); return; }
      pop(k, d);
      ui[k].classList.add('is-tick');
      const t0 = performance.now(), from = val[k];
      const step = (now) => {
        const p = Math.min(1, (now - t0) / (secs * 1000));
        val[k] = Math.max(0, Math.min(100, from + d * p)); show(k);
        if (p < 1) requestAnimationFrame(step); else ui[k].classList.remove('is-tick');
      };
      requestAnimationFrame(step);
    };
    pv.querySelector('.wpx__use').addEventListener('click', (e) => {
      const b = e.currentTarget; b.classList.remove('is-press'); void b.offsetWidth; b.classList.add('is-press');
      apply(st.stat, st.mode === 'Restore' ? st.amount : -st.amount, st.over ? st.dur : 0);
      // Index [1]: fixed, Stat.Stamina · Remove · 10 · instant
      setTimeout(() => apply(g('stat').textContent.replace('Stat.', ''), -parseFloat(g('amount').textContent), 0), 120);
    });
    show('Health'); show('Stamina');
  }

  /* 2. Patrol System: a small AI walks each patrol, waits at every point (with random variation), back and forth or in a loop */
  document.querySelectorAll('[data-wp-patrol] svg').forEach((svg, i) => {
    if (calm || !('IntersectionObserver' in window)) return;
    const NS = 'http://www.w3.org/2000/svg';
    const pts = [...svg.querySelectorAll('.wp-patrol__pts circle')].map((c) => [+c.getAttribute('cx'), +c.getAttribute('cy')]);
    const loop = i === 1;
    const order = loop ? [0, 1, 2, 3] : [0, 1, 2, 3, 2, 1];
    const ring = document.createElementNS(NS, 'circle'); ring.setAttribute('class', 'wpp__ring'); ring.setAttribute('r', '5');
    const ai = document.createElementNS(NS, 'circle'); ai.setAttribute('class', 'wpp__ai'); ai.setAttribute('r', '6');
    svg.append(ring, ai);
    const SPEED = 70, WAIT = 0.6, VAR = 0.15; // illustration timing (Wait Time 2.0 s ± 0.5 s, sped up)
    let k = 0, from = pts[0], to = pts[order[1]], t = 0, wait = WAIT, seen = false, last = 0;
    const put = (x, y) => { ai.setAttribute('cx', x); ai.setAttribute('cy', y); };
    put(...from);
    const arrive = (p) => {
      ring.setAttribute('cx', p[0]); ring.setAttribute('cy', p[1]);
      ring.classList.remove('is-on'); void ring.getBoundingClientRect(); ring.classList.add('is-on');
      wait = WAIT + (Math.random() * 2 - 1) * VAR;
    };
    const frame = (now) => {
      if (!seen) { last = 0; return; }
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0; last = now;
      if (wait > 0) wait -= dt;
      else {
        const len = Math.hypot(to[0] - from[0], to[1] - from[1]);
        t += (SPEED * dt) / len;
        if (t >= 1) {
          t = 0; k = (k + 1) % order.length; from = to; to = pts[order[(k + 1) % order.length]];
          put(...from); arrive(from);
        } else put(from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t);
      }
      requestAnimationFrame(frame);
    };
    new IntersectionObserver(([e]) => { const was = seen; seen = e.isIntersecting; if (seen && !was) requestAnimationFrame(frame); }).observe(svg);
  });
})();

/* "Problem → outcome" test (?wip only): sections 01-04 move, whole, inside one line each. Their ids go to the lines,
   so the section bar and every link keep working (js/tdd.js opens a folded line when a link points at it). */
(() => {
  const box = document.querySelector('[data-wp-cases]');
  if (!box || !document.documentElement.classList.contains('is-wip')) return;
  box.querySelectorAll('[data-case]').forEach((row) => {
    const sec = document.getElementById(row.dataset.case);
    const body = row.querySelector('.wp-case');
    if (!sec || !body) return;
    [...sec.children].forEach((el) => { if (!el.matches('.stitle')) body.appendChild(el); });
    sec.remove();
    row.id = row.dataset.case;
    row.addEventListener('toggle', () => document.dispatchEvent(new CustomEvent('layout:changed')));
  });
  document.dispatchEvent(new CustomEvent('layout:changed'));
})();
