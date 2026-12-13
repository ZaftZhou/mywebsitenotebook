// Orthographic projection. land.bin encodes [longitude, latitude] in hundredths of a degree.
// Source: Natural Earth via world-atlas, 1:50m. No remote map requests.
const rad = Math.PI/180;
function unit(lon,lat) {
  const c = Math.cos(lat*rad);
  return [c*Math.sin(lon*rad),Math.sin(lat*rad),c*Math.cos(lon*rad)];
}
const cities = [unit(22.27,60.45),unit(121.47,31.23)];
const mix = (a,b,t)=>a+(b-a)*t;
const clamp = x=>Math.max(0,Math.min(1,x));

export async function createGlobe(el) {
  const canvas = el.querySelector('canvas');
  const ctx=canvas.getContext('2d');
  const pins = [...el.querySelectorAll('.j-location')];
  const response = await fetch(new URL('./land.bin',import.meta.url));
  if (!response.ok || !ctx) throw Error('Map unavailable');
  const data = new Int16Array(await response.arrayBuffer());
  const land = new Float32Array(data.length/2*3);
  for (let i=0;i<data.length;i+=2) land.set(unit(data[i]/100,data[i+1]/100),i*1.5);
  const parallels = [];
  for(let lon=0;lon<180;lon+=15) parallels.push(Array.from({length:181},(_,i)=>unit(lon,i*2)));
  for(let lat=-75;lat<=75;lat+=15) parallels.push(Array.from({length:181},(_,i)=>unit(i*2,lat)));

  // Interpolate the unit vectors and lift the middle of the route off the surface.
  const path = Array.from({length:101},(_,i)=>{
    const point = cities[0].map((x,n)=>mix(x,cities[1][n],i/100));
    const k=(1+.17*Math.sin(Math.PI*i/100))/Math.hypot(...point);
    return point.map(x=>x*k);
  });
  let size=0, progress=0, longitude=0, latitude=0, frame;
  function paint() {
    frame=0;
    const c=size*.5, r=size*.435;
    if (!r) return;
    const lon=(mix(47,98,progress)+longitude)*rad;
    const lat=(mix(38,32,progress)+latitude)*rad;
    const a=Math.sin(lon), b=Math.cos(lon), u=Math.sin(lat), v=Math.cos(lat);
    function project([x,y,z]) {
      const t=x*a+z*b;
      return [c+r*(x*b-z*a), c-r*(y*v-t*u), y*u+t*v];
    }
    function circle(x,y,radius,fill,stroke,width=1) {
      ctx.beginPath();
      ctx.arc(x,y,radius,0,Math.PI*2);
      if (fill) {ctx.fillStyle=fill;ctx.fill();}
      if (stroke) {ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}
    }
    ctx.clearRect(0,0,size,size);
    const air=ctx.createRadialGradient(c,c,r*.9,c,c,r*1.14);
    air.addColorStop(0,'#7054ed00');
    air.addColorStop(.4,'#7558f323');
    air.addColorStop(1,'#7558f300');
    circle(c,c,r*1.14,air);
    const sea=ctx.createRadialGradient(c-r*.32,c-r*.54,0,c,c,r);
    sea.addColorStop(0,'#362969');
    sea.addColorStop(.67,'#141129');
    sea.addColorStop(.96,'#0d0c20');
    sea.addColorStop(1,'#201938');
    circle(c,c,r,sea,'#9886e376');
    ctx.lineWidth=.65;
    ctx.strokeStyle='#b8abff38';
    ctx.beginPath();
    for(const line of parallels) {
      let pen=false;
      for(const point of line) {
        const [x,y,z]=project(point);
        if(z<0){pen=false;continue;}
        if (pen) ctx.lineTo(x,y);
        else ctx.moveTo(x,y);
        pen=true;
      }
    }
    ctx.stroke();

    // Batch the projected dots by light level for a single fill per tone.
    const bins=Array.from({length:16},()=>new Path2D());
    for (let i=0;i<land.length;i+=3) {
      const x=land[i], y=land[i+1], z=land[i+2];
      const t=x*a+z*b;
      const depth=y*u+t*v;
      if(depth<.007) continue;
      const px=x*b-z*a, py=y*v-t*u;
      const light=clamp(.17+.71*depth+.49*py-.23*px);
      const dot=Math.max(.56,r*.00545)*(.46+.54*depth);
      const bin=bins[Math.floor(light*15)];
      bin.moveTo(c+r*px+dot,c-r*py);
      bin.arc(c+r*px,c-r*py,dot,0,Math.PI*2);
    }
    bins.forEach((bin,i)=>{
      ctx.fillStyle='hsl('+(250+i*.5)+' 89% '+(28+3.46*i)+'%)';
      ctx.fill(bin);
    });
    const shade=ctx.createLinearGradient(0,c-r*.24,c*.4,c+r);
    shade.addColorStop(0,'#09091000');
    shade.addColorStop(1,'#090910dd');
    circle(c,c,r,shade,'#bbaeff40',.7);

    const points=path.map(project);
    const stop=Math.round(progress*100);
    function strokeRoute(line,color,width) {
      ctx.beginPath();
      for(const [x,y] of line) ctx.lineTo(x,y);
      ctx.strokeStyle=color;
      ctx.lineWidth=width;
      ctx.stroke();
    }
    ctx.setLineDash([3,4]);
    strokeRoute(points,'#faf7ffca',1.3);
    ctx.setLineDash([]);
    ctx.shadowColor='#ad8eff';
    ctx.shadowBlur=8;
    strokeRoute(points.slice(0,stop+1),'#fff',1.65);
    const [x,y]=points[stop];
    if(stop>0 && stop<100) circle(x,y,3.8,'#fff');
    ctx.shadowBlur=0;
    cities.forEach((city,i)=>{
      const [x,y]=project(city);
      const weight=i===0?1-progress:progress;
      const pin=pins[i];
      pin.style.left=x+'px';
      pin.style.top=y+'px';
      pin.style.setProperty('--weight',weight);
      const halo=ctx.createRadialGradient(x,y,0,x,y,23);
      halo.addColorStop(0,'#cdb1ff');
      halo.addColorStop(1,'#ad79ff00');
      ctx.globalAlpha=weight;
      circle(x,y,23,halo);
      circle(x,y,10,null,'#fff9');
      ctx.globalAlpha=1;
      circle(x,y,3.6+weight,'#fff','#5337ac',1.4);
    });
  }
  function draw(){ if(!frame) frame=requestAnimationFrame(paint); }
  const resize=()=>{
    size=el.clientWidth;
    const pixels=Math.round(size*Math.min(2,window.devicePixelRatio || 1));
    canvas.width=canvas.height=pixels;
    if(size) ctx.setTransform(pixels/size,0,0,pixels/size,0,0);
    draw();
  };
  new ResizeObserver(resize).observe(el);
  resize();
  let grab, spring;
  canvas.onpointerdown=e=>{
    if(!e.isPrimary || e.button!==0) return;
    cancelAnimationFrame(spring);
    canvas.setPointerCapture(e.pointerId);
    grab={x:e.clientX,y:e.clientY,lon:longitude,lat:latitude};
  };
  canvas.onpointermove=e=>{
    if(!grab || !canvas.hasPointerCapture(e.pointerId)) return;
    longitude=18*Math.tanh((grab.lon-(e.clientX-grab.x)*130/size)/18);
    latitude=12*Math.tanh((grab.lat+(e.clientY-grab.y)*100/size)/12);
    draw();
  };
  canvas.onlostpointercapture=()=>{
    grab=null;
    const start=performance.now(), x=longitude,y=latitude;
    function settle(now){
      const k=matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : (1-clamp((now-start)/650))**3;
      longitude=x*k;
      latitude=y*k;
      draw();
      if(k) spring=requestAnimationFrame(settle);
    }
    spring=requestAnimationFrame(settle);
  };
  return value=>{if(progress!==value){progress=value;draw();}};
}
