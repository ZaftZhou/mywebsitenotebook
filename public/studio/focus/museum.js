// Two live exhibits for the fourth and fifth projects. Leave the original galleries intact.
const css = document.createElement('link');
css.rel = 'stylesheet';
css.href = new URL('./museum.css',import.meta.url).href;
document.head.append(css);

const collection = [
  {name:'Blue-and-white vase', short:'Vase', detail:'1915', id:'MTY000125', pitch:.04, yaw:.13},
  {name:'Seated Guanyin', short:'Guanyin', detail:'Qing dynasty', id:'MTY000122', pitch:.05, yaw:Math.PI+.09},
  {name:'Jian ware tea bowl', short:'Tea bowl', detail:'Song dynasty', id:'MTY000089', pitch:.42, yaw:0}
];
// Yaw is measured clockwise from the front of each six-face panorama.
const tour = [
  {name:'Exhibition entrance', short:'Entrance', room:0, yaw:1.43, pitch:0, portals:[[1,1.58,-.26]]},
  {name:'Main gallery', short:'Gallery', room:1, yaw:1.28, pitch:-.03, portals:[[0,2.95,-.35],[2,1.40,-.28]]},
  {name:'Pewter display', short:'Tinware', room:2, yaw:-.95, pitch:-.10, portals:[[1,1.47,-.28]]}
];
const icons = {
  minus:'M5 12h14', plus:'M5 12h14M12 5v14', reset:'M4 10a8 8 0 1 1 0 5M4 4v6h6',
  expand:'M4 10V4h6m4 0h6v6M4 14v6h6m4 0h6v-6', close:'M5 5l14 14M5 19 19 5',
  move:'M2 12h20m-4-4 4 4-4 4M6 8l-4 4 4 4',
  go:'M12 20V4m-7 7 7-7 7 7', prev:'M21 12H3m8-8-8 8 8 8', next:'M3 12h18m-8-8 8 8-8 8'
};
const svg = key => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[key]}"/></svg>`;
const iconButton = (key,label) => `<button type="button" class="ex-${key}" aria-label="${label}" title="${label}">${svg(key)}</button>`;
const reduced = matchMedia('(prefers-reduced-motion:reduce)');
const format = i => String(i+1).padStart(2,'0');
const clamp = (n,l,h) => Math.min(h,Math.max(l,n));

