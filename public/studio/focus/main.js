import {PROJECTS as cases, ARCHIVE, EXPERIENCE} from '../projects.js';

const intro = document.documentElement.dataset.intro;
const studio = intro === 'studio';
const examples = intro === 'cases' ? await import('./cases.js') : null;
const openingModule = intro === 'lake' ? await import('./lake.js') :
  intro === 'optic' ? await import('./optic.js') : null;
const journal = (openingModule || intro === 'journal') ? await import('./journal.js') : null;
const museum = (journal || intro === 'museum') ? await import('./museum.js') : null;
const after = (museum || intro === 'after') ? await import('./after.js') : null;
const lensMode = !!after || studio || !!examples || intro === 'lens';
const lensModule = lensMode ? await import('./lens.js') : null;

// Artwork is an extra slide. Keep each original cover, caption and destination together.
const artwork = [
  ['voice', 'A voice in violet glass'],
  ['route', 'The last turn before the door'],
  ['avatar', 'An identity in layers'],
  ['scan', 'From bronze to wireframe'],
  ['panorama', 'A gallery inside a sphere']
];
function studioCover(project, i) {
  const [file, name] = artwork[i];
  return {
    img: '/studio/focus/art/' + file + '.webp',
    coverCap: 'Concept art · ' + name,
    coverLink: undefined,
    gallery: [[project.img, project.coverCap || project.title + ' overview', 'cover', project.coverLink], ...project.gallery]
  };
}
if (studio) document.documentElement.classList.add('art-edition');
const PROJECTS = cases.map((project,i) => ({
  ...project,
  ...(studio ? studioCover(project, i) : {}),
  deep: ['#11101f','#063c2f','#071824','#1a1410','#1c0f0e'][i],
  acc: ['#7256f5','#087054','#2f7fb8','#af4f39','#b23729'][i],
}));
const TOTAL = PROJECTS.length + ARCHIVE.length;
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
let RM = motionPreference.matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (x) => 1 - Math.pow(1 - x, 3);
const inOut = (x) => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const $ = (s, r = document) => r.querySelector(s);
const ARROW = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 7h10v10"/><path d="M7 17 17 7"/></svg>';
const pad = (n) => String(n).padStart(2, '0');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

/* ---- render ---- */
const track = $('#track');
const titleWords = (t) => t.split(' ').map((w, k) => `<span class="wm"><b style="--k:${k}">${esc(w)}</b></span>`).join(' ');
// every spread is generated from project data: cover + up to four gallery images, three stats, theme colours
const hostOf = (u) => { try { const x = new URL(u); const host = x.hostname.replace(/^www\./, ''); const m = x.pathname.match(/\/projects\/([^/]+)/); return m ? `${host}/${m[1]}` : host; } catch (e) { return 'link'; } };
const capHTML = (n, cap, link) => `<span>${pad(n)}</span><em>${esc(cap)}</em>${link ? `<a href="${link}" target="_blank" rel="noreferrer">${hostOf(link)} ↗</a>` : ''}`;
const slidesOf = (p) => [[p.img, p.coverCap || `${p.title} cover`, 'cover', p.coverLink], ...p.gallery.slice(0, studio ? 5 : 4)];
track.innerHTML = PROJECTS.map((p, i) => {
  const slides = slidesOf(p);
  return `
  <article class="panel" style="--pbg:${p.deep};--acc:${p.acc};--soft:${p.soft}" aria-label="${esc(p.title)}">
    <div class="pn-copy">
      <p class="pn-kick"><span>${pad(i + 1)}</span>${p.cat} · ${p.year}</p>
      <h3>${titleWords(p.title)}</h3>
      <p class="pn-strap">${esc(p.strap)}</p>
      <ul class="pn-stats">${p.stats.map(([v, l], k) => `<li style="--k:${k}"><b data-count="${esc(v)}">${esc(v)}</b><small>${esc(l)}</small></li>`).join('')}</ul>
      <dl class="pn-meta"><div><dt>Role</dt><dd>${esc(p.role)}</dd></div><div><dt>Stack</dt><dd>${esc(p.stack)}</dd></div></dl>
      <div class="pn-ctas"><button type="button" class="cta cta-solid" data-open="${i}">View case study ${ARROW}</button>${p.link ? `<a class="cta" href="${p.link[1]}" target="_blank" rel="noreferrer">${esc(p.link[0])} ${ARROW}</a>` : ''}</div>
    </div>
    <div class="pn-viewer" style="--n:${slides.length}">
      <button type="button" class="vw-frame" data-open="${i}" aria-label="Open ${esc(p.title)} case study">${slides.map(([src, cap, , link], k) => `<img src="${src}" alt="${esc(cap)}"${link ? ` data-link="${link}"` : ''}${k ? ' loading="lazy"' : ''} class="${k ? '' : 'is-cur'}${p.fit === 'cover' && !k ? ' is-cover' : ''}">`).join('')}<span class="vw-n">01 / ${pad(slides.length)}</span></button>
      <p class="vw-cap">${capHTML(1, slides[0][1], slides[0][3])}</p>
      <div class="vw-thumbs" role="group" aria-label="${esc(p.title)} images">${slides.map(([src, cap], k) => `<button type="button" data-slide="${k}" aria-current="${k === 0}" aria-label="Show image ${k + 1}: ${esc(cap)}"><img src="${src}" alt="" loading="lazy"><i></i></button>`).join('')}</div>
    </div>
  </article>`;
}).join('') + `
  <article class="panel panel-end" style="--pbg:#0d1016;--acc:#9b7cff" aria-label="All projects">
    <div class="pn-copy">
      <p class="pn-kick"><span>All</span>Archive</p>
      <h3>All projects</h3>
      <p class="pn-strap">Apps, web, Unity, 3D and small tools. Everything I’ve built, in one filterable index.</p>
      <div class="pn-ctas"><button type="button" class="cta cta-solid" id="openIndex">Open the index ${ARROW}</button></div>
    </div>
    <div class="end-box">
      <div class="end-count">${TOTAL}</div>
      <ul>${[...PROJECTS, ...ARCHIVE].map((p) => `<li>${esc(p.title)}</li>`).join('')}</ul>
    </div>
  </article>`;
