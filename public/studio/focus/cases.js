// All examples run locally. Screens and case studies use the original project data.
const find = (root, selector) => root.querySelector(selector);
const pad = n => String(n).padStart(2, '0');

export const clips = [
  {
    file: 'lilt-finnish', type: 'Product film', seconds: 37, width: 1080, height: 1920,
    poster: '/studio/a/lilt/film-poster.webp',
    title: 'Learning Finnish with QiuQiu',
    caption: 'Follow a lesson from the daily plan through vocabulary and shadowing. In Reading Practice, QiuQiu opens over the story so the learner can ask about the passage.'
  },
  {
    file: 'baolu-stops', type: 'Portfolio demo', seconds: 12, width: 960, height: 1000,
    title: 'Six stops on one route',
    caption: 'This portfolio demo uses the delivery map to show how a carrier can mark a stop as delivered, flag a problem and check the remaining count.'
  }
];

export function setClip(sheet, i) {
  find(sheet, '.sample-clip')?.remove();
  if (!clips[i]) return;
  const {file, title, caption, type, seconds, width, height, poster} = clips[i];
  find(sheet, '.case-story').insertAdjacentHTML('afterend', `
    <figure class="sample-clip">
      <video src="/studio/focus/demos/${file}.mp4" ${poster ? `poster="${poster}"` : ''} controls muted playsinline preload="metadata"
        aria-label="${title}" aria-describedby="clipDescription" width="${width}" height="${height}"></video>
      <figcaption id="clipDescription"><small>${type} · ${seconds} s</small><strong>${title}</strong>${caption}</figcaption>
    </figure>`);
}

export function mount({panels, projects, layout}) {
  document.documentElement.classList.add('case-edition');
  const demos = [vocabulary, delivery, avatar, inspect, exhibitions];
  demos.forEach((build, i) => {
    const panel = panels[i];
    const viewer = find(panel, '.pn-viewer');
    const example = document.createElement('div');
    example.className = 'example';
    example.innerHTML = `
      <div class="example-top">
        <div role="group" aria-label="${projects[i].title} preview">
          <button type="button" aria-pressed="true">Try demo</button>
          <button type="button" aria-pressed="false">Originals</button>
        </div>
        <span></span>
      </div>
      <section class="sample" aria-label="${projects[i].title} portfolio demonstration"></section>`;
    panel.classList.add('trying');
    viewer.before(example);
    example.append(viewer);
    viewer.hidden = true;
    const sample = find(example, '.sample');
    const label = find(example, '.example-top > span');
    const title = build(sample, projects[i]);
    label.textContent = title;
    const modes = example.querySelectorAll('.example-top button');
    modes.forEach((b, n) => b.addEventListener('click', () => {
      if (b.getAttribute('aria-pressed') === 'true') return;
      modes.forEach(button => button.setAttribute('aria-pressed', button === b));
      sample.hidden = n === 1;
      viewer.hidden = n === 0;
      label.textContent = n ? 'Project gallery' : title;
      panel.classList.toggle('trying', !n);
      layout();
    }));
  });
}

// The same illustration seen through the glasses docks in the first exercise.
export function createIntro(scene, project) {
  scene.innerHTML = `<div class="sample-entrance">
    <img alt="" src="${project.gallery[0][0]}">
    <div><small>01 &nbsp; / &nbsp; Finnish vocabulary</small><strong>LILT</strong></div>
  </div>`;
  const image = scene.firstElementChild;
  const title = image.lastElementChild;
  return ({p, width, height, windowBox, target, hero, portrait, gallery, work, index, travel, ramp, mix, box}) => {
    const entering = p > .52 && p < 1;
    const dock = ramp(.59,.912,p);
    const fade = ramp(.784,.95,p);
    const showingLesson = !gallery.hidden && gallery.querySelector('.panel').classList.contains('trying');
    const end = showingLesson ? target : {left:0, top:0, w:width, h:height};
    // Fit the whole lake into the reflection before widening to the viewport.
    if (p < .49) {
      const {rx, ry, apertureWidth, apertureHeight} = windowBox;
      const zoom = ramp(.32,.49,p);
      box(image, rx*(1-zoom), ry*(1-zoom),
        mix(apertureWidth,width,zoom), mix(apertureHeight,height,zoom));
    } else {
      box(image, end.left*dock, end.top*dock, mix(width,end.w,dock), mix(height,end.h,dock));
    }
    title.style.opacity = ramp(.424,.51,p) * (1-ramp(.612,.77,p));
    image.style.opacity = showingLesson ? 1-ramp(.925,.974,p) : 1-fade;
    hero.style.setProperty('--cover', 1-fade);
    portrait.style.visibility = p > .50 ? 'hidden' : '';
    const lift = entering ? Math.min(0,scrollY-travel) + 'px' : '0px';
    for (const node of [work, gallery, index]) node.style.setProperty('--lift',lift);
    gallery.style.setProperty('--arrive',fade);
    gallery.style.setProperty('--exercise',ramp(.886,.965,p));
    gallery.style.setProperty('--copy-lift', (1-fade)*36 + 'px');
    if (gallery.hidden) index.style.opacity = p === 0 ? 1 : fade;
  };
}

