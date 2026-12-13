import {clips} from './cases.js';
export {setClip} from './cases.js';

const clamp = x => Math.min(1, Math.max(0, x));
const reduced = matchMedia('(prefers-reduced-motion:reduce)');
const number = i => String(i + 1).padStart(2, '0');

function attachFilm(panel, {file, title: name, caption: description, seconds}) {
  const clock = t => '00:' + String(t).padStart(2,'0');
  const viewer = panel.querySelector('.pn-viewer');
  const cover = viewer.querySelector('.vw-frame');
  const caption = viewer.querySelector('.vw-cap');
  viewer.classList.add('with-film');
  viewer.insertAdjacentHTML('beforeend', `
    <button class="watch-demo" type="button" aria-label="Watch demo — ${name}, ${seconds} seconds">
      <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 3 17 10 5 17Z" fill="currentColor"/></svg>
      Watch demo <span>${clock(seconds)}</span>
    </button>
    <div class="film-view" hidden>
      <video playsinline muted preload="none" src="/studio/focus/demos/${file}.mp4"
        aria-label="${name}" aria-description="${description}"></video>
      <button type="button" class="demo-close" aria-label="Close demo">×</button>
      <div class="demo-controls">
        <button type="button" aria-label="Play demo"><svg viewBox="0 0 20 20" fill="currentColor"><path d="M5 3 17 10 5 17Z"/></svg></button>
        <input type="range" min="0" max="${seconds}" value="0" step="0.05" aria-label="Demo position">
        <output aria-live="off">00:00 / ${clock(seconds)}</output>
        <button type="button" aria-label="Full screen"><svg viewBox="0 0 20 20" stroke="currentColor" fill="none" stroke-width="1.8"><path d="M3 8V3h5m4 0h5v5m0 4v5h-5m-4 0H3v-5"/></svg></button>
      </div>
    </div>
    <p class="vw-cap film-description" hidden><span>DEMO</span><em>${name}</em></p>`);
  const start = viewer.querySelector('.watch-demo');
  const film = viewer.querySelector('.film-view');
  const desc = viewer.querySelector('.film-description');
  const video = film.querySelector('video');
  const close = film.querySelector('.demo-close');
  const [togglePlay, expand] = film.querySelectorAll('.demo-controls button');
  const seek = film.querySelector('input');
  const time = film.querySelector('output');
  const play = () => video.play().catch(error => {
    if (error.name !== 'AbortError') video.controls = true;
  });
  function displayTime() {
    if (!video.duration) return;
    seek.max = video.duration;
    seek.value = video.currentTime;
    seek.style.setProperty('--played', (100*video.currentTime/video.duration) + '%');
    const elapsed = video.ended ? Math.ceil(video.duration) : Math.floor(video.currentTime);
    time.value = clock(elapsed) + ' / ' + clock(Math.ceil(video.duration));
  }
  function displayState() {
    togglePlay.setAttribute('aria-label', video.paused ? 'Play demo' : 'Pause demo');
    togglePlay.querySelector('path').setAttribute('d', video.paused ? 'M5 3 17 10 5 17Z' : 'M4 3H8V17H4ZM12 3H16V17H12Z');
  }
  video.onplay = video.onpause = displayState;
  video.onloadedmetadata = video.ontimeupdate = video.onended = displayTime;
  video.onclick = togglePlay.onclick = () => video.paused ? play() : video.pause();
  seek.oninput = () => { if (video.duration) video.currentTime = Number(seek.value); };
  expand.hidden = !document.fullscreenEnabled && !video.webkitEnterFullscreen;
  expand.onclick = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (document.fullscreenEnabled) film.requestFullscreen();
    else video.webkitEnterFullscreen?.();
  };
  film.onfullscreenchange = () => expand.setAttribute('aria-label',document.fullscreenElement ? 'Exit full screen' : 'Full screen');
  function toggle(open, focus=false) {
    if (open !== film.hidden) return;
    cover.inert = start.hidden = caption.hidden = open;
    desc.hidden = film.hidden = !open;
    if (open) {
      play();
      if (focus) togglePlay.focus({preventScroll:true});
    } else {
      video.pause();
      if (document.fullscreenElement === film) document.exitFullscreen();
      if (focus) start.focus({preventScroll:true});
    }
  }
  start.onclick = () => toggle(true, true);
  close.onclick = () => toggle(false, true);
  film.onkeydown = e => {
    e.stopPropagation();
    if (e.key === 'Escape' && !document.fullscreenElement) toggle(false, true);
  };
  panel.addEventListener('click', e => {
    if (e.target.closest('[data-slide], [data-open]')) toggle(false);
  });
  new IntersectionObserver(([entry]) => {
    if (entry.intersectionRatio < .4 && !document.fullscreenElement && !video.webkitDisplayingFullscreen) toggle(false);
  }, {threshold:.4}).observe(viewer);
}