const panels = [...track.children];

const index = $('#index');
const CATS = ['All', 'App', 'Web', 'Unity', '3D', 'Tools'];
const ALL = [
  ...PROJECTS.map((p, i) => ({ ...p, open: i })),
  ...ARCHIVE,
];
index.innerHTML = `
  <div class="ix-filters" role="group" aria-label="Filter projects">${CATS.map((c, i) => `<button type="button" data-cat="${c}" aria-pressed="${i === 0}">${c}<span>${c === 'All' ? ALL.length : ALL.filter((p) => p.cat.split(" · ").includes(c)).length}</span></button>`).join('')}</div>
  <div class="ix-list">${ALL.map((p, i) => p.open !== undefined
    ? `<button type="button" class="ix-row" data-cat="${p.cat}" data-open="${p.open}"><span>${pad(i + 1)}</span><strong>${esc(p.title)}</strong><small>${p.cat} · ${p.year}</small><small class="ix-tag">Case study</small>${ARROW}</button>`
    : `<div class="ix-item" data-cat="${p.cat}"><button type="button" class="ix-row" aria-expanded="false"${p.thumbs.length ? ` data-thumb="${p.thumbs[0]}"` : ''}><span>${pad(i + 1)}</span><strong>${esc(p.title)}</strong><small>${p.cat} · ${p.year}</small><small>${p.thumbs.length ? p.thumbs.length + ' images' : esc(p.link[0])}</small><svg class="ix-plus" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14"/><path d="M5 12h14"/></svg></button>
      <div class="ix-more" hidden><p>${esc(p.note)}</p>${p.thumbs.length ? `<div class="ix-thumbs">${p.thumbs.map((t) => `<img src="${t}" alt="${esc(p.title)} screenshot" loading="lazy">`).join('')}</div>` : ''}${p.link[1] ? `<a href="${p.link[1]}"${p.link[1].startsWith('http') ? ' target="_blank" rel="noreferrer"' : ''}>${esc(p.link[0])} ↗</a>` : `<span class="ix-link">${esc(p.link[0])}</span>`}</div></div>`).join('')}</div>`;
index.addEventListener('click', (e) => {
  const f = e.target.closest('[data-cat]');
  if (f && f.closest('.ix-filters')) {
    const cat = f.dataset.cat;
    index.querySelectorAll('.ix-filters button').forEach((b) => b.setAttribute('aria-pressed', String(b === f)));
    index.querySelectorAll('.ix-list > [data-cat]').forEach((r) => { r.hidden = cat !== 'All' && !r.dataset.cat.split(" · ").includes(cat); });
    return;
  }
  if (e.target.closest('.ix-more')) return;
  const t = e.target.closest('.ix-item > .ix-row');
  if (t) {
    const open = t.getAttribute('aria-expanded') !== 'true';
    t.setAttribute('aria-expanded', String(open));
    t.nextElementSibling.hidden = !open;
  }
});

$('#expList').innerHTML = EXPERIENCE.map(([period, , role, org, note]) => `
  <article><time>${period}</time><div><h3>${esc(role)}</h3><p>${esc(org)}</p><span>${esc(note)}</span></div></article>`).join('');
const expItems = [...$('#expList').children];

