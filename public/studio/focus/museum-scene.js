import * as T from './vendor/three.js';

const assetURL = file => new URL('./museum/' + file, import.meta.url).href;

export function createScene(canvas, panoramic) {
  const renderer = new T.WebGLRenderer({canvas,alpha:true,antialias:!panoramic});
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(32,1,.01,50);
  const object = new T.Group();
  scene.add(object);
  const assets = new Map();
  const loader = panoramic ? new T.TextureLoader() : new T.GLTFLoader();
  let w, h, current;

  if (!panoramic) {
    camera.position.z = 4;
    scene.add(new T.HemisphereLight(0xfffaf4,0xc0ad9c,1.52));
    for (const [x,y,z,energy,color] of [
      [-3,4,3,2.1,0xfff1de], [4,2,-3,2.85,0xf5ebff], [3,0,3,.54,0xd4e7ff]
    ]) {
      const light = new T.DirectionalLight(color,energy);
      light.position.set(x,y,z);
      scene.add(light);
    }
  }

  async function sculpture(item) {
    const {scene:model} = await loader.loadAsync(assetURL(item.id+'.glb'));
    const bounds = new T.Box3().setFromObject(model);
    const size = bounds.getSize(new T.Vector3());
    const center = bounds.getCenter(new T.Vector3());
    model.position.sub(center);
    const scan = model.clone();
    const lines = [];
    // The solid depth pass hides far-side triangles, including the inside of the bowl.
    scan.traverse(node=>{ if (node.isMesh) lines.push(node); });
    const clay = new T.MeshStandardMaterial({color:0x443b34, roughness:.74, polygonOffset:true,
      polygonOffsetFactor:1,polygonOffsetUnits:1, side:T.DoubleSide});
    const mesh = new T.MeshBasicMaterial({color:0xffe6c6,wireframe:true,transparent:true,opacity:.72});
    for (const node of lines) {
      node.material = clay;
      node.add(new T.Mesh(node.geometry,mesh));
    }
    const group = new T.Group();
    group.add(model,scan);
    return {group,model,scan,size};
  }

  async function room(item) {
    const group = new T.Group();
    const plane = new T.PlaneGeometry(2,2);
    // KRPano front, right, back, left, up and down faces with shared edges.
    const faces = [
      ['f',0,0,-1,0,0], ['r',1,0,0,0,-Math.PI/2], ['b',0,0,1,0,Math.PI],
      ['l',-1,0,0,0,Math.PI/2], ['u',0,1,0,Math.PI/2,0], ['d',0,-1,0,-Math.PI/2,0]
    ];
    await Promise.all(faces.map(async ([name,x,y,z,rx,ry])=>{
      const map = await loader.loadAsync(assetURL('tin-'+item.room+'-'+name+'.webp'));
      map.colorSpace = T.SRGBColorSpace;
      map.anisotropy = 4;
      const side = new T.Mesh(plane,new T.MeshBasicMaterial({map}));
      side.position.set(x,y,z);
      side.rotation.set(rx,ry,0);
      group.add(side);
    }));
    return {group,item};
  }
  function load(item) {
    if (!assets.has(item)) assets.set(item,panoramic ? room(item) : sculpture(item));
    return assets.get(item);
  }
  function show(asset) {
    // Keep only one panorama on the GPU and release inactive image references.
    if (panoramic) {
      for (const key of assets.keys()) if (key!==asset.item) assets.delete(key);
    }
    if (panoramic && current && current!==asset) {
      for (const face of current.group.children) {
        face.material.map.dispose();
        face.material.dispose();
      }
      current.group.children[0].geometry.dispose();
    }
    object.clear();
    current = asset;
    object.add(asset.group);
  }
  function render({yaw,pitch,zoom,split}) {
    if (!current || !canvas.clientWidth || !canvas.clientHeight) return;
    if (canvas.clientWidth!==w || canvas.clientHeight!==h) {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      renderer.setPixelRatio(Math.min(1.75,devicePixelRatio,1900/Math.max(w,h)));
      renderer.setSize(w,h,false);
      camera.aspect = w/h;
    }
    camera.zoom = zoom;
    if (panoramic) {
      camera.fov = T.MathUtils.radToDeg(2*Math.atan(Math.min(.825,1.25/camera.aspect)));
      camera.updateProjectionMatrix();
      camera.rotation.set(pitch,-yaw,0,'YXZ');
      renderer.render(scene,camera);
      return;
    }
    camera.updateProjectionMatrix();
    object.rotation.set(pitch,yaw,0,'XYZ');
    const {size,scan,model} = current;
    // Keep the entire turntable within the viewport, including the low, wide teacup.
    const diameter = Math.max(size.x,size.z);
    const height = Math.abs(Math.cos(pitch))*size.y + Math.abs(Math.sin(pitch))*diameter;
    const safeHeight = w<540 || camera.aspect<1.1 ? 1.47 : 1.72;
    const scale = Math.min(safeHeight/Math.max(size.y,height*.88),1.58*camera.aspect/diameter,2.68/diameter);
    object.scale.setScalar(scale);
    object.position.y = safeHeight<1.6 ? -.04 : 0;
    const boundary = Math.round(w*split);
    renderer.setScissorTest(true);
    for (const [mesh,left,width] of [[model,0,boundary],[scan,boundary,w-boundary]]) {
      if (width<=0) continue;
      model.visible = mesh===model;
      scan.visible = mesh===scan;
      renderer.setScissor(left,0,width,h);
      renderer.render(scene,camera);
    }
    renderer.setScissorTest(false);
  }
  function project(yaw,pitch) {
    const c = Math.cos(pitch);
    const v = new T.Vector3(Math.sin(yaw)*c,Math.sin(pitch),-Math.cos(yaw)*c).project(camera);
    if (v.z>1 || v.z<0 || Math.abs(v.x)>.79 || Math.abs(v.y)>.74) return null;
    return {x:v.x*.5+.5,y:.5-v.y*.5};
  }
  return {load,show,render,project};
}
