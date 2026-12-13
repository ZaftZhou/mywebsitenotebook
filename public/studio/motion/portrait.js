// The canvas is wider than the portrait, leaving room for the point cloud to spread.
const vertex = `#version 300 es
precision highp float;
uniform sampler2D portrait;
uniform float columns;
uniform float pixelStep;
uniform float time;
uniform float dissolve;
uniform vec3 cursor;
out vec3 light;

vec3 noise3(vec2 xy) {
  vec3 p = fract(vec3(xy.xyx) * vec3(.1031, .1030, .0973));
  p += dot(p, p.yzx + 33.33);
  return fract((p.xxy + p.yzz) * p.zyx);
}

void main() {
  vec2 id = vec2(mod(float(gl_VertexID),columns), floor(float(gl_VertexID)/columns));
  vec3 r = noise3(id);
  vec3 q = noise3(id.yx + 71.);
  vec2 uv = (id + .5 + (r.xy - .5) * .68) / columns;
  vec4 source = textureLod(portrait, uv, 0.);
  if (source.a < .1) {
    gl_Position = vec4(3.,3.,1.,1.);
    gl_PointSize = 1.;
    return;
  }
  float grey = dot(source.rgb,vec3(.32,.54,.14));
  float contour = 1. - textureLod(portrait, uv + vec2(.005,-.006), 0.).a;
  float edge = smoothstep(.105,.235,abs(uv.x-.49)) + smoothstep(.63,.98,uv.y);
  float luminance = clamp(grey * 1.14 - .035 + .19 * contour,0.,1.);
  float energy = .08 + pow(luminance, 1.23) + .13 * edge * (.28+q.y);
  float dust = pow(q.x,5.) * min(1.,edge+.016+contour);
  vec2 p = uv - .5;
  float wind = time * .38 + uv.y * 22.;
  float sweep = smoothstep(0.,1.,dissolve * 1.54 - .49 * (1.-uv.y) + r.y*.12);
  float depth = .2 + luminance + .4*r.x;
  vec2 delta = p - cursor.xy;
  float brush = cursor.z * exp(-dot(delta,delta)*53.);
  p += delta * brush * (.42 + r.z*.83);
  p += (r.xy-.5) * (.003 + edge*.004 + .033*brush);
  p += dust * (q.yz-.5) * vec2(.57,.30);
  p.x += dust * (.035 * sin(wind) - .045);
  p.y += dust * .012 * cos(wind*1.2 + 5.*r.z);
  p += sweep * vec2((r.x-.68)*.97+.16*sin(wind+r.y), -.16-depth*.29+q.z*.56);
  p *= 1. + sweep * (.3+depth*.7);
  gl_Position = vec4(p.x * 2./1.44, -(p.y-.02)*2./1.1, 0., 1.);
  gl_PointSize = pixelStep * (.77 + .61*r.z + .38*luminance + .38*brush + .5*dust);
  vec3 blue = mix(vec3(.035,.145,1.),vec3(.17,.43,1.),q.z);
  vec3 color = mix(blue,vec3(.84,.95,1.), smoothstep(.5,1.,luminance)*.68);
  light = color * energy * (1.05 + q.y*.87) * (1.-sweep*.85);
  light += vec3(.06,.18,.38) * brush * q.y;
}`;

const fragment = `#version 300 es
precision highp float;
in vec3 light;
out vec4 outColor;
void main() {
  float d = length(gl_PointCoord-.5);
  outColor = vec4(light * (1. - smoothstep(.19,.5,d)), 1.);
}`;

// Outline in the source photograph's 1254 × 1254 coordinate system.
const shape = new Path2D(`M42 1254 Q95 1000 155 910 Q181 864 268 831 L413 765
 Q466 738 489 692 L497 671 Q464 609 461 566 Q421 571 411 468 L401 420
 Q364 345 394 289 Q423 234 463 202 Q504 156 606 133 Q675 118 720 173
 Q778 157 825 237 Q878 291 849 418 L835 477 Q846 564 801 583
 Q797 632 780 679 Q806 721 911 772 Q1082 831 1136 926 Q1190 1029 1230 1254Z`);

// In embedded browsers without WebGL, draw the same silhouette with a smaller,
// precomputed cloud. It only repaints while scrolling.
function canvasPortrait(canvas, cut) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const data = cut.getImageData(0,0,1254,1254).data;
  const points = Array.from({length: 24}, () => []);
  for (let row=0; row<1254; row+=4) {
    for (let col=0; col<1254; col+=4) {
      const i = (row*1254+col)*4;
      if (!data[i+3]) continue;
      const tone = Math.min(23, Math.floor((data[i]+data[i+1]+data[i+2])/29));
      const spread = Math.random() ** 10 * Math.abs(col-627) * .32;
      points[tone].push([
        col+(Math.random()-.5)*(4+spread), row+(Math.random()-.5)*(4+spread),
        (Math.random()-.6)*1500, (Math.random()-.72)*880, 1.6+Math.random()*1.7+tone*.08
      ]);
    }
  }
  canvas.width = 1806;
  canvas.height = 1379;
  ctx.translate(276,88);
  return {
    still: true,
    resize() {},
    render(_,amount) {
      ctx.clearRect(-276,-88,canvas.width,canvas.height);
      ctx.globalAlpha=1-amount;
      points.forEach((group, tone) => {
        const k = tone/23;
        ctx.fillStyle = 'rgb('+ (8+210*k*k)+','+(23+212*k*k)+','+(106+220*k)+')';
        for (const [x,y,dx,dy,size] of group) {
          ctx.fillRect(x+dx*amount*amount, y+dy*amount*amount, size, size);
        }
      });
    }
  };
}

export async function makePortrait(canvas, image) {
  const gl = canvas.getContext('webgl2', {alpha:false, antialias:false, depth:false, failIfMajorPerformanceCaveat:true});
  await image.decode();
  const cut = document.createElement('canvas');
  cut.width = cut.height = 1254;
  const ctx = cut.getContext('2d');
  ctx.clip(shape);
  ctx.drawImage(image, 0, 0);
  if (!gl) return canvasPortrait(canvas, ctx);

  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cut);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);
  const uniform = key => gl.getUniformLocation(program, key);
  const timer = uniform('time'), progress = uniform('dissolve'), pointer = uniform('cursor');
  const columns = uniform('columns'), pixelStep = uniform('pixelStep');
  let count;
  function resize() {
    const width = canvas.clientWidth;
    const density = Math.min(Math.max(1.5,devicePixelRatio), 2200 / width);
    canvas.width = Math.round(width * density);
    canvas.height = Math.round(canvas.clientHeight * density);
    gl.viewport(0,0,canvas.width,canvas.height);
    count = Math.round(Math.min(560, Math.max(325, width / 2.34)));
    gl.uniform1f(columns, count);
    gl.uniform1f(pixelStep, canvas.width / 1.44 / count);
  }
  return {
    resize,
    render(t, amount, x, y, power) {
      gl.uniform1f(timer, t);
      gl.uniform1f(progress, amount);
      gl.uniform3f(pointer, x, y, power);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.POINTS, 0, count * count);
    }
  };
}
