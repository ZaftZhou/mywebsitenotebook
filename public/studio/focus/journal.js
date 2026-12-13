import {pages} from './sketches.js';

const css = document.createElement('link');
css.rel = 'stylesheet';
css.href = new URL('./journal.css',import.meta.url).href;
document.head.append(css);

const pad = i => String(i+1).padStart(2,'0');
const clamp = (x, max=1)=>Math.max(0,Math.min(x,max));
const smooth = x => x*x*(3-2*x);
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const compact = matchMedia('(max-height:599px), (max-width:345px) and (max-height:680px)');
const arrow = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 19 18 6M6 6h12v12"/></svg>`;
const wrap = (node,name) => {
  const box = document.createElement('div');
  box.className = name;
  box.append(...node.children);
  node.append(box);
  return box;
};

// Native document scrolling stays in charge. On pause, settle only the book or dial.
function rail(section, count, {topOf,go}, paint) {
  const stage = section.firstElementChild;
  const max = count-1;
  let goal = 0, pos = 0, last = 0, frame = 0, timer, progress = -1;
  const travel = () => Math.max(0,section.offsetHeight-stage.offsetHeight);
  const fixed = () => !compact.matches && !reduce.matches && travel()>0;
  function tick(now) {
    frame = 0;
    const dt = Math.min(42,now-last || 16);
    last = now;
    const done = Math.abs(pos-goal)<.003 || reduce.matches;
    pos = done ? goal : pos+(goal-pos)*(1-Math.exp(-dt/63));
    paint(pos);
    if (!done) frame = requestAnimationFrame(tick);
  }
  function move(value,instant=false) {
    goal = clamp(value,max);
    if (instant) pos=goal;
    if (!frame) frame = requestAnimationFrame(tick);
  }
  function update() {
    const rect = section.getBoundingClientRect();
    if (rect.bottom<0 || rect.top>innerHeight || !fixed()) return;
    const raw = clamp(-rect.top/travel())*max;
    if (raw===progress) return;
    const skip = progress<0 || Math.abs(progress-raw)>1.4;
    progress = raw;
    const floor = Math.floor(raw);
    move(floor+smooth(clamp((raw-floor-.12)/.76)),skip);
    clearTimeout(timer);
    timer = setTimeout(()=>move(Math.round(raw)),175);
  }
  function seek(i) {
    clearTimeout(timer);
    const target = clamp(i,max);
    if (fixed()) {
      go(topOf(section) + travel()*target/max);
    } else move(target,reduce.matches);
  }
  function reflow() {
    progress = -1;
    update();
    if (!fixed()) move(Math.round(pos),true);
  }
  compact.addEventListener('change',reflow);
  reduce.addEventListener('change',reflow);
  return {update, seek};
}