const mf = $('#mfText');
const KEYS = ['complexity,', 'ideas', 'systems'];
const words = mf.textContent.trim().split(/\s+/);
mf.innerHTML = words.map((w, i) => `<span class="${KEYS.includes(w) ? 'key' : ''}">${w}${i === words.length - 1 ? '<i class="dot" id="mfDot"></i>' : ''}</span>`).join(' ');
const mfWords = [...mf.children];
const prev = $('#ixPreview'), prevImg = $('#ixPreviewImg');
let px = 0, py = 0, tx = 0, ty = 0, following = false;
const follow = () => {
  px += (tx - px) * .18; py += (ty - py) * .18;
  prev.style.transform = `translate(${clamp(px + 28, 12, innerWidth - 360)}px, ${clamp(py - 120, 12, innerHeight - 260)}px) rotate(${clamp((tx - px) * .04, -6, 6)}deg)`;
  if (following && Math.abs(px - tx) + Math.abs(py - ty) > .4) requestAnimationFrame(follow);
  else following = false;
};
index.addEventListener('pointerover', (e) => {
  const row = e.target.closest('.ix-row');
  if (RM || e.pointerType === 'touch') return;
  const src = row && (row.dataset.open !== undefined ? PROJECTS[row.dataset.open].img : row.dataset.thumb);
  if (!src) { prev.classList.remove('on'); return; }
  prevImg.src = src;
  prev.classList.add('on');
  if (!following) { following = true; px = tx = e.clientX; py = ty = e.clientY; requestAnimationFrame(follow); }
});
index.addEventListener('pointermove', (e) => { tx = e.clientX; ty = e.clientY; if (!following && prev.classList.contains('on')) { following = true; requestAnimationFrame(follow); } });
index.addEventListener('pointerleave', () => { prev.classList.remove('on'); following = false; });
const showSlide = (pn, k) => {
  const imgs = pn.querySelectorAll('.vw-frame img'), thumbs = pn.querySelectorAll('.vw-thumbs button');
  if (!imgs.length) return;
  k = (k + imgs.length) % imgs.length;
  imgs.forEach((im, j) => im.classList.toggle('is-cur', j === k));
  thumbs.forEach((b, j) => b.setAttribute('aria-current', String(j === k)));
  $('.vw-n', pn).textContent = `${pad(k + 1)} / ${pad(imgs.length)}`;
  $('.vw-cap', pn).innerHTML = capHTML(k + 1, imgs[k].alt, imgs[k].dataset.link);
  pn.dataset.current = k;
};

examples?.mount({panels, projects:PROJECTS, layout});


// The same frame can be inspected with a loupe or changed with the stills.
const portraits = [
  ['Portrait', 'portrait', 'Zhou Bowen portrait'],
  ['Studio', 'life-coding', 'Zhou Bowen at his desk'],
  ['Field', 'life-forest', 'Photography in the forest'],
  ['Court', 'life-court', 'Basketball at night'],
].map(([label, file, alt]) => ({label, src: '/studio/a/' + file + '.webp', alt}));

const portrait = $('#portrait'), frames = $('#frames'), loupe = $('.loupe');
const stills = $('.stills'), controls = $('.frame-controls'), title = $('#frame-name');
if (studio) {
  const divider = document.createElement('div');
  divider.className = 'portrait-divider';
  divider.innerHTML = `
    <input type="range" min="0" max="100" value="50" aria-label="Reveal original portrait over silver sculpture">
    <span aria-hidden="true"><svg width="26" height="14" viewBox="0 0 26 14" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M9 2 4 7l5 5m8-10 5 5-5 5"/></svg></span>`;
  const slider = $('input', divider);
  slider.addEventListener('input', () => {
    portrait.style.setProperty('--divide', slider.value + '%');
    slider.setAttribute('aria-valuetext', slider.value + '% photograph, ' + (100 - slider.value) + '% sculpture');
  });
  controls.before(divider);
}
const exposure = document.createElement('div');
exposure.className = 'exposure';
exposure.innerHTML = '<img alt="">';
exposure.hidden = true;
portrait.insertBefore(exposure, controls);
if (!openingModule) stills.innerHTML = portraits.map(({src, label}, i) =>
  `<button data-photo="${i}" aria-label="Show ${label}"><img src="${src}" alt=""></button>`
).join('');
let current = -1;
function selectPhoto(n) {
  if (current === n) return;
  const {src, label, alt} = portraits[n];
  if (current !== -1) {
    const next = new Image();
    next.src = src;
    next.alt = alt;
    next.className = 'new';
    frames.replaceChildren(frames.lastElementChild, next);
    const clear = () => { if (next === frames.lastElementChild) frames.replaceChildren(next); };
    if (RM) clear();
    else next.addEventListener('animationend', clear, {once:true});
  }
  current = n;
  if (studio) portrait.classList.toggle('comparing', n === 0);
  $('img', loupe).src = src;
  $('img', exposure).src = portraits[n === 1 ? 2 : 1].src;
  title.innerHTML = `<b>${pad(n + 1)}</b>${label}`;
  Array.from(stills.children).forEach((b, i) => b.setAttribute('aria-pressed', i === n));
}
if (!openingModule) selectPhoto(0);
stills.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (b) selectPhoto(Number(b.dataset.photo));
});
stills.addEventListener('keydown', e => {
  if (!['ArrowRight','ArrowLeft'].includes(e.key)) return;
  e.preventDefault();
  selectPhoto((current + (e.key === 'ArrowRight' ? 1 : -1) + portraits.length) % portraits.length);
  stills.children[current].focus({preventScroll:true});
});

