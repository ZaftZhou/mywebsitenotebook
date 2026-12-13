// A cutaway of the lakeside scene in LILT's course art. World Y is up.
// One geometry buffer serves the coloured illustration and the mesh view.
const pi=Math.PI, tau=2*pi;
const {sin,cos}=Math;
const rgb=hex=>[hex>>16,(hex>>8)&255,hex&255].map(n=>n/255);
const tone=(col,k)=>rgb(col).map(x=>Math.min(1,x*k));
export const route=[[-2.65,.53,-1.45],[-1.85,.54,-1.1],[-1.16,.54,-.54],[-.54,.55,.09],[.04,.55,.28],[.62,.55,.19],[1.04,.54,-.41],[1.89,.54,-.78],[2.67,.54,-.94]];
export const stops=[0,3,7];
function geometry(){
  const data=[];
  let seed=38439;
  function random(){return (seed=seed*16807%2147483647)/2147483647;}
  function face(a,b,c,col,k=1){
    const color=tone(col,k);
    for(const [i,p] of [a,b,c].entries()) data.push(...p,...color,i===0?1:0,i===1?1:0,i===2?1:0);
  }
  function quad(a,b,c,d,col,k){face(a,b,c,col,k);face(a,c,d,col,k);}
  function box(x,y,z,w,h,d,col,ang=0,slope=0){
    const p=(a,b,c)=>{
      const s=a*w*.5*cos(slope)-b*h*.5*sin(slope),t=a*w*.5*sin(slope)+b*h*.5*cos(slope);
      return [x+s*cos(ang)+c*d*.5*sin(ang),y+t,z-s*sin(ang)+c*d*.5*cos(ang)];
    };
    const up=[p(-1,1,-1),p(1,1,-1),p(1,1,1),p(-1,1,1)];
    const low=[p(-1,-1,-1),p(1,-1,-1),p(1,-1,1),p(-1,-1,1)];
    for(let i=0;i<4;i++){const j=(i+1)%4;quad(up[i],up[j],low[j],low[i],col,[.72,.68,.94,.85][i]);}
    quad(...up,col,1.12);quad(...low,col,.47);
  }
  function spire(x,y,z,r,h,top,n,col,angle=0){
    const pt=(i,R,Y)=>[x+R*cos(i*tau/n+angle),Y,z+R*sin(i*tau/n+angle)];
    for(let i=0;i<n;i++) {
      const a=pt(i,r,y),b=pt(i+1,r,y);
      const k=.82+.17*sin((i+.5)*tau/n+angle-.93)+random()*.05;
      if(top){
        const c=pt(i+1,top,y+h),d=pt(i,top,y+h);
        quad(a,b,c,d,col,k);face(c,d,[x,y+h,z],col,1.07);
      }else face(a,b,[x,y+h,z],col,k);
    }
  }
  const shade=(x,z,r,y=.47,c=0x284451)=>spire(x,y,z,r,.004,r,8,c);
  // A continuous shoreline, with shallow water on the landward edge.
  const bank=[[-3,.09],[-2.5,.34],[-2.1,.3],[-1.46,.69],[-.7,.85],[.1,1.03],[.72,.91],[1.12,.51],[1.53,.39],[2.35,.61],[3,.43]];
  box(0,-.565,0,6,.45,5.25,0x211d38);
  box(0,-.322,0,6.01,.032,5.26,0x705ebb);
  box(0,-.16,0,6,.295,5.25,0x334f78);
  box(0,-.01,0,6,.025,5.25,0x61bce0);
  for(let i=1;i<bank.length;i++){
    const [a,u]=bank[i-1],[b,v]=bank[i];
    quad([a,.46,u],[b,.46,v],[b,.46,-2.625],[a,.46,-2.625],0x508078,.96+random()*.07);
    quad([a,.006,u],[b,.006,v],[b,.006,2.625],[a,.006,2.625],0x327fa4,.93+random()*.09);
    quad([a,.46,u],[b,.46,v],[b,.02,v+.13],[a,.02,u+.13],0x525372,.8+random()*.3);
    quad([a,.02,u+.13],[b,.02,v+.13],[b,.012,v+.54],[a,.012,u+.54],0x429aaa);
    quad([a,.46,u],[b,.46,v],[b,.47,v-.14],[a,.47,u-.14],0x8eaa78);
    quad([a,.46,-2.625],[b,.46,-2.625],[b,0,-2.625],[a,0,-2.625],0x3e354e);
  }
  for(const [x,z] of [bank[0],bank.at(-1)]){
    quad([x,.46,-2.625],[x,.46,z],[x,0,z],[x,0,-2.625],0x3a3350);
    face([x,.46,z],[x,0,z],[x,0,z+.135],0x465063);
    const side=x*1.0003;
    quad([side,.46,-2.625],[side,.46,z],[side,.36,z],[side,.36,-2.625],0x345349);
  }
  for (let i=0;i<100;i++){
    const x=random()*5.6-2.8,z=1.05+random()*1.53;
    box(x,.013+random()*.01,z,.035+random()*.32,.005,.009+random()*.021,[0x8fdfeb,0x56b0ca,0x67c7d7,0x438ab1][i%4]);
  }
  function rock(x,y,z,r){
    const n=6,A=random()*pi;
    const ring=(scale,h)=>Array.from({length:n},(_,i)=>[x+cos(i*tau/n+A)*r*scale*(.78+random()*.38),y+h*r,z+sin(i*tau/n+A)*r*scale*(.72+random()*.23)]);
    const floor=ring(1,-.1),mid=ring(.82,.56),top=ring(.5,.8);
    for(let i=0;i<n;i++){
      const j=(i+1)%n,k=.63+random()*.32;
      quad(floor[i],floor[j],mid[j],mid[i],0x6a6b80,k);quad(mid[i],mid[j],top[j],top[i],0xa7a0a9,k);
      face(top[i],top[j],[x,y+r*.82,z],0xbdb7b7,.81+random()*.2);
    }
  }
  for(let i=0;i<bank.length-1;i++){
    const [x,z]=bank[i];
    if(x>-.8 && x<.3) continue;
    rock(x+.29,0,z+.18,.32+random()*.33);rock(x+.49,0,z+.42,.12+random()*.23);
  }
  rock(2.69,.01,1.06,.32);rock(-2.39,.01,1.3,.27);
  // Pine crowns alternate facets so the firelit edge reads against the trees behind it.
  function pine(x,z,h,hue){
    const w=h*.214;
    shade(x+.04,z-.025,w*1.08,.474);
    spire(x,.45,z,w*.14,h*.56,w*.105,6,0x75524b);
    const colors=[[0x174945,0x246257,0x348171,0x54a280],[0x1d3948,0x20515a,0x2a6670,0x398882],[0x22544c,0x2a6b57,0x41865c,0x70ab71]][hue];
    for(let j=0;j<4;j++) spire(x,.46+(.17+j*.16)*h,z,w*(1-.16*j),h*(.41-j*.018),0,8,colors[j],j*.34+x);
  }
  for(const [x,z,h,c] of [
    [-2.67,-2.06,2.36,1],[-2.09,-2.15,3.05,0],[-1.36,-2.33,2.48,1],[-.55,-2.22,2.14,0],
    [.24,-2.36,2.6,1],[1.05,-2.3,1.99,0],[1.65,-2.13,3.12,1],[2.47,-2.22,2.37,0],
    [-2.14,-1.31,1.83,2],[-2.55,-.56,1.39,0],[-1.68,-.65,1.01,0],
    [2.4,-1.4,1.8,1],[2.7,-.39,1.25,0],[2.36,.06,.87,2],[1.48,-1.74,1.47,2]
  ]) pine(x,z,h,c);
  for(let i=0;i<47;i++) {
    const x=random()*5.65-2.82,z=random()*2.75-2.45;
    if(Math.abs(x)<1.17 || (z<-.43&&z>-1.02)) continue;
    const size=.07+random()*.17;
    spire(x,.47,z,size,size*1.35,size*.47,6,[0x658659,0x8ba36b,0x479078,0x366351][i%4]);
  }
  // Timber cabin with rebated gables, standing seam roof and glazed windows.
  const x=-.25,z=-1.11;
  box(x,.485,z,2.28,.075,1.71,0x2b4446);
  box(x,.575,z,2.08,.2,1.6,0x615463);
  box(x,1.235,z,2,1.16,1.48,0xb44134);
  for(let j=0;j<14;j++)box(x-.94+j*.144,1.23,z+.745,.12,1.16,.034,j%3===0?0xc4533d:0xd0563e);
  for(let j=0;j<10;j++)box(x+1.009,1.23,z-.653+j*.145,.03,1.16,.124,0xb44234);
  for(const side of [-1,1]){
    const edge=z+side*.746;
    face([x-1,1.81,edge],[x+1,1.81,edge],[x,2.7,edge],0xdb6345);
    for(const i of [-1,1]) box(x+i*.98,1.23,edge,.095,1.2,.092,0xffddb5);
    box(x+side*.55,2.235,z,1.58,.108,1.97,0x38334d,0,-side*.725);
    for(let j=-4;j<=4;j++)box(x+side*.55,2.297,z+j*.215,1.58,.037,.023,0x706782,0,-side*.725);
    box(x+side*.55,2.23,z+.99,1.61,.11,.08,0xffdfb8,0,-side*.725);
  }
  box(x,2.76,z,.11,.078,2.05,0x8d7480);
  box(x+.56,2.62,z-.28,.26,.88,.29,0xad6d56);
  box(x+.56,3.08,z-.28,.335,.106,.355,0x514b5d);
  box(x,1.115,z+.8,.53,1.01,.07,0xf5cda9);
  box(x,1.09,z+.85,.414,.952,.07,0x493544);
  box(x,1.284,z+.9,.278,.358,.035,0xffb35d);
  box(x+.14,1.04,z+.91,.037,.061,.03,0xffdaa2);
  for(const dx of [-.657,.657]) {
    box(x+dx,1.32,z+.78,.447,.556,.098,0xffdfae);
    box(x+dx,1.32,z+.836,.35,.454,.034,0xffaa50);
    box(x+dx,1.32,z+.86,.028,.47,.03,0x9d5436);
    box(x+dx,1.32,z+.86,.38,.032,.03,0x9d5436);
  }
  box(x+1.038,1.31,z,.069,.551,.82,0xf1d1b3);
  box(x+1.077,1.31,z,.032,.44,.705,0xffa352);
  for(let j=-1;j<2;j++)box(x+1.1,1.31,z+j*.184,.034,.446,.031,0xbd6c41);
  box(x+1.1,1.31,z,.034,.033,.72,0xbd6c41);
  box(x,2.134,z+.769,.26,.285,.044,0xffe6c6);
  box(x,2.134,z+.796,.169,.207,.04,0xffa958);
  for(let j=0;j<2;j++)box(x,.598-.081*j,-.09+j*.18,.85,.1,.2,0xc28361);

  // A jetty, with LILT’s little blue reader holding a folded map.
  for(const a of [-.47,.47]){
    box(x+a,.254,1.56,.082,.14,1.68,0x765049);
    for(const z of [.98,1.71,2.27])spire(x+a,.01,z,.067,.46,.067,9,0x99614b);
  }
  for(let i=0;i<10;i++)box(x,.372,.775+i*.164,1.02,.087,.15,i%3===0?0xefaa78:0xc68965);
  for(let i=0;i<3;i++)box(x,.5-.043*i,.375+i*.14,.83,.09,.13,0xb18466);
  function sphere(x,y,z,r,color,stretch=[1,1,1]){
    const p=(u,v)=>[x+r*cos(v)*cos(u)*stretch[0],y+r*sin(v)*stretch[1],z+r*cos(v)*sin(u)*stretch[2]];
    const s=tau/20;
    for(let i=0;i<20;i++)for(let j=-5;j<5;j++){
      const u=i*s,v=j*s;
      const k=.855+.25*sin(v+.16)+.086*cos(u-2)*cos(v);
      quad(p(u,v),p(u+s,v),p(u+s,v+s),p(u,v+s),color,k);
    }
  }
  sphere(x,.84,1.49,.485,0x7276ff);
  for(const s of [-1,1]){
    sphere(x+.169+s*.093,.925,1.91-s*.04,.038,0xffffff,[1,1.72,1.03]);
    box(x+.16+s*.19,.727,1.992-s*.071,.41,.327,.019,0xf6e2b9,.35+s*.26,-.04);
    sphere(x+.13+s*.402,.758,1.99-s*.14,.091,0x8083ff);
  }
  // Deck guide and small mailboxes on the path through the scene.
  for(const [x,y,z] of stops.map(i=>route[i])){
    box(x,y+.194,z,.053,.445,.064,0x633f3a);
    box(x,y+.449,z,.207,.158,.24,0xd66a48);
    box(x,y+.536,z,.226,.03,.268,0x38354e);
    box(x,y+.478,z+.124,.143,.024,.016,0x532723);
  }
  return new Float32Array(data);
}

