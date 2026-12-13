// The camera faces +Z. One unit is about 24 mm on the body.
import * as T from './vendor/three.js';

function texture(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function engraving(text, color, size = 72, font = 'monospace') {
  return texture(512, 128, ctx => {
    ctx.fillStyle = color;
    ctx.font = 'bold ' + size + 'px ' + font;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 256, 68, 504);
  });
}

function rimText(ctx) {
  ctx.translate(512, 512);
  ctx.fillStyle = '#e5e3d9';
  ctx.textAlign = 'center';
  ctx.font = 'bold 35px monospace';
  function arc(text, direction) {
    for (let i = 0; i < text.length; i++) {
      ctx.save();
      ctx.rotate((i - (text.length - 1) / 2) * direction * .062);
      ctx.fillText(text[i], 0, -direction * 416 + 11);
      ctx.restore();
    }
  }
  arc('BOWEN   •   ASPHERICAL', 1);
  arc('1:1.8  /  35 mm     Ø 49', -1);
  for (const x of [-417, 417]) ctx.fillRect(x - 9, -9, 18, 18);
}

// Concentric coatings, an aperture and a softbox reflected in the front element.
function optics(ctx) {
  ctx.translate(384, 384);
  const glass = ctx.createRadialGradient(0, 0, 0, 0, 0, 384);
  ['#030208','#060714','#241e44','#0b0c1a','#30245a','#090b14','#0b0a1c','#080b13','#262434','#030308'].forEach((color, i) => glass.addColorStop(i / 9, color));
  ctx.fillStyle = glass;
  ctx.fillRect(-384, -384, 768, 768);
  ctx.fillStyle = '#03040c';
  ctx.beginPath();
  for (let i = 0; i <= 11; i++) ctx.lineTo(112 * Math.cos(i * .5712), 112 * Math.sin(i * .5712));
  ctx.fill();
  for (const [x, y, r, color] of [[-176,-172,220,'#9682f698'],[165,154,168,'#519ea04d'],[61,91,55,'#8e3fba66'],[-79,-125,36,'#96cff993']]) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, 'transparent');
    ctx.fillStyle = g;
    ctx.fillRect(x-r, y-r, r*2, r*2);
  }
  ctx.fillStyle = '#e3dcff77';
  ctx.beginPath();
  ctx.moveTo(-291, -114);
  ctx.quadraticCurveTo(-223, -274, -110, -265);
  ctx.lineTo(-136, -217);
  ctx.quadraticCurveTo(-218, -193, -243, -100);
  ctx.fill();
}