const hideLoupe = () => loupe.classList.remove('active', 'full');
portrait.addEventListener('pointerdown', e => {
  if (!e.isPrimary || e.button !== 0 || controls.contains(e.target) || e.target.closest('.portrait-divider') || scrollY > 24) return;
  portrait.setPointerCapture(e.pointerId);
  loupe.classList.add('active', 'full');
});
portrait.addEventListener('lostpointercapture', e => {
  if (e.pointerType === 'touch' || (studio && current === 0)) hideLoupe();
  else loupe.classList.remove('full');
});
portrait.addEventListener('contextmenu', e => {
  if (loupe.classList.contains('full')) e.preventDefault();
});
let pointerFrame = 0;
portrait.addEventListener('pointermove', e => {
  if (loupe.classList.contains('full')) return;
  if (e.pointerType === 'touch' || (studio && current === 0) || RM || scrollY > 24 || controls.contains(e.target)) return hideLoupe();
  loupe.classList.add('active');
  cancelAnimationFrame(pointerFrame);
  pointerFrame = requestAnimationFrame(() => {
    const r = portrait.getBoundingClientRect();
    loupe.style.setProperty('--x', (e.clientX - r.left) / r.width * 100 + '%');
    loupe.style.setProperty('--y', (e.clientY - r.top) / r.height * 100 + '%');
  });
});
portrait.addEventListener('pointerleave', hideLoupe);

// A single clipped photo keeps adjacent strips perfectly aligned on fractional pixels.
function expose(t) {
  const k = clamp((t - .05) / .86);
  exposure.hidden = k === 0;
  if (k === 0) return;
  if (k === 1) { exposure.style.clipPath = 'none'; return; }
  const steps = [];
  for (let i = 0; i < 8; i++) {
    const y = 100 - 100 * inOut(clamp(k * 1.65 - i * .09));
    steps.push(`${12.5 * i}% ${y}%`, `${12.5 * (i + 1)}% ${y}%`);
  }
  exposure.style.clipPath = 'polygon(0 100%, ' + steps.join(',') + ',100% 100%)';
}


// Keep the chosen slide across the gallery → detail → gallery round trip.
/* ---- case study (shared element) ---- */
const caseEl = $('#case'), caseImg = $('#caseImg'), sheet = $('#caseSheet');
let sourceImage = null;
const fill = (p, i, selected) => {
  sheet.style.setProperty('--acc', p.acc); sheet.style.setProperty('--deep', p.deep); sheet.style.setProperty('--soft', p.soft);
  $('#caseNum').textContent = `Case study · ${pad(i + 1)}`;
  $('#caseMeta').textContent = `${p.cat} · ${p.year}`;
  $('#caseTitle').textContent = p.title;
  $('#caseStrap').textContent = p.strap;
  $('#caseRole').textContent = p.role;
  $('#caseStack').textContent = p.stack;
  const lk = $('#caseLink');
  lk.hidden = !p.link;
  if (p.link) { lk.href = p.link[1]; lk.firstChild.textContent = p.link[0] + ' '; }
  const phones = p.gallery.filter((g) => g[2] === 'phone').length;
  const gal = $('#caseGallery');
  gal.style.setProperty('--cols', p.cols || (phones >= 2 ? 3 : 2));
  const items = selected ? [[p.img, p.coverCap || p.title, "cover", p.coverLink], ...p.gallery].filter((_, j) => j !== selected) : p.gallery;
  gal.innerHTML = items.map(([src, cap, f, link], k) => {
    const img = `<img src="${src}" alt="${esc(cap)}" loading="lazy">`;
    return `<figure class="cg-${f}">${link ? `<a class="cg-media" href="${link}" target="_blank" rel="noreferrer">${img}<span class="cg-open">Open ${hostOf(link)} ↗</span></a>` : `<div class="cg-media">${img}</div>`}<figcaption><span>${pad(k + 1)}</span><em>${esc(cap)}</em>${link ? `<a href="${link}" target="_blank" rel="noreferrer">${hostOf(link)} ↗</a>` : ''}</figcaption></figure>`;
  }).join('');
  $('#caseContext').textContent = p.context;
  (examples || after)?.setClip(sheet, i);
  $('#caseStats').innerHTML = p.stats.map(([v, l]) => `<div><strong>${esc(v)}</strong><small>${esc(l)}</small></div>`).join('');
  const [src, cap, , url] = slidesOf(p)[selected];
  caseImg.src = src;
  caseImg.alt = cap;
  const link = $("#mediaLink");
  link.hidden = !url;
  if (url) { link.href = url; link.textContent = hostOf(url) + " ↗"; }
};
function switchDetail(open) {
  const change = () => {
    if (open) {
      caseEl.showModal();
      caseEl.scrollTop = 0;
    } else {
      $('video',sheet)?.pause();
      caseEl.close();
    }
  };
  if (RM || !document.startViewTransition || !sourceImage) return change();
  const from = open ? sourceImage : caseImg;
  const to = open ? caseImg : sourceImage;
  const r = from.getBoundingClientRect();
  if (r.bottom < 0 || r.top > innerHeight || !from.complete) return change();
  from.style.viewTransitionName = 'detail-image';
  const transition = document.startViewTransition(() => {
    from.style.viewTransitionName = '';
    change();
    to.style.viewTransitionName = 'detail-image';
  });
  transition.finished.finally(() => { to.style.viewTransitionName = ''; });
}
document.addEventListener('click', e => {
  const button = e.target.closest('[data-open]');
  if (!button || caseEl.open) return;
  prev.classList.remove('on');
  const pn = button.closest('.panel');
  const i = Number(button.dataset.open);
  sourceImage = pn?.matches('.trying') ? null : pn?.querySelector('.vw-frame .is-cur') ?? button.querySelector('img');
  fill(PROJECTS[i], i, Number(button.dataset.current || (pn?.matches('.trying') ? 0 : pn?.dataset.current) || 0));
  switchDetail(true);
});
$('#caseClose').addEventListener('click', () => switchDetail(false));
caseEl.addEventListener('cancel', e => { e.preventDefault(); switchDetail(false); });
caseEl.addEventListener('click', e => { if (e.target === caseEl) switchDetail(false); });

