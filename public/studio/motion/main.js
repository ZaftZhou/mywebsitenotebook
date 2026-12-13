import { PROJECTS, ARCHIVE, EXPERIENCE } from '../projects.js';
import { makePortrait } from './portrait.js';
import { setupIndex } from './projects-ui.js';

const $ = selector => document.querySelector(selector);
const clamp = x => Math.max(0, Math.min(1, x));
const ease = x => x * x * (3 - 2 * x);
const pad = n => String(n).padStart(2, '0');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const compact = matchMedia('(max-width: 760px), (max-height: 640px)');
const sticky = () => !reduced.matches && !compact.matches;
const mast = $('#mast'), nav = $('#nav'), menu = $('#menu');
function setMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
}
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
mast.addEventListener('focusout', event => {
  if (!mast.contains(event.relatedTarget)) setMenu(false);
});

const clock = new Intl.DateTimeFormat('en-GB', { timeZone:'Europe/Helsinki', hour:'2-digit', minute:'2-digit' });
function tick() { $('#clock').textContent = clock.format(Date.now()); }
tick();
setInterval(tick, 15000);

const work = $('#work'), showcase = $('.showcase');
const chapters = $('.chapters'), stage = $('.stage'), track = $('.track');
chapters.innerHTML = PROJECTS.map((p, i) => `
  <button data-jump="${i}"><span>${pad(i+1)}</span>${p.title}</button>`).join('');
const covers = ['lilt-path','baolu-login','vince-cover','3d-cover','pano-031'];
stage.innerHTML = PROJECTS.map((p, i) => `
  <article>
    <h3>${p.title}</h3>
    <button class="visual visual-${i}" data-project="${i}" aria-label="View ${p.title} case study">
      <img src="/studio/a/${covers[i]}.webp" loading="lazy" alt="">
      ${i === 0 ? '<img class="app" src="/studio/a/lilt-home.webp" alt="" loading="lazy">' : ''}
    </button>
    <div class="summary">
      <div><span class="micro">${p.cat} · ${p.year}</span><p>${p.strap}</p></div>
      <button data-project="${i}" class="button">View project</button>
    </div>
  </article>`).join('');
track.innerHTML = PROJECTS.map(() => '<i></i>').join('');
const panels = Array.from(stage.children);
const last = panels.length - 1;
work.style.setProperty('--steps', last);
$('#roles').innerHTML = EXPERIENCE.map(([dates, , title, org, description]) => `
  <article><time>${dates}</time><h4>${title}</h4><p>${org}</p><p>${description}</p></article>`).join('');
setupIndex([...PROJECTS,...ARCHIVE]);
const roles = document.querySelectorAll('#experience article');

let active = -1;
const workDistance = () => work.offsetHeight - showcase.offsetHeight;
chapters.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  const position = Number(button.dataset.jump) / last;
  scrollTo({ top: work.offsetTop - mast.offsetHeight + workDistance() * position, behavior:'smooth' });
});

function updateWork() {
  const pinned = sticky();
  const raw = pinned ? clamp((scrollY + mast.offsetHeight - work.offsetTop) / workDistance()) * last : 0;
  const index = pinned ? Math.round(raw) : -1;
  if (index !== active) {
    active = index;
    panels.forEach((panel, i) => {
      panel.inert = pinned && i !== index;
      chapters.children[i].setAttribute('aria-pressed', i === index);
    });
  }
  panels.forEach((panel, i) => {
    if (!pinned) {
      const bounds = panel.getBoundingClientRect();
      panel.style.setProperty('--drift', reduced.matches ? .5 : clamp((innerHeight-bounds.top)/(innerHeight+bounds.height)));
      return;
    }
    const enter = ease(clamp((raw - i + .78) / .56));
    const leave = ease(clamp((raw - i - .22) / .56));
    panel.style.setProperty('--wipe', (1 - enter) * 100 + '%');
    panel.style.setProperty('--travel', Math.max(-1, Math.min(1, raw-i)));
    panel.style.setProperty('--intensity', Math.min(enter, 1-leave));
    track.children[i].style.setProperty('--fill', clamp((raw / last)*panels.length - i));
  });
}