function notebook(section, controls) {
  const stage = wrap(section,'journal-spread');
  const head = stage.querySelector('.notebook-head');
  const list = stage.querySelector('.posts');
  const links = Array.from(list.children);
  head.querySelector('.kicker').textContent = '04   /   Field notes';
  const directory = document.createElement('div');
  directory.className = 'j-directory';
  stage.append(directory);
  directory.append(head,list);
  const book = document.createElement('div');
  book.className = 'j-reader';
  const entries = links.map((a,i)=>{
    const title = a.querySelector('strong').textContent;
    const date = a.querySelector('small').textContent.split(' · ').pop();
    const [sketch,topic,read,subtitle,question,note] = pages[i];
    const row = document.createElement('div');
    const button = document.createElement('button');
    button.type='button';
    row.className='j-entry';
    button.innerHTML = '<span>'+pad(i)+'</span><strong></strong>';
    button.querySelector('strong').textContent = title;
    button.setAttribute('aria-label','Preview '+title);
    a.setAttribute('aria-label','Read '+title);
    a.title='Read entry';
    a.replaceChildren(a.querySelector('svg'));
    list.append(row);
    row.append(button,a);
    return {title,date,sketch,topic,read,subtitle,question,note,button,row,href:a.getAttribute('href')};
  });
  const left = (entry,i) => `<div class="j-paper j-left">
    <div class="j-running"><span>${entry.date}</span><b>${pad(i)}</b></div>
    <div class="j-copy"><strong>${entry.subtitle}</strong><i></i>
    <p>${entry.question}</p></div>
    <div class="j-colophon">${entry.topic}<br>${entry.read} read</div>
  </div>`;
  const right = (entry,i) => `<div class="j-paper j-right" data-figure="${i}">
    <div class="j-running"><span>Fig. ${pad(i)}</span><b>✳</b></div>
    ${entry.sketch}<em>${entry.note}</em>
  </div>`;
  book.innerHTML = `
    <div class="j-table">
      <div class="j-volume" role="group" tabindex="0" aria-label="Notebook preview. Use left and right arrows to turn pages.">
        <div class="j-cover"></div>
        <div class="j-edges"></div>
        <div class="j-sheets" aria-hidden="true">
          ${left(entries[0],0)}${right(entries.at(-1),entries.length-1)}
          ${entries.slice(0,-1).map((entry,i)=>`<div class="j-leaf">
            ${right(entry,i)}${left(entries[i+1],i+1)}</div>`).join('')}
        </div>
        <div class="j-spine" aria-hidden="true">${'<i></i>'.repeat(13)}</div>
      </div>
    </div>
    <div class="j-reading">
      <div class="j-pager">
        <button type="button" aria-label="Previous entry">←</button>
        <output></output>
        <button type="button" aria-label="Next entry">→</button>
      </div>
      <a class="j-read">Read entry ${arrow}</a>
    </div>
    <div class="j-mobile-pages" role="group" aria-label="Choose a page">
      ${entries.map((entry,i)=>`<button type="button" aria-label="Entry ${i+1}">${pad(i)}</button>`).join('')}
    </div>`;
  stage.append(book);
  const find = sel=>book.querySelector(sel);
  const volume = find('.j-volume');
  new IntersectionObserver(([entry])=>{
    volume.classList.toggle('j-visible',entry.isIntersecting);
  },{threshold:.45}).observe(volume);
  const leaves = [...book.querySelectorAll('.j-leaf')];
  const figures = [...book.querySelectorAll('[data-figure]')];
  const alignment = find('[data-figure="0"] .j-sketch');
  const mobileButtons = [...book.querySelectorAll('.j-mobile-pages button')];
  const readLink = find('.j-read');
  const prev = find('.j-pager button:first-child'), next = find('.j-pager button:last-child');
  const caption = document.createElement('p');
  caption.className = 'j-mobile-title';
  const meta = document.createElement('p');
  meta.className = 'j-mobile-meta';
  book.prepend(caption,meta);
  let current = -1, drag;
  function alignWord(verb) {
    alignment.classList.toggle('j-verb-active',verb);
    volume.setAttribute('aria-description',(verb ? 'Näen — 看见.' : 'talon — 房子.')+' Press Space to switch words.');
  }
  function paint(value) {
    const i = Math.round(value);
    if (current!==i) {
      current = i;
      const entry = entries[i];
      if (i===0) alignWord(false);
      else volume.removeAttribute('aria-description');
      caption.textContent=entry.title;
      meta.textContent=entry.topic+'   /   '+entry.read+' read';
      readLink.href=entry.href;
      readLink.setAttribute('aria-label','Read entry — '+entry.title);
      prev.disabled = i===0;
      next.disabled = i===entries.length-1;
      find('output').innerHTML = pad(i)+' <span>/ '+pad(entries.length-1)+'</span>';
      entries.forEach(({button,row,title},n)=>{
        row.classList.toggle('is-current',i===n);
        button.setAttribute('aria-pressed',String(i===n));
        mobileButtons[n].setAttribute('aria-pressed',String(i===n));
        mobileButtons[n].title=title;
      });
      volume.setAttribute('aria-label',entry.title+'. '+entry.question+' Use the arrow keys to turn pages.');
    }
    // Ink in each figure as it comes into view, and replay on a reverse turn.
    figures.forEach(figure=>{
      figure.classList.toggle('j-ink',Math.abs(value-Number(figure.dataset.figure))<.25);
    });
    for (const [j,leaf] of leaves.entries()) {
      const f=clamp(value-j);
      const turning = f>0 && f<1;
      leaf.style.zIndex = turning ? 12 : f===0 ? entries.length-j : j+1;
      leaf.style.transform = 'rotateY('+(-180*f)+'deg)';
      leaf.style.setProperty('--fold',Math.sin(f*Math.PI).toFixed(3));
    }
    volume.style.setProperty('--page',value/(entries.length-1));
  }
  const motion = rail(section,entries.length,controls,paint);
  entries.forEach(({button},n)=>{
    button.onclick=mobileButtons[n].onclick=()=>motion.seek(n);
  });
  prev.onclick=()=>motion.seek(current-1);
  next.onclick=()=>motion.seek(current+1);
  volume.onkeydown=e=>{
    if (e.key===' ' && current===0) {
      e.preventDefault();
      alignWord(!alignment.classList.contains('j-verb-active'));
      return;
    }
    if (!['ArrowRight','ArrowLeft','Enter'].includes(e.key)) return;
    e.preventDefault();
    if (e.key==='Enter') readLink.click();
    else motion.seek(current+(e.key==='ArrowRight' ? 1 : -1));
  };
  volume.onpointerdown=e=>{
    if (!e.isPrimary || e.button!==0) return;
    volume.setPointerCapture(e.pointerId);
    drag={x:e.clientX,y:e.clientY,i:current,word:e.target.dataset.word};
  };
  volume.onpointerup=e=>{
    if (!drag || !volume.hasPointerCapture(e.pointerId)) return;
    const dx=e.clientX-drag.x, dy=e.clientY-drag.y;
    const r=volume.getBoundingClientRect();
    if (Math.abs(dx)>30 && Math.abs(dx)>Math.abs(dy)) motion.seek(drag.i-Math.sign(dx));
    else if (Math.hypot(dx,dy)<8) {
      if (drag.word && current===0) alignWord(drag.word==='verb');
      else motion.seek(drag.i+(e.clientX>r.left+r.width/2 ? 1 : -1));
    }
    drag=null;
  };
  volume.onlostpointercapture=()=>{drag=null;};
  paint(0);
  return motion;
}