function photoViewer(layout, photos) {
  const stage = document.createElement('div');
  stage.className = 'camera-stage';
  layout.append(stage);
  stage.innerHTML = `
    <div class="camera-product">
      <canvas aria-hidden="true"></canvas>
      <img class="print-preview" alt="" loading="lazy">
    </div>
    <div class="camera-actions">
      <button class="camera-turn" type="button">
        <svg viewBox="0 0 28 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M9 17C-2 15-1 6 14 6s16 9 5 11M5 12l5 5-6 3M23 12l-5 5 6 3"/></svg>
        <span>Flip camera</span>
      </button>
      <span class="drag-note">Drag to rotate</span>
    </div>
    <div class="contact-sheet">
      <div class="contact-prints" role="group" aria-label="Choose a photo">
        ${photos.map(({src, title},i) => `<button type="button" aria-label="Show ${title}" aria-pressed="${!i}"><img src="${src}" alt="" loading="lazy"></button>`).join('')}
      </div>
      <p class="print-title" aria-live="polite"></p>
      <button class="open-print" type="button">View photo <span aria-hidden="true">↗</span></button>
    </div>
    <dialog class="photo-viewer" aria-label="Life photos">
      <button class="close-print" type="button" aria-label="Close photo">×</button>
      <img alt="">
      <div><button type="button" aria-label="Previous photo">←</button><span aria-live="polite"></span><button type="button" aria-label="Next photo">→</button></div>
    </dialog>`;
  const canvas = stage.querySelector('canvas');
  const fallback = stage.querySelector('.print-preview');
  const prints = [...stage.querySelectorAll('.contact-prints button')];
  const turn = stage.querySelector('.camera-turn');
  const title = stage.querySelector('.print-title');
  const modal = stage.querySelector('dialog');
  const full = modal.querySelector('img');
  const rail = layout.parentElement;

  let current = 0, camera, drag, frame, lastTime;
  const front = -.48, back = -Math.PI + .04;
  let angle = front, target = front, manualAt = null;
  let pitch = 0, targetPitch = 0;
  let visible = false;
  function paint(time) {
    frame = 0;
    if (!camera || !visible) return;
    const dt = Math.min(64, time - lastTime || 16);
    lastTime = time;
    const amount = reduced.matches ? 1 : 1 - Math.exp(-dt / (drag ? 42 : 115));
    angle += (target - angle) * amount;
    pitch += (targetPitch - pitch) * amount;
    camera.draw(angle, pitch);
    if (Math.abs(target-angle) + Math.abs(targetPitch-pitch) > .0008) invalidate();
  }
  function invalidate() {
    if (camera && visible && !frame) frame = requestAnimationFrame(paint);
  }
  function rotateTo(dest) {
    manualAt = rail.getBoundingClientRect().top;
    target += Math.atan2(Math.sin(dest-target), Math.cos(dest-target));
    invalidate();
  }
  function setPhoto(index) {
    current = (index + photos.length) % photos.length;
    const {src, title:caption, alt} = photos[current];
    title.innerHTML = '<small>' + number(current) + ' / ' + number(photos.length-1) + '</small>' + caption;
    prints.forEach((b,i) => b.setAttribute('aria-pressed',String(i===current)));
    modal.querySelector('span').textContent = number(current) + '   /   ' + caption;
    if (modal.open) full.src = src;
    fallback.src = src;
    full.alt = fallback.alt = alt;
    refreshScreen();
  }
  // Each texture keeps a separate image, even while the fallback switches sources.
  function refreshScreen() {
    const photo = prints[current].querySelector('img');
    if (camera && photo.complete && photo.naturalWidth) camera.showPhoto(photo);
  }
  for (const button of prints) button.querySelector('img').onload = refreshScreen;
  setPhoto(0);
  prints.forEach((button,i) => button.onclick = () => {
    setPhoto(i);
    rotateTo(back);
  });
  function openPrint() {
    full.src = photos[current].src;
    modal.showModal();
  }
  stage.querySelector('.open-print').onclick = openPrint;
  modal.querySelector('.close-print').onclick = () => modal.close();
  modal.onclick = e => { if (e.target === modal) modal.close(); };
  modal.querySelector('div button:first-child').onclick = () => setPhoto(current-1);
  modal.querySelector('div button:last-child').onclick = () => setPhoto(current+1);
  stage.onkeydown = e => {
    if (!['ArrowLeft','ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    setPhoto(current + (e.key==='ArrowRight' ? 1 : -1));
    rotateTo(back);
    if (!modal.open) prints[current].focus({preventScroll:true});
  };
  turn.onclick = () => rotateTo(Math.cos(target)>0 ? back : front);
  canvas.onpointerdown = e => {
    if (!e.isPrimary || e.button !== 0 || !camera) return;
    canvas.setPointerCapture(e.pointerId);
    drag = {x:e.clientX, y:e.clientY, angle};
    target = angle;
    manualAt = rail.getBoundingClientRect().top;
  };
  canvas.onpointermove = e => {
    if (!drag || !canvas.hasPointerCapture(e.pointerId)) return;
    target = drag.angle + (e.clientX - drag.x) / canvas.clientWidth * 6.3;
    targetPitch = Math.max(-.42,Math.min(.42,(e.clientY - drag.y)/canvas.clientHeight));
    invalidate();
  };
  canvas.onpointercancel = () => {
    drag = null;
    targetPitch = 0;
    invalidate();
  };
  canvas.onpointerup = e => {
    if (!drag) return;
    const tap = Math.hypot(e.clientX-drag.x, e.clientY-drag.y)<6;
    drag = null;
    targetPitch = 0;
    if (tap && Math.cos(target) < -.8) openPrint();
    else if (tap) rotateTo(back);
    invalidate();
  };

  function update() {
    const rect = rail.getBoundingClientRect();
    const on = rect.bottom > 0 && rect.top < innerHeight;
    if (!on) { visible = false; return; }
    const distance = rect.height - layout.offsetHeight;
    const t = reduced.matches || distance<1 ? 0 : clamp((-rect.top/distance-.03)/.74);
    const scrollAngle = front + (back-front) * t*t*(3-2*t);
    if (manualAt != null && Math.abs(manualAt-rect.top)>56 && distance>1) manualAt = null;
    if (!drag && manualAt == null) {
      const next = scrollAngle + Math.round((target-scrollAngle)/(2*Math.PI))*Math.PI*2;
      if (next !== target) { target = next; invalidate(); }
    }
    if (!visible) {
      visible = true;
      angle = target;
      invalidate();
    }
  }
  function usePhotos() {
    camera = null;
    stage.classList.remove('has-model');
    rail.classList.add('prints-only');
  }
  canvas.addEventListener('webglcontextlost', usePhotos);
  const loader = new IntersectionObserver(async ([entry]) => {
    if (!entry.isIntersecting) return;
    loader.disconnect();
    try {
      const {createCamera} = await import('./camera.js');
      camera = createCamera(canvas, invalidate);
      stage.classList.add('has-model');
      refreshScreen();
      update();
      invalidate();
    } catch (error) {
      console.warn('Using the Life photo viewer', error);
      usePhotos();
    }
  }, {rootMargin:'900px 0px'});
  loader.observe(rail);
  return update;
}

export function mount(panels) {
  const styles = document.querySelector('#afterStyles');
  styles.media = 'all';
  clips.forEach((clip,i) => attachFilm(panels[i], clip));
  document.getElementById('case').addEventListener('close', () => {
    document.querySelector('#case .sample-clip video')?.pause();
  });
  const layout = document.querySelector('#life .life-layout');
  const rail = document.createElement('div');
  rail.id = 'camera';
  layout.before(rail);
  rail.after(layout.querySelector('.hobbies'));
  rail.append(layout);
  layout.querySelector('.kicker').textContent = 'Life   /   Turku, Finland';
  const names = ['In the forest','At my desk','Night court'];
  const photos = [...document.querySelectorAll('.hobby .h-photo')].map(({src, alt}, i) => ({src, alt, title:names[i]}));
  const update = photoViewer(layout, photos);
  const anchor = location.hash;
  if (['#camera','#work'].includes(anchor)) {
    const align = () => document.fonts.ready.then(() => requestAnimationFrame(() => {
      if (location.hash === anchor) document.querySelector(anchor).scrollIntoView({behavior:'instant'});
    }));
    if (styles.sheet) align();
    else styles.addEventListener('load',align,{once:true});
  }
  return update;
}
