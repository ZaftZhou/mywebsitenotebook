// The camera, reflection and artwork all use one normalized scroll position.
const mix = (a, b, t) => a + (b - a) * t;
const clamp = t => Math.max(0, Math.min(1, t));
function ramp(a, b, t) {
  const x = clamp((t - a) / (b - a));
  return x * x * (3 - 2 * x);
}
const px = n => n.toFixed(2) + 'px';
function box(el, x, y, w, h) {
  el.style.width = px(w);
  el.style.height = px(h);
  el.style.translate = px(x) + ' ' + px(y);
}

// Focus point in the original square photograph, before object-fit: cover.
const glass = { x: 702 / 1254, y: 465 / 1254, w: 118 / 1254, h: 94 / 1254 };
const register = Array.from({length: 120}, (_, i) =>
  `<path transform="rotate(${i * 3} 300 300)" d="M300 4v${i % 10 ? i % 5 ? 3 : 7 : 12}"/>`
).join('');

// Positions, plane orientations and relative distances in the rotating contact sheet.
// Entries are project number, gallery frame (-1 for cover), x, y, width, tilt, roll, depth.
const shots = [
  [3, 2, -.47, -.11, .26,  37, -11, 1.15],
  [1, 1, -.34, -.39, .21,  31, -10, .45],
  [4, 1, -.09, -.46, .22,  12,  -5, .26],
  [3, 3,  .19, -.43, .20, -19,   7, .54],
  [2,-1,  .46, -.19, .23, -38,  12, 1.08],
  [4,-1,  .45,  .17, .24, -31, -10, .77],
  [0, 0,  .28,  .41, .21, -22, -11, .61],
  [3, 0,  .02,  .45, .19,   4,   3, .33],
  [1,-1, -.24,  .40, .19,  26,  10, .6],
  [3, 1, -.45,  .22, .21,  35,   8, 1.0]
];
const narrowShots = [
  [-.48,-.19], [-.37,-.34], [-.09,-.41], [.22,-.36], [.47,-.22],
  [.46,.21], [.28,.34], [-.02,.41], [-.34,.32], [-.48,.18]
];

// Alternate each sculpture with a smaller photograph or product view.
// In the studio edition gallery[0] is the original cover.
// Each pair uses a desktop and narrow-screen position, leaving room for the dock.
const studioFrames = [
  [3,-1, -.425,-.098, -.350,-.208],
  [1, 2, -.316,-.395, -.353,-.347],
  [4,-1, -.106,-.410, -.082,-.401],
  [3, 3,  .165,-.405,  .238,-.369],
  [2,-1,  .402,-.224,  .340,-.214],
  [4, 0,  .439, .088,  .362, .184],
  [0,-1,  .252, .360,  .234, .325],
  [0, 1,  .018, .380, -.030, .350],
  [1,-1, -.214, .345, -.300, .295],
  [2, 0, -.406, .237, -.375, .155]
];