function compile(gl,type,src){
  const shader=gl.createShader(type);
  gl.shaderSource(shader,src);
  gl.compileShader(shader);
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
  return shader;
}

const vertex=`#version 300 es
precision highp float;
in vec3 position;
in vec3 colour;
in vec3 edge;
uniform vec3 rightAxis,upAxis,frontAxis;
uniform vec2 scale;
uniform float height;
out vec3 rgb;
out vec3 distanceToEdge;
out vec3 world;
void main(){
  world=position;
  vec3 p=position-vec3(0.,height,0.);
  gl_Position=vec4(vec2(dot(p,rightAxis),dot(p,upAxis))*scale,-dot(p,frontAxis)*.085,1.);
  rgb=colour;
  distanceToEdge=edge;
}`;
const fragment=`#version 300 es
precision highp float;
in vec3 rgb;
in vec3 distanceToEdge;
in vec3 world;
uniform float cut,peel;
out vec4 outColor;
void main(){
  vec3 aa=smoothstep(vec3(0.),fwidth(distanceToEdge)*.93,distanceToEdge);
  float line=1.-min(aa.x,min(aa.y,aa.z));
  vec3 wire=mix(vec3(.067,.06,.122),vec3(.69,.60,1.),line*.82);
  vec3 painted=rgb;
  float shadow=smoothstep(-.8,1.5,world.y);
  painted*=mix(vec3(.82,.83,.94),vec3(1.,.99,1.),shadow);
  if(abs(world.y-.46)<.002){
    vec2 gap=max(abs(world.xz-vec2(-.25,-1.11))-vec2(1.09,.84),vec2(0.));
    painted*=.61+.39*smoothstep(0.,.61,length(gap));
    painted+=vec3(.18,.069,.005)*(1.-smoothstep(.2,1.04,length(world.xz-vec2(-.25,-.1))));
  }
  if(abs(world.y-.006)<.001){
    float depth=smoothstep(.86,2.7,world.z);
    painted*=mix(vec3(1.,1.24,1.06),vec3(.71,.77,1.),depth);
    float dock=abs(world.x+.25);
    painted*=.55+.45*smoothstep(.4,.91,dock+max(0.,world.z-2.27));
    float ripple=sin(47.*world.z+sin(world.x*10.));
    painted+=vec3(.72,.31,.05)*smoothstep(.42,.96,ripple)*(1.-depth)*(1.-smoothstep(.04,.31,abs(dock-.8)));
  }
  float edge=cut-world.x;
  vec3 color=mix(painted,wire,smoothstep(-.014,.014,edge));
  color+=vec3(.63,.51,1.)*(1.-smoothstep(.0,.075,abs(edge)));
  float band=fract((world.y+.02)*4.);
  if(band<peel*.76)discard;
  outColor=vec4(color,1.);
}`;