const gallery = $('#gallery'), film = $('#film');
const flat = matchMedia('(max-width:820px), (max-height:680px), (prefers-reduced-motion:reduce)');
const compact = matchMedia('(max-height:680px), (prefers-reduced-motion:reduce)');
const go = (top, instant = false) => scrollTo({top, behavior: instant || RM ? 'instant' : 'smooth'});
const topOf = element => element.getBoundingClientRect().top + scrollY;
const step = () => (gallery.offsetHeight - $('#gallerySticky').offsetHeight) / (panels.length - 1);

film.innerHTML = panels.map((pn, i) =>
  `<button title="${pn.getAttribute('aria-label')}" aria-label="Go to ${pn.getAttribute('aria-label')}" data-project="${i}">${i < PROJECTS.length ? pad(i + 1) : 'All'}</button>`
).join('');
film.addEventListener('click', e => {
  const button = e.target.closest('button');
  if (button) go(topOf(gallery) + Number(button.dataset.project) * step());
});
track.addEventListener('click', e => {
  const b = e.target.closest('button[data-slide]');
  if (b) showSlide(b.closest('.panel'), Number(b.dataset.slide));
});
track.addEventListener('keydown', e => {
  const pn = e.target.closest('.panel');
  if (!pn || pn.matches('.trying') || !['ArrowRight','ArrowLeft'].includes(e.key)) return;
  e.preventDefault();
  showSlide(pn, Number(pn.dataset.current || 0) + (e.key === 'ArrowRight' ? 1 : -1));
  if (e.target.closest('.vw-thumbs')) $('.vw-thumbs [aria-current=true]',pn).focus({preventScroll:true});
});
for (const frame of track.querySelectorAll('.vw-frame')) {
  const pn = frame.closest('.panel');
  let sx, sy, dragged;
  frame.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return;
    frame.setPointerCapture(e.pointerId);
    sx = e.clientX; sy = e.clientY; dragged = false;
  });
  frame.addEventListener('pointerup', e => {
    if (!frame.hasPointerCapture(e.pointerId)) return;
    const dx = sx - e.clientX;
    if (Math.abs(dx) < 34 || Math.abs(dx) < Math.abs(sy - e.clientY)) return;
    dragged = true;
    showSlide(pn, Number(pn.dataset.current || 0) + Math.sign(dx));
  });
  frame.addEventListener('click', e => {
    if (dragged && e.detail) { dragged = false; e.stopPropagation(); }
  });
}
function setIndex(show, jump = false) {
  const align = lensMode && !jump && scrollY > topOf($('#work')) + 8;
  gallery.hidden = show;
  index.hidden = !show;
  $('#viewIndex').setAttribute('aria-pressed', show);
  $('#viewGallery').setAttribute('aria-pressed', !show);
  layout();
  if (jump || align) {
    go(lensMode ? topOf($('#work')) : topOf(index) - 100, true);
    if (show) $('.ix-filters button').focus({preventScroll:true});
  }
}
$('#openIndex').addEventListener('click', () => setIndex(true, true));
$('#viewIndex').addEventListener('click', () => setIndex(true));
$('#viewGallery').addEventListener('click', () => setIndex(false));

