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
  const T = FRL ? { tasks: 'tâches terminées', plan: 'du plan', all: 'tous les jalons', done: 'Terminé', last: 'dernière mise à jour', isDone: ' (terminée)', learned: "Ce que j'ai appris", fresh: 'Nouveau', play: 'Lancer la vidéo' }
                : { tasks: 'tasks done', plan: 'of the plan', all: 'all milestones', done: 'Done', last: 'last update', isDone: ' (done)', learned: 'What I learned', fresh: 'New', play: 'Play the video' };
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
      const isWip = () => { try { return document.documentElement.classList.contains('is-wip') || sessionStorage.getItem('wip') === '1'; } catch (err) { return false; } };
      const isFresh = (d) => (Date.now() - new Date(d + 'T12:00:00')) / 864e5 < 14;
      log.innerHTML = (data.devlog || []).map((e0, i) => { const e = FRL && e0.fr ? { ...e0, ...e0.fr } : e0; return `
        <article class="node entry reveal is-live" style="--c:var(--pc, var(--ac))">
          <div class="node__head"><span class="node__icon" aria-hidden="true">✎</span><span class="entry__title">${esc(e.title)}</span>${i === 0 && isFresh(e.date) ? `<span class="entry__new">${T.fresh}</span>` : ''}<span class="meta">${fmt(e.date)}</span></div>
          <div class="node__body">
            ${(e.tags || []).length ? `<div class="card__tags">${e.tags.map((t) => `<span class="chip">${esc(t)}</span>`).join('')}</div>` : ''}
            ${(e.text || []).map((p) => `<p>${md(p)}</p>`).join('')}
            ${e.link && (!e.link.wip || isWip()) ? `<p class="entry__link"${e.link.wip ? ' data-wip' : ''}><a class="btn btn--ghost" href="${esc(e.link.href)}">${esc(e.link.label)} ▷</a></p>` : ''}
            ${(e.learned || []).length ? `<aside class="entry__learned"><p class="entry__learned-title"><span aria-hidden="true">💡</span> ${T.learned}</p><ul>${e.learned.map((l) => `<li>${md(l)}</li>`).join('')}</ul></aside>` : ''}
            ${e.video ? `<div class="reel__wrap entry__reel"><video class="entry__media" preload="none" playsinline ${e.poster ? `poster="${base}${esc(e.poster)}"` : ''}><source src="${base}${esc(e.video)}" type="video/mp4"></video><button type="button" class="reel__play"><span class="yt__play" aria-hidden="true"></span><span class="reel__label">${T.play}</span></button></div>` : ''}
            ${(e.images || []).map((i) => `<figure class="entry__fig"><img src="${base}${esc(i.src)}" alt="${esc(i.alt || '')}" loading="lazy"><figcaption>${esc(i.caption || '')}</figcaption></figure>`).join('')}
          </div>
        </article>`; }).join('');
    }
    // devlog videos: a big play button over the poster, like the demo reel (main.js §8); controls come back once it plays
    if (log) log.querySelectorAll('.entry__reel').forEach((wrap) => {
      const v = wrap.querySelector('video'), b = wrap.querySelector('.reel__play');
      b.addEventListener('click', () => { v.controls = true; v.play(); });
      v.addEventListener('play', () => wrap.classList.add('is-playing'));
    });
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
