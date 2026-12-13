// A 35 mm prime for the ZB–01 camera. Project the cylinder in an orthographic
// view, then draw the glass, aperture and rim in the plane of the front element.
const tau=Math.PI*2;
const mix=(a,b,t)=>a+(b-a)*t;
function disc(c,r,fill,stroke,width=1) {
  c.beginPath(); c.arc(0,0,r,0,tau);
  if (fill) {c.fillStyle=fill;c.fill();}
  if (stroke) {c.lineWidth=width;c.strokeStyle=stroke;c.stroke();}
}
function stops(g,colors){
  colors.forEach((v,i)=>Array.isArray(v)? g.addColorStop(v[0],v[1]) : g.addColorStop(i/(colors.length-1),v));
  return g;
}
function plate(size, draw) {
  const tile=document.createElement('canvas');
  tile.width=tile.height=size;
  const c=tile.getContext('2d');
  c.translate(size*.5,size*.5);
  c.scale(size/1024,size/1024);
  draw(c);
  return tile;
}
function textArc(c,text,r,spread,start,direction) {
  c.save();
  c.rotate(start-(text.length-1)*spread*direction/2);
  for (const letter of text) {
    c.fillText(letter,0,-r*direction);
    c.rotate(direction*spread);
  }
  c.restore();
}
function radial(c,colors,r=510) {return stops(c.createRadialGradient(0,0,0,0,0,r),colors);}
function ring(c,colors,turn=0) {return stops(c.createConicGradient(turn,0,0),colors);}
const chrome=['#746f81','#302d35','#c2c2d2','#ffffff','#747486','#29282d','#68636d','#e9e9ee','#51505d','#131219','#686679','#b3acff','#383250','#373449','#746f81'];
function makeFace(c) {
  disc(c,510,'#16151e',ring(c,chrome,-.15),3);
  disc(c,506,ring(c,['#272734','#09090c','#282932','#41424a','#121115','#504f56','#0c0b10','#272734']));
  disc(c,499,'#0e0e12',ring(c,chrome,-.3),2);
  disc(c,494,stops(c.createLinearGradient(-450,-350,420,460),['#48484e','#1b1b20','#0f0f15','#16151b','#362f47']),'#000',3);
  for(let i=0;i<5;i++) disc(c,489-i*3,null,'#09091199',1);
  disc(c,470,null,'#88849868',1);
  disc(c,404,'#14131c','#08080d',3);
  for (let i=0;i<8;i++){
    disc(c,400-i*6,'#0b0b10',ring(c,['#292933','#100f15','#666573','#1a1b22','#08080a','#2e2f37','#16161b','#847caa','#292933'],i*.02),2.7);
  }
  disc(c,355,'#05050b',ring(c,chrome,.35),1.75);
}
function makeType(c){
  c.textAlign='center'; c.textBaseline='middle';
  c.font='600 35px Arial, sans-serif';
  c.fillStyle='#f0eee7';
  textArc(c,'ZB  •  BOWEN   ASPHERICAL',437,.059,0,1);
  c.font='600 33px Arial, sans-serif';
  textArc(c,'1:1.8   /   35 mm     Ø 49',437,.058,0,-1);
  for(let j=0;j<2;j++) {
    c.save(); c.rotate(j*Math.PI);
    c.fillStyle='#b295ff';
    c.fillRect(-451,-5,28,10);
    c.restore();
  }
  for(let j=0;j<144;j++) {
    c.fillStyle=j%12===0?'#cbc9d4':j%3===0?'#888895':'#62616e';
    c.fillRect(-1,-473,2,j%12===0?13:j%3===0?8:4);
    c.rotate(tau/144);
  }
}
function makeGlass(c){
  // Concentric coatings, internal baffles and the front element.
  disc(c,350,radial(c,['#0f0b22','#1d124d','#29205a','#0d0b1c','#090719','#302263','#191836','#070716','#080914','#352660','#0a0914'],350));
  for (let i=0;i<13;i++) disc(c,339-i*4,null,i%2?'#aaa4f822':'#00000090',2);
  disc(c,294,null,ring(c,['#171637','#392a86','#e5b7fc','#453a8d','#28295b','#7866d6','#30264e','#101323','#171637']),3);
  disc(c,287,radial(c,['#14102c','#140e2a','#191737','#070812','#181736','#0c0b1f','#070614','#160e26'],287));
  disc(c,266,null,ring(c,['#14213e','#436795','#212045','#07061d','#523298','#463772','#14213e']),2);
  disc(c,241,null,'#7372cd61',1.8);
  disc(c,235,null,'#0a0912',5);
  disc(c,227,'#0a0914','#5f5a8e55',3);
}
function makeReflection(c){
  disc(c,350);c.clip();
  const light=(x,y,r,colors)=>{
    c.fillStyle=stops(c.createRadialGradient(x,y,0,x,y,r),colors);
    c.fillRect(x-r,y-r,r*2,r*2);
  };
  light(-172,-207,303,['#e7e1ffb0','#a397ffa1','#6b40ec55','#5e3ad000']);
  light(166,127,245,['#443bc385','#4234c87a','#372be700']);
  light(254,182,155,['#85d5f498','#7565da65','#5b12e900']);
  light(-138,222,141,['#bf66f230','#ab4af500']);
  light(113,64,78,['#f5c2ff48','#8246da00']);
  light(-85,-94,56,['#eaeaff83','#9399ff47','#b2acff00']);
  c.fillStyle=stops(c.createLinearGradient(-309,-155,51,-337),['#e3ebff12','#efefffa9','#fff','#cbc7ff38']);
  c.beginPath();c.moveTo(-297,-101);c.bezierCurveTo(-262,-226,-113,-334,33,-310);
  c.lineTo(12,-279);c.bezierCurveTo(-98,-282,-219,-207,-248,-116);c.closePath();c.fill();
  c.fillStyle='#fcfcff5e';
  c.beginPath();c.moveTo(-206,-115);c.quadraticCurveTo(-161,-203,-67,-220);
  c.lineTo(-72,-211);c.quadraticCurveTo(-155,-189,-190,-124);c.closePath();c.fill();
  c.fillStyle=stops(c.createLinearGradient(36,307,292,82),['#f5e1ff0a','#a59fffbd','#b8e3ff0a']);
  c.beginPath();c.moveTo(52,312);c.quadraticCurveTo(262,277,309,71);
  c.lineTo(293,82);c.quadraticCurveTo(249,231,96,274);c.closePath();c.fill();
  c.fillStyle='#c9d4ff80';
  c.beginPath();c.ellipse(-115,-149,25,11,-.77,0,tau);c.fill();
  c.fillStyle='#fff9';
  c.beginPath();c.ellipse(-84,-128,5,4,-.78,0,tau);c.fill();
}
function blades(c,f) {
  c.save();
  disc(c,228,'#05050c');c.clip();
  const open=mix(103,211,f);
  const blade=stops(c.createLinearGradient(-80,-150,65,-40),['#464470','#202036','#0a0817']);
  const edge=tau/9;
  for(let i=0;i<9;i++){
    c.rotate(edge);
    c.beginPath();c.moveTo(-open*Math.tan(edge/2),-open);
    c.lineTo(245,-open);c.lineTo(260,-262);
    c.lineTo((260*Math.cos(edge)-open)/Math.sin(edge),-260);
    c.closePath();
    c.fillStyle=blade;c.fill();c.strokeStyle='#040310';c.lineWidth=1.6;c.stroke();
  }
  c.restore();
}

