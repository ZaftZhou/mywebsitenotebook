import { PROJECTS, ARCHIVE, EXPERIENCE } from './projects.js';

const $ = selector => document.querySelector(selector);
const icon = name => `<svg class="icon" aria-hidden="true"><use href="#${name}"/></svg>`;
const menu = $('.menu');
const nav = $('#nav');
function toggleMenu(open) {
  menu.setAttribute('aria-expanded', open);
  nav.classList.toggle('open', open);
}
menu.addEventListener('click', () => toggleMenu(!nav.classList.contains('open')));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) toggleMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('.mast')) toggleMenu(false);
});

// The two mobile products use their actual interface screens as the cover artwork.
function cover(project) {
  if (project.title === 'LILT') {
    return `<span class="project-art lilt">
      <span class="art-title">LILT<span>Finnish learning app</span></span>
      <span class="phone"><img src="/studio/a/lilt-home.webp" alt=""></span>
      <svg class="twinkle" viewBox="0 0 100 80" aria-hidden="true"><path d="M37 3Q40 35 71 38Q40 43 37 74Q33 41 2 38Q34 34 37 3M81 44Q84 58 98 62Q83 64 81 79Q78 64 65 62Q79 58 81 44"/></svg>
    </span>`;
  }
  if (project.title === 'Baolu Route') {
    return `<span class="project-art baolu">
      <svg class="route" viewBox="0 0 600 390" aria-hidden="true">
        <path d="M-20 290Q35 240 102 303T245 294T370 245T600 181"/>
        <circle cx="102" cy="303" r="9"/><circle cx="245" cy="294" r="9"/>
      </svg>
      <span class="art-title">Baolu Route<span>Delivery mapping tool</span></span>
      <span class="map"><img src="/studio/a/baolu-map.webp" alt=""></span>
    </span>`;
  }
  return `<span class="project-art"><img loading="lazy" src="${project.img}" alt=""></span>`;
}

const all = [...PROJECTS, ...ARCHIVE];
$('.projects').innerHTML = PROJECTS.map((p, i) => `
  <button class="project-card" data-project="${i}" aria-label="View ${p.title} case study">
    ${cover(p)}
    <span class="project-label"><b>${p.title}</b><small>${p.cat} · ${p.year}</small></span>
  </button>`).join('');

const categories = ['All', 'App', 'Web', 'Unity', '3D', 'Tools'];
const matches = (p, category) => category === 'All' || p.cat.split(' · ').includes(category);
$('.filters').innerHTML = categories.map(cat => `
  <button aria-pressed="${cat === 'All'}" data-cat="${cat}">${cat}<small>${all.filter(p => matches(p, cat)).length}</small></button>`).join('');
$('.rows').innerHTML = all.map((p, i) => `
  <button class="row" data-project="${i}">
    <strong>${p.title}</strong><span>${p.cat}</span><span>${p.year}</span>${icon('plus')}
  </button>`).join('');
$('.filters').addEventListener('click', event => {
  const filter = event.target.closest('button');
  if (!filter) return;
  for (const button of $('.filters').children) button.setAttribute('aria-pressed', button === filter);
  for (const row of $('.rows').children) row.hidden = !matches(all[row.dataset.project], filter.dataset.cat);
});
const views = $('.switch').children;
function showView(selected) {
  for (const button of views) {
    button.setAttribute('aria-pressed', selected === button);
    document.getElementById(button.getAttribute('aria-controls')).hidden = selected !== button;
  }
  $('#work-title').textContent = selected === views[0] ? 'Selected work' : 'Project index';
}
for (const button of views) button.addEventListener('click', () => showView(button));
$('#all-work').addEventListener('click', () => {
  showView(views[1]);
  $('.filters button').click();
  views[1].focus({preventScroll: true});
  $('#work').scrollIntoView();
});

$('#roles').innerHTML = EXPERIENCE.map(([dates, , title, org, description]) => `
  <article><time>${dates}</time><h4>${title}</h4><p>${org}</p><p>${description}</p></article>`).join('');
for (const frame of document.querySelectorAll('button.hobby-frame')) {
  frame.addEventListener('click', () => frame.setAttribute('aria-pressed', frame.getAttribute('aria-pressed') !== 'true'));
}

// Local portfolio data only. Linked exhibits stay accessible alongside the screenshots.
const dialog = $('#project');
function linkTo(url, label) {
  return `<a class="pill solid" href="${url}" ${url.startsWith('http') ? 'target="_blank" rel="noreferrer"' : ''}>${label}</a>`;
}
function figure([src, caption, layout, url]) {
  const image = `<img src="${src}" loading="lazy" alt="${caption}">`;
  return `<figure class="${layout === 'phone' ? 'phone-shot' : layout}">
    ${url ? `<a href="${url}" target="_blank" rel="noreferrer">${image}<span>Open ${new URL(url).hostname}</span></a>` : image}
    <figcaption>${caption}</figcaption>
  </figure>`;
}
function openProject(p) {
  const gallery = p.gallery || p.thumbs.map(src => [src, '', 'full']);
  $('#project-type').textContent = p.cat + ' · ' + p.year;
  $('.detail').innerHTML = `
    <h2 id="project-title">${p.title}</h2>
    <p class="lead">${p.strap || p.note}</p>
    ${p.link?.[1] ? linkTo(p.link[1], p.link[0]) : ''}
    ${p.img ? `
      <div class="case-cover" style="--soft:${p.soft}">${figure([p.img, p.coverCap || p.title, 'full', p.coverLink])}</div>
      <dl><div><dt>Role</dt><dd>${p.role}</dd></div><div><dt>Tools</dt><dd>${p.stack}</dd></div></dl>
      <p>${p.context}</p>
      <ul>${p.stats.map(([value, name]) => `<li><strong>${value}</strong>${name}</li>`).join('')}</ul>` : ''}
    <div class="screens" style="--columns:${p.cols || 2}">${gallery.map(figure).join('')}</div>
  `;
  dialog.showModal();
  dialog.scrollTop = 0;
}
$('#work').addEventListener('click', event => {
  const trigger = event.target.closest('[data-project]');
  if (trigger) openProject(all[trigger.dataset.project]);
});
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});