const intro = $('.intro'), hero = $('.hero'), scene = $('.scene'), cloud = $('#cloud');
const mode = $('.mode'), photo = $('.fallback');
const about = $('#about'), strip = $('.strip');
const sections = Array.from(nav.querySelectorAll('a'), link => $(link.hash));
let portrait, useCloud = false, heroVisible = true, amount = 0;
let x = 0, y = 0, power = 0, target = 0;
let pending = 0, dirty = true;
function schedule() {
  if (!pending) pending = requestAnimationFrame(frame);
}
function invalidate() {
  dirty = true;
  schedule();
}

function updateLayout() {
  const vh = innerHeight;
  const progress = clamp(scrollY / (document.documentElement.scrollHeight-vh));
  mast.classList.toggle('away', scrollY > 50);
  mast.style.setProperty('--read',progress);
  sections.forEach((el,i) => {
    const rect = el.getBoundingClientRect();
    const current = rect.top <= vh*.35 && rect.bottom > vh*.35;
    if (current) nav.children[i].setAttribute('aria-current','location');
    else nav.children[i].removeAttribute('aria-current');
  });

  heroVisible = work.getBoundingClientRect().top > 0;
  amount = reduced.matches ? 0 : clamp(scrollY / (hero.offsetHeight * (sticky() ? .94 : .8)));
  intro.style.setProperty('--progress',amount);
  updateWork();

  const t = clamp((vh - strip.getBoundingClientRect().top) / (vh + strip.offsetHeight));
  strip.style.setProperty('--pan', reduced.matches ? .5 : t);
  const reveal = clamp((vh - about.getBoundingClientRect().top) / (vh*.62));
  about.style.setProperty('--reveal',reduced.matches ? 1 : reveal);
  for (const article of roles) {
    const dist = Math.abs(article.offsetTop-scrollY-vh*.39);
    article.style.setProperty('--focus', reduced.matches ? 1 : 1 - clamp(dist/(vh*.48)));
  }
}

let lastDraw = -Infinity;
function frame(now) {
  pending = 0;
  const moving = dirty || Math.abs(target-power) > .01;
  if (dirty) { updateLayout(); dirty = false; }
  if (!heroVisible || !useCloud || document.hidden) return;
  // Idle drift can run at a lower rate. Redraw every scroll frame and on interaction.
  if (!moving && !reduced.matches && now-lastDraw < 32) return schedule();
  lastDraw = now;
  power += (target-power)*.12;
  portrait.render(reduced.matches ? 0 : now/1000, amount, x, y, reduced.matches ? 0 : power);
  if (!portrait.still && !reduced.matches && amount < 1) schedule();
}

function setCloud(value) {
  useCloud = value;
  scene.classList.toggle('using-cloud',value);
  for (const button of mode.children) button.setAttribute('aria-pressed', (button.dataset.mode==='cloud') === value);
  invalidate();
}

makePortrait(cloud, photo).then(renderer => {
  if (!renderer) return;
  portrait = renderer;
  portrait.resize();
  mode.hidden = false;
  setCloud(true);
  mode.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (button) setCloud(button.dataset.mode === 'cloud');
  });
  hero.addEventListener('pointermove', event => {
    if (renderer.still || event.pointerType === 'touch' || reduced.matches || !useCloud) return;
    const rect = cloud.getBoundingClientRect();
    x = ((event.clientX - rect.left)/rect.width - .5)*1.44;
    y = ((event.clientY - rect.top)/rect.height - .5)*1.1-.02;
    target = 1;
    lastDraw = -Infinity;
  });
  hero.addEventListener('pointerleave', () => target = 0);
  cloud.addEventListener('webglcontextlost', () => {
    setCloud(false);
    mode.hidden = true;
  });
}).catch(error => console.warn('Using photographic portrait',error));

addEventListener('scroll',invalidate,{passive:true});
addEventListener('resize',()=>{portrait?.resize();invalidate()});
document.addEventListener('visibilitychange',invalidate);
reduced.addEventListener('change',invalidate);
compact.addEventListener('change',invalidate);
document.fonts.ready.then(invalidate);
invalidate();