export function createCamera(canvas, invalidate) {
  const renderer = new T.WebGLRenderer({ canvas, antialias:true, alpha:true });
  const scene = new T.Scene();
  const view = new T.PerspectiveCamera(26, 1, .1, 60);
  const room = new T.RoomEnvironment();
  const pmrem = new T.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(room, .04).texture;
  scene.environmentIntensity = .76;
  room.dispose();
  pmrem.dispose();
  const rig = new T.Group();
  scene.add(rig);
  const light = (x, y, z, intensity, color) => {
    const l = new T.DirectionalLight(color, intensity);
    l.position.set(x, y, z);
    scene.add(l);
  };
  light(-4, 6, 3, 2.25, 0xfff8ec);
  light(3, 1, -3, 1.5, 0xe9e6ff);

  const metal = (color, metalness, roughness) => new T.MeshStandardMaterial({ color, metalness, roughness });
  const satin = metal(0xd0cdc4, .83, .39);
  const chrome = metal(0xcac9c4, .96, .19);
  const dark = metal(0x1d1d21, .65, .33);
  const black = metal(0x09090c, .25, .48);
  const rubber = metal(0x16161a, .12, .68);
  const violet = metal(0x8461ff, .43, .29);
  const glass = metal(0x100b23, .62, .09);
  const leather = metal(0x252326, .08, .74);
  const grain = texture(1800, 840, (ctx, w, h) => {
    let seed = 227;
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < 82000; i++) {
      const l = Math.floor(random() * 210) + 35;
      ctx.fillStyle = 'rgb(' + [l,l,l] + ')';
      ctx.beginPath();
      ctx.ellipse(random()*w, random()*h, 2 + random()*3, 2 + random()*2, random()*3, 0, 6.29);
      ctx.fill();
    }
  });
  grain.colorSpace = '';
  leather.bumpMap = grain;
  leather.bumpScale = .004;
  const add = (geometry, material, x, y, z) => {
    const o = new T.Mesh(geometry, material);
    o.position.set(x, y, z);
    rig.add(o);
    return o;
  };
  const box = (w,h,d,x,y,z,m,r=.03) => add(new T.RoundedBoxGeometry(w,h,d,2,r),m,x,y,z);
  const disk = (r,d,x,y,z,m,top=false) => {
    const o = add(new T.CylinderGeometry(r,r,d,96),m,x,y,z);
    if (!top) o.rotation.x = Math.PI / 2;
    return o;
  };
  const ring = (r,t,x,y,z,m) => add(new T.TorusGeometry(r,t,8,112),m,x,y,z);
  const label = (map, w,h,x,y,z,back=false) => {
    const m = new T.MeshBasicMaterial({map, transparent:true, depthWrite:false});
    const o = add(new T.PlaneGeometry(w,h),m,x,y,z);
    if (back) o.rotation.y = Math.PI;
    return o;
  };
  // Knurling uses a single draw call per dial.
  function teeth(radius, width, count, x, y, z, top=false, material=dark) {
    const g = new T.BoxGeometry(.016, width, .016);
    const inst = new T.InstancedMesh(g, material, count);
    const tooth = new T.Object3D();
    for (let i=0; i<count; i++) {
      const t = i/count * Math.PI*2;
      tooth.position.set(Math.sin(t)*radius, 0, Math.cos(t)*radius);
      tooth.rotation.y = t;
      tooth.updateMatrix();
      inst.setMatrixAt(i, tooth.matrix);
    }
    inst.position.set(x,y,z);
    if (!top) inst.rotation.x = Math.PI/2;
    rig.add(inst);
  }

  // Wrap and brushed metal housing
  box(5.5,3.04,1.43,0,0,0,dark,.24);
  box(5.56,2.24,1.49,0,-.27,0,leather,.17);
  box(5.55,.76,1.48,0,1.165,0,satin,.125);
  box(5.535,.047,1.474,0,.817,0,chrome,.022);
  box(5.53,.168,1.47,0,-1.452,0,satin,.073);
  box(.89,2.16,.52,-2.262,-.268,.748,leather,.2);
  box(.04,1.93,.028,-1.798,-.26,.734,dark,.014);
  for (const s of [-1,1]) {
    box(.16,.27,.25,s*2.78,.642,0,dark);
    const eye = ring(.145,.04,s*2.88,.62,0,chrome);
    eye.rotation.y = s*.34;
    disk(.049,.024,s*2.49,.973,.739,chrome);
    box(.071,.011,.01,s*2.49,.973,.753,black,.003).rotation.z = s*.46;
  }
  // Rangefinder, metering window, badge and self timer
  box(.94,.58,.1,1.978,1.169,.742,dark,.052);
  box(.82,.48,.06,1.978,1.169,.792,black);
  box(.718,.392,.055,1.978,1.169,.814,glass);
  box(.41,.234,.035,1.962,1.169,.84,metal(0x263448,.62,.18));
  box(.52,.428,.071,.996,1.17,.746,dark);
  box(.45,.36,.065,.996,1.17,.763,chrome);
  for (let i=0; i<9; i++) box(.41,.01,.015,.996,1.025 + i*.036,.799,rubber,.002);
  disk(.119,.054,.413,1.194,.749,dark);
  disk(.087,.043,.413,1.194,.771,glass);
  label(engraving('ZB–01','#1b1b1f',108,'Arial'), 1.12,.296,-1.899,1.16,.747);
  label(engraving('B O W E N','#272628',62), .84,.208,-.787,1.163,.747);
  disk(.17,.064,-1.364,.426,.755,chrome);
  disk(.146,.054,-1.364,.426,.78,violet);
  label(engraving('B','#fff',121,'Arial'),.624,.172,-1.364,.423,.808);
  disk(.112,.05,1.812,.349,.755,dark);
  disk(.073,.051,1.812,.349,.781,glass);
  disk(.127,.07,1.778,-.73,.771,chrome);

  // Hot shoe, shutter release and two milled dials
  box(.95,.061,.814,-.276,1.554,-.106,dark);
  for (const s of [-1,1]) box(.164,.084,.813,-.276 + s*.369,1.596,-.106,chrome);
  const rim = texture(1024,1024,rimText);
  for (const x of [-1.264,1.66]) {
    disk(.4,.094,x,1.567,-.107,black,true);
    disk(.38,.181,x,1.68,-.107,satin,true);
    teeth(.378,.148,56,x,1.68,-.107,true,chrome);
    disk(.318,.014,x,1.772,-.107,dark,true);
    label(rim,.616,.616,x,1.781,-.107).rotation.x = -Math.PI/2;
  }
  disk(.303,.13,-2.12,1.581,.106,dark,true);
  disk(.242,.13,-2.12,1.656,.106,chrome,true);
  disk(.17,.076,-2.12,1.711,.106,violet,true);
  disk(.066,.012,-2.12,1.749,.106,dark,true);

  const cx = .238, cy = -.185;
  const barrel = (r,d,z,m) => disk(r,d,cx,cy,z,m);
  barrel(1.235,.16,.804,black);
  barrel(1.18,.124,.933,chrome);
  barrel(1.127,.074,1.016,dark);
  barrel(1.123,.042,1.07,violet);
  barrel(1.128,.405,1.29,dark);
  teeth(1.127,.28,168,cx,cy,1.289,false,black);
  barrel(1.092,.218,1.59,black);
  for (let i=0; i<10; i++) {
    const t = (i-4.5)*.135;
    const mark = box(.021, .016, i%3 ? .048 : .104, cx+1.092*Math.sin(t),cy+1.092*Math.cos(t),1.586,satin,.004);
    mark.rotation.z = -t;
  }
  barrel(1.128,.285,1.84,dark);
  teeth(1.132,.206,156,cx,cy,1.84);
  barrel(1.109,.089,2.008,black);
  ring(1.09,.016,cx,cy,2.05,dark);
  label(rim,2.18,2.18,cx,cy,2.056);
  for (let i=0;i<5;i++) ring(.799-i*.029,.017,cx,cy,2.057 + .002*i,i%2 ? black : dark);
  const lens = new T.MeshBasicMaterial({map:texture(768,768,optics)});
  add(new T.CircleGeometry(.676,112),lens,cx,cy,2.069);

  // LCD sits a little proud of the rear dial surround.
  box(3.88,2.76,.18,.52,-.088,-.768,black,.084);
  box(3.7,2.594,.04,.52,-.088,-.861,dark,.02);
  const lcd = new T.MeshBasicMaterial({color:0x111016});
  const screen = add(new T.PlaneGeometry(3.58,2.462),lcd,.52,-.088,-.886);
  screen.rotation.y = Math.PI;
  box(1,.284,.148,1.875,1.393,-.76,rubber,.07);
  box(.789,.196,.035,1.875,1.393,-.84,glass);
  box(.678,.132,.045,1.875,1.393,-.849,black);
  label(engraving('ZB–01','#211f27',105),.87,.2,-.92,1.402,-.75,true);
  box(.229,1.993,.21,-2.576,-.19,-.721,leather,.105);
  disk(.425,.09,-1.98,-.207,-.778,dark);
  teeth(.422,.076,60,-1.98,-.207,-.784,false,black);
  disk(.358,.04,-1.98,-.207,-.825,rubber);
  disk(.21,.052,-1.98,-.207,-.843,chrome);
  disk(.195,.055,-1.98,-.207,-.85,dark);
  label(engraving('OK','#ece9df',96),.676,.182,-1.98,-.207,-.879,true);
  for (let i=0;i<4;i++) {
    const t = i*Math.PI/2;
    disk(.026,.015,-1.98+Math.sin(t)*.29,-.207+Math.cos(t)*.29,-.847,satin);
  }
  for (const [y,name] of [[1.14,'AE-L'],[.612,'DISP'],[-.975,'MENU']]) {
    box(.586,.262,.124,-1.98,y,-.756,black,.061);
    label(engraving(name,'#e1e1dc',83), .639,.18,-1.98,y,-.82,true);
  }
  disk(.055,.016,-1.98,-1.262,-.75,violet);
  const photos = new Map();
  function showPhoto(image) {
    if (!photos.has(image)) {
      const t = new T.Texture(image);
      t.colorSpace = T.SRGBColorSpace;
      const ratio = image.naturalWidth / image.naturalHeight / (3.58/2.462);
      t.repeat.set(Math.min(1,1/ratio), Math.min(1,ratio));
      t.offset.set((1-t.repeat.x)/2,(1-t.repeat.y)/2);
      t.needsUpdate = true;
      photos.set(image,t);
    }
    lcd.color.set(0xffffff);
    lcd.map = photos.get(image);
    lcd.needsUpdate = true;
    invalidate();
  }
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.65));
    renderer.setSize(w,h,false);
    view.aspect = w/h;
    view.updateProjectionMatrix();
    invalidate();
  }
  new ResizeObserver(resize).observe(canvas);
  resize();
  function draw(angle, pitch) {
    const front = (1 + Math.cos(angle))/2;
    view.position.z = Math.max(10.24, 15.72 / view.aspect) + front * 1.08;
    rig.rotation.set(.052 + front*.195 + pitch, angle, -.082 * front,'XYZ');
    rig.position.set(-Math.sin(angle)*.48, -.046 + front*.127, 0);
    renderer.render(scene,view);
  }
  return {draw, showPhoto};
}