/* ---- chapters + dock ---- */
const content = $('#content');
const CHAPTERS = [
  ['Home', $('#home')], ['Work', $('#work')], ['Life', $('#lifeBand')],
  ['Notebook', $('#notebook')], ['Career', $('#experience')], ['Contact', $('#contact')],
];
const panel = $('#dockPanel'), bar = $('#dockBar');
panel.innerHTML = CHAPTERS.map(([label], i) => `<button type="button" data-jump="${i}"><span>${pad(i + 1)}</span>${label}</button>`).join('');
const expand = $('#expand'), scrub = $('#scrub'), peek = $('.peek');
const ticks = $('.ticks');
ticks.innerHTML = '<i></i>'.repeat(36);
const previews = [portraits[0].src, PROJECTS[0].img, portraits[2].src, portraits[1].src, PROJECTS[2].img, portraits[0].src];
if (openingModule) previews[0] = previews[5] = openingModule.preview || '/studio/mark.svg';
const maxScroll = () => Math.max(1, document.documentElement.scrollHeight - innerHeight);
function chapterAt(y) {
  let i = CHAPTERS.length - 1;
  if (y >= maxScroll() - innerHeight * .42) return i;
  for (i--; i > 0; i--) {
    if (topOf(CHAPTERS[i][1]) <= y + innerHeight * .45) break;
  }
  return i;
}
function menu(open) {
  panel.hidden = !open;
  bar.setAttribute('aria-expanded', open);
  expand.setAttribute('aria-expanded', open);
  peek.hidden = true;
  if (open) $('.is-active', panel)?.focus({ preventScroll:true });
}
[bar,expand].forEach(b => b.addEventListener('click', () => menu(panel.hidden)));
document.addEventListener('click', e => {
  const jump = e.target.closest('[data-jump]');
  if (jump) {
    const n = Number(jump.dataset.jump);
    menu(false);
    if (jump.closest('.dock')) bar.focus({preventScroll:true});
    const target = n === CHAPTERS.length - 1 ? maxScroll() : topOf(CHAPTERS[n][1]);
    go(target);
  } else if (!panel.hidden && !e.target.closest('.dock')) menu(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !panel.hidden) {
    menu(false);
    bar.focus();
  }
});
function preview(q) {
  const y = q * maxScroll();
  const i = chapterAt(y);
  let name = CHAPTERS[i][0], src = previews[i];
  if (i === 1 && !gallery.hidden && y >= topOf(gallery) - innerHeight / 3) {
    const k = flat.matches
      ? panels.findLastIndex(p => topOf(p) <= y + innerHeight / 2)
      : Math.round((y - topOf(gallery)) / step());
    name = PROJECTS[k]?.title || 'All projects';
    src = PROJECTS[k]?.img || previews[1];
  }
  const img = $('img', peek);
  if (img.getAttribute('src') !== src) img.src = src;
  $('span', peek).textContent = pad(i + 1) + ' / ' + name;
  const r = scrub.getBoundingClientRect();
  peek.style.left = clamp(q * r.width - 73, 8 - r.left, innerWidth - 154 - r.left) + 'px';
  peek.hidden = false;
  Array.from(ticks.children).forEach((tick,k) => tick.classList.toggle('near', Math.abs(k - q * 35) < 1));
}
function endPreview() {
  peek.hidden = true;
  for (const tick of ticks.children) tick.classList.remove('near');
}
scrub.addEventListener('pointermove', e => {
  if (!panel.hidden) return;
  const r = scrub.getBoundingClientRect();
  preview(clamp((e.clientX - r.left) / r.width));
});
scrub.addEventListener('input', () => {
  menu(false);
  const q = Number(scrub.value) / scrub.max;
  go(q * maxScroll(), true);
  preview(q);
});
for (const event of ['pointerleave', 'pointerup', 'pointercancel', 'blur', 'keyup']) scrub.addEventListener(event, endPreview);
const dockNum = $('#dockNum'), dockLabel = $('#dockLabel'), ring = $('#ringFill'), yearNum = $('#yearNum'), gNum = $('#gNum');
let chapter = -1;
function updateDock(y) {
  const q = clamp(y / maxScroll());
  const c = chapterAt(y);
  if (c !== chapter) {
    chapter = c;
    dockLabel.textContent = CHAPTERS[c][0];
    dockNum.textContent = pad(c + 1);
    if (!RM) dockLabel.animate([{opacity:0,translate:'0 6px'}, {opacity:1,translate:'0 0'}], {duration:230});
    Array.from(panel.children).forEach((button, i) => button.classList.toggle('is-active', i === c));
  }
  const value = Math.round(q * scrub.max);
  if (Number(scrub.value) !== value) scrub.value = value;
  scrub.setAttribute('aria-valuetext', CHAPTERS[c][0] + ', ' + Math.round(q * 100) + '%');
  ring.style.strokeDashoffset = 75.4 * (1 - q);
  Array.from(ticks.children).forEach((tick,k) => tick.classList.toggle('past', k <= q * 35));
}

