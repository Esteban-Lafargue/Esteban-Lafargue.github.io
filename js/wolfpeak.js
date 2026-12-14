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
})();