function vocabulary(root, project) {
  const words = [
    ['järvi', 'lake', 48, 38],
    ['mökki', 'cottage', 88, 29],
    ['kartta', 'map', 67, 75]
  ];
  root.classList.add('lesson');
  root.innerHTML = `
    <div class="sample-picture">
      <img src="${project.gallery[0][0]}" alt="A Finnish lakeside cottage and a reader following a map">
      ${words.map(([, meaning, x, y], i) => `<button type="button" style="left:${x}%;top:${y}%" aria-label="Choose the ${meaning}"><span>${i+1}</span></button>`).join('')}
    </div>
    <div class="lesson-card">
      <div aria-live="polite"><small></small><strong lang="fi"></strong><span></span></div>
      <button type="button" class="sample-action"></button>
    </div>`;
  const pins = root.querySelectorAll('.sample-picture button');
  const action = find(root,'.sample-action');
  const order = [1, 0, 2];
  let step = 0, solved = false;
  function show(choice = -1, hint = false) {
    const n = order[step];
    solved = choice === n;
    pins.forEach((pin,i) => {
      pin.dataset.result = i !== choice ? '' : solved ? 'correct' : 'miss';
      pin.firstElementChild.textContent = i !== choice ? i+1 : solved ? '✓' : '×';
    });
    const prompt = solved ? (hint ? 'Answer' : 'Correct') : choice < 0 ? 'Find the object' : 'Try again';
    find(root,'small').textContent = prompt + ' · ' + pad(step + 1) + ' / 03';
    find(root,'strong').textContent = words[n][0];
    find(root,'.lesson-card span').textContent = solved ? words[n][1] : '';
    action.textContent = solved ? (step === order.length - 1 ? 'Start over' : 'Next word →') : 'Show answer';
  }
  pins.forEach((pin,i) => pin.addEventListener('click', () => {
    if (solved) step = order.indexOf(i);
    show(i, solved);
  }));
  action.addEventListener('click', () => {
    if (!solved) return show(order[step], true);
    step = (step + 1) % order.length;
    show();
  });
  show();
  return 'Finnish vocabulary';
}

function delivery(root, project) {
  // Coordinates in the six-stop map on the original Baolu Route poster.
  const stops = [[503,592,0],[659,632,1],[363,703,2],[478,752,0],[612,840,2],[382,995,0]];
  const states = ['Delivered','Issue','Pending'];
  const symbols = ['✓','!','·'];
  let active = 4;
  const model = stops.map(s => s[2]);
  root.classList.add('route');
  root.innerHTML = `
    <div class="route-map">
      <img src="${project.img}" alt="Buildings along Route 6">
      ${stops.map(([x,y]) => `<button type="button" style="left:${(x-302)/4.3}%;top:${(y-490)/5.76}%"></button>`).join('')}
    </div>
    <div class="route-controls">
      <div><small>Route 6</small><strong></strong></div>
      <div class="route-states" role="group" aria-label="Change stop status">
        ${states.map((s,i)=>`<button type="button" data-status="${i}"><i>${symbols[i]}</i>${s}</button>`).join('')}
      </div>
    </div>
    <div class="route-totals"><output></output><button type="button">Reset</button></div>`;
  const pins = root.querySelectorAll('.route-map button');
  const options = root.querySelectorAll('.route-states button');
  function update() {
    pins.forEach((pin, i) => {
      const status = model[i];
      pin.setAttribute('aria-pressed', active === i);
      pin.setAttribute('aria-label', 'Stop ' + (i+1) + ', ' + states[status]);
      pin.dataset.status = status;
      pin.textContent = symbols[status];
    });
    options.forEach((button,i) => button.setAttribute('aria-pressed', model[active] === i));
    find(root, 'strong').textContent = 'Stop ' + pad(active+1);
    const [done, issues, pending] = states.map((_,i) => model.filter(s => s === i).length);
    find(root, 'output').textContent = done + ' delivered · ' + issues + (issues === 1 ? ' issue' : ' issues') + ' · ' + pending + ' pending';
  }
  pins.forEach((pin,i) => pin.addEventListener('click', () => {active = i; update();}));
  options.forEach((b,i) => b.addEventListener('click', () => {model[active] = i; update();}));
  find(root,'.route-totals button').addEventListener('click', () => {
    stops.forEach((s,i) => model[i] = s[2]);
    active = 4;
    update();
  });
  update();
  return 'Delivery demo';
}