// Each annular band has its own radius and surface response. The front rim
// occludes the far side of the focus ring when the camera moves on axis.
function barrel(c,cos,sin,turn){
  const silver=['#a6a6b0','#ececee','#92929e','#454553','#c5c6d5','#363641','#101016','#444352','#888498','#383647','#b7afd3'];
  const black=['#636374','#363640','#25252f','#14141b','#0b0b10','#1d1b25','#12121b','#07070a','#100f1b','#2d273b','#4a4458'];
  function band(back,front,r,shades,teeth=0){
    const length=(back-front)*sin, x=front*sin;
    c.save();c.translate(x,0);
    c.fillStyle=stops(c.createLinearGradient(0,-r,0,r),shades);
    c.beginPath();c.ellipse(length,0,r*cos,r,0,-Math.PI/2,Math.PI/2);
    c.lineTo(0,r);c.ellipse(0,0,r*cos,r,0,Math.PI/2,-Math.PI/2,true);c.fill();
    if(teeth) {
      c.lineCap='butt';
      const phase=turn%(tau/teeth);
      for(let j=0;j<=teeth/2;j++){
        const angle=(j/teeth-.25)*tau+phase, t=Math.cos(angle);
        if(t<=0) continue;
        const y=r*Math.sin(angle), x=r*cos*t;
        c.lineWidth=t*2200/teeth;c.strokeStyle='#030306e6';
        c.beginPath(); c.moveTo(x,y);c.lineTo(x+length,y);c.stroke();
        c.lineWidth=t*680/teeth;c.strokeStyle='#e6e5fe3f';
        c.beginPath();c.moveTo(x,y+t*1250/teeth);c.lineTo(x+length,y+t*1250/teeth);c.stroke();
      }
    }
    c.beginPath();c.ellipse(0,0,r*cos,r,0,0,tau);
    c.fillStyle='#0a090e';c.fill();
    c.restore();
  }
  band(658,591,394,silver);
  band(610,530,430,black);
  band(574,535,469,black);
  band(540,521,473,silver);
  band(525,411,483,black,128);
  band(415,390,485,black);
  band(391,360,485,['#c8afff','#ac92ff','#8360ff','#6443d6','#472c8a','#1a0d42','#261866','#9470ed']);
  band(360,289,490,black);
  band(308,279,497,silver);
  band(293,92,510,black,180);
  band(96,70,511,black);
  band(70,52,509,silver);
  band(60,0,512,black);
}