function career(section, controls) {
  const {experience} = controls;
  const stage = wrap(section,'journey');
  const head = stage.querySelector('.career-head');
  const roles = [...stage.querySelectorAll('article')];
  const year = head.querySelector('.year');
  head.querySelector('.kicker').textContent = '05   /   Career';
  head.querySelector('h2').innerHTML='Work <br>Experience';
  year.innerHTML = [...experience[0][1]].map((digit,i)=>{
    const digits = experience.map(row=>row[1][i]);
    const fixed = digits.every(d=>d===digit);
    return `<span><span class="${fixed?'j-still':'j-reel'}">${digits.map(d=>'<b>'+d+'</b>').join('')}</span></span>`;
  }).join('');
  const reels = [...year.children].map(col=>col.querySelector('.j-reel'));
  const text = wrap(stage,'j-record');
  text.insertBefore(year,roles[0].parentNode);
  const geography = document.createElement('div');
  geography.className='j-geo';
  geography.innerHTML = `<canvas aria-hidden="true"></canvas>
    <div class="j-location" aria-hidden="true"><i></i><strong>Turku</strong><small>Finland</small></div>
    <div class="j-location" aria-hidden="true"><i></i><strong>Shanghai</strong><small>China</small></div>`;
  const timeline = document.createElement('div');
  timeline.className='j-timeline';
  timeline.setAttribute('role','group');
  timeline.setAttribute('aria-label','Work experience by year');
  timeline.innerHTML = `<div class="j-line" aria-hidden="true"><i></i></div>`+experience.map(([,date,job])=>
    `<button type="button" aria-label="${date} — ${job}"><span></span>${date}</button>`
  ).join('');
  stage.append(geography,timeline);
  const stops = [...timeline.querySelectorAll('button')];
  const shift = experience.findIndex(row=>row[3].includes('Shanghai'));
  let current = -1, globe, route=0;
  function paint(value) {
    const index = Math.round(value);
    if (current!==index) {
      current = index;
      roles.forEach((role,i)=>{
        role.inert=i!==index;
        stops[i].setAttribute('aria-pressed',String(i===index));
        stops[i].classList.toggle('j-past',i<index);
      });
    }
    const before = Math.floor(value);
    const t = value-before;
    reels.forEach((reel,digit)=>{
      if (!reel) return;
      const from = experience[before][1][digit];
      const to = experience[Math.ceil(value)][1][digit];
      const progress = from===to ? 0 : smooth(clamp(t*1.12-(digit===reels.length-1 ? 0 : .12)));
      reel.style.transform = 'translateY('+(-(before+progress)*100/experience.length)+'%)';
    });
    roles.forEach((role,i)=>{
      const distance = i-value;
      const opacity = 1-smooth(clamp((Math.abs(distance)-.14)/.42));
      role.style.opacity = opacity;
      role.style.transform = 'translateY('+(distance*32)+'px)';
      role.style.visibility = opacity>0?'visible':'hidden';
    });
    timeline.style.setProperty('--at',value/(experience.length-1));
    route = smooth(clamp(value-shift+1));
    globe?.(route);
  }
  const motion = rail(section,experience.length,controls,paint);
  stops.forEach((button,i)=>button.onclick=()=>motion.seek(i));
  const observer = new IntersectionObserver(entries=>{
    if (!entries.some(entry=>entry.isIntersecting)) return;
    observer.disconnect();
    import('./globe.js').then(async ({createGlobe})=>{
      globe = await createGlobe(geography);
      globe(route);
    }).catch(()=>{geography.hidden=true;});
  },{rootMargin:'700px'});
  observer.observe(stage);
  paint(0);
  return motion;
}

export function mount(controls) {
  document.documentElement.classList.add('journal-edition');
  const notes = notebook(document.getElementById('notebook'),controls);
  const work = career(document.getElementById('experience'),controls);
  const update = ()=>{notes.update(); work.update();};
  const anchor = location.hash;
  const ready = ()=>{
    update();
    if (anchor!=='#experience' && anchor!=='#notebook') return;
    document.fonts.ready.then(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
      if (location.hash===anchor) document.querySelector(anchor).scrollIntoView({behavior:'instant'});
    })));
  };
  if (css.sheet) ready();
  else css.addEventListener('load',ready,{once:true});
  return update;
}