function avatar(root, project) {
  const stages = [
    [0, 'Editor', 'Choose a part', 'The editor sends each change to the avatar system.'],
    [1, 'Presets', 'Look up a preset', 'ScriptableObjects hold the available parts and color options.'],
    [2, 'Result', 'Restore a character', 'The saved choices can recreate a character when the player returns.']
  ];
  root.classList.add('avatar-steps');
  root.innerHTML = `
    <div class="avatar-visual">${stages.map(([k]) => `<img loading="lazy" src="${project.gallery[k][0]}" alt="${project.gallery[k][1]}">`).join('')}</div>
    <div class="avatar-info">
      ${stages.map(([,label],i) => `<button type="button"><small>${pad(i+1)}</small>${label}</button>`).join('')}
      <div aria-live="polite"><strong></strong><p></p></div>
    </div>`;
  const tabs = root.querySelectorAll('button');
  const pictures = root.querySelectorAll('img');
  function select(index) {
    tabs.forEach((b,i) => {
      b.setAttribute('aria-pressed', index === i);
      pictures[i].hidden = index !== i;
    });
    find(root,'strong').textContent = stages[index][2];
    find(root,'p').textContent = stages[index][3];
  }
  tabs.forEach((b,i) => b.addEventListener('click', () => select(i)));
  select(0);
  return 'Avatar system';
}

function inspect(root, project) {
  root.classList.add('study');
  root.innerHTML = `
    <div class="study-window">
      <img src="${project.img}" draggable="false" alt="${project.coverCap}">
    </div>
    <div class="study-controls">
      <label>Zoom <input type="range" min="1" max="3" step=".1" value="1" aria-label="Image zoom"></label>
      <button type="button">Reset</button>
      <a target="_blank" rel="noreferrer" href="${project.coverLink}">Open exhibition ↗</a>
    </div>`;
  const area = find(root,'.study-window'), image = find(area,'img');
  const zoom = find(root,'input');
  let x = 0, y = 0, start;
  function paint() {
    const z = zoom.valueAsNumber;
    const clamp = value => Math.max((1-z)/2, Math.min((z-1)/2,value));
    x = clamp(x);
    y = clamp(y);
    image.style.transform = 'translate(' + x*100 + '%, ' + y*100 + '%) scale(' + z + ')';
    area.classList.toggle('zoomed',z > 1);
    area.tabIndex = z > 1 ? 0 : -1;
    area.setAttribute('aria-label', z > 1 ? 'Pan the exhibition image using arrow keys' : 'Exhibition image');
  }
  function reset() { zoom.value = 1; paint(); }
  zoom.addEventListener('input',paint);
  find(root,'button').addEventListener('click', reset);
  area.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return;
    area.setPointerCapture(e.pointerId);
    start = {x, y, left:e.clientX, top:e.clientY};
  });
  area.addEventListener('pointermove', e => {
    if (!area.hasPointerCapture(e.pointerId) || !start) return;
    x = start.x + (e.clientX-start.left) / area.clientWidth;
    y = start.y + (e.clientY-start.top) / area.clientHeight;
    paint();
  });
  area.addEventListener('pointerup', e => {
    if (!start || !e.isPrimary) return;
    if (Math.hypot(e.clientX-start.left,e.clientY-start.top) < 6) {
      if (zoom.valueAsNumber > 1) reset();
      else {
        const r = area.getBoundingClientRect();
        zoom.value = 2.5;
        x = (.5 - (e.clientX-r.left)/r.width)*2.5;
        y = (.5 - (e.clientY-r.top)/r.height)*2.5;
        paint();
      }
    }
    start = null;
  });
  area.addEventListener('pointercancel', () => {start = null;});
  area.addEventListener('keydown', e => {
    if (e.key === 'Escape') reset();
    if (!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    x += e.key === 'ArrowLeft' ? .12 : e.key === 'ArrowRight' ? -.12 : 0;
    y += e.key === 'ArrowUp' ? .12 : e.key === 'ArrowDown' ? -.12 : 0;
    paint();
  });
  paint();
  return 'Image detail';
}

function exhibitions(root, project) {
  const tours = [[project.img, project.coverCap, 'wide', project.coverLink], ...project.gallery];
  root.classList.add('tour-selector');
  root.innerHTML = `
    <a target="_blank" rel="noreferrer"><img loading="lazy" alt=""><span>Visit tour ↗</span></a>
    <div>
      <button type="button" aria-label="Previous exhibition">←</button>
      <select aria-label="Choose an exhibition"></select>
      <button type="button" aria-label="Next exhibition">→</button>
    </div>`;
  const menu = find(root,'select');
  tours.forEach(([,caption],i) => menu.add(new Option(pad(i+1)+' / '+caption.split(' · ')[0],i)));
  function select(index) {
    const i = (index+tours.length)%tours.length;
    const [src,cap,,href] = tours[i];
    menu.selectedIndex = i;
    find(root,'img').src = src;
    find(root,'img').alt = cap;
    find(root,'a').href = href;
  }
  menu.addEventListener('change', () => select(menu.selectedIndex));
  root.querySelectorAll('button').forEach((b,i) => b.addEventListener('click', () => select(menu.selectedIndex + (i ? 1 : -1))));
  select(0);
  return tours.length + ' exhibitions';
}
