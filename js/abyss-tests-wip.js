/* WIP only (loaded by abyss/ when html.is-wip): other ways to present the five navigation tests, for Esteban to compare.
   A row of buttons above the block switches between them; ?wip&lecteur=N opens one directly.
   Delete this file and its loader in abyss/index.html once one presentation is chosen. */
(() => {
  'use strict';
  const box = document.querySelector('[data-ab-tests]'); if (!box) return;
  const FR = document.documentElement.lang === 'fr';
  const T = FR ? { play: 'Lancer la vidéo', all: 'Lancer les 5 tests', prev: 'Test précédent', next: 'Test suivant', choose: 'Choisir un test', again: 'Revoir' }
               : { play: 'Play the video', all: 'Play all 5 tests', prev: 'Previous test', next: 'Next test', choose: 'Choose a test', again: 'Watch again' };
  const tests = [...box.querySelectorAll('.ab-test')].map((f, i) => ({
    title: f.querySelector('figcaption b').textContent,
    text: f.querySelector('figcaption span').innerHTML,
    src: f.querySelector('source').getAttribute('src'),
    poster: box.querySelectorAll('.ab-pick img')[i].getAttribute('src'),
  }));

  const css = document.createElement('style');
  css.textContent = `
  .abv-bar { display: flex; flex-wrap: wrap; gap: 8px; margin: 0 0 20px; padding: 12px; border: 1px dashed #f5a524; border-radius: 10px; }
  .abv-bar button { min-height: 44px; padding: 8px 14px; border-radius: 22px; border: 1px solid #f5a52488; background: #0a0a12; color: #ffd08a; font: 500 14px/1.2 inherit; font-family: inherit; cursor: pointer; }
  .abv-bar button[aria-pressed="true"] { background: #f5a524; color: #050505; }
  .abv video { display: block; width: 100%; aspect-ratio: 1280 / 806; object-fit: cover; background: #04101c; }
  .abv-v { position: relative; }
  .abv-play { position: absolute; inset: 0; width: 100%; display: grid; place-items: center; border: 0; background: none; cursor: pointer; }
  .abv-play .yt__play { transition: transform .25s, background .25s; }
  .abv-play:hover .yt__play, .abv-play:focus-visible .yt__play { transform: scale(1.12); background: var(--pc); }
  .abv-v.is-on .abv-play { display: none; }
  .abv-txt { display: flex; flex-direction: column; gap: 6px; padding: 16px 20px 18px; }
  .abv-txt b { font-size: 18px; line-height: 1.35; }
  .abv-txt span { font-size: 15px; line-height: 1.6; color: var(--text-muted); }
  .abv-one { max-width: 860px; overflow: hidden; }
  .abv-round { width: 48px; height: 48px; flex: 0 0 48px; border-radius: 50%; border: 1px solid color-mix(in srgb, var(--pc) 50%, var(--line)); background: color-mix(in srgb, var(--pc) 10%, #070a14); color: var(--pc); font-size: 18px; cursor: pointer; }
  .abv-round:hover, .abv-round:focus-visible { background: var(--pc); color: #050505; }

  .abv-select { position: relative; max-width: 860px; margin: 0 0 12px; }
  .abv-select select { width: 100%; min-height: 54px; padding: 0 52px 0 18px; appearance: none; border: 1px solid color-mix(in srgb, var(--pc) 55%, var(--line)); border-radius: 10px; background: color-mix(in srgb, var(--pc) 10%, #070a14); color: var(--text-strong); font: 500 17px/1.2 inherit; font-family: inherit; cursor: pointer; }
  .abv-select select:hover, .abv-select select:focus-visible { border-color: var(--pc); }
  .abv-select option { background: #0a0a14; color: #fff; }
  .abv-select::after { content: "▾"; position: absolute; right: 20px; top: 50%; transform: translateY(-50%); color: var(--pc); font-size: 20px; pointer-events: none; }

  .abv-track { display: flex; gap: 16px; overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; padding: 2px 0; }
  .abv-track::-webkit-scrollbar { display: none; }
  .abv-card { flex: 0 0 min(86%, 760px); scroll-snap-align: center; overflow: hidden; opacity: .5; transition: opacity .3s; }
  .abv-card.is-cur { opacity: 1; }
  .abv-foot { display: flex; align-items: center; justify-content: center; gap: 14px; margin-top: 14px; }
  .abv-dots { display: flex; }
  .abv-dots button { width: 32px; height: 44px; padding: 0; border: 0; background: none; cursor: pointer; display: grid; place-items: center; }
  .abv-dots i { width: 10px; height: 10px; border-radius: 5px; background: color-mix(in srgb, var(--pc) 35%, transparent); transition: width .25s, background .25s; }
  .abv-dots [aria-current] i { width: 24px; background: var(--pc); }

  .abv-rows { display: flex; flex-direction: column; gap: 10px; max-width: 860px; }
  .abv-row { overflow: hidden; }
  .abv-row > button { display: flex; align-items: center; gap: 14px; width: 100%; padding: 10px 16px 10px 10px; border: 0; background: none; color: var(--text-strong); font: 500 17px/1.3 inherit; font-family: inherit; text-align: left; cursor: pointer; }
  .abv-row > button img { width: 92px; aspect-ratio: 1280 / 806; object-fit: cover; border-radius: 6px; }
  .abv-row > button::after { content: "▸"; margin-left: auto; color: var(--pc); font-size: 18px; transition: transform .25s; }
  .abv-row > button[aria-expanded="true"]::after { transform: rotate(90deg); }
  .abv-row > button[aria-expanded="true"] img { display: none; }
  .abv-row > button[aria-expanded="true"] { padding: 16px; }
  .abv-row > button:hover { background: color-mix(in srgb, var(--pc) 10%, transparent); }
  .abv-row .abv-txt b { display: none; }

  .abv-segs { display: flex; gap: 6px; padding: 6px 12px 0; }
  .abv-segs button { flex: 1 1 0; min-width: 0; min-height: 44px; padding: 0; border: 0; background: none; color: var(--text-muted); font: 500 13px/1.3 inherit; font-family: inherit; text-align: left; cursor: pointer; display: flex; flex-direction: column; justify-content: center; gap: 7px; }
  .abv-segs button > i { display: block; height: 5px; border-radius: 3px; background: color-mix(in srgb, var(--pc) 25%, transparent); overflow: hidden; }
  .abv-segs button > i > i { display: block; height: 100%; width: 0; background: var(--pc); }
  .abv-segs [aria-current], .abv-segs button:hover { color: var(--text-strong); }
  .abv-all { position: absolute; left: 50%; top: calc(50% + 58px); transform: translateX(-50%); padding: 6px 14px; border-radius: 20px; background: #050505cc; color: #fff; font: 500 14px var(--mono); white-space: nowrap; }
  .abv-storyfoot { display: flex; align-items: center; gap: 8px; padding-right: 14px; min-height: 124px; }
  .abv-storyfoot .abv-txt { flex: 1; min-width: 0; }
  @media (max-width: 760px) {
    .abv-segs button span { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
    .abv-txt { padding: 14px 16px 16px; }
    .abv-storyfoot { min-height: 160px; }
  }`;
  document.head.append(css);

  const el = (html) => { const d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstElementChild; };
  const player = (t, label) => `<div class="abv-v"><video playsinline muted preload="none" poster="${t.poster}" src="${t.src}" aria-label="${t.title}"></video><button type="button" class="abv-play" aria-label="${label || T.play}"><span class="yt__play" aria-hidden="true"></span></button></div>`;
  const text = (t) => `<div class="abv-txt"><b>${t.title}</b><span>${t.text}</span></div>`;
  const wire = (w) => {
    const v = w.querySelector('video');
    w.querySelector('.abv-play').addEventListener('click', () => { v.controls = true; v.play().catch(() => {}); });
    v.addEventListener('play', () => w.classList.add('is-on'));
    return v;
  };
  const moved = () => document.dispatchEvent(new CustomEvent('layout:changed'));

  /* 2. a real dropdown above one player */
  const dropdown = (host) => {
    const sel = el(`<div class="abv-select"><select aria-label="${T.choose}">${tests.map((t, i) => `<option value="${i}">${i + 1}. ${t.title}</option>`).join('')}</select></div>`);
    const stage = el('<div class="node abv-one" style="--c:var(--pc)"></div>');
    const show = (i, play) => { stage.innerHTML = player(tests[i]) + text(tests[i]); wire(stage.querySelector('.abv-v')); if (play) stage.querySelector('.abv-play').click(); moved(); };
    sel.firstElementChild.addEventListener('change', (e) => show(+e.target.value, true));
    host.append(sel, stage); show(0);
  };

  /* 3. large cards to swipe, the next one peeks in */
  const carousel = (host) => {
    const track = el(`<div class="abv-track">${tests.map((t) => `<article class="node abv-card" style="--c:var(--pc)">${player(t)}${text(t)}</article>`).join('')}</div>`);
    const foot = el(`<div class="abv-foot"><button type="button" class="abv-round" aria-label="${T.prev}">◂</button><div class="abv-dots">${tests.map((t) => `<button type="button" aria-label="${t.title}"><i></i></button>`).join('')}</div><button type="button" class="abv-round" aria-label="${T.next}">▸</button></div>`);
    host.append(track, foot);
    const cards = [...track.children], dots = [...foot.querySelectorAll('.abv-dots button')], arrows = foot.querySelectorAll('.abv-round');
    cards.forEach((c) => wire(c.querySelector('.abv-v')));
    let cur = -1;
    const mark = (i) => {
      if (i === cur) return; cur = i;
      cards.forEach((c, k) => { c.classList.toggle('is-cur', k === i); if (k !== i) c.querySelector('video').pause(); });
      dots.forEach((d, k) => (k === i ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current')));
    };
    const to = (i) => { i = Math.max(0, Math.min(cards.length - 1, i)); const c = cards[i]; track.scrollTo({ left: c.offsetLeft - track.offsetLeft - (track.clientWidth - c.offsetWidth) / 2, behavior: 'smooth' }); mark(i); lock = Date.now() + 600; };
    let lock = 0;
    track.addEventListener('scroll', () => {
      if (Date.now() < lock) return;
      const end = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4, m = track.scrollLeft + track.clientWidth / 2;
      let best = 0, bd = 1e9;
      cards.forEach((c, k) => { const d = Math.abs(c.offsetLeft - track.offsetLeft + c.offsetWidth / 2 - m); if (d < bd) { bd = d; best = k; } });
      mark(track.scrollLeft < 4 ? 0 : end ? cards.length - 1 : best);
    }, { passive: true });
    dots.forEach((d, i) => d.addEventListener('click', () => to(i)));
    arrows[0].addEventListener('click', () => to(cur - 1)); arrows[1].addEventListener('click', () => to(cur + 1));
    mark(0);
  };

  /* 4. one line per test, unfolds in place (same idea as the older devlog entries) */
  const rows = (host) => {
    const list = el('<div class="abv-rows"></div>'); host.append(list);
    const open = (i, on) => [...list.children].forEach((r, k) => {
      const b = r.firstElementChild, want = k === i && on, body = r.querySelector('.abv-body');
      if ((b.getAttribute('aria-expanded') === 'true') === want) return;
      b.setAttribute('aria-expanded', String(want));
      body.innerHTML = want ? player(tests[k]) + text(tests[k]) : '';
      if (want) wire(body.querySelector('.abv-v'));
    });
    tests.forEach((t, i) => {
      const r = el(`<div class="node abv-row" style="--c:var(--pc)"><button type="button" aria-expanded="false"><img src="${t.poster}" alt=""><span>${t.title}</span></button><div class="abv-body"></div></div>`);
      const b = r.firstElementChild;
      b.addEventListener('click', () => {
        const want = b.getAttribute('aria-expanded') !== 'true', y = b.getBoundingClientRect().top;
        open(i, want); scrollBy({ top: b.getBoundingClientRect().top - y, behavior: 'instant' }); // the line you pressed stays under your finger
        if (want) r.querySelector('.abv-play').click();
        moved();
      });
      list.append(r);
    });
    open(0, true);
  };

  /* 5. one press plays the five tests in a row, with a progress bar per test */
  const chain = (host) => {
    const st = el(`<div class="node abv-one" style="--c:var(--pc)"><div class="abv-segs" role="group" aria-label="${T.choose}">${tests.map((t) => `<button type="button"><i><i></i></i><span>${t.title}</span></button>`).join('')}</div>${player(tests[0], T.all)}<div class="abv-storyfoot">${text(tests[0])}<button type="button" class="abv-round" aria-label="${T.prev}">◂</button><button type="button" class="abv-round" aria-label="${T.next}">▸</button></div></div>`);
    host.append(st);
    const w = st.querySelector('.abv-v'), v = wire(w), segs = [...st.querySelectorAll('.abv-segs button')], bars = segs.map((s) => s.querySelector('i > i'));
    const lab = el(`<span class="abv-all" aria-hidden="true">${T.all}</span>`); w.querySelector('.abv-play').append(lab);
    let cur = 0;
    const go = (i, play) => {
      cur = (i + tests.length) % tests.length;
      const t = tests[cur];
      v.poster = t.poster; v.src = t.src; v.setAttribute('aria-label', t.title);
      st.querySelector('.abv-txt').outerHTML = text(t);
      bars.forEach((b, k) => { b.style.width = k < cur ? '100%' : '0'; });
      segs.forEach((s, k) => (k === cur ? s.setAttribute('aria-current', 'true') : s.removeAttribute('aria-current')));
      if (play) { v.controls = true; v.play().catch(() => {}); }
    };
    v.addEventListener('timeupdate', () => { if (v.duration) bars[cur].style.width = `${(v.currentTime / v.duration) * 100}%`; });
    v.addEventListener('ended', () => {
      if (cur < tests.length - 1) { go(cur + 1, true); return; }
      go(0); bars.forEach((b) => { b.style.width = '100%'; }); v.controls = false; lab.textContent = T.again; w.classList.remove('is-on');
    });
    w.querySelector('.abv-play').addEventListener('click', () => bars.forEach((b, k) => { b.style.width = k < cur ? '100%' : '0'; }));
    segs.forEach((s, i) => s.addEventListener('click', () => go(i, true)));
    const r = st.querySelectorAll('.abv-round');
    r[0].addEventListener('click', () => go(cur - 1, true)); r[1].addEventListener('click', () => go(cur + 1, true));
    go(0);
  };

  const V = [['Vignettes', null], ['Menu déroulant', dropdown], ['Carrousel', carousel], ['Lignes à déplier', rows], ['À la suite', chain]];
  const bar = el(`<div class="abv-bar" role="group" aria-label="Présentation (WIP)">${V.map(([n], i) => `<button type="button">${i + 1}. ${n}</button>`).join('')}</div>`);
  const host = el('<div class="abv"></div>');
  box.before(bar, host);
  const use = (n) => {
    box.querySelectorAll('video').forEach((v) => v.pause());
    host.querySelectorAll('video').forEach((v) => v.pause());
    host.innerHTML = '';
    [...bar.children].forEach((b, i) => b.setAttribute('aria-pressed', String(i === n)));
    box.style.display = n === 0 ? '' : 'none';
    if (V[n][1]) V[n][1](host);
    moved();
  };
  [...bar.children].forEach((b, i) => b.addEventListener('click', () => {
    use(i);
    const u = new URL(location.href); u.searchParams.set('wip', ''); u.searchParams.set('lecteur', i + 1); history.replaceState(history.state, '', u.href.replace('wip=&', 'wip&'));
  }));
  const asked = parseInt(new URLSearchParams(location.search).get('lecteur'), 10);
  use(asked >= 1 && asked <= V.length ? asked - 1 : 0);
})();
