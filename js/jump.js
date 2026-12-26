/* About, "Between design and code" (?wip test): a jump you can tune. The Designer sets a height and a time to the top;
   the system works out Unreal's Jump Z Velocity (2h / t) and Gravity Scale (2h / t² / 980). */
(() => {
  const box = document.querySelector('[data-jump]');
  if (!box || !document.documentElement.classList.contains('is-wip')) return;
  const FR = document.documentElement.lang === 'fr';
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const q = (s) => box.querySelector(s);
  const inH = q('[data-in="h"]'), inT = q('[data-in="t"]'), arc = q('[data-arc]'), hero = q('[data-hero]');
  const feels = [...box.querySelectorAll('[data-feel]')];
  const num = (n, d) => n.toLocaleString(FR ? 'fr-FR' : 'en-US', { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: false });
  const GROUND = 206, SCALE = .55, SPEED = 230, REST = .45; // screen units per cm, run speed, pause between jumps (s)
  let h = 200, t = .36, clock = 0, last = 0, raf = 0, seen = false;
  const half = () => SPEED * t; // half the width of the jump on screen
  const place = (x, y, sx = 1, sy = 1) => hero.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)})`);
  const read = () => {
    h = +inH.value; t = +inT.value;
    q('[data-out="h"]').textContent = num(h, 0) + ' cm';
    q('[data-out="t"]').textContent = num(t, 2) + ' s';
    q('[data-out="v"]').textContent = num(2 * h / t, 0);
    q('[data-out="g"]').textContent = num(2 * h / (t * t) / 980, 2);
    feels.forEach((b) => { const [a, c] = b.dataset.feel.split(',').map(Number); b.setAttribute('aria-pressed', String(a === h && c === t)); });
    const w = half();
    arc.setAttribute('d', `M${200 - w} ${GROUND} Q200 ${GROUND - 2 * h * SCALE} ${200 + w} ${GROUND}`);
    if (calm) place(200, GROUND - h * SCALE); // soft mode: the character waits at the top of the curve
  };
  const frame = (now) => {
    raf = 0;
    if (!seen) return;
    clock += Math.min(.05, (now - last) / 1000); last = now;
    const air = 2 * t, all = air + REST;
    if (clock > all) clock %= all;
    const w = half();
    if (clock < air) {
      const k = clock / t - 1; // -1 take-off, 0 top, 1 landing
      const stretch = Math.abs(k) * .14;
      place(200 + k * w, GROUND - h * SCALE * (1 - k * k), 1 - stretch, 1 + stretch);
    } else {
      const r = (clock - air) / REST;
      if (r < .5) { const s = Math.sin(r * 2 * Math.PI) * .28; place(200 + w, GROUND, 1 + s, 1 - s); } // landing squash
      else { const s = Math.sin((r - .5) * 2 * Math.PI) * .2; place(200 - w, GROUND, 1 + s, 1 - s); } // anticipation
    }
    raf = requestAnimationFrame(frame);
  };
  const run = () => { if (!calm && seen && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  [inH, inT].forEach((i) => i.addEventListener('input', () => { read(); clock = Math.min(clock, 2 * t); }));
  feels.forEach((b) => b.addEventListener('click', () => { [inH.value, inT.value] = b.dataset.feel.split(','); read(); clock = 0; }));
  new IntersectionObserver((es) => { seen = es[es.length - 1].isIntersecting; run(); }).observe(box);
  box.querySelector('details').addEventListener('toggle', () => document.dispatchEvent(new CustomEvent('layout:changed')));
  read();
})();