// Project the map pins with the same basis as the vertex shader.
export function makeIsland(canvas) {
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true});
  if(!gl) return null;
  const program=gl.createProgram();
  gl.attachShader(program,compile(gl,gl.VERTEX_SHADER,vertex));
  gl.attachShader(program,compile(gl,gl.FRAGMENT_SHADER,fragment));
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  const buffer=gl.createBuffer(), vertices=geometry();
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);
  ['position','colour','edge'].forEach((name,i)=>{
    const slot=gl.getAttribLocation(program,name);
    gl.vertexAttribPointer(slot,3,gl.FLOAT,false,36,i*12);
    gl.enableVertexAttribArray(slot);
  });
  const uniform=name=>gl.getUniformLocation(program,name);
  const ax=uniform('rightAxis'),ay=uniform('upAxis'),az=uniform('frontAxis');
  const sc=uniform('scale'),ht=uniform('height'),cut=uniform('cut'),peel=uniform('peel');
  let w,h;
  function size(){
    w=canvas.clientWidth;h=canvas.clientHeight;
    const dpr=Math.min(devicePixelRatio,2,1720/Math.max(1,w,h));
    canvas.width=Math.max(1,Math.round(w*dpr));canvas.height=Math.max(1,Math.round(h*dpr));
    gl.viewport(0,0,canvas.width,canvas.height);
  }
  function draw({yaw,pitch,wire,slice}){
    const c=cos(yaw),s=sin(yaw),v=cos(pitch),u=sin(pitch);
    const right=[c,0,-s],up=[-s*u,v,-c*u],front=[s*v,u,c*v];
    const px=Math.min(w/8.9,h/(7.56+Math.max(0,pitch-.48)*3));
    const offset=1.145;
    gl.uniform3fv(ax,right);gl.uniform3fv(ay,up);gl.uniform3fv(az,front);
    gl.uniform2f(sc,px*2/w,px*2/h);
    gl.uniform1f(ht,offset);
    gl.uniform1f(cut,wire*6.4-3.2);
    gl.uniform1f(peel,slice);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES,0,vertices.length/9);
    return ([x,y,z])=>[w/2+px*(x*c-z*s),h/2-px*((y-offset)*v-(x*s+z*c)*u)];
  }
  size();
  return {draw,size,triangles:vertices.length/27};
}