/* ---- zoom-through: measure the full stop at scale 1 ---- */
const zooms = [
  { text: mf, dot: $('#mfDot'), stage: $('.manifesto-sticky'), S: 1 },
  { text: $('#lbWord'), dot: $('#lbWord .dot'), stage: $('#lifeBand .zb-sticky'), S: 1 },
];
const measureZoom = (z) => {
  const keep = z.text.style.transform;
  z.text.style.transform = 'none';
  const d = z.dot.getBoundingClientRect(), s = z.stage.getBoundingClientRect();
  const cx = d.left + d.width / 2 - s.left, cy = d.top + d.height / 2 - s.top;
  const reach = Math.max(cx, s.width - cx, cy, s.height - cy);
  z.S = Math.max(2, (reach * 2.3) / Math.max(4, d.width));
  const t = z.text.getBoundingClientRect();
  z.text.style.transformOrigin = `${d.left + d.width / 2 - t.left}px ${d.top + d.height / 2 - t.top}px`;
  z.text.style.transform = keep;
};
const applyZoom = (z, k) => {
  z.text.style.transform = k > 0 ? `scale(${Math.pow(z.S, k).toFixed(3)})` : '';
  z.text.style.willChange = k > 0 && k < 1 ? 'transform' : '';
};

/* ---- scroll engine ---- */
const hero = $('#hero'), work = $('#work'), life = $('#life'), contact = $('#contact'), lifeBand = $('#lifeBand'), shutter = $('#shutter');
const lens = lensModule?.createLens({hero, portrait, frames, gallery, work, panels, index, projects:PROJECTS, studio, examples, openingModule});
const hobbies = [...document.querySelectorAll('.hobby')];
document.querySelectorAll('button.hobby-frame').forEach((b) => b.addEventListener('click', () => b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'))));
const blades = [...document.querySelectorAll('#shutterSticky i')];
let activeP = -1, activeExp = -1, ticking = false;
let targetPosition = 0, position = 0, galleryFrame = 0, settleTimer;

// Settle the visual track, never scroll the document on the visitor's behalf.
function moveGallery() {
  const delta = targetPosition - position;
  const arrived = Math.abs(delta) < .0005 || Math.abs(delta) > 1.2;
  position = arrived ? targetPosition : position + delta * .31;
  track.style.transform = `translate3d(${-position * panels[0].offsetWidth}px,0,0)`;
  const best = Math.round(position);
  panels.forEach((pn, i) => {
    const distance = clamp(i - position, -1, 1);
    pn.style.setProperty('--d', distance.toFixed(4));
    pn.style.setProperty('--a', Math.abs(distance).toFixed(4));
    if (best !== activeP) {
      pn.classList.toggle('is-on', i === best);
      pn.inert = i !== best;
      film.children[i].setAttribute('aria-current', i === best);
    }
  });
  if (best !== activeP) {
    if (activeP !== -1) gNum.animate([{ transform:'translateY(100%)' }, { transform:'none' }], { duration:380, easing:'cubic-bezier(.22,1,.36,1)' });
    const isEnd = best >= PROJECTS.length;
    gNum.textContent = isEnd ? 'All' : pad(best + 1);
    $('.g-count small').hidden = isEnd;
    activeP = best;
  }
  galleryFrame = arrived ? 0 : requestAnimationFrame(moveGallery);
}
function setPosition(next) {
  if (next === targetPosition && activeP !== -1) return;
  targetPosition = next;
  if (activeP === -1) position = next;
  if (!galleryFrame) moveGallery();
}
function layout() {
  cancelAnimationFrame(galleryFrame);
  clearTimeout(settleTimer);
  galleryFrame = 0;
  gallery.style.height = flat.matches ? '' : (1 + (panels.length - 1) * .94) * 100 + 'svh';
  activeP = -1;
  if (flat.matches) {
    track.style.transform = '';
    for (const pn of panels) {
      pn.inert = false;
      pn.style.removeProperty('--d');
      pn.style.removeProperty('--a');
      pn.classList.add('is-on');
    }
  }
  if (!lens) measureZoom(zooms[0]);
  measureZoom(zooms[1]);
  lens?.measure();
  update();
}
function updateIntro(vh, y) {
    const t = clamp(y / (vh * .63));
    hero.style.setProperty('--t', t);
    hero.style.setProperty('--exit', inOut(clamp(y / (vh * .52))));
    if (y > 24) hideLoupe();
    controls.inert = t > .25;
    $('.hero-copy .cta').inert = t > .55;
    expose(t);

    const mr = $('#manifesto').getBoundingClientRect();
    const lit = clamp((vh * .58 - mr.top) / (vh * .81)) * (mfWords.length + 1);
    mfWords.forEach((w,i) => { w.style.opacity = .13 + .87 * clamp(lit - i); });
    const mz = inOut(clamp((-mr.top / vh - .39) / .68));
    applyZoom(zooms[0], mz);
    work.style.setProperty('--reveal', clamp((mz - .74) / .26));
    work.inert = mz < .75;
    $('#mfKicker').style.opacity = $('#mfNote').style.opacity = 1 - clamp(mz * 6);

}
function update() {
  ticking = false;
  const vh = hero.offsetHeight, y = scrollY;
  if (lens) {
    if (y > 24) hideLoupe();
    lens.update(y);
  }
  if (!compact.matches) {
    if (!lens) updateIntro(vh, y);
    const lb = lifeBand.getBoundingClientRect();
    const lz = inOut(clamp(-lb.top / (lb.height - vh)));
    applyZoom(zooms[1], lz);
    life.style.setProperty('--reveal', clamp((lz - .72) / .28));
    life.inert = lz < .74;
    $('#lbKicker').style.opacity = 1 - clamp(lz * 6);

    hobbies.forEach((t) => { const r = t.getBoundingClientRect(); t.style.setProperty('--e', ease(clamp((vh - r.top) / (vh * .6))).toFixed(4)); });
    const lv = $('.life-love'); const lr = lv.getBoundingClientRect(); lv.style.setProperty('--e', ease(clamp((vh - lr.top) / (vh * .5))).toFixed(4));
    const tr = $('#lifeTime').getBoundingClientRect();
    life.style.setProperty('--p', ease(clamp((vh - tr.top) / (vh * .5))).toFixed(4));

    // shutter
    const shr = shutter.getBoundingClientRect();
    const shp = clamp((vh - shr.top) / (shr.height * 1.9));
    blades.forEach((b, i) => b.style.setProperty('--e', ease(clamp((shp * 1.5 - i * .08) / .6)).toFixed(4)));

    const cb = content.getBoundingClientRect().bottom;
    contact.style.setProperty('--r', ease(clamp(1 - cb / vh)).toFixed(4));
  } else {
    mfWords.forEach((w) => { w.style.opacity = 1; });
    life.style.setProperty('--p', 1);
    $('.life-love').style.setProperty('--e', 1);
    contact.style.setProperty('--r', 1);
    life.inert = false;
    if (!lens) {
      work.inert = false;
      hero.style.setProperty('--t', 0);
      hero.style.setProperty('--exit', 0);
      exposure.hidden = true;
      controls.inert = $('.hero-copy .cta').inert = false;
    }
    zooms.forEach(z => applyZoom(z, 0));
    $('#mfKicker').style.opacity = $('#mfNote').style.opacity = $('#lbKicker').style.opacity = 1;
    hobbies.forEach(h => h.style.setProperty('--e', 1));
  }

  if (!gallery.hidden && !flat.matches) {
    const gr = gallery.getBoundingClientRect();
    const gp = clamp(-gr.top / Math.max(1, gr.height - vh));
    const n = panels.length;
    const raw = gp * (n - 1);
    const i0 = Math.min(n - 2, Math.floor(raw));
    const f = raw - i0;
    const pos = i0 + inOut(clamp((f - .12) / .76));
    clearTimeout(settleTimer);
    setPosition(pos);
    if (!Number.isInteger(pos)) settleTimer = setTimeout(() => setPosition(Math.round(raw)), 150);
  }
  if (updateJournal) updateJournal();
  else highlightRole(vh);
  updateCamera?.();
  updateDock(y);
}
function highlightRole(vh) {
  let best = -1, bd = Infinity;
  expItems.forEach((a, i) => {
    const r = a.getBoundingClientRect();
    const d = Math.abs(r.top + r.height / 2 - vh * .5);
    if (d < bd) { bd = d; best = i; }
  });
  if (best !== activeExp) {
    expItems.forEach((a, i) => a.classList.toggle('is-active', i === best));
    if (activeExp !== -1 && !RM) yearNum.animate([{ transform: 'translateY(60%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.22,1,.36,1)' });
    yearNum.textContent = EXPERIENCE[best][1];
    activeExp = best;
  }
}
function requestUpdate() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(update);
}
window.addEventListener('scroll', requestUpdate, {passive:true});
window.addEventListener('resize', layout);
motionPreference.addEventListener('change', e => { RM = e.matches; hideLoupe(); layout(); });
const updateCamera = after?.mount(panels);
museum?.mount({panels, flat, step, gallery, topOf, go, setIndex});
const updateJournal = journal?.mount({experience:EXPERIENCE, go, topOf});
new ResizeObserver(requestUpdate).observe(content);
document.fonts.ready.then(layout);
layout();
