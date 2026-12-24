/* Project Abyss TDD page: the document bar sticks under the site menu, lights up the section being read
   and fills a progress line; following a link to a folded section opens it, other details stay as the reader left them. */
(() => {
  const bar = document.querySelector('[data-tdd-nav]');
  if (!bar) return;
  const nav = document.querySelector('.nav');
  const links = [...bar.querySelectorAll('a[href^="#"]')].filter((a) => !a.hidden); // hidden = WIP section, not on the page for visitors
  const secs = links.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  const root = document.documentElement;
  let ticking = false;
  const update = () => {
    ticking = false;
    const top = nav ? nav.getBoundingClientRect().height : 0;
    root.style.setProperty('--tdd-top', top + 'px');
    const line = top + bar.offsetHeight + 24;
    let cur = 0;
    secs.forEach((s, i) => { const at = s.matches('section > h2 + details') ? s.parentNode : s; if (at.getBoundingClientRect().top <= line + 60) cur = i; }); // first folded line: count from its section title
    // the last section is short: the page ends before its title reaches the line, so light it once it is fully on screen
    const lastSec = secs[secs.length - 1].getBoundingClientRect();
    const folded = secs[secs.length - 1].matches('details:not([open])'); // folded lines sit together: no early light for the last one
    if (!folded && lastSec.top < innerHeight && (lastSec.bottom <= innerHeight || scrollY + innerHeight >= root.scrollHeight - 4)) cur = secs.length - 1;
    links.forEach((a, i) => {
      const on = i === cur;
      if (on !== a.classList.contains('is-active')) {
        a.classList.toggle('is-active', on);
        if (on) { a.setAttribute('aria-current', 'true'); const r = a.offsetLeft - (a.parentNode.clientWidth - a.offsetWidth) / 2; a.parentNode.scrollTo({ left: r, behavior: 'smooth' }); }
        else a.removeAttribute('aria-current');
      }
    });
    const first = secs[0].getBoundingClientRect().top + scrollY - line;
    const end = document.querySelector('.contact');
    const last = (end ? end.getBoundingClientRect().top + scrollY : document.body.scrollHeight) - innerHeight;
    const p = Math.min(1, Math.max(0, (scrollY - first) / Math.max(1, last - first)));
    bar.style.setProperty('--p', p.toFixed(3));
  };
  // when the bar is wider than the screen (phones), fade its right edge while more sections are hidden there
  const inner = bar.querySelector('.tdd-nav__inner');
  const edge = () => { if (inner) inner.classList.toggle('is-more', inner.scrollLeft + inner.clientWidth < inner.scrollWidth - 4); };
  if (inner) { inner.addEventListener('scroll', edge, { passive: true }); addEventListener('resize', edge); edge(); }
  const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', req);
  document.addEventListener('toggle', req, true);
  // a link (or the address bar) pointing at a folded section unfolds it
  const unfold = (hash) => { const d = hash.length > 1 && document.getElementById(hash.slice(1)); if (d && d.tagName === 'DETAILS') d.open = true; };
  document.addEventListener('click', (e) => { const a = e.target.closest && e.target.closest('a[href^="#"]'); if (a) unfold(a.getAttribute('href')); });
  addEventListener('hashchange', () => unfold(location.hash));
  update();
  unfold(location.hash);
})();
