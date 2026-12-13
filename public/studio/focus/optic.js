import {createOptic} from './prime.js';

export function mount({hero,work,aperture,scene,ramp,mix}){
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const view=document.createElement('div');
  view.className='prime';
  view.innerHTML=`
    <div class="prime-halo"></div>
    <div class="prime-optics"><canvas aria-hidden="true"></canvas></div>
    <button class="prime-hit" type="button" aria-label="Explore selected work through the lens"></button>
    <div class="prime-caption" aria-hidden="true">
      <b>ZB–01</b><span>35 mm</span><i></i><span>ƒ / 1.8</span>
    </div>`;
  hero.querySelector('#portrait').replaceWith(view);
  const lens=view.querySelector('.prime-optics');
  const button=view.querySelector('button');
  const canvas=view.querySelector('canvas');
  let render;
  const copy=hero.querySelector('.hero-copy');
  const cta=copy.querySelector('button');
  // A direct chapter jump still goes to the first case study.
  const enter=()=>window.scrollTo({
    top:active?travel*.54:work.getBoundingClientRect().top+scrollY,
    behavior:reduced.matches?'instant':'smooth'
  });
  button.onclick=enter;
  cta.removeAttribute('data-jump');
  cta.onclick=enter;
  const title=hero.querySelector('h1 span:last-child b');
  title.append(document.createElement('i'));
  hero.querySelector('blockquote').innerHTML='I build language apps, interactive 3D exhibits and <em>tools for everyday work.</em>';
  hero.querySelector('.hero-meta').lastElementChild.textContent='Design · Code · 3D';
  const cap=view.querySelector('.prime-caption');
  let active,travel=0,w,h,x,y,size,progress=0,frame=0,last=0;
  let hoverX=0,hoverY=0,hoverIn=0,tx=0,ty=0,inside=0;

  function measure(rolling,distance){
    active=rolling;
    travel=distance;
    w=hero.clientWidth;
    h=hero.clientHeight;
    size=view.offsetWidth;
    x=view.offsetLeft+size/2;
    y=view.offsetTop+size/2;
    if(!active) draw(0);
  }
  function draw(p) {
    progress=p;
    view.inert=p>.12;
    view.style.visibility=p>.505?'hidden':'visible';
    if (p>.505) {
      hero.style.setProperty('--exit',1);
      hero.style.setProperty('--t',1);
      aperture.style.clipPath='none';
      aperture.style.opacity=1;
      scene.style.transform='none';
      return;
    }
    const turn=ramp(0,.204,p);
    const center=ramp(.015,.246,p);
    const push=ramp(.07,.464,p);
    const settle=ramp(.24,.494,p);
    const zoom=Math.pow(Math.hypot(w,h)*3.94/size,push);
    const cx=mix(x,w*.5,center),cy=mix(y,h*.5,center);
    const rest=1-turn;
    const tilt=(.68+hoverX*.19-hoverIn*.075)*rest;
    const roll=(-.41+hoverY*.36)*rest;
    const open=ramp(.084,.33,p);
    const spin=(-.095+hoverX*.19+hoverIn*.1)*rest+turn*.38+push*.43;
    const flare=hoverY*.26*rest+push*.36;
    const out=ramp(.01,.17,p);
    hero.style.setProperty('--exit',out);
    hero.style.setProperty('--t',ramp(0,.15,p));
    cap.style.opacity=1-ramp(0,.075,p);
    view.style.setProperty('--vanish',ramp(.25,.48,p));
    lens.style.transform='translate3d('+(cx-x)+'px,'+(cy-y)+'px,0) scale('+zoom+')';
    if (p<.47) {
      render ??= createOptic(canvas);
      render({size,tilt,roll,turn:spin,open,flare});
    }
    // Project the same optical centre as the barrel. The portfolio first
    // appears behind the blades, then takes over the viewport.
    const dx=Math.sin(tilt)*275*size*zoom/1520;
    const fx=cx-Math.cos(roll)*dx,fy=cy-Math.sin(roll)*dx;
    const r=(95+111*open)*size*zoom/1520;
    aperture.style.clipPath=p>=.46?'none':'circle('+r+'px at '+fx+'px '+fy+'px)';
    aperture.style.opacity=ramp(.122,.218,p);
    const fit=Math.min(.87,r*mix(3.12,1.58,ramp(.2,.41,p))/Math.max(w,h));
    const scale=mix(fit,1,settle);
    scene.style.transform='translate('+(fx-w/2)+'px,'+(fy-h/2)+'px) scale('+scale+')';
  }
  function tick(now){
    frame=0;
    if(progress>.2 || reduced.matches) return;
    const t=1-Math.exp(-Math.min(48,now-last)/88);
    last=now;
    hoverX=mix(hoverX,tx,t);hoverY=mix(hoverY,ty,t);hoverIn=mix(hoverIn,inside,t);
    draw(progress);
    if(Math.abs(hoverX-tx)+Math.abs(hoverY-ty)+Math.abs(hoverIn-inside)>.002) frame=requestAnimationFrame(tick);
  }
  function follow(a,b,i){
    tx=a;ty=b;inside=i;
    if(!frame && !reduced.matches && progress<.2) {
      last=performance.now()-12;frame=requestAnimationFrame(tick);
    }
  }
  hero.addEventListener('pointermove',e=>{
    if (e.pointerType==='touch'||progress>.15) return;
    follow((e.clientX/w-.5)*1.6,(e.clientY/h-.5)*1.3,button===e.target?1:0);
  });
  hero.addEventListener('pointerleave',()=>follow(0,0,0));
  return {measure,draw};
}