export function createOptic(canvas){
  const ctx=canvas.getContext('2d');
  const resolution=matchMedia('(max-width:820px)').matches ? 960 : 1440;
  const face=plate(resolution,makeFace), type=plate(resolution,makeType);
  const glass=plate(1050,makeGlass), light=plate(1024,makeReflection);
  const image=t=>ctx.drawImage(t,-512,-512,1024,1024);
  let fixedSize=0;
  return function render({size, tilt, roll, turn, open, flare}){
    const pixels=Math.round(Math.min(1920,size*Math.min(2,devicePixelRatio)));
    if (!pixels) return;
    if (fixedSize!==pixels) {canvas.width=canvas.height=fixedSize=pixels;}
    const scale=pixels/1520;
    ctx.setTransform(scale,0,0,scale,pixels/2,pixels/2);
    ctx.clearRect(-761,-761,1522,1522);
    const sin=Math.sin(tilt), cos=Math.cos(tilt);
    ctx.rotate(roll);
    ctx.translate(-sin*275,0);
    barrel(ctx,cos,sin,turn);
    ctx.scale(cos,1);
    image(face);
    ctx.save();ctx.rotate(turn-roll*.42);image(type);ctx.restore();
    image(glass);
    ctx.save();ctx.rotate(turn*1.6);blades(ctx,open);ctx.restore();
    ctx.save();disc(ctx,348);ctx.clip();
    ctx.rotate(-roll*.9+flare);ctx.translate(tilt*26-14,0);image(light);
    ctx.restore();
    disc(ctx,347,null,ring(ctx,['#756caa','#282541','#110e22','#7863c8','#756caa']),2.3);
  };
}