function exhibit(panel, panoramic, flat) {
  const list = panoramic ? tour : collection;
  const mode = panoramic ? 'tour' : 'scan';
  const viewer = panel.querySelector('.pn-viewer');
  const stage = document.createElement('section');
  const home = document.createElement('div');
  const galleryToggle = document.createElement('button');
  const modal = document.createElement('dialog');
  const label = panoramic ? 'Pewter Craft · 360° exhibition' : 'MTY Museum · 3D collection';
  modal.className = 'ex-immersive';
  modal.setAttribute('aria-label', label);
  document.body.append(modal);
  panel.classList.add('ex-panel','trying','ex-'+mode);
  home.className = 'ex-home';
  viewer.before(home);
  home.append(stage);
  viewer.hidden = true;
  galleryToggle.className = 'cta ex-toggle';
  galleryToggle.type = 'button';
  galleryToggle.textContent = 'Project images';
  panel.querySelector('.pn-ctas').append(galleryToggle);
  stage.className = 'exhibit ex-'+mode;
  stage.setAttribute('aria-label', label);
  stage.innerHTML = `
    <div class="ex-display">
      <div class="ex-plinth" aria-hidden="true"></div>
      <canvas tabindex="0" role="group" aria-label="${label}. Drag or use arrow keys to look around. Plus and minus to zoom."></canvas>
      <div class="ex-status" role="status">Loading ${panoramic ? 'gallery' : 'scan'}…</div>
      <header class="ex-head">
        <div class="ex-caption">
          <small>${panoramic ? 'Pewter craft / 360°' : 'MTY Museum'}</small>
          <strong></strong><span></span>
        </div>
        ${iconButton('expand','Expand viewer')}
      </header>
      ${panoramic ? '<div class="ex-portals"></div><div class="ex-compass"><i></i><span>360°</span></div>' :
        `<div class="ex-divider"><input type="range" min="0" max="100" step="1" value="55" aria-label="Surface and mesh split"><i>${svg('move')}</i></div>
        <div class="ex-modes" role="group" aria-label="Display mode">
          <button type="button">Surface</button><button type="button" aria-pressed="true">Split</button><button type="button">Mesh</button>
        </div>`}
      <div class="ex-tools">${iconButton('plus','Zoom in')}${iconButton('minus','Zoom out')}${iconButton('reset','Reset view')}</div>
      <div class="ex-instruction">${svg('move')} Drag to ${panoramic ? 'look around' : 'rotate'}</div>
    </div>
    <footer class="ex-footer" role="group" aria-label="${panoramic ? 'Tour stops' : 'Collection objects'}">
      ${iconButton('prev','Previous '+(panoramic?'stop':'object'))}
      ${list.map((item,i)=>`<button type="button" class="ex-choice"><small>${format(i)}</small> ${item.short}</button>`).join('')}
      ${iconButton('next','Next '+(panoramic?'stop':'object'))}
    </footer>`;
  const $ = sel=>stage.querySelector(sel);
  const canvas = $('canvas'), status = $('.ex-status'), expand = $('.ex-expand');
  const choices = [...stage.querySelectorAll('.ex-choice')];
  const modes = [...stage.querySelectorAll('.ex-modes button')];
  const slider = $('.ex-divider input'), portals = $('.ex-portals');
  let selected = panoramic ? 1 : 0;
  let index = -1, split = .55, display = 1, scene, loading, nearby = false;
  let revealStart = null, inView = false;
  let yaw = 0, pitch = 0, zoom = 1, tx = 0, ty = 0, tz = 1;
  let drag, task = 0, frame = 0, last = 0;
  const active = () => (inView && !home.hidden) || modal.open;

  function tick(now) {
    frame = 0;
    if (!active() || !scene || index < 0) return;
    // Reveal the finish across the original triangulation on first arrival.
    // A drag or key press immediately gives control to the visitor.
    if (revealStart!==null) {
      if (!revealStart) revealStart = now;
      const t = reduced.matches ? 1 : Math.min(1,(now-revealStart)/1100);
      setSplit(.18+.37*t*t*(3-2*t));
      if (t===1) revealStart = null;
    }
    const dt = Math.min(60, now-last || 16);
    last = now;
    const ease = reduced.matches ? 1 : 1 - Math.exp(-dt/(drag ? 33 : 128));
    yaw += (tx-yaw)*ease;
    pitch += (ty-pitch)*ease;
    zoom += (tz-zoom)*ease;
    scene.render({yaw,pitch,zoom,split:display===0 ? 1 : display===2 ? 0 : split});
    if (panoramic) {
      $('.ex-compass i').style.transform = 'rotate('+(-yaw)+'rad)';
      list[index].portals.forEach(([,a,b], i)=>{
        const pos = scene.project(a,b);
        const button = portals.children[i];
        button.hidden = !pos;
        if (pos) {
          button.style.left = (pos.x*100)+'%';
          button.style.top = (pos.y*100)+'%';
        }
      });
    }
    if (revealStart!==null || Math.abs(tx-yaw)+Math.abs(ty-pitch)+Math.abs(tz-zoom)>.0005) draw();
  }
  function draw() {
    if (!frame && active()) frame = requestAnimationFrame(tick);
  }
  function setZoom(delta) {
    tz = clamp(tz+delta,1,panoramic?2.45:2.8);
    $('.ex-minus').disabled = tz<=1;
    $('.ex-plus').disabled = tz >= (panoramic?2.45:2.8);
    draw();
  }
  function setMode(i) {
    display = i;
    modes.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)));
    $('.ex-divider').hidden = i!==1;
    draw();
  }
  function setSplit(fraction) {
    split = fraction;
    slider.value = 100*fraction;
    stage.style.setProperty('--split',100*fraction+'%');
  }
  function reset(enter=false) {
    const item = list[index];
    tx = item.yaw;
    ty = item.pitch;
    tz = 1;
    if (enter) {
      yaw = tx + (reduced.matches ? 0 : panoramic ? -.18 : -.67);
      pitch = ty;
      zoom = tz;
    } else {
      yaw %= 2 * Math.PI;
      yaw = tx + Math.atan2(Math.sin(yaw-tx), Math.cos(yaw-tx));
    }
    if (slider) {
      if (!enter) setMode(1);
      setSplit(.55);
    }
    setZoom(0);
  }
  function updateTitle(i) {
    const item = list[i];
    choices.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));
    $('.ex-caption strong').textContent = item.name;
    $('.ex-caption span').textContent = panoramic ? 'View '+format(i)+' / 03' : item.detail + '   ·   ' + item.id;
  }
  async function select(i) {
    selected = (i+list.length)%list.length;
    const next = selected, item = list[next];
    const request = ++task;
    updateTitle(next);
    if (!active()) return;
    status.textContent = panoramic ? 'Loading view…' : 'Loading scan…';
    stage.classList.add('ex-loading');
    try {
      if (!loading) loading = import('./museum-scene.js').then(m=>m.createScene(canvas,panoramic));
      scene = await loading;
      if (request!==task) return;
      const asset = await scene.load(item);
      if (request!==task) return;
      scene.show(asset);
      if (slider && index<0 && !reduced.matches) revealStart = 0;
      index = next;
      if (portals) {
        portals.innerHTML = item.portals.map(([to])=>`<button type="button" data-to="${to}" aria-label="Go to ${list[to].name}" hidden>${svg('go')}<span>${list[to].short}</span></button>`).join('');
      }
      stage.classList.remove('ex-loading');
      status.textContent = item.name;
      reset(true);
    } catch (e) {
      if (request===task) {
        console.warn('Using project images',e);
        fallback();
      }
    }
  }
  function changeView(showImages) {
    home.hidden = showImages;
    viewer.hidden = !showImages;
    panel.classList.toggle('trying', !showImages);
    galleryToggle.textContent = showImages ? panoramic?'Back to 360°':'Back to 3D' : 'Project images';
    if (!showImages) {
      if (index!==selected) select(selected);
      else draw();
    }
  }
  function fallback() {
    if (modal.open) modal.close();
    changeView(true);
    galleryToggle.hidden = true;
  }
  galleryToggle.onclick = () => changeView(viewer.hidden);
  const stopReveal = () => {
    if (revealStart!==null) {
      revealStart = null;
      setSplit(.55);
      draw();
    }
  };
  stage.addEventListener('keydown', stopReveal, true);
  stage.addEventListener('pointerdown', e => {
    if (e.target===slider) revealStart = null;
    else stopReveal();
  },true);
  canvas.addEventListener('webglcontextlost',fallback);
  expand.onclick = () => {
    if (modal.open) return modal.close();
    modal.append(stage);
    modal.showModal();
    expand.innerHTML = svg('close');
    expand.title = 'Close viewer';
    expand.setAttribute('aria-label',expand.title);
    expand.focus({preventScroll:true});
    draw();
  };
  modal.onclose = () => {
    home.append(stage);
    expand.innerHTML = svg('expand');
    expand.title = 'Expand viewer';
    expand.setAttribute('aria-label',expand.title);
    expand.focus({preventScroll:true});
    draw();
  };
  $('.ex-plus').onclick = () => setZoom(.35);
  $('.ex-minus').onclick = () => setZoom(-.35);
  $('.ex-reset').onclick = () => { if (index>=0) reset(); };
  $('.ex-prev').onclick = () => select(selected-1);
  $('.ex-next').onclick = () => select(selected+1);
  choices.forEach((b,i)=>b.onclick = () => { if (selected!==i) select(i); });
  modes.forEach((b,i)=>b.onclick = () => setMode(i));
  if (slider) {
    slider.oninput = () => {
      revealStart = null;
      setSplit(slider.valueAsNumber/100);
      draw();
    };
  }
  if (portals) portals.onclick = e => {
    const btn = e.target.closest('button');
    if (btn) select(Number(btn.dataset.to));
  };
  canvas.onpointerdown = e => {
    if (!e.isPrimary || e.button!==0) return;
    canvas.setPointerCapture(e.pointerId);
    drag = {x:e.clientX, y:e.clientY, yaw, pitch};
    tx = yaw;
    ty = pitch;
  };
  function rotate(x,y) {
    tx = x;
    ty = clamp(y, -1.4,1.4);
    draw();
  }
  canvas.onpointermove = e => {
    if (!drag || !canvas.hasPointerCapture(e.pointerId)) return;
    const speed = (panoramic ? -2.25 : 5) / Math.min(canvas.clientHeight,canvas.clientWidth) / zoom;
    rotate(drag.yaw+(e.clientX-drag.x)*speed,drag.pitch+(e.clientY-drag.y)*speed*(panoramic?-1:.58));
  };
  canvas.onlostpointercapture = () => { drag=null; draw(); };
  canvas.onkeydown = e => {
    const step = panoramic ? .22 : .32;
    if (e.key==='ArrowLeft') rotate(tx-step,ty);
    else if (e.key==='ArrowRight') rotate(tx+step,ty);
    else if (e.key==='ArrowUp') rotate(tx,ty+.18);
    else if (e.key==='ArrowDown') rotate(tx,ty-.18);
    else if (e.key==='+' || e.key==='=') setZoom(.35);
    else if (e.key==='-') setZoom(-.35);
    else return;
    e.preventDefault();
  };
  // The desktop carousel moves a transformed strip. A direct chapter jump can
  // cross several panels without intermediate intersections. Use its active
  // panel as the source of truth there, and visibility on the stacked layout.
  function sync() {
    inView = flat.matches ? nearby : panel.classList.contains('is-on') && !panel.closest('[hidden]');
    if (!active()) return;
    if (index!==selected && !stage.classList.contains('ex-loading')) select(selected);
    else draw();
  }
  new ResizeObserver(draw).observe(canvas);
  new IntersectionObserver(entries=>{
    nearby = entries[entries.length-1].isIntersecting;
    sync();
  },{rootMargin:'100px 0px'}).observe(home);
  const changes = new MutationObserver(sync);
  changes.observe(panel,{attributes:true,attributeFilter:['class']});
  changes.observe(panel.closest('.gallery'),{attributes:true,attributeFilter:['hidden']});
  flat.addEventListener('change',sync);
  updateTitle(selected);
  if (slider) setMode(1);
}

export function mount({panels,flat,step,gallery,topOf,go,setIndex}) {
  exhibit(panels[3],false,flat);
  exhibit(panels[4],true,flat);
  function align() {
    const i = {'#collection':3,'#tour':4}[location.hash];
    if (!i) return;
    if (gallery.hidden) setIndex(false);
    go(flat.matches ? topOf(panels[i]) : topOf(gallery)+step()*i, true);
  }
  const jump = () => document.fonts.ready.then(()=>requestAnimationFrame(align));
  if (css.sheet) jump();
  else css.addEventListener('load',jump,{once:true});
  window.addEventListener('hashchange',jump);
}
