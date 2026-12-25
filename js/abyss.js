/* Project Abyss devlog: renders the roadmap and the entries from data/abyss.json */
(() => {
  'use strict';
  const road = document.querySelector('[data-abyss-roadmap]');
  const log = document.querySelector('[data-abyss-devlog]');
  if (!road && !log) return;
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  /* **key words** in devlog text become highlights (escaped first, so no HTML can slip in) */
  const md = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong class="hl">$1</strong>');
  const FRL = document.documentElement.lang === 'fr';
  const T = FRL ? { tasks: 'tâches terminées', plan: 'du plan', all: 'tous les jalons', done: 'Terminé', last: 'dernière mise à jour', isDone: ' (terminée)', learned: "Ce que j'ai appris", fresh: 'Nouveau', play: 'Lancer la vidéo', older: (n) => (n > 1 ? `Afficher les ${n} entrées plus anciennes` : "Afficher l'entrée plus ancienne") }
                : { tasks: 'tasks done', plan: 'of the plan', all: 'all milestones', done: 'Done', last: 'last update', isDone: ' (done)', learned: 'What I learned', fresh: 'New', play: 'Play the video', older: (n) => (n > 1 ? `Show ${n} older entries` : 'Show 1 older entry') };
  const fmt = (d) => new Date(d + 'T12:00:00').toLocaleDateString(FRL ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

  const base = (road || log).dataset.base || (road && road.dataset.base) || '../';
  fetch(base + 'data/abyss.json').then((r) => r.json()).then((data) => {
    const MN = (m) => (FRL && data.milestone_names_fr && data.milestone_names_fr[m.id]) || m.name;
    const ms = data.milestones || [];
    const all = ms.flatMap((m) => m.tasks);
    const done = all.filter((t) => t.done).length;
    if (road) {
      const pct = all.length ? Math.round((done / all.length) * 100) : 0;
      const current = ms.find((m) => m.tasks.some((t) => !t.done));
      road.innerHTML = `
        <div class="road__sum">
          <div><b>${done} / ${all.length}</b><span>${T.tasks}</span></div>
          <div><b>${pct}%</b><span>${T.plan}</span></div>
          <div><b>${current ? esc(current.id) : T.done}</b><span>${current ? esc(MN(current)) : T.all}</span></div>
          <div><b>${data.synced ? fmt(data.synced) : '—'}</b><span>${T.last}</span></div>
        </div>
        <ol class="road__list">${ms.map((m) => {
          const d = m.tasks.filter((t) => t.done).length, n = m.tasks.length;
          const state = d === n ? 'done' : (m === current ? 'now' : 'next');
          return `<li class="road__m road__m--${state}">
            <details>
              <summary><span class="road__id">${esc(m.id)}</span><span class="road__name">${esc(MN(m))}</span>
                <span class="road__bar" aria-hidden="true"><i style="width:${n ? (d / n) * 100 : 0}%"></i></span>
                <span class="road__n">${d}/${n}</span></summary>
              <ul>${m.tasks.map((t) => `<li class="${t.done ? 'is-done' : ''}"><span aria-hidden="true">${t.done ? '☑' : '☐'}</span> ${esc(t.id)} · ${esc(t.title)}<span class="sr-only">${t.done ? T.isDone : ''}</span></li>`).join('')}</ul>
            </details>
          </li>`;
        }).join('')}</ol>`;
    }
    if (log) {
      // the newest entry wears a small "New" badge for 14 days after its date
      // a link marked "wip" (unfinished page) only shows in WIP mode (?wip), like [data-wip][hidden] elements
      const isWip = () => { const q = new URLSearchParams(location.search); if (q.has('wip')) return q.get('wip') !== '0'; try { return document.documentElement.classList.contains('is-wip') || sessionStorage.getItem('wip') === '1'; } catch (err) { return false; } };
      const isFresh = (d) => (Date.now() - new Date(d + 'T12:00:00')) / 864e5 < 14;
      // foldable devlog: the newest entry stays open, older ones fold to one line, and past SHOWN entries a button brings the rest
      const SHOWN = 5;
      const list = data.devlog || [];
      // teaser of a folded entry: the first sentence of its text, without the ** marks
      const teaser = (e) => { const p = String((e.text || [])[0] || '').replace(/\*\*/g, ''); return (p.match(/^.*?[.!?…](?=\s|$)/) || [p])[0]; };
      log.innerHTML = list.map((e0, i) => {
        const e = FRL && e0.fr ? { ...e0, ...e0.fr } : e0;
        const title = `<span class="entry__title">${esc(e.title)}</span>`;
        const text = `
            ${(e.tags || []).length ? `<div class="card__tags">${e.tags.map((t) => `<span class="chip">${esc(t)}</span>`).join('')}</div>` : ''}
            ${(e.text || []).map((p) => `<p>${md(p)}</p>`).join('')}
            ${e.link && (!e.link.wip || isWip()) ? `<p class="entry__link"${e.link.wip ? ' data-wip' : ''}><a class="btn btn--ghost" href="${esc(e.link.href)}">${esc(e.link.label)} ▷</a></p>` : ''}
            ${(e.learned || []).length ? `<aside class="entry__learned"><p class="entry__learned-title"><span aria-hidden="true">💡</span> ${T.learned}</p><ul>${e.learned.map((l) => `<li>${md(l)}</li>`).join('')}</ul></aside>` : ''}`;
        const media = `
            ${e.video ? `<div class="reel__wrap entry__reel"><video class="entry__media" preload="none" playsinline ${e.poster ? `poster="${base}${esc(e.poster)}"` : ''}><source src="${base}${esc(e.video)}" type="video/mp4"></video><button type="button" class="reel__play"><span class="yt__play" aria-hidden="true"></span><span class="reel__label">${T.play}</span></button></div>` : ''}
            ${(e.images || []).map((i) => `<figure class="entry__fig"><img src="${base}${esc(i.src)}" alt="${esc(i.alt || '')}" loading="lazy"><figcaption>${esc(i.caption || '')}</figcaption></figure>`).join('')}`;
        if (i > 0) {
          const thumb = e.poster || ((e.images || [])[0] || {}).src;
          return `
        <article class="node entry entry--fold reveal is-live" style="--c:var(--pc, var(--ac))"${i >= SHOWN ? ' hidden' : ''}>
          <details>
            <summary class="node__head">
              <span class="entry__thumb" aria-hidden="true">${thumb ? `<img src="${base}${esc(thumb)}" alt="" loading="lazy">` : '✎'}</span>
              <span class="entry__sum">${title}<span class="entry__teaser">${esc(teaser(e))}</span></span>
              <span class="meta">${fmt(e.date)}</span><span class="entry__chev" aria-hidden="true"></span>
            </summary>
            <div class="node__body">${text}<template>${media}</template></div>
          </details>
        </article>`;
        }
        return `
        <article class="node entry reveal is-live" style="--c:var(--pc, var(--ac))">
          <div class="node__head"><span class="node__icon" aria-hidden="true">✎</span>${title}${i === 0 && isFresh(e.date) ? `<span class="entry__new">${T.fresh}</span>` : ''}<span class="meta">${fmt(e.date)}</span></div>
          <div class="node__body">${text}${media}
          </div>
        </article>`; }).join('');
      if (list.length > SHOWN) log.insertAdjacentHTML('beforeend', `<button type="button" class="btn btn--ghost devlog__more">${T.older(list.length - SHOWN)}</button>`);
    }
    // devlog videos: a big play button over the poster, like the demo reel (main.js §8); controls come back once it plays
    const wireReels = (root) => root.querySelectorAll('.entry__reel').forEach((wrap) => {
      const v = wrap.querySelector('video'), b = wrap.querySelector('.reel__play');
      b.addEventListener('click', () => { v.controls = true; v.play(); });
      v.addEventListener('play', () => wrap.classList.add('is-playing'));
    });
    if (log) wireReels(log);
    // folded entries: native <details> (keyboard, find in page), height animated here; the media only exists after the first opening
    if (log) {
      const relayout = () => document.dispatchEvent(new CustomEvent('layout:changed'));
      const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      // opening an entry: a soft band of the project's pink light sinks down through the card, once (WIP, like the fold itself)
      const glow = (card) => {
        if (!card.animate) return;
        const box = document.createElement('span'), g = document.createElement('span');
        box.className = 'entry__glowbox'; box.setAttribute('aria-hidden', 'true'); g.className = 'entry__glow';
        box.appendChild(g); card.appendChild(box);
        // the light sinks through the part of the card you can see (an opened entry is often taller than the screen)
        const H = card.offsetHeight, top = card.getBoundingClientRect().top, end = Math.max(160, Math.min(H, innerHeight - top)), gh = Math.min(220, end * 0.5);
        g.style.height = gh + 'px';
        const a = calm
          ? g.animate({ opacity: [0, .55, 0] }, { duration: 700, easing: 'ease-out' })
          : g.animate({ transform: [`translateY(${-gh * 0.4}px)`, `translateY(${end - gh * 0.3}px)`], opacity: [0, 1, 1, 0], offset: [0, .12, .75, 1] }, { duration: 750 + Math.min(350, end * 0.4), easing: 'cubic-bezier(.35, .05, .35, 1)' });
        a.onfinish = () => box.remove();
      };
      log.querySelectorAll('.entry--fold').forEach((card) => {
        const box = card.querySelector('details'), body = box.querySelector('.node__body');
        let anim = null;
        const fill = () => {
          const t = body.querySelector('template');
          if (t) { t.replaceWith(t.content); wireReels(body); }
        };
        const show = (open) => { card.classList.toggle('is-open', open); if (open) { fill(); box.open = true; } };
        box.querySelector('summary').addEventListener('click', (ev) => {
          ev.preventDefault();
          const open = !card.classList.contains('is-open'), from = card.offsetHeight;
          if (anim) anim.cancel();
          if (!open) body.querySelectorAll('video').forEach((v) => v.pause());
          show(open);
          if (open && document.documentElement.classList.contains('is-wip')) glow(card); // WIP only, to be validated
          if (!open) box.open = false;
          const to = card.offsetHeight;
          if (calm || !card.animate) { relayout(); return; }
          if (!open) box.open = true; // keep the text visible while the card shrinks
          const a = anim = card.animate({ height: [from + 'px', to + 'px'] }, { duration: open ? 420 : 300, easing: 'cubic-bezier(.2, .8, .25, 1)' });
          a.onfinish = () => { anim = null; if (!open) box.open = false; relayout(); };
        });
        // opened by the browser itself (find in page)
        box.addEventListener('toggle', () => { if (box.open && !anim && !card.classList.contains('is-open')) { show(true); relayout(); } });
      });
      const more = log.querySelector('.devlog__more');
      if (more) more.addEventListener('click', () => {
        const rest = [...log.querySelectorAll('.entry[hidden]')];
        rest.forEach((el) => { el.hidden = false; });
        more.remove();
        rest[0].querySelector('summary').focus({ preventScroll: true });
        relayout();
      });
    }
    // juice: when an entry comes on screen, a band of the project colour sweeps across its title once,
    // then pulls back and leaves a thin underline
    if (log && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver((es) => es.forEach((en) => {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        en.target.classList.add('is-swept');
      }), { rootMargin: '0px 0px -15% 0px', threshold: 0 });
      log.querySelectorAll('.entry').forEach((el) => io.observe(el));
    } else if (log) log.querySelectorAll('.entry').forEach((el) => el.classList.add('is-swept'));
    document.dispatchEvent(new CustomEvent('layout:changed'));
  }).catch(() => {});
})();
