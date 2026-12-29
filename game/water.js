// Suv: modeldagi "water/pond" yuzasini topadi, tepadan ko'rinadigan qismini xaritaga oladi, tushgan mashinani cho'ktiradi.
const WATER = /water|pond|lake|river|sea|ocean|(^|_)suv/i;
const waterMat = () => new T.ShaderMaterial({
  side: T.DoubleSide, uniforms: { t: { value: 0 }, c: { value: new T.Color() }, dk: { value: 1 } },
  vertexShader: 'varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
  fragmentShader: `uniform float t,dk;uniform vec3 c;varying vec3 w;
void main(){vec2 p=w.xz;vec2 g=vec2(cos(p.x*1.7+t*1.6)+.6*cos(p.x*3.1-p.y*2.3+t*2.3),cos(p.y*1.9-t*1.3)+.6*cos(p.y*3.7+p.x*1.9+t*1.9));
vec3 n=normalize(vec3(-g.x*.06,1.,-g.y*.06)),v=normalize(cameraPosition-w);if(v.y<0.)n=-n;
float f=pow(1.-max(dot(n,v),0.),4.);vec3 o=mix(vec3(.05,.24,.32)*dk,c,.18+.75*f);
o+=pow(max(dot(reflect(-v,n),normalize(vec3(-.6,.6,.35))),0.),90.)*.9*dk;gl_FragColor=vec4(o,1.);}` });

function findWater(g) {
  const list = []; g.traverse(m => { if (m.isMesh && (WATER.test(m.name) || WATER.test(m.userData.mat || ''))) list.push(m); });
  if (!list.length) return null;
  const B = new T.Box3(), N = 256; list.forEach(m => B.expandByObject(m));
  const cx = (B.min.x + B.max.x) / 2, cz = (B.min.z + B.max.z) / 2, sx = Math.max(1, B.max.x - B.min.x), sz = Math.max(1, B.max.z - B.min.z);
  // tepadan surat: suv oq, qolgani qora. Yer ostida qolgan suv hisobga olinmaydi.
  const s = new T.Scene(), W = new T.MeshBasicMaterial({ color: 0xffffff, side: T.DoubleSide }), K = new T.MeshBasicMaterial({ color: 0, side: T.DoubleSide });
  g.traverse(m => { if (!m.isMesh || m.isInstancedMesh) return; const x = new T.Mesh(m.geometry, list.includes(m) ? W : K); x.matrixAutoUpdate = false; x.matrix.copy(m.matrixWorld); x.frustumCulled = false; s.add(x); });
  const cm = new T.OrthographicCamera(-sx / 2, sx / 2, sz / 2, -sz / 2, .1, 200); cm.position.set(cx, B.max.y + 6, cz); cm.up.set(0, 0, -1); cm.lookAt(cx, B.max.y, cz);
  const rt = new T.WebGLRenderTarget(N, N), a = new Uint8Array(N * N * 4), cc = rd.getClearColor(new T.Color()).clone(), ca = rd.getClearAlpha();
  rd.setRenderTarget(rt); rd.setClearColor(0, 1); rd.clear(); rd.render(s, cm); rd.readRenderTargetPixels(rt, 0, 0, N, N, a); rd.setRenderTarget(null); rd.setClearColor(cc, ca); rt.dispose(); W.dispose(); K.dispose();
  let n = 0; for (let i = 0; i < a.length; i += 4) if (a[i] > 128) n++;
  const mat = waterMat(); list.forEach(m => m.material = mat);
  return { mat, n, y: B.max.y, x0: cx - sx / 2, z0: cz - sz / 2, sx, sz, at(x, z) { const i = Math.floor((x - this.x0) / sx * N), j = Math.floor((1 - (z - this.z0) / sz) * N); return i >= 0 && j >= 0 && i < N && j < N && a[(j * N + i) * 4] > 128; } };
}

const safe = { x: 0, z: 0, h: 0, t: 0 };
let sink = 0, sinkY = 0;
const DN = 60, drops = [], dg = new T.BufferGeometry(), dp = new Float32Array(DN * 3).fill(-99);
dg.setAttribute('position', new T.BufferAttribute(dp, 3));
const dropPts = new T.Points(dg, new T.PointsMaterial({ color: 0xe8f8ff, size: .28, transparent: true, opacity: .85, depthWrite: false })); dropPts.frustumCulled = false; dropPts.visible = false;
function splash(power) { for (let i = 0; i < DN; i++) { const a = Math.random() * 6.28, r = Math.random() * power; drops[i] = [pos.x + Math.cos(a), .1, pos.z + Math.sin(a), Math.cos(a) * r + vel.x * .3, 3 + Math.random() * power, Math.sin(a) * r + vel.z * .3]; } dropPts.visible = true; }

// true qaytarsa mashina suvda, oddiy fizika ishlamaydi
function waterTick(dt, t) {
  const w = built[lvl] && built[lvl].userData.water;
  if (w) w.mat.uniforms.t.value = t;
  if (dropPts.visible) { let live = false; drops.forEach((d, i) => { d[4] -= 14 * dt; d[0] += d[3] * dt; d[1] += d[4] * dt; d[2] += d[5] * dt; if (d[1] > -1) live = true; dp.set([d[0], d[1], d[2]], i * 3); }); dg.attributes.position.needsUpdate = true; dropPts.visible = live; }
  if (!sink) {
    if (w && !onRoad(pos.x, pos.z) && w.at(pos.x, pos.z)) { sink = .001; splash(Math.min(9, 3 + vel.length() * .3)); combo = time = 0; drifting = false; say('Suvga tushdingiz!', 2.5, 3); }
    else { safe.t += dt; if (safe.t > .4 && !touch && vel.length() > 3 && onRoad(pos.x, pos.z)) { Object.assign(safe, { x: pos.x, z: pos.z, h: hd, t: 0 }); } return false; }
  }
  sink += dt; vel.multiplyScalar(Math.exp(-2.6 * dt)); yaw *= Math.exp(-3 * dt); hd += yaw * dt;
  const nx = pos.x + vel.x * dt, nz = pos.z + vel.z * dt; if (w && w.at(nx, nz)) { pos.x = nx; pos.z = nz; } else vel.set(0, 0, 0);
  thr = 0; sinkY = Math.max(-2.6, -.25 * sink - .3 * sink * sink) + Math.sin(sink * 5) * .05; body.rotation.x = Math.min(.35, sink * .2); body.rotation.z = Math.sin(sink * 2.2) * .08;
  if (sink > 2.5) { placeCar(safe.x, safe.z, safe.h); say('Yo’lga qaytarildi', 1.5, 3); }
  return true;
}