export function createLens({hero, portrait, frames, gallery, work, panels, index, projects, studio, examples, openingModule}) {
  const root = document.documentElement;
  root.classList.add('lens-edition');
  // Keep the original editorial statement as an epilogue to the work.
  index.after(document.getElementById('manifesto'));
  const stage = document.createElement('div');
  stage.className = 'lens-stage';
  stage.hidden = true;
  stage.innerHTML = `
    <div class="lens-aperture">
      <div class="lens-space"></div>
      <div class="lens-scene">
        <div class="lens-graduations">
          <svg viewBox="0 0 600 600" fill="none" stroke="currentColor">
            <g stroke-width=".55">${register}</g>
            <circle cx="300" cy="300" r="278" stroke-width=".35" stroke-dasharray="1 3"/>
            <g stroke-width="1.5"><path d="M21 300h16 M563 300h16 M300 21v16 M300 563v16"/></g>
          </svg>
        </div>
        <div class="lens-cards"></div>
        <div class="lens-heading" aria-hidden="true">
          <small>01 — 05 &nbsp; / &nbsp; Portfolio</small>
          <strong>Selected</strong>
          <strong>Work<i></i></strong>
        </div>
      </div>
      <div class="lens-glass"></div>
      <div class="lens-hero-card"><img alt="" src="${projects[0].img}"></div>
    </div>
    <div class="lens-rim"></div>
    <div class="lens-aim"></div>
    <div class="lens-counter" aria-hidden="true">ZB <b></b></div>`;
  hero.append(stage);
  const el = name => stage.querySelector('.lens-' + name);
  const aperture = el('aperture'), space = el('space'), scene = el('scene');
  const heading = el('heading'), dial = el('graduations'), aim = el('aim');
  const rim = el('rim'), glare = el('glass'), counter = el('counter');
  const readout = counter.querySelector('b');
  const lead = el('hero-card'), cover = lead.querySelector('img');
  lead.style.setProperty('--soft', projects[0].soft);
  const lesson = examples?.createIntro(scene, projects[0]);
  const still = new Image();
  const instrument = openingModule?.mount({hero,work,aperture,scene,ramp,mix});
  if (!instrument) {
    if (studio) still.fetchPriority = 'high';
    still.src = studio ? '/studio/focus/art/portrait.webp' : '/studio/a/portrait.webp';
    still.alt = '';
    still.className = 'lens-base';
    still.hidden = !studio;
    frames.after(still);
  }
  const plates = (examples ? [] : shots).map(([project, shot, ...params], n) => {
    const [i, k] = studio ? studioFrames[n] : [project, shot];
    const wide = studio ? studioFrames[n].slice(2, 4) : params.slice(0, 2);
    const narrow = studio ? studioFrames[n].slice(4) : narrowShots[n];
    const factor = studio ? (k < 0 ? 1.03 : .76) : 1;
    const p = projects[i];
    const tile = document.createElement('button');
    tile.className = 'lens-card';
    tile.type = 'button';
    tile.setAttribute('aria-label', 'View ' + p.title + (studio ? (k < 0 ? ' concept art' : ' project image') : ''));
    tile.innerHTML = `<img alt="" src="${k < 0 ? p.img : p.gallery[k][0]}"><small>0${i+1} / ${p.cat}</small><span>${p.title} ↗</span>`;
    tile.dataset.open = i;
    tile.dataset.current = k + 1;
    el('cards').append(tile);
    return {tile, wide, narrow, params, factor};
  });

  // One measurement per layout, independent of old or in-flight transforms.
  const allowed = matchMedia('(prefers-reduced-motion:no-preference) and (min-height:570px)');
  const home = hero.parentNode;
  const copy = hero.querySelector('.hero-copy');
  let previous, active, width, height, mobile, travel, point, target;
  let raf = 0, lastTime = 0, destination = 0;
  function measure() {
    cancelAnimationFrame(raf);
    raf = 0;
    previous = -1;
    active = allowed.matches;
    root.classList.toggle('is-rolling', active);
    if (instrument && !active) instrument.measure(false,0);
    if (!active) {
      stage.hidden = true;
      hero.removeAttribute('data-away');
      hero.inert = work.inert = gallery.inert = index.inert = false;
      copy.inert = portrait.inert = false;
      portrait.style.removeProperty('transform');
      portrait.style.removeProperty('visibility');
      index.style.removeProperty('opacity');
      still.hidden = !studio;
      portrait.style.removeProperty('--sweep');
      for (const prop of ['--t','--exit','--shade','--cover']) hero.style.removeProperty(prop);
      for (const prop of ['--lift','--arrive','--copy-lift','--image-ready']) gallery.style.removeProperty(prop);
      for (const node of [work,index]) node.style.removeProperty('--lift');
      return;
    }
    width = hero.clientWidth;
    height = hero.clientHeight;
    mobile = width <= 820;
    home.style.setProperty('--travel', (examples ? 155 : mobile ? 217 : 245) + 'svh');
    travel = home.offsetHeight - height;
    if (instrument) instrument.measure(true,travel);
    else {
      const w = portrait.offsetWidth, h = portrait.offsetHeight;
      const size = Math.max(w, h);
      const yAlign = parseFloat(getComputedStyle(still).objectPosition.split(' ')[1]) / 100;
      const x = (w - size) / 2 + size * glass.x;
      const y = (h - size) * yAlign + size * glass.y;
      point = {
        x, y, left:x + portrait.offsetLeft, top:y + portrait.offsetTop,
        w:size * glass.w, h:size * glass.h,
        zoom:Math.min(5.2, Math.max(2.85, Math.min(width * .32, height * .38) / (size * glass.w)))
      };
    }
    plates.forEach(({tile, params, factor},i) => {
      const maxWidth = mobile && studio ? 1.12 : mobile ? 1.30 : .93;
      const w = Math.min(width * maxWidth, height * (mobile ? .91 : 1.40)) * params[2] * factor;
      tile.style.width = px(w);
      tile.style.height = px(w * (studio ? 2 / 3 : i % 3 === 1 ? .75 : .61));
    });
    if (gallery.hidden) return;
    const frame = panels[0].querySelector(panels[0].classList.contains('trying') ? '.sample-picture' : '.vw-frame');
    let left = 0, top = 0;
    for (let node = frame; node && node !== gallery; node = node.offsetParent) {
      left += node.offsetLeft; top += node.offsetTop;
    }
    target = {left, top, w:frame.clientWidth, h:frame.clientHeight};
  }

  function camera(p) {
    const {x, y, left, top, w, h, zoom} = point;
    const push = ramp(0,.35,p);
    const move = ramp(0,.27,p);
    const open = ramp(.295,.495,p);
    const cx = mix(left, width / 2, move);
    const cy = mix(top, height / 2, move);
    const scale = Math.pow(zoom, push);
    const angle = -3.4 * push;
    const a = angle * Math.PI / 180;
    const dx = cx - (x * Math.cos(a) - y * Math.sin(a)) * scale;
    const dy = cy - (x * Math.sin(a) + y * Math.cos(a)) * scale;
    portrait.style.transform = p === 0 ? 'none' :
      `translate3d(${px(dx - (left-x))},${px(dy - (top-y))},0) rotate(${angle}deg) scale(${scale})`;
    if (studio) {
      portrait.style.setProperty('--sweep', ramp(0,.146,p));
    } else {
      const altPhoto = !frames.lastElementChild.src.endsWith('/portrait.webp');
      still.hidden = !altPhoto || p === 0;
      if (altPhoto) still.style.opacity = ramp(.01,.13,p);
    }
    hero.style.setProperty('--exit',ramp(.01,.205,p));
    hero.style.setProperty('--t',clamp(p * 6.5));
    hero.style.setProperty('--shade',1 - ramp(0,.12,p));
    const apertureWidth = mix(w * scale,width * 1.18,open);
    const apertureHeight = mix(h * scale,height * 1.21,open);
    const rx = cx - apertureWidth / 2, ry = cy - apertureHeight / 2;
    // Clip-path percentages are relative to the viewport, unlike border-radius.
    // Share absolute radii to keep the fine reflection on the aperture edge.
    const radii = (fractions, length) => fractions.map(f => px(length * mix(f,.06,open))).join(' ');
    const shape = radii([.39,.43,.42,.43],apertureWidth) + ' / ' + radii([.32,.31,.57,.59],apertureHeight);
    const bounds = [ry,width-rx-apertureWidth,height-ry-apertureHeight,rx].map(px).join(' ');
    aperture.style.clipPath = open < 1 ? 'inset(' + bounds + ' round ' + shape + ')' : 'none';
    aperture.style.opacity = ramp(.10,.295,p);
    rim.style.borderRadius = shape;
    box(rim,rx,ry,apertureWidth,apertureHeight);
    rim.style.opacity = ramp(.10,.24,p) * (1-ramp(.39,.48,p));
    box(aim, cx-w*scale*.72, cy-h*scale*.72, w*scale*1.44, h*scale*1.44);
    aim.style.opacity = ramp(.01,.08,p) * (1 - ramp(.15,.26,p));
    glare.style.opacity = 1 - ramp(.25,.46,p);
    if (lesson) return {rx,ry,apertureWidth,apertureHeight};
    const preScale = mix(mobile ? .23 : .34, 1, ramp(.265,.506,p));
    scene.style.transform = `translate(${px(cx-width/2)},${px(cy-height/2)}) scale(${preScale})`;
  }

  function orbit(p) {
    const advance = ramp(.22,.63,p);
    const fly = ramp(.594,.846,p);
    const intro = ramp(.19,.51,p);
    const yaw = mix(-.57, .025, advance) + .43 * fly;
    const axisX = Math.min(width, height * 2.04);
    const axisY = Math.min(height, width * (mobile ? 1.84 : 1.18));
    plates.forEach(({tile, wide, narrow, params}) => {
      const [,,,tilt,roll,depth] = params;
      const [u,v] = mobile ? narrow : wide;
      const turn = yaw * (.62 + .52 * depth);
      const growth = (1 - (1-advance) * (.44 + .24 * depth)) * (1 + fly * (1.7 + depth));
      const tx = axisX * (u * Math.cos(turn) - v * Math.sin(turn) * .63) * growth * (mobile ? .95 : .90);
      const ty = axisY * (v * Math.cos(turn) + u * Math.sin(turn)) * growth * (mobile ? .94 : .82);
      const rotation = roll + turn * 38;
      tile.style.transform = `translate(-50%,-50%) translate3d(${px(width/2 + tx)},${px(height/2 + ty)},0) perspective(960px) rotateZ(${rotation}deg) rotateY(${tilt * (1.23-intro*.43)}deg) rotateX(${-v*24}deg) scale(${growth})`;
      tile.style.opacity = (.84 + .16 * intro) * (1 - ramp(.701,.846,p));
    });
    dial.style.transform = `translate(-50%,-50%) rotate(${yaw * -105}deg) scale(${.57 + .43*intro + fly*.6})`;
    dial.style.opacity = .76 * (1 - ramp(.605,.755,p));
    const reveal = ramp(.26,.491,p), exit = ramp(.595,.725,p);
    heading.style.opacity = reveal * (1-exit);
    heading.style.transform = `scale(${.48 + .52*reveal + exit * 1.22}) rotate(${-6 * (1-reveal)}deg)`;
    counter.style.opacity = ramp(.405,.50,p) * (1 - ramp(.68,.81,p));
    readout.textContent = '01  /  ' + String(Math.round(p*100)).padStart(3,'0') + '%';
  }

  function land(p) {
    const flying = ramp(.59,.83,p);
    const place = ramp(.79,.99,p);
    const inIndex = gallery.hidden;
    const fade = inIndex ? ramp(.616,.772,p) : ramp(.817,.966,p);
    const src = panels[0].querySelector('.vw-frame .is-cur').src;
    if (cover.src !== src) cover.src = src;
    const end = inIndex ? {left:0, top:0, w:width, h:height} : target;
    const isArt = studio && src.endsWith(projects[0].img);
    const size = isArt ? Math.min(width*.86, height*1.12) : Math.min(width*.80, height*.70);
    const w = mix(size, end.w, place), h = mix(isArt ? size*2/3 : size, end.h, place);
    const cx = mix(width/2, end.left + end.w/2, place);
    const cy = mix(height/2, end.top + end.h/2, place);
    box(lead, cx - w/2, cy - h/2, w, h);
    const bank = 1 - flying;
    lead.style.transform = `perspective(1400px) translateY(${bank*17}svh) rotateX(${bank*37}deg) rotateY(${bank*-48}deg) rotateZ(${bank*15}deg) scale(${.035 + .965*flying})`;
    lead.style.opacity = inIndex ? 0 : ramp(.636,.668,p) * (1 - ramp(.977,1,p));
    lead.style.setProperty('--edge',1-place);
    cover.style.padding = isArt ? '0px' : px(.035 * w * place);
    space.style.opacity = 1 - fade;
    hero.style.setProperty('--cover',1-fade);
    portrait.style.visibility = p > .506 ? 'hidden' : '';
    const lift = px(Math.min(0,scrollY - travel));
    const entering = p > (inIndex ? .61 : .78) && p < 1;
    for (const element of [work, gallery, index]) element.style.setProperty('--lift',entering ? lift : '0px');
    // Keep entering sticky content out of the paint order until the portal fills the screen.
    gallery.style.setProperty('--image-ready',p >= .977 || p === 0 ? 1 : 0);
    gallery.style.setProperty('--arrive',fade);
    gallery.style.setProperty('--copy-lift',px((1-fade)*64));
    if (inIndex) index.style.opacity = p === 0 ? 1 : fade;
  }

  function draw(p) {
    if (p === previous) return;
    previous = p;
    stage.hidden = p === 0 || p === 1;
    hero.toggleAttribute('data-away', p === 1);
    const selecting = !examples && p >= .414 && p <= .666;
    copy.inert = p > .12;
    portrait.inert = p > .048;
    stage.inert = !selecting;
    work.inert = gallery.inert = index.inert = p > 0 && p < (gallery.hidden ? .80 : .975);
    if (instrument) instrument.draw(p);
    const windowBox = !instrument && p < 1 ? camera(Math.min(.51,p)) : null;
    if (lesson) {
      lesson({p, width, height, windowBox, target, hero, portrait, gallery, work, index, travel, ramp, mix, box});
    } else {
      if (!stage.hidden) orbit(p);
      land(p);
    }
  }

  // Soften discrete mouse-wheel steps. Do not intercept scrolling or animate
  // chapter jumps, range input, restored positions, or the end of the handoff.
  function animate(now) {
    const dt = Math.max(6, Math.min(42,now - lastTime));
    lastTime = now;
    const next = mix(previous, destination, 1 - Math.exp(-dt / 52));
    const done = Math.abs(next - destination) * travel < .55;
    draw(done ? destination : next);
    raf = done ? 0 : requestAnimationFrame(animate);
  }
  function update(scroll) {
    if (!active) return;
    destination = scroll > travel - 1 ? 1 : clamp(scroll / travel);
    if (destination === previous && !raf) return;
    const gap = Math.abs(destination - previous);
    if (previous < 0 || gap > .19 || destination === 0 || destination >= .97 ||
        document.querySelector('#scrub:active')) {
      cancelAnimationFrame(raf);
      raf = 0;
      draw(destination);
    } else if (!raf) {
      lastTime = performance.now() - 12;
      animate(performance.now());
    }
  }
  return {measure, update};
}
