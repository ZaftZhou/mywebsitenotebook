import {makeIsland,route,stops} from './island.js';
export const preview='/studio/a/lilt-path.webp';
const clamp=v=>Math.max(0,Math.min(1,v));
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const islandEnd=.335;
const modes=[
  ['LILT',0,'M3 5q5-2 9 1 4-3 9-1v14q-5-2-9 1-4-3-9-1zM12 6v14'],
  ['Baolu Route',1,'M6 17 18 7M7 18a3 3 0 1 1-6 0 3 3 0 1 1 6 0M23 6a3 3 0 1 1-6 0 3 3 0 1 1 6 0'],
  ['3D Mesh',3,'M12 2 22 8v9l-10 5-10-5V8zM2 8l10 5 10-5M12 13v9M2 17 12 2l10 15']
];
const words=[
  ['mökki','cottage',[-.2,2.77,-1.05],[86,27]],
  ['järvi','lake',[1.91,.03,1.88],[34,36]],
  ['kartta','map',[-.1,.74,2],[65,71]]
];
const svg=d=>`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
export function mount({hero,work,aperture,scene,ramp,mix}){
  const view=document.createElement('section');
  view.className='lake';
  view.setAttribute('aria-label','Interactive project previews');
  view.innerHTML=`
    <div class="lake-space">
      <div class="lake-horizon"></div>
      <div class="lake-plot">
        <img src="${preview}" alt="LILT course artwork with a lakeside cabin" class="lake-fallback" hidden>
        <canvas role="img" aria-label="A 3D model of LILT’s Finnish lakeside cabin."></canvas>
        <svg class="lake-route" aria-hidden="true"><path/><path/></svg>
        <div class="lake-pins"></div>
      </div>
      <div class="lake-cut"><input type="range" min="0" max="100" value="54" aria-label="Reveal wireframe"></div>
    </div>
    <div class="lake-panel">
      <div class="lake-tabs" role="group" aria-label="Choose a project demo">
        ${modes.map(([title,,icon])=>`<button type="button">${svg(icon)}${title}</button>`).join('')}
      </div>
      <div class="lake-info"><output></output><button type="button" class="lake-case">Case study ↗</button></div>
    </div>`;
  hero.querySelector('#portrait').replaceWith(view);
  const el=sel=>view.querySelector(sel);
  const stage=el('.lake-space'),canvas=el('canvas'),fallback=el('img');
  const panel=el('.lake-panel'),pins=el('.lake-pins'),tabs=[...view.querySelectorAll('.lake-tabs button')];
  const info=el('output'),study=el('.lake-case'),slider=el('input'),line=el('.lake-route');
  const space=aperture.querySelector('.lens-space');
  const copy=hero.querySelector('.hero-copy');
  const brand=document.querySelector('.brand span');
  document.title='Zhou Bowen · Full-stack engineer & technical artist';
  brand.textContent='Engineer & technical artist';
  copy.querySelector('h1 span:last-child b').append(document.createElement('i'));
  copy.querySelector('.hero-role').textContent='Full-stack engineer & technical artist';
  copy.querySelector('blockquote').innerHTML='I build tools for learning Finnish, delivering newspapers and <em>exploring museums in 3D.</em>';
  hero.querySelector('.hero-meta').lastElementChild.textContent='TypeScript · Unity · WebGL';
  const cta=copy.querySelector('button');
  let active,travel,p=0,w,h,cx,cy,frame=0,last=0;
  let mode=0,model,word=-1,delivered=[true,false,false],pointer;
  const state={yaw:.58,pitch:.48,wire:0};
  const target={...state};
  function render(){
    if(p>=islandEnd)return;
    const swivel=ramp(.015,.245,p),expose=ramp(.065,.194,p),slice=ramp(.24,islandEnd,p);
    const yaw=mix(state.yaw,1.07,swivel)+.38*slice;
    const pitch=mix(state.pitch,.62,swivel);
    const project=model?.draw({yaw,pitch,wire:mix(state.wire,1,expose),slice});
    if (p>.099 || mode===2) return;
    if (mode===1 && project) {
      const points=route.map(project);
      const d='M'+points.map(pt=>pt.join(',')).join('L');
      [...line.children].forEach(path=>path.setAttribute('d',d));
    }
    [...pins.children].forEach((pin,i)=>{
      const pt=mode===0?words[i][2]:route[stops[i]];
      const pos=project?project(mode===0?pt:[pt[0],pt[1]+.5,pt[2]]):null;
      const back=mode===0?words[i][3]:[[50,52],[32,26],[61,23]][i];
      pin.style.left=pos?pos[0]+'px':back[0]+'%';
      pin.style.top=pos?pos[1]+'px':back[1]+'%';
    });
  }
  function tick(now){
    frame=0;
    if(p>=islandEnd) return;
    const t=reduced.matches?1:1-Math.exp(-Math.min(now-last||16,45)/(pointer?44:115));
    last=now;
    let more=false;
    for(const key in target){
      const diff=target[key]-state[key];
      if(Math.abs(diff)<.00025) state[key]=target[key];
      else {state[key]+=t*diff;more=true;}
    }
    render();
    if(more && !reduced.matches) invalidate();
  }
  function invalidate(){
    if(!frame && p<islandEnd) frame=requestAnimationFrame(tick);
  }
  function refresh(){
    if(mode===0){
      info.textContent=word===-1?'Tap a word to translate':words[word][0]+'  /  '+words[word][1];
      [...pins.children].forEach((b,i)=>{
        b.setAttribute('aria-pressed',String(i===word));
        b.querySelector('span').textContent=words[i][i===word?1:0];
      });
    }else if(mode===1){
      const n=delivered.filter(Boolean).length;
      info.textContent=n+' / 3 delivered · '+(n===3?'Tap to undo':'Tap a stop');
      [...pins.children].forEach((b,i)=>{
        b.setAttribute('aria-pressed',String(delivered[i]));
        b.querySelector('span').textContent=delivered[i]?'✓':'0'+(i+1);
      });
    }else {
      info.textContent=model.triangles.toLocaleString('en-US')+' triangles · Drag to rotate';
      slider.style.setProperty('--wire',slider.value+'%');
      slider.setAttribute('aria-valuetext',slider.value+'% wireframe');
    }
  }
  function select(index){
    mode=index;
    view.dataset.mode=index;
    study.dataset.open=modes[index][1];
    canvas.tabIndex=mode===2?0:-1;
    canvas.setAttribute('aria-label',mode===2?'Lakeside model. Use the arrow keys to rotate.':'A 3D model of LILT’s Finnish lakeside cabin.');
    if(!model){
      fallback.src=mode===1?'/studio/a/baolu-map.webp':preview;
      fallback.alt=mode===1?'Baolu Route delivery map':'LILT course artwork with a lakeside cabin';
    }
    tabs.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
    target.yaw=mode===1 ? .26:.58;
    target.pitch=mode===1 ? .9:.48;
    target.wire=mode===2?Number(slider.value)/100:0;
    pins.replaceChildren();
    el('.lake-cut').hidden=mode!==2 || !model;
    if(mode!==2){
      for(let i=0;i<3;i++){
        const pin=document.createElement('button');
        pin.type='button';
        pin.innerHTML='<span></span><i></i>';
        pin.setAttribute('aria-label',mode===0?'Translate '+words[i][0]:'Stop '+(i+1)+' delivered');
        pin.onclick=()=>{
          if(mode===0) word=word===i?-1:i;
          else delivered[i]=!delivered[i];
          refresh();
        };
        pins.append(pin);
      }
    }
    refresh();render();invalidate();
  }
  function useFallback(){
    model=null;
    view.classList.add('lake-static');
    fallback.hidden=false;
    canvas.hidden=true;
    tabs[2].hidden=true;
    select(0);
  }
  try{model=makeIsland(canvas);}catch(error){console.warn('Lakeside illustration fallback',error);}
  canvas.addEventListener('webglcontextlost',useFallback);
  tabs.forEach((button,i)=>button.onclick=()=>select(i));
  slider.oninput=()=>{target.wire=Number(slider.value)/100;refresh();invalidate();};
  canvas.onpointerdown=e=>{
    if(!e.isPrimary || e.button!==0) return;
    canvas.setPointerCapture(e.pointerId);
    pointer={x:e.clientX,y:e.clientY,yaw:state.yaw,pitch:state.pitch};
  };
  canvas.onpointermove=e=>{
    if(pointer && canvas.hasPointerCapture(e.pointerId)){
      const range=mode===2?Infinity:.36;
      const mid=mode===1 ? .26:.58;
      const delta=(e.clientX-pointer.x)/canvas.clientWidth;
      target.yaw=Math.max(mid-range,Math.min(mid+range,pointer.yaw+delta*5));
      if(mode===2)target.pitch=.12+clamp((pointer.pitch-.12)+(e.clientY-pointer.y)/canvas.clientHeight*2);
      invalidate();
    }else if(mode===0 && e.pointerType==='mouse' && !reduced.matches){
      target.yaw=.58+.22*(e.offsetX/canvas.clientWidth-.5);
      target.pitch=.48+.12*(e.offsetY/canvas.clientHeight-.5);
      invalidate();
    }
  };
  canvas.onlostpointercapture=()=>{pointer=null;};
  stage.onpointerleave=()=>{
    if(!pointer && mode===0){target.yaw=.58;target.pitch=.48;invalidate();}
  };
  canvas.onkeydown=e=>{
    if(mode!==2 || !['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
    e.preventDefault();
    if(e.key==='ArrowLeft'||e.key==='ArrowRight')target.yaw+=e.key==='ArrowLeft'?-.14:.14;
    else target.pitch=.12+clamp(target.pitch-.12+(e.key==='ArrowUp' ? .09 : -.09));
    invalidate();
  };
  cta.removeAttribute('data-jump');
  cta.onclick=()=>scrollTo({top:active?travel*.54:work.getBoundingClientRect().top+scrollY,behavior:reduced.matches?'instant':'smooth'});
  if(model)select(0);
  else useFallback();
  function measure(rolling,distance){
    active=rolling;travel=distance;
    w=hero.clientWidth;h=hero.clientHeight;
    // Measure the translated grid, independently of the animated stage inside.
    const parent=view.getBoundingClientRect(),base=hero.getBoundingClientRect();
    cx=parent.left-base.left+stage.offsetLeft+stage.offsetWidth/2;
    cy=parent.top-base.top+stage.offsetTop+stage.offsetHeight/2;
    model?.size();
    if(!active)draw(0);
  }
  function draw(value){
    const wasHidden=p>=islandEnd;
    p=value;
    hero.style.setProperty('--exit',ramp(.01,.162,p));
    hero.style.setProperty('--t',ramp(0,.154,p));
    view.inert=p>.07;
    view.style.visibility=p>=islandEnd?'hidden':'visible';
    const center=ramp(.006,.194,p),part=ramp(.178,.306,p);
    const controls=1-ramp(0,.092,p);
    panel.style.opacity=controls;
    pins.style.opacity=line.style.opacity=el('.lake-cut').style.opacity=controls;
    // Let the shrinking model occupy the empty centre of the project orbit.
    view.style.opacity=1-ramp(.25,islandEnd,p);
    const zoom=mix(1+.2*center,.105,part);
    stage.style.transform='translate3d('+((w/2-cx)*center)+'px,'+((h/2-cy)*center)+'px,0) scale('+zoom+')';
    aperture.style.opacity=ramp(.208,.302,p);
    space.style.filter=p<.42?'opacity('+ramp(.303,.42,p)+')':'';
    scene.style.transform='scale('+(.84+.16*ramp(.205,.48,p))+')';
    if(wasHidden && p<islandEnd)invalidate();
    render();
  }
  return {measure,draw};
}
