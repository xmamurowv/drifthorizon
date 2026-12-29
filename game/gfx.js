// Grafika: daraja tanlash (Past / O'rta / Kino), FPS nazorati va kino effektlari.
// main.js dan oldin yuklanadi; rd, sc, cam, sun2 va boshqalarni chaqirilgan paytda ishlatadi.
const T = THREE, V = (x, y, z) => new T.Vector3(x, y, z);
const TIERS = [
  { n: 'Past',  min: .55, max: .8,   shadow: 0,    area: 7,  parts: 120, sky: false, post: false, aniso: 1 },
  { n: 'O’rta', min: .65, max: 1.25, shadow: 1024, area: 6,  parts: 300, sky: true,  post: false, aniso: 4 },
  { n: 'Kino',  min: .9,  max: 2,    shadow: 4096, area: 62, parts: 600, sky: true,  post: true,  aniso: 16 }];

// Videokarta nomidan boshlang'ich daraja
function guessTier(gpu, env) {
  if (/swiftshader|llvmpipe|softpipe|software|basic render/i.test(gpu)) return 0;
  if (env.touch) return /apple/i.test(gpu) || env.cores >= 8 ? 1 : 0;
  if (/apple (m\d|gpu)|rtx|gtx (9[5-9]|1\d)\d|radeon (rx|pro)|\barc\b|quadro rtx/i.test(gpu)) return 2;
  if (/gma|intel.*hd graphics(?! 6[3-9])|mali|powervr|adreno.*[1-5]\d\d|geforce (gt )?[2-7]\d\dm?\b/i.test(gpu) && !/uhd/i.test(gpu)) return 0;
  if (/uhd|iris|vega|radeon|geforce|nvidia|hd graphics 6/i.test(gpu)) return env.cores >= 4 ? 1 : 0;
  return env.cores >= 8 ? 1 : 0;
}
const GPU = (() => {
  try {
    const g = document.createElement('canvas').getContext('webgl');
    if (!g) return null;
    const e = g.getExtension('WEBGL_debug_renderer_info');
    const name = String(g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER));
    const l = g.getExtension('WEBGL_lose_context'); if (l) l.loseContext();
    return name;
  } catch (e) { return null; }
})();
const FIRST = guessTier(GPU || '', { touch: matchMedia('(pointer:coarse)').matches, cores: navigator.hardwareConcurrency || 4 });

let tier = FIRST, gmode = 0; // gmode: 0 avto, 1..3 qo'lda
let ratio = 1, scaleQ = 1;
const maxRatio = () => Math.min(devicePixelRatio || 1, TIERS[tier].max) * scaleQ;
const minRatio = () => Math.min(maxRatio(), TIERS[tier].min);

function applyTier(i) {
  tier = i; const q = TIERS[i]; ratio = maxRatio();
  const s = sun2.shadow;
  if (q.shadow) {
    if (s.map) { s.map.dispose(); s.map = null; }
    s.mapSize.set(q.shadow, q.shadow);
    Object.assign(s.camera, { left: -q.area, right: q.area, top: q.area, bottom: -q.area, near: .5, far: i == 2 ? 190 : 80 }); s.camera.updateProjectionMatrix();
    s.bias = i == 2 ? -.0006 : -.0015; s.normalBias = i == 2 ? .05 : 0; s.radius = i == 2 ? 1.6 : 1;
  }
  rd.shadowMap.type = i == 2 ? T.PCFSoftShadowMap : T.PCFShadowMap;
  sun2.castShadow = !!q.shadow; catcher.visible = i == 1; blob.visible = !q.shadow;
  catcher.scale.setScalar(q.area / 15 * 1.6);
  sky.visible = q.sky; sky.material.uniforms.k.value = i == 2 ? 1 : 0;
  const aniso = Math.min(q.aniso, rd.capabilities.getMaxAnisotropy());
  for (const g of built) if (g) g.traverse(m => {
    const t = m.isMesh && m.material.map; const an = /leafs/i.test(m.userData.mat || '') ? 2 : aniso; if (t && t.anisotropy != an) { t.anisotropy = an; t.needsUpdate = true; }
    if (m.isInstancedMesh) m.castShadow = i == 2;
  });
  if (built[lvl]) litMap(built[lvl], i == 2, LV[lvl]); if (built[lvl] && scen[lvl]) night();
  if (!q.post) post.free();
  size(); gfxLabel();
}
// ---------- Kino: haqiqiy yorug'lik ----------
// Yo'l va yer har piksel bo'yicha yoritiladi, soya oladi, yaqindan mayda tekstura va g'adir-budurlik ko'rinadi, ho'l yo'lda osmon aks etadi.
const WET = { value: 0 }; let DTL = null;
function detailTex() {
  if (DTL) return DTL; const N = 512, h = new Float32Array(N * N); let s = 5; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (const [c, a] of [[8, .5], [32, .5], [128, .6], [512, .9]]) { const g = Float32Array.from({ length: c * c }, R), q = N / c; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const X = x / q, Y = y / q, i = X | 0, j = Y | 0, u = X - i, v = Y - j, p = (a, b) => g[(b % c) * c + a % c]; h[y * N + x] += a * ((p(i, j) * (1 - u) + p(i + 1, j) * u) * (1 - v) + (p(i, j + 1) * (1 - u) + p(i + 1, j + 1) * u) * v); } }
  const d = new Uint8Array(N * N * 4), H = (x, y) => h[((y + N) % N) * N + (x + N) % N]; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) d.set([H(x, y) / 2.5 * 255, 128 + (H(x + 1, y) - H(x - 1, y)) * 90, 128 + (H(x, y + 1) - H(x, y - 1)) * 90, 255].map(v => Math.max(0, Math.min(255, v))), (y * N + x) * 4);
  DTL = new T.DataTexture(d, N, N, T.RGBAFormat); DTL.wrapS = DTL.wrapT = T.RepeatWrapping; DTL.magFilter = T.LinearFilter; DTL.minFilter = T.LinearMipmapLinearFilter; DTL.generateMipmaps = true; DTL.anisotropy = 8; DTL.needsUpdate = true; return DTL;
}
function litMat(o, road) {
  const m = new T.MeshStandardMaterial({ map: o.map, vertexColors: o.vertexColors, side: T.DoubleSide, alphaTest: o.alphaTest, roughness: road ? .78 : .96, metalness: 0, envMap: cube.texture, envMapIntensity: road ? .5 : .12 }); m.color.copy(o.userData.c || o.color).multiplyScalar(.74); if (o.polygonOffset) Object.assign(m, { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 });
  m.onBeforeCompile = s => { s.uniforms.dt = { value: detailTex() }; s.uniforms.uW = WET;
    s.vertexShader = 'varying vec3 vWp;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = 'uniform sampler2D dt;uniform float uW;varying vec3 vWp;\n' + s.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
vec3 dA=texture2D(dt,vWp.xz*${road ? '.42' : '.23'}).rgb,dB=texture2D(dt,vWp.zx*.031+.37).rgb;float dF=1.-smoothstep(25.,120.,length(vViewPosition));
diffuseColor.rgb*=(1.+(dA.r-.5)*${road ? '.75' : '1.1'}*dF)*(1.+(dB.r-.5)*${road ? '.45' : '.9'});
float wP=uW*${road ? 'smoothstep(.46,.6,dB.r+uW*.1)' : '.25'};diffuseColor.rgb*=1.-.42*max(uW*.6,wP);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor*(1.-uW*.35),.06,wP);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
vec3 wn=inverseTransformDirection(normal,viewMatrix);if(abs(wn.y)>.7){vec2 dn=(dA.gb-.5)*dF*${road ? '.55' : '1.1'}*(1.-wP);normal=normalize(normal+(viewMatrix*vec4(dn.x,0.,dn.y,0.)).xyz);}`); };
  m.customProgramCacheKey = () => 'lit' + (road ? 1 : 0); return m;
}
const leafMat = o => { const m = new T.MeshLambertMaterial({ map: o.map, side: T.DoubleSide, alphaTest: o.alphaTest || .3 }); m.color.copy(o.userData.c || o.color).multiplyScalar(.9); return m; }; // uzoq daraxtlar: yengil yoritish
function litMap(g, on, L) {
  const roads = new Set(g.userData.road), done = new Map(); g.traverse(m => { if (!m.isMesh || m.isInstancedMesh) return; const u = m.userData;
    if (!u.mB) { if (!m.material.isMeshBasicMaterial || m.material.transparent) return; u.mB = m.material; }
    if (on && !u.mK) { const k = u.mB.uuid + roads.has(m); if (!m.geometry.attributes.normal) m.geometry.computeVertexNormals(); if (!done.has(k)) done.set(k, /leafs/i.test(u.mat || '') ? leafMat(u.mB) : litMat(u.mB, roads.has(m))); u.mK = done.get(k); }
    // avval yaqin narsalar, keyin yo'l, yer va eng oxirida tagidagi katta pol: ostida qolgan piksellar bo'yalmaydi
    if (u.ro == null) { const G = m.geometry; G.computeBoundingBox(); const b = G.boundingBox, w = Math.max(b.max.x - b.min.x, b.max.z - b.min.z, b.max.y - b.min.y); u.ro = /leafs/i.test(u.mat || '') ? .1 : roads.has(m) ? .2 : G.type == 'PlaneGeometry' && w > 1000 ? .6 : /ground|grass|sand|dirt|pavement/i.test(u.mat || '') ? .4 : m.renderOrder; } m.renderOrder = u.ro;
    m.material = on ? u.mK : u.mB; m.receiveShadow = on && !/leafs/i.test(u.mat || ''); m.castShadow = on && /fence|props|tree_wall|metal/i.test(u.mat || ''); });
}
const SUN = V(-.5, .52, .8).normalize(), SR = V(.8, 0, .5).normalize(), SU = SUN.clone().cross(SR);
function sunTick() { // soya xaritasi piksel bo'yicha siljiydi, shunda soyalar titramaydi
  if (tier != 2) { sun2.position.set(pos.x - 20, 30, pos.z + 12.5); sun2.target.position.copy(pos); return; }
  const q = 2 * TIERS[2].area / TIERS[2].shadow, a = pos.x + Math.sin(hd) * 22, b = pos.z + Math.cos(hd) * 22, r = Math.round((a * SR.x + b * SR.z) / q) * q, u = Math.round((a * SU.x + b * SU.z) / q) * q, d = a * SUN.x + b * SUN.z;
  sun2.target.position.set(0, 0, 0).addScaledVector(SR, r).addScaledVector(SU, u).addScaledVector(SUN, d); sun2.position.copy(sun2.target.position).addScaledVector(SUN, 95);
}
const head = new T.SpotLight(0xfff0d0, 17, 90, .5, .7, 1.2); head.visible = false;
function gfxLabel() {
  document.querySelectorAll('#gq button').forEach((b, i) => b.classList.toggle('sel', i == gmode));
  $('gi').textContent = 'Hozir: ' + TIERS[tier].n + ' · aniqlik ' + Math.round(ratio * 100) + '% · ' + (GPU || 'noma’lum videokarta').replace(/^ANGLE \((.*)\)$/, '$1');
}
function setGfxMode(m) {
  gmode = m; try { localStorage.setItem('gfx', m); } catch (e) {}
  Q.cap = 2; Q.clear(); applyTier(m ? m - 1 : FIRST);
}

// Videokarta haqiqatan qancha ishlayotganini o'lchash (Chrome). Yo'q bo'lsa FPS ga qaraladi.
const gpuT = {
  ext: null, q: null, on: false, ms: 0, init() { try { this.ext = rd.capabilities.isWebGL2 && rd.getContext().getExtension('EXT_disjoint_timer_query_webgl2'); } catch (e) {} },
  begin() {
    if (!this.ext) return; const g = rd.getContext();
    if (this.q) {
      if (!g.getQueryParameter(this.q, g.QUERY_RESULT_AVAILABLE)) return;
      if (!g.getParameter(this.ext.GPU_DISJOINT_EXT)) { const v = g.getQueryParameter(this.q, g.QUERY_RESULT) / 1e6; if (v > 0 && v < 1000) this.ms = this.ms ? this.ms * .85 + v * .15 : v; }
      g.deleteQuery(this.q);
    }
    this.q = g.createQuery(); g.beginQuery(this.ext.TIME_ELAPSED_EXT, this.q); this.on = true;
  },
  end() { if (this.on) { rd.getContext().endQuery(this.ext.TIME_ELAPSED_EXT); this.on = false; } },
  reset() { this.q = null; this.on = false; this.ms = 0; }
};

// Sifat nazorati: sekin bo'lsa avval aniqlik, keyin daraja tushadi; bo'sh joy bo'lsa ko'tariladi.
const Q = {
  cap: 2, bad: 0, ok: 0, skip: 2, base: 0, downs: 0, lock: 0,
  clear() { this.bad = this.ok = this.downs = 0; this.skip = 2; gpuT.ms = 0; },
  // har soniyada bir marta: fps va protsessorning o'rtacha kadr vaqti
  tick(fps, cpu) {
    if (this.lock > 0) { this.lock--; return; }
    if (this.skip > 0) { this.skip--; return; }
    const known = gpuT.ms > 0, cost = Math.max(gpuT.ms, cpu);
    const slow = fps < 50 && (!known || cost > 13), free = known ? cost < 9 && fps > 25 : fps >= 57;
    this.bad = slow ? this.bad + 1 : 0; this.ok = free ? this.ok + 1 : 0;
    if (this.bad >= 2) {
      this.bad = 0;
      if (!known) { // tushirish yordam bermayaptimi? unda brauzer/ekran cheklovi, sifatni buzmaymiz
        if (!this.downs) { this.base = fps; this.from = [tier, ratio]; }
        else if (this.downs >= 4 && fps < this.base * 1.15) { if (tier != this.from[0] && !gmode) applyTier(this.from[0]); ratio = Math.min(this.from[1], maxRatio()); size(); this.downs = 0; this.lock = 60; this.cap = 2; gfxLabel(); return; }
        this.downs++;
      }
      if (ratio > minRatio() + .01) { ratio = Math.max(minRatio(), ratio * .85); size(); gfxLabel(); }
      else if (!gmode && tier > 0) { this.cap = tier - 1; applyTier(tier - 1); this.skip = 2; gpuT.ms = 0; }
    } else if (this.ok >= 4) {
      if (ratio < maxRatio() - .01) { this.ok = 0; ratio = Math.min(maxRatio(), ratio + .1); size(); gfxLabel(); }
      else if (!gmode && tier < this.cap && (known ? cost < 5 : this.ok >= 12)) { applyTier(tier + 1); this.clear(); }
    }
  }
};

// Kino ranglari: [to'yinganlik, kontrast, yorug' ko'paytma, qora daraja, soya rangi, nur rangi]
const GRADE = [
  [1.2, .42, [1.05, 1.01, .97], [.004, .012, .02], [-.05, .012, .06], [.075, .022, -.055]], // Kino: soyalar moviy, nurlar iliq
  [1.14, .24, [1, 1, 1], [0, 0, 0], [-.012, 0, .012], [.02, .005, -.02]],
  [1.16, .32, [1.08, 1.01, .9], [.012, .006, 0], [.02, 0, -.01], [.08, .035, -.04]],
  [1.02, .36, [.94, 1, 1.08], [0, .008, .022], [-.03, .005, .06], [-.01, .012, .03]],
  [.84, .2, [1.05, 1, .92], [.035, .028, .035], [.025, -.005, .035], [.06, .03, -.05]]];
// Kino effektlari: bloom, tezlik blur'i, rang ishlovi, vignette
let S3 = null, C3 = null; // hozir chiziladigan sahna: o'yin yoki garaj
const post = {
  rt: null, a: null, b: null, scene: null,
  build() {
    const vs = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
    const mat = (uniforms, fs) => new T.ShaderMaterial({ uniforms, vertexShader: vs, fragmentShader: 'varying vec2 u;' + fs, depthTest: false, depthWrite: false });
    this.scene = new T.Scene(); this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.quad = new T.Mesh(new T.PlaneGeometry(2, 2)); this.quad.frustumCulled = false; this.scene.add(this.quad);
    this.bright = mat({ t: { value: null } }, 'uniform sampler2D t;void main(){vec3 c=texture2D(t,u).rgb;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.86,1.,l),1.);}');
    this.blur = mat({ t: { value: null }, d: { value: new T.Vector2() } }, 'uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,u).rgb*.227;c+=(texture2D(t,u+d*1.385).rgb+texture2D(t,u-d*1.385).rgb)*.316;c+=(texture2D(t,u+d*3.231).rgb+texture2D(t,u-d*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}');
    this.mix = mat({ t: { value: null }, g: { value: null }, s: { value: 0 }, w: { value: 0 }, asp: { value: 1 }, lf: { value: new T.Vector3() }, gn: { value: new T.Vector3(1, 1, 1) }, sh: { value: new T.Vector3() }, hl: { value: new T.Vector3() }, gz: { value: new T.Vector2(1.14, .24) }, sp: { value: new T.Vector3() } }, `uniform sampler2D t,g;uniform float s,w,asp;uniform vec3 sp,lf,gn,sh,hl;uniform vec2 gz;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 c=u-.5;float r=length(c*vec2(asp,1.))/length(vec2(asp,1.)*.5);
float k=s*smoothstep(.35,1.,r)*.045;vec3 o=texture2D(t,u).rgb;
if(k>.0005){float j=h(u+w)*.5;for(int i=1;i<8;i++)o+=texture2D(t,u-c*k*(float(i)+j)*.7).rgb;o/=8.;}
o+=texture2D(g,u).rgb*.34;
if(sp.z>.01){vec2 e=(sp.xy-u)/14.,q=u+e*h(u+w);vec3 y=vec3(0.);float f=1.;for(int i=0;i<14;i++){y+=texture2D(g,q).rgb*f;q+=e;f*=.93;}o+=y*vec3(1.,.82,.6)*.05*sp.z*smoothstep(1.3,.1,length((sp.xy-u)*vec2(asp,1.)));}
o=clamp(o,0.,1.);o=mix(o,o*o*(3.-2.*o),gz.y);o=o*gn+lf*(1.-o)*(1.-o);
float l=dot(o,vec3(.299,.587,.114));o=mix(vec3(l),o,gz.x);o+=(sh*(1.-smoothstep(0.,.55,l))+hl*smoothstep(.35,1.,l))*(.25+l*.75);
o*=1.-.24*smoothstep(.45,1.1,r);o+=(h(u*1.7+w)-.5)*.018;gl_FragColor=vec4(o,1.);}`);
  },
  resize() {
    const w = Math.max(1, Math.floor(innerWidth * ratio)), h = Math.max(1, Math.floor(innerHeight * ratio));
    if (this.rt && this.rt.width == w && this.rt.height == h) return;
    this.free();
    const M = rd.capabilities.isWebGL2 ? T.WebGLMultisampleRenderTarget : T.WebGLRenderTarget;
    // sRGB: sahna ekranga chizilgandek rang beradi, osmon va tuman bir xil qoladi
    this.rt = new M(w, h, { encoding: T.sRGBEncoding, generateMipmaps: false }); if ('samples' in this.rt) this.rt.samples = 4;
    const o = { depthBuffer: false, generateMipmaps: false }, W = Math.max(1, w >> 2), H = Math.max(1, h >> 2);
    this.a = new T.WebGLRenderTarget(W, H, o); this.b = new T.WebGLRenderTarget(W, H, o);
  },
  free() { for (const k of ['rt', 'a', 'b']) if (this[k]) { this[k].dispose(); this[k] = null; } },
  pass(m, to) { this.quad.material = m; rd.setRenderTarget(to); rd.render(this.scene, this.cam); },
  render(speed, time) {
    if (!this.scene) this.build(); this.resize();
    rd.setRenderTarget(this.rt); rd.render(S3 || sc, C3 || cam);
    this.bright.uniforms.t.value = this.rt.texture; this.pass(this.bright, this.a);
    const d = this.blur.uniforms;
    for (let i = 0; i < 2; i++) {
      d.t.value = this.a.texture; d.d.value.set((i + 1) / this.a.width, 0); this.pass(this.blur, this.b);
      d.t.value = this.b.texture; d.d.value.set(0, (i + 1) / this.a.height); this.pass(this.blur, this.a);
    }
    const x = this.mix.uniforms; x.t.value = this.rt.texture; x.g.value = this.a.texture; x.w.value = time % 10; x.asp.value = innerWidth / innerHeight; const q = GRADE[cfg.grd] || GRADE[0]; x.gz.value.set(q[0], q[1]); x.gn.value.set(...q[2]); x.lf.value.set(...q[3]); x.sh.value.set(...q[4]); x.hl.value.set(...q[5]);
    x.s.value = Math.max(0, Math.min(1, (speed - 18) / 32)); const v = this.sv || (this.sv = V(0, 0, 0)); v.set(-.5, .3, .8).normalize().multiplyScalar(500).add(cam.position); const f = v.clone().sub(cam.position).dot(cam.getWorldDirection(V(0, 0, 0))); v.project(cam); x.sp.value.set(v.x * .5 + .5, v.y * .5 + .5, S3 == sc && f > 0 && UL.value > .6 ? Math.max(0, 1 - Math.max(Math.abs(v.x), Math.abs(v.y)) * .55) : 0); this.pass(this.mix, null);
  }
};
function draw(speed, time) { gpuT.begin(); try { if (TIERS[tier].post) post.render(speed, time); else rd.render(S3 || sc, C3 || cam); } finally { gpuT.end(); } }
