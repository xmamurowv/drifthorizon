// Jonli tabiat: daraxt, o't, gul, uchgan barg, qush, kapalak, chiroq, bino, tog'lar. Hammasi grafika darajasiga moslashadi.
const UT = { value: 0 }, UC = { value: new T.Vector3() }, UL = { value: 1 }, UV2 = { value: new T.Vector3() }, scen = [];
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
function cv(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; }
function mergeGeo(list) { // [geometriya, matritsa, rang?] -> bitta geometriya
  const P = [], N = [], U = [], C = [], nm = new T.Matrix3(), v = V(0, 0, 0);
  for (const [g0, m, c] of list) { const g = g0.index ? g0.toNonIndexed() : g0, a = g.attributes; nm.getNormalMatrix(m);
    for (let i = 0; i < a.position.count; i++) { v.fromBufferAttribute(a.position, i).applyMatrix4(m); P.push(v.x, v.y, v.z); v.fromBufferAttribute(a.normal, i).applyMatrix3(nm).normalize(); N.push(v.x, v.y, v.z); if (a.uv) U.push(a.uv.getX(i), a.uv.getY(i)); else U.push(0, 0); const k = c || [1, 1, 1]; C.push(k[0], k[1], k[2]); } }
  const G = new T.BufferGeometry(); for (const [n, d, s] of [['position', P, 3], ['normal', N, 3], ['uv', U, 2], ['color', C, 3]]) G.setAttribute(n, new T.Float32BufferAttribute(d, s)); return G;
}
const mx = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), V(sx, sy, sz));

// ---------- daraxtlar ----------
const TREE = {};
function treeKit() {
  if (TREE.round) return TREE; const R = rnd(11);
  const leafTex = pine => { const t = new T.CanvasTexture(cv(256, 256, (g, w) => { for (let i = 0; i < (pine ? 420 : 330); i++) { const a = R() * 6.283, d = Math.sqrt(R()) * 108, x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d * (pine ? .7 : 1), l = 150 + R() * 105 | 0; g.save(); g.translate(x, y); g.rotate(pine ? 1.57 + (R() - .5) : R() * 6.28); g.fillStyle = `rgb(${l},${l},${l})`; g.beginPath(); g.ellipse(0, 0, pine ? 17 : 11, pine ? 2.4 : 6.5, 0, 0, 7); g.fill(); g.restore(); } })); t.encoding = T.sRGBEncoding; return t; };
  const card = new T.PlaneGeometry(1, 1), can = (list, cy) => { const G = mergeGeo(list), p = G.attributes.position, n = G.attributes.normal; for (let i = 0; i < p.count; i++) { const v = V(p.getX(i), (p.getY(i) - cy) * .8 + 1, p.getZ(i)).normalize(); n.setXYZ(i, v.x, v.y, v.z); } return G; };
  const ball = [], ballL = []; for (let i = 0; i < 20; i++) { const y = 1 - 2 * (i + .5) / 20, r = Math.sqrt(1 - y * y), a = i * 2.4, k = .72 + .28 * (y * .5 + .5), s = 2.3 + R() * .9; const D = V(Math.cos(a) * r, y * .8, Math.sin(a) * r), Q = new T.Quaternion().setFromUnitVectors(V(0, 0, 1), D.clone().add(V((R() - .5) * .9, (R() - .5) * .9, (R() - .5) * .9)).normalize()).multiply(new T.Quaternion().setFromAxisAngle(V(0, 0, 1), R() * 6.3));
    (i % 2 ? ball : ballL).push([card, new T.Matrix4().compose(V(D.x * 1.6, 4.9 + D.y * 1.6, D.z * 1.6), Q, V(s, s, s)), [k, k, k]]); }
  const pine = []; for (let l = 0; l < 5; l++) for (let j = 0; j < 4; j++) { const s = 4.6 - l * .78, k = .6 + l * .1; pine.push([card, mx(Math.cos(j * 1.57 + l) * s * .16, 2 + l * 1.45, Math.sin(j * 1.57 + l) * s * .16, -1.05, j * 1.57 + l, 0, s, s * .8, s).premultiply(new T.Matrix4()), [k, k, k]]); }
  const cyl = (a, b, h) => new T.CylinderGeometry(a, b, h, 7, 1, true), bark = [.23, .15, .11];
  TREE.round = can([...ball, ...ballL], 4.2); TREE.low = can(ballL.map(([g, m, c]) => [g, m.clone().scale(V(1.25, 1.25, 1.25)), c]), 4.2); TREE.pine = can(pine, 2);
  TREE.trunk = mergeGeo([[cyl(.13, .26, 3.6), mx(0, 1.8, 0), bark], [cyl(.06, .12, 2.2), mx(.55, 3.9, .1, 0, 0, -.7), bark], [cyl(.06, .12, 2.2), mx(-.5, 3.8, -.2, .2, 0, .7), bark], [cyl(.05, .11, 2), mx(.05, 4, .6, .7, 0, 0), bark]]);
  TREE.ptrunk = mergeGeo([[cyl(.08, .25, 7), mx(0, 3.5, 0), bark]]);
  const mk = p => { const t = leafTex(p), m = new T.MeshLambertMaterial({ map: t, alphaTest: .4, side: T.DoubleSide, vertexColors: true });
    const sway = s => { s.uniforms.uT = UT; s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat sw=uT*1.4+instanceMatrix[3].x*.21+instanceMatrix[3].z*.17;transformed.x+=(sin(sw)+.5*sin(sw*2.3+position.y*2.))*.018*position.y;transformed.z+=cos(sw*.8+position.x)*.014*position.y;\n#endif'); };
    m.onBeforeCompile = s => { sway(s); s.fragmentShader = s.fragmentShader.replace(/\(\s*gl_FrontFacing\s*\)/g, '(true)').replace('gl_FragColor = vec4( outgoingLight,', 'outgoingLight+=diffuseColor.rgb*.22;gl_FragColor=vec4(outgoingLight,'); }; const d = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: t, alphaTest: .4 }); d.onBeforeCompile = sway; return [m, d]; };
  [TREE.mR, TREE.dR] = mk(0); [TREE.mP, TREE.dP] = mk(1); TREE.mT = new T.MeshLambertMaterial({ vertexColors: true });
  const rk = new T.IcosahedronGeometry(1, 1), p = rk.attributes.position; for (let i = 0; i < p.count; i++) { const k = .8 + .35 * Math.sin(p.getX(i) * 3.1 + p.getY(i) * 5.3 + p.getZ(i) * 4.1); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * .7, p.getZ(i) * k); } rk.computeVertexNormals(); TREE.rock = rk; TREE.mS = new T.MeshLambertMaterial({ color: 0x77736c, flatShading: true });
  return TREE;
}
// at: [x, z, o'lcham, rang]
function trees(at, pine) {
  const K = treeKit(), g = new T.Group(), d = new T.Object3D(), c = new T.Color(), R = rnd(5), a = new T.InstancedMesh(pine ? K.ptrunk : K.trunk, K.mT, at.length), b = new T.InstancedMesh(pine ? K.pine : K.round, pine ? K.mP : K.mR, at.length); b.customDepthMaterial = pine ? K.dP : K.dR; b.userData.leaf = !pine;
  at.forEach(([x, z, s, col], i) => { d.position.set(x, -.05, z); d.rotation.y = R() * 6.28; d.scale.set(s, s * (.9 + R() * .3), s); d.updateMatrix(); a.setMatrixAt(i, d.matrix); b.setMatrixAt(i, d.matrix); b.setColorAt(i, c.set(col).convertSRGBToLinear().multiplyScalar(.8 + R() * .4)); });
  for (const m of [a, b]) { m.frustumCulled = false; m.userData.sh = 1; g.add(m); } return g;
}
function rocks(at) { const K = treeKit(), d = new T.Object3D(), R = rnd(9), m = new T.InstancedMesh(K.rock, K.mS, at.length); at.forEach(([x, z, s], i) => { d.position.set(x, s * .15, z); d.rotation.set(R(), R() * 6, 0); d.scale.set(s, s * .8, s * (.8 + R() * .5)); d.updateMatrix(); m.setMatrixAt(i, d.matrix); }); m.frustumCulled = false; m.userData.sh = 1; return m; }

// ---------- binolar: derazalari shader bilan ----------
function towers(at) { // [x, z, eni, bo'yi, balandlik, burchak]
  const G = new T.BoxGeometry(1, 1, 1); G.translate(0, .5, 0); const M = new T.MeshLambertMaterial({ color: 0xffffff });
  M.onBeforeCompile = s => { s.uniforms.uL = UL; s.vertexShader = 'varying vec3 vB,vN2;varying float vS,vD;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvD=-mvPosition.z;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvec3 bs=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));vB=position*bs;vN2=normal;vS=fract(instanceMatrix[3].x*.137+instanceMatrix[3].z*.071);');
    s.fragmentShader = 'uniform float uL;varying vec3 vB,vN2;varying float vS,vD;float hb(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
if(abs(vN2.y)<.5){vec2 q=vec2(abs(vN2.x)>.5?vB.z:vB.x,vB.y)/vec2(2.6,3.3);vec2 id=floor(q),f=fract(q);float far=smoothstep(110.,380.,vD),w=step(.16,f.x)*step(f.x,.84)*step(.24,f.y)*step(f.y,.82);w=mix(w,.42,far);float on=step(.58,hb(id+vS*91.)),nt=1.-uL;
diffuseColor.rgb*=mix(vec3(1.),vec3(.35,.43,.55),w);vec3 wc=mix(vec3(1.,.78,.42),vec3(.5,.8,1.),step(.72,hb(id.yx+vS*37.)));totalEmissiveRadiance+=wc*w*mix(on,.42,far)*nt*.95;
float ns=step(.72,vS)*smoothstep(.35,.0,abs(fract(vB.y/22.+vS)-.5)*22.-.6);vec3 nc=vS>.9?vec3(1.,.15,.5):vS>.81?vec3(.1,.85,1.):vec3(.65,.3,1.);totalEmissiveRadiance+=nc*ns*nt*1.4;}`); };
  const m = new T.InstancedMesh(G, M, at.length), d = new T.Object3D(), c = new T.Color(), R = rnd(21); at.forEach(([x, z, w, l, h, a], i) => { d.position.set(x, -.1, z); d.rotation.y = a; d.scale.set(w, h, l); d.updateMatrix(); m.setMatrixAt(i, d.matrix); m.setColorAt(i, c.set([0xb9b2a8, 0x8f98a3, 0xa58f80, 0x6f7885, 0xc9c4ba, 0x7d6f6a][R() * 6 | 0]).convertSRGBToLinear()); }); m.frustumCulled = false; m.userData.sh = m.userData.bd = 1; return m;
}
// ---------- chiroqlar ----------
function lamps(at, paper) { // [x, z, yo'l tomonga burchak]
  const g = new T.Group(), cy = (a, b, h) => new T.CylinderGeometry(a, b, h, 8), bx = (w, h, d) => new T.BoxGeometry(w, h, d), dk = [.05, .05, .06], wd = [.2, .09, .05];
  const post = paper ? mergeGeo([[bx(.14, 2.5, .14), mx(0, 1.25, 0), wd], [bx(.1, .1, .8), mx(0, 2.4, .3), wd], [bx(.5, .06, .5), mx(0, 2.27, .55), dk], [bx(.4, .05, .4), mx(0, 1.62, .55), dk]]) : mergeGeo([[cy(.06, .11, 6.6), mx(0, 3.3, 0), dk], [cy(.05, .05, 1.9), mx(0, 6.6, .85, 1.45), dk], [bx(.3, .1, .8), mx(0, 6.72, 1.8), dk]]);
  const bulb = paper ? mergeGeo([[new T.CylinderGeometry(.2, .2, .58, 10), mx(0, 1.94, .55)]]) : mergeGeo([[bx(.24, .05, .7), mx(0, 6.65, 1.8)]]), col = paper ? 0xffb868 : 0xffe2b0;
  const pool = new T.PlaneGeometry(1, 1); pool.rotateX(-Math.PI / 2); pool.translate(0, 0, paper ? .1 : .16);
  const ms = [[post, new T.MeshLambertMaterial({ vertexColors: true }), 1, 0], [bulb, new T.MeshBasicMaterial({ color: col }), 1, 0], [pool, new T.MeshBasicMaterial({ map: st, color: col, transparent: true, opacity: .5, depthWrite: false, blending: T.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -3 }), paper ? 9 : 17, 1]], d = new T.Object3D();
  ms.forEach(([G, M, s, p]) => { const m = new T.InstancedMesh(G, M, at.length); at.forEach(([x, z, a], i) => { d.position.set(x, p ? .05 : -.05, z); d.rotation.y = a; d.scale.set(s, p ? 1 : s, s); d.updateMatrix(); m.setMatrixAt(i, d.matrix); }); m.frustumCulled = false; if (p) m.userData.pool = 1; else m.userData.sh = 1; g.add(m); }); return g;
}
// ---------- ufq: tog' va tepaliklar ----------
const hills = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ vertexColors: true, fog: false, side: T.DoubleSide, depthWrite: false })); hills.material.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <project_vertex>', HZ.flat); }; hills.renderOrder = 2; hills.frustumCulled = false;
function setHills(i, fogC, k) {
  const L = [[0x5d7a68, 34], [0x8d7aa6, 60], [0x141a3c, 26], [0x4f6a5c, 60], [0x6f8398, 30], [0xa8764f, 52], [0x6f8f82, 40], [0xdfe8f2, 58], [0x5f7f68, 95]][i], N = 220, P = [], C = [], I = [], a = new T.Color(fogC).convertSRGBToLinear(), b = new T.Color(), w = new T.Color(0xe8e2f2).multiplyScalar(k).convertSRGBToLinear();
  for (let q = 0; q < 2; q++) { const base = P.length / 3, r = 535 - q * 25; b.set(L[0]).multiplyScalar(k).convertSRGBToLinear().lerp(a, q ? .25 : .5);
    for (let j = 0; j <= N; j++) { const t = j / N * 6.2832, s = q * 2.1 + i; let h = L[1] * (q ? .55 : 1) * (.62 + .3 * Math.sin(t * 3 + s) + .2 * Math.sin(t * 7 + s * 3) + .1 * Math.sin(t * 17 + s) + .05 * Math.sin(t * 41)), snow = 0; if (i == 1 && !q) { const d = Math.abs(t - 1.2), f = 150 * Math.max(0, 1 - d / .5) ** 1.5; if (f > h) { h = Math.min(f, 122 + 3 * Math.sin(t * 60)); snow = 1; } }
      const x = Math.cos(t), z = Math.sin(t), y = Math.max(4, h), sl = snow ? Math.min(y, 78 + 9 * Math.sin(t * 90) + 6 * Math.sin(t * 47)) : y * .7, c = snow && y > sl ? w : b; P.push(x * r, -12, z * r, x * r, sl, z * r, x * r, sl + .5, z * r, x * r, y, z * r); C.push(a.r, a.g, a.b, b.r, b.g, b.b, c.r, c.g, c.b, c.r, c.g, c.b); if (j < N) for (const o of [0, 2]) { const v = base + j * 4 + o; I.push(v, v + 1, v + 4, v + 1, v + 5, v + 4); } } }
  const G = hills.geometry; G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('color', new T.Float32BufferAttribute(C, 3)); G.setIndex(I); G.attributes.position.needsUpdate = G.attributes.color.needsUpdate = true;
}

// ---------- o't va gullar: mashina atrofida doim bor, yo'lga chiqmaydi ----------
const GMAX = 15000, gM = { value: null }, gO = { value: new T.Vector4() }, gR = { value: 60 }, FOGU = { fc: { value: new T.Color() }, fr: { value: new T.Vector2(150, 500) } };
const WRAP = 'vec2 wrp(vec2 a,vec2 c,float r){return c+mod(a*r-c+r*.5,r)-r*.5;}';
const atlas = f => { const t = new T.CanvasTexture(cv(512, 128, g => { for (let i = 0; i < 4; i++) { g.save(); g.beginPath(); g.rect(i * 128, 0, 128, 128); g.clip(); g.translate(i * 128, 0); f(g, i); g.restore(); } })); t.encoding = T.LinearEncoding; return t; };
const grass = (() => {
  const R = rnd(3), t = atlas((g, i) => { const blade = (x, h, b, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x - 4, 128); g.quadraticCurveTo(x + b * .3, 128 - h * .6, x + b, 128 - h); g.quadraticCurveTo(x + b * .3 + 4, 128 - h * .5, x + 4, 128); g.fill(); };
    for (let j = 0; j < (i < 2 ? 20 : 9); j++) { const l = 120 + R() * 110 | 0; blade(18 + R() * 92, (i < 2 ? 55 : 35) + R() * 62, (R() - .5) * 44, `rgb(${l * .72 | 0},${l},${l * .42 | 0})`); }
    if (i > 1) for (let j = 0; j < 5; j++) { const x = 20 + j * 21 + R() * 8, y = 16 + R() * 48; g.strokeStyle = '#6fa040'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(64, 128); g.quadraticCurveTo(x, 90, x, y); g.stroke(); g.fillStyle = i == 2 ? '#fff' : '#f8c'; for (let p = 0; p < 5; p++) { g.beginPath(); g.ellipse(x + Math.cos(p * 1.257) * 7, y + Math.sin(p * 1.257) * 7, 6, 5, p * 1.257, 0, 7); g.fill(); } g.fillStyle = '#ffcf3a'; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); } });
  const G = new T.InstancedBufferGeometry(), q = mergeGeo([[new T.PlaneGeometry(1, 1).translate(0, .5, 0), mx(0, 0, 0)], [new T.PlaneGeometry(1, 1).translate(0, .5, 0), mx(0, 0, 0, 0, 1.57)]]); G.setAttribute('position', q.attributes.position); G.setAttribute('uv', q.attributes.uv);
  const a = new Float32Array(GMAX * 4); for (let i = 0; i < GMAX; i++) a.set([R(), R(), R(), R()], i * 4); G.setAttribute('a', new T.InstancedBufferAttribute(a, 4));
  const M = new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { hz: { value: HZ }, m: { value: t }, uT: UT, uC: UC, uL: UL, gM, gO, gR, ...FOGU, tint: { value: new T.Color() }, fl: { value: .1 }, hh: { value: 1 } },
    vertexShader: `${HZ_GLSL}attribute vec4 a;uniform sampler2D gM;uniform vec4 gO;uniform float gR,uT,fl,hh;uniform vec3 uC;varying vec2 u;varying float d,k,h;${WRAP}
void main(){vec2 w=wrp(a.xy,uC.xz,gR);vec2 q=(w-gO.xy)/gO.zw;float ok=(q.x<0.||q.y<0.||q.x>1.||q.y>1.)?1.:step(.5,texture2D(gM,vec2(q.x,1.-q.y)).r);
float r=distance(w,uC.xz)/gR,f=a.w<fl?1.:0.,s=ok*(1.-smoothstep(.36,.5,r))*(.4+a.z*.65)*hh;float an=a.z*39.;vec3 p=position*vec3(1.1,1.,1.1)*s;p.xz=mat2(cos(an),-sin(an),sin(an),cos(an))*p.xz;h=position.y;
float gu=sin(uT*.6+w.x*.05+w.y*.04)*.5+.5;p.xz+=vec2(sin(uT*2.1+w.x*.6),cos(uT*1.7+w.y*.5))*h*h*s*(.05+.16*gu);vec2 c=w-uC.xz;float l=length(c);p.xz+=c/max(l,.1)*smoothstep(2.4,.8,l)*h*.5;p.y*=1.-.75*smoothstep(2.,.8,l);
u=vec2((uv.x+(f>.5?2.:0.)+step(.5,fract(a.z*7.)))*.25,uv.y);k=.75+.4*fract(a.z*13.);vec4 v=viewMatrix*vec4(p+vec3(w.x,-.06+(hz.w!=0.?hzH(w)-hz.z:0.),w.y),1.);d=-v.z;gl_Position=projectionMatrix*v;}`,
    fragmentShader: `uniform sampler2D m;uniform vec3 tint,fc;uniform vec2 fr;uniform float uL;varying vec2 u;varying float d,k,h;void main(){vec4 c=texture2D(m,u);if(c.a<.42)discard;float g=step(c.b,c.g*.72)*step(c.r,c.g);vec3 o=mix(c.rgb,c.rgb*tint*2.3,g)*k*(.42+.75*h)*uL;gl_FragColor=vec4(mix(o,fc,smoothstep(fr.x,fr.y,d)),1.);}` });
  const m = new T.Mesh(G, M); m.frustumCulled = false; return m;
})();
// ---------- uchgan barglar ----------
const flakes = (() => {
  const G = new T.InstancedBufferGeometry(), q = new T.PlaneGeometry(1, 1).toNonIndexed(), R = rnd(8), N = 1600, a = new Float32Array(N * 4); for (let i = 0; i < N * 4; i++) a[i] = R(); G.setAttribute('position', q.attributes.position); G.setAttribute('uv', q.attributes.uv); G.setAttribute('a', new T.InstancedBufferAttribute(a, 4));
  const t = atlas((g, i) => { g.fillStyle = '#fff'; g.translate(64, 64); if (i == 0) { g.beginPath(); g.moveTo(0, 52); g.bezierCurveTo(-58, 10, -38, -52, -8, -44); g.lineTo(0, -32); g.lineTo(8, -44); g.bezierCurveTo(38, -52, 58, 10, 0, 52); g.fill(); } else if (i == 1) { g.beginPath(); g.moveTo(0, -56); g.quadraticCurveTo(44, -4, 0, 56); g.quadraticCurveTo(-44, -4, 0, -56); g.fill(); g.strokeStyle = '#999'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, -46); g.lineTo(0, 60); g.stroke(); } else { const r = g.createRadialGradient(0, 0, 0, 0, 0, 60); r.addColorStop(0, '#fff'); r.addColorStop(i == 2 ? .25 : .6, i == 2 ? '#fff8' : '#ffff'); r.addColorStop(1, '#fff0'); g.fillStyle = r; g.fillRect(-64, -64, 128, 128); } });
  const M = new T.ShaderMaterial({ side: T.DoubleSide, transparent: true, depthWrite: false, uniforms: { hz: { value: HZ }, m: { value: t }, uT: UT, uC: UC, uV: UV2, uL: UL, c1: { value: new T.Color() }, c2: { value: new T.Color() }, sz: { value: .2 }, fall: { value: 1 }, wind: { value: 1 }, cell: { value: 0 }, glow: { value: 0 } },
    vertexShader: `${HZ_GLSL}attribute vec4 a;uniform vec3 uC,uV;uniform float uT,sz,fall,wind,cell;varying vec2 u;varying vec3 q;varying float al;${WRAP}
void main(){float t=uT*(.7+a.w*.6);vec2 b=wrp(a.xz+vec2(t*wind+sin(t*.9+a.w*40.)*.7,sin(t*.7+a.y*30.)*.8)/56.,uC.xz,56.);float y=mod(a.y*13.-t*fall,13.)-.05;vec3 w=vec3(b.x,y,b.y);
vec3 d=w-uC;float l=length(d),sp=length(uV);w+=normalize(d+vec3(.01,.3,.01))*smoothstep(5.,1.5,l)*min(2.4,sp*.12);if(hz.w!=0.)w.y+=hzH(w.xz)-hz.z;if(y<.6)w.xz+=uV.xz*.03*smoothstep(7.,2.,l);
float an=t*2.4+a.w*50.,s=sz*(.6+a.w*.8);vec3 p=vec3(position.xy*s,0.);if(cell<1.5){p.yz=mat2(cos(an),-sin(an),sin(an),cos(an))*p.yz;p.xz=mat2(cos(an*.7),-sin(an*.7),sin(an*.7),cos(an*.7))*p.xz;}vec4 v=viewMatrix*vec4(w,1.);if(cell>1.5){v.xyz+=p;}else v=viewMatrix*vec4(w+p,1.);
u=vec2((uv.x+cell)*.25,uv.y);q=vec3(fract(a.w*17.),.75+.25*sin(an),.5+.5*sin(uT*3.+a.w*60.));al=smoothstep(28.,20.,l)*smoothstep(.6,2.2,-v.z);gl_Position=projectionMatrix*v;}`,
    fragmentShader: `uniform sampler2D m;uniform vec3 c1,c2;uniform float uL,glow;varying vec2 u;varying vec3 q;varying float al;void main(){vec4 c=texture2D(m,u);float a=c.a*al*mix(.95,q.z,glow);if(a<.03)discard;gl_FragColor=vec4(mix(c1,c2,q.x)*c.rgb*mix(q.y*uL*1.15,1.,glow),a);}` });
  const m = new T.Mesh(G, M); m.frustumCulled = false; m.renderOrder = 5; return m;
})();
// ---------- qushlar va kapalaklar ----------
function flock(n, size, box, y0, y1, spd, cols) {
  const G = new T.InstancedBufferGeometry(), R = rnd(n + 3), a = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) a[i] = R(); G.setAttribute('position', new T.Float32BufferAttribute([0, 0, .5, 0, 0, -.45, 1, 0, -.1, 0, 0, .5, -1, 0, -.1, 0, 0, -.45], 3)); G.setAttribute('a', new T.InstancedBufferAttribute(a, 4)); G.instanceCount = n;
  const M = new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { uT: UT, uC: UC, uL: UL, ca: { value: new T.Color(cols[0]) }, cb: { value: new T.Color(cols[1]) } }, vertexShader: `attribute vec4 a;uniform vec3 uC;uniform float uT;varying float k;${WRAP}
void main(){float t=uT*${spd.toFixed(2)}+a.w*50.;vec2 b=wrp(a.xz,uC.xz,${box.toFixed(1)})+vec2(cos(t),sin(t))*${(box * .07).toFixed(1)};vec3 p=position*${size.toFixed(2)}*(.7+.6*a.w);p.y+=abs(position.x)*sin(uT*${(6 / Math.sqrt(size)).toFixed(1)}+a.w*30.)*${(size * .6).toFixed(2)};float h=-t;p.xz=mat2(cos(h),-sin(h),sin(h),cos(h))*p.xz;k=a.w;
gl_Position=projectionMatrix*viewMatrix*vec4(p+vec3(b.x,mix(${y0.toFixed(1)},${y1.toFixed(1)},a.y)+sin(t*2.7)*${(size * .9).toFixed(2)},b.y),1.);}`, fragmentShader: 'uniform vec3 ca,cb;uniform float uL;varying float k;void main(){gl_FragColor=vec4(mix(ca,cb,step(.5,k))*uL,1.);}' }); const m = new T.Mesh(G, M); m.frustumCulled = false; return m;
}
const birds = flock(16, .75, 240, 18, 42, .35, [0x24262c, 0xe8e8ec]), flies = flock(26, .1, 44, .5, 1.6, 1.3, [0xffd23f, 0xff8fc0]);

// Har xaritaning tabiati: o't rangi, o't balandligi, gul ulushi, uchgan zarra [rang1, rang2, o'lcham, tushish, shamol, tur, nur]
const NAT = [
  { g: 0x6f9a3c, h: .55, fl: .1, p: [0x8fbf45, 0xd9a53a, .2, .7, 2, 1, 0] }, { g: 0x6da04a, h: .5, fl: .3, p: [0xffb3d1, 0xffe3ee, .19, .9, 1.3, 0, 0] },
  { g: 0x3f6a4a, h: .35, fl: .05, p: [0x31e0ff, 0xff5fc8, .13, -.25, .6, 2, 1] }, { g: 0x4c7a35, h: .75, fl: .12, p: [0x9fc24a, 0xc9803a, .21, .9, 1.4, 1, 0] },
  { g: 0x7a9a55, h: .4, fl: .1, p: [0xa9c55a, 0xe0b04a, .19, .8, 1.8, 1, 0] }, { g: 0xb79a55, h: .45, fl: .02, p: [0xe8c890, 0xd9a868, .12, .1, 5, 3, 0] }, { g: 0x79a552, h: .45, fl: .15, p: [0xb5d06a, 0xffffff, .16, .6, 1.6, 1, 0] },
  { g: 0xdfe8f2, h: .12, fl: 0, p: [0xffffff, 0xeaf2ff, .1, 1.5, 1.5, 3, 0] }, { g: 0x5f8f42, h: .7, fl: .12, p: [0x9fc24a, 0xc9803a, .2, .9, 2.2, 1, 0] }];

function buildScenery(i) {
  if (scen[i]) return scen[i]; const g = built[i], L = LV[i], s = scen[i] = new T.Group(), R = rnd(101 + i * 7), dots = [], boxes = [], W = mask.width / S, H = mask.height / S; s.userData = { dots, boxes, rails: [] };
  // ruxsat xaritasi: yo'l, yo'lka, suv ustida hech narsa o'smaydi
  const no = raster((c, at) => { let n = 1; tris(g, /pavement|concrete|pond|water|fence|props|kerb|check|start|wall|metal|decals|leafs/i, v => { const a = at(v[0].x, v[0].z), b = at(v[1].x, v[1].z), d = at(v[2].x, v[2].z), x = Math.min(a[0], b[0], d[0]), y = Math.min(a[1], b[1], d[1]), X = Math.max(a[0], b[0], d[0]), Y = Math.max(a[1], b[1], d[1]); if (X - x < 3 && Y - y < 3) return c.fillRect(x, y, X - x + 1, Y - y + 1); c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.lineTo(...d); c.closePath(); c.fill(); }); return n; }), wt = g.userData.water;
  const free = (x, z, r) => { for (let a = 0; a < (r > 1 ? 12 : 1); a++) for (const q of r > 9 ? [r, r * .6, r * .3] : [r]) { const X = x + Math.cos(a * .5236) * q, Z = z + Math.sin(a * .5236) * q; if (onRoad(X, Z) || no && no(X, Z) || wt && wt.at(X, Z)) return false; } return !(onRoad(x, z) || no && no(x, z) || wt && wt.at(x, z)); };
  { const k = Math.min(S, 2, 2048 / Math.max(W, H)), c = cv(Math.ceil(W * k), Math.ceil(H * k), (q, w, h) => { q.fillStyle = '#fff'; q.fillRect(0, 0, w, h); q.globalCompositeOperation = 'destination-out'; for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) q.drawImage(mask, a * .7 * k, b * .7 * k, w, h); q.globalCompositeOperation = 'destination-over'; q.fillStyle = '#000'; q.fillRect(0, 0, w, h); q.globalCompositeOperation = 'source-over'; const im = q.getImageData(0, 0, w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const X = X0 + (x + .5) / k, Z = Z0 + (y + .5) / k; if (no && no(X, Z) || wt && wt.at(X, Z)) im.data[(y * w + x) * 4] = 0; } q.putImageData(im, 0, 0); });
    const t = new T.CanvasTexture(c); t.generateMipmaps = false; t.minFilter = t.magFilter = T.LinearFilter; s.userData.gm = t; s.userData.go = [X0, Z0, W, H]; }
  const T1 = [], T2 = [], RK = [], LP = [], BD = [], put = (x, z, sz, col, pine, r = .35) => { if (!free(x, z, 3.5)) return; (pine ? T2 : T1).push([x, z, sz, col]); dots.push([x, z, r]); };
  const SAK = [0xffb0cf, 0xff93bd, 0xffd2e2, 0xf7a3c6], GRN = [0x6f9e3e, 0x587f33, 0x8bb04a, 0x4d7a35], AUT = [0xc98a3a, 0xa8a040, 0xb5662c, 0x8f9a45], pick = a => a[R() * a.length | 0];
  if (L.r || L.p) { // halqa yo'llar: chetlar bo'ylab
    const C = ringC(L), len = C.getLength(), at = (u, w) => { const q = C.getPointAt(u % 1), t = C.getTangentAt(u % 1); return [q.x - t.z * w, q.z + t.x * w, Math.atan2(t.x, t.z)]; };
    for (let j = 0; j < 900; j++) { const sd = j % 2 ? 1 : -1, far = j > 430, [x, z] = at((j >> 1) / 215 + R() * .002, sd * (far ? 32 + R() * 75 : 16 + R() * 10)), sz = .85 + R() * .7; if (i == 1) put(x, z, sz * 1.05, far && R() < .4 ? pick(GRN) : pick(SAK)); else if (i == 7) put(x, z, sz * 1.15, pick([0xe6eef6, 0xcfdce8, 0xb9cbd6, 0x8fa9a2]), true); else if (i == 3 || i == 8) put(x, z, sz * 1.25, pick([0x4f7a3a, 0x3f6a38, 0x5f8a40]), R() < .75); else if (j % 5 == 0) put(x, z, sz * .8, pick(GRN)); }
    if (i == 2) for (let u = 0; u < 1; u += 21 / len) for (const sd of [-1, 1]) { const w = 13 + R() * 7, l = 12 + R() * 7, [x, z, a] = at(u, sd * (31 + R() * 12)); if (R() < .1 || !free(x, z, 13)) continue; const h = 14 + R() ** 2 * 75; BD.push([x, z, w, l, h, a]); if (R() < .5) { const [X, Z, b] = at(u, sd * (62 + R() * 25)); if (free(X, Z, 13)) BD.push([X, Z, w * 1.3, l * 1.2, h + 30, b]); } }
    if (i < 3) for (let u = 0; u < 1; u += (i == 1 ? 38 : 34) / len) { const sd = Math.round(u * len) % 2 ? 1 : -1, [x, z, a] = at(u, sd * 13); if (free(x, z, .8)) { LP.push([x, z, a + (sd > 0 ? -1.57 : 1.57)]); dots.push([x, z, .3]); } }
    { // temir to'siq: O'rmonda butun yo'l bo'ylab, boshqa halqalarda faqat keskin burilishning tashqi tomonida
      const n = Math.round(len / 3), tn = [...Array(n)].map((_, j) => C.getTangentAt(j / n)), cr = tn.map((a, j) => { const b = tn[(j + 4) % n]; return a.z * b.x - a.x * b.z; }), hi = cr.map(Math.abs).sort((a, b) => a - b)[Math.floor(n * .62)];
      for (const sd of [-1, 1]) { let l = []; const end = () => { if (l.length > 5) s.userData.rails.push(l); l = []; }; for (let j = 0; j <= n; j++) { const c = cr[j % n], u = j % n / n, [x, z] = at(u, sd * 12); if ((i == 3 || i == 8 || Math.abs(c) >= hi && Math.sign(c) == sd) && !onRoad(x, z)) l.push([x, z]); else end(); } end(); } }
    if (i != 2) for (let j = 0; j < 120; j++) { const [x, z] = at(R(), (R() < .5 ? 1 : -1) * (17 + R() * 40)), q = .4 + R() * 1.3; if (free(x, z, 3)) { RK.push([x, z, q]); if (q > 1.3) dots.push([x, z, q * .7]); } }
  } else { // model xaritalar: bo'sh joylarni katak bo'yicha tekshirish
    const st0 = i == 4 ? 34 : i == 5 ? 22 : 13, ex = i == 4 ? 0 : 45, near = (x, z, r) => { for (let a = 0; a < 8; a++) if (onRoad(x + Math.cos(a * .785) * r, z + Math.sin(a * .785) * r)) return a * .785; return null; };
    const cells = []; for (let x = X0 - ex; x < X0 + W + ex; x += st0) for (let z = Z0 - ex; z < Z0 + H + ex; z += st0) cells.push([x, z, R()]); cells.sort((a, b) => a[2] - b[2]);
    for (const [x, z] of cells) { const X = x + R() * st0 * .8, Z = z + R() * st0 * .8;
      if (i == 4) { const w = 13 + R() * 9, l = 13 + R() * 9; if (BD.length < 1100 && R() < .8 && free(X, Z, Math.hypot(w, l) / 2 + 3)) BD.push([X, Z, w, l, 9 + R() ** 3 * 80, 0]); else if (T1.length < 1100 && near(X, Z, 9) != null) put(X, Z, .7 + R() * .5, pick(GRN)); }
      else if (R() < (i == 5 ? .5 : .62) && free(X, Z, 6)) { if (i == 5 && R() < .5) { const q = .5 + R() * 1.6; RK.push([X, Z, q]); if (q > .8) dots.push([X, Z, q * .7]); } else put(X, Z, .75 + R() * .7, pick(i == 5 ? AUT : GRN), i != 5 && R() < .25); } }
    if (i == 4) for (let j = 0, c = new Set(); j < 60000 && LP.length < 600; j++) { const x = X0 + R() * W, z = Z0 + R() * H, k = (x / 36 | 0) + ',' + (z / 36 | 0); if (c.has(k) || onRoad(x, z) || near(x, z, 1.2) != null) continue; const a = near(x, z, 2.4); if (a == null) continue; c.add(k); LP.push([x, z, 1.571 - a]); dots.push([x, z, .3]); }
  }
  for (const [x, z, w, l, , a] of BD) boxes.push([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([p, q]) => [x + Math.cos(a) * p * w / 2 + Math.sin(a) * q * l / 2, z - Math.sin(a) * p * w / 2 + Math.cos(a) * q * l / 2]));
  if (T1.length) s.add(trees(T1)); if (T2.length) s.add(trees(T2, true)); if (RK.length) s.add(rocks(RK)); if (BD.length) s.add(towers(BD)); if (LP.length) s.add(lamps(LP, i == 1)); if (s.userData.rails.length) s.add(rails(s.userData.rails)); s.traverse(m => { if (m.isInstancedMesh) m.userData.full = { m: m.instanceMatrix.array.slice(), c: m.instanceColor && m.instanceColor.array.slice(), n: m.count }; }); s.visible = false; sc.add(s); return s;
}
// temir to'siq: to'lqinsimon profil, ustunlar va qizil-oq belgilar
function rails(L) {
  const PR = [[.42, 0], [.5, .09], [.58, .02], [.66, .09], [.76, 0]], p = [], c = [], ix = [], posts = [], K = (r, g, b) => c.push(r, g, b);
  for (const l of L) { const b0 = p.length / 3; l.forEach(([x, z], j) => { const a = l[Math.max(0, j - 1)], b = l[Math.min(l.length - 1, j + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (b[1] - a[1]) / d, nz = -(b[0] - a[0]) / d, red = j % 6 < 1; PR.forEach(([y, o], k) => { p.push(x + nx * o, y, z + nz * o); const v = k % 2 ? .62 : .34; red ? K(.62, .05, .06) : K(v, v * 1.02, v * 1.08); }); if (j) for (let k = 0; k < 4; k++) { const e = b0 + (j - 1) * 5 + k; ix.push(e, e + 1, e + 5, e + 1, e + 6, e + 5); } if (j % 2 == 0) posts.push([new T.BoxGeometry(.12, .8, .12), mx(x - nx * .05, .36, z - nz * .05), [.16, .17, .19]]); }); }
  const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(p, 3)); G.setAttribute('color', new T.Float32BufferAttribute(c, 3)); G.setIndex(ix); G.computeVertexNormals(); const M = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }), g = new T.Group(); g.add(new T.Mesh(G, M), new T.Mesh(mergeGeo(posts), M)); g.children.forEach(m => { m.userData.rail = 1; m.frustumCulled = false; }); return g;
}
// ko'rinmaydigan daraxt va binolar chizilmaydi: orqadagilar va tanlangan masofadan uzoqdagilar
const cullD = new THREE.Vector3();
// xarita modelidagi alohida daraxtlar ham Tabiat masofasiga bo'ysunadi
function mapTrees() {
  const g = built[lvl]; if (!g) return; let L = g.userData.trees; if (!L) { L = g.userData.trees = []; g.traverse(m => { if (m.isMesh && /leaf|tree|bush|plant/i.test(m.userData.mat || '') ) { const b = new THREE.Box3().setFromObject(m).getBoundingSphere(new THREE.Sphere()); if (b.radius < 90) L.push([m, b.center.x, b.center.z, b.radius]); } }); }
  for (const [m, x, z, r] of L) m.visible = Math.hypot(x - cam.position.x, z - cam.position.z) - r < cfg.sdist;
}
function cullTick() {
  mapTrees();
  const s = scen[lvl]; if (!s) return; cam.getWorldDirection(cullD); const cx = cam.position.x, cz = cam.position.z, l = Math.hypot(cullD.x, cullD.z), all = l < .55, dx = cullD.x / (l || 1), dz = cullD.z / (l || 1), cs = Math.cos(Math.min(3, Math.atan(Math.tan(cam.fov * Math.PI / 360) * cam.aspect) + .38)), nr = 45, shx = pos.x + Math.sin(hd) * 22, shz = pos.z + Math.cos(hd) * 22, sr2 = 84 * 84;
  for (const g of s.children) for (const m of g.isInstancedMesh ? [g] : g.children) { const f = m.userData.full; if (!f) continue; const D = m.userData.bd ? cfg.rdist + 40 : cfg.sdist, A = f.m, O = m.instanceMatrix.array, CO = m.instanceColor && m.instanceColor.array; let w = 0;
    // avval soya tushadigan yaqindagilar, keyin qolganlari: soya xaritasiga faqat birinchi guruh chiziladi
    for (let ps = 0; ps < 2; ps++) { for (let i = 0; i < f.n; i++) { const o = i * 16, sx = A[o + 12] - shx, sz = A[o + 14] - shz, ns = tier == 2 && sx * sx + sz * sz < sr2 * (m.userData.bd ? 3 : 1); if (ns != !ps) continue; const X = A[o + 12] - cx, Z = A[o + 14] - cz, d = Math.sqrt(X * X + Z * Z); if (d > D || !ns && !all && d > nr && X * dx + Z * dz < cs * d) continue; const q = w * 16; for (let j = 0; j < 16; j++) O[q + j] = A[o + j]; const k = m.userData.bd ? 1 : Math.min(1, (D - d) / (D * .14)); if (k < 1) for (let j = 0; j < 11; j++) O[q + j] *= k; if (CO) for (let j = 0; j < 3; j++) CO[w * 3 + j] = f.c[i * 3 + j]; w++; } if (!ps) m.userData.near = w; }
    m.count = w; m.instanceMatrix.needsUpdate = true; if (CO) m.instanceColor.needsUpdate = true; }
}
let shHook = 0;
function hookShadow() { shHook = 1; const R0 = rd.shadowMap.render, saved = []; rd.shadowMap.render = function (...a) { saved.length = 0; const s = S3 == sc && scen[lvl]; if (s) for (const g of s.children) for (const m of g.isInstancedMesh ? [g] : g.children) if (m.userData.near != null) { saved.push([m, m.count]); m.count = Math.min(m.count, m.userData.near); } try { return R0.apply(this, a); } finally { for (const [m, c] of saved) m.count = c; } }; }
function applyDist() { if (!shHook) hookShadow(); const r = cfg.rdist = Math.max(120, Math.min(540, +cfg.rdist || 500)); cfg.sdist = Math.max(60, Math.min(600, +cfg.sdist || 500)); sc.fog.near = r * .3; sc.fog.far = r; FOGU.fr.value.set(r * .3, r); if (scen[lvl]) sceneryTier(); }
// daraja: zichlik va soya
function sceneryTier() {
  const s = scen[lvl], q = [[900, 34, 150, 0], [5000, 52, 420, 1], [15000, 74, 1300, 1]][tier], vt = rd.capabilities.maxVertexTextures > 0; scen.forEach((x, i) => x && (x.visible = i == lvl)); if (!s) return;
  const gk = Math.max(.35, Math.min(1.2, cfg.sdist / 300)); grass.geometry.instanceCount = Math.min(GMAX, q[0] * gk * gk | 0); gR.value = q[1] * gk; flakes.geometry.instanceCount = q[2]; grass.visible = vt; birds.visible = flies.visible = !!q[3] && UL.value > .6; hills.visible = true;
  s.traverse(m => { if (m.userData.rail) m.castShadow = m.receiveShadow = tier == 2; if (!m.isInstancedMesh) return; if (m.userData.sh) { m.castShadow = tier == 2; m.receiveShadow = tier == 2; } if (m.userData.pool) m.visible = UL.value < .6; if (m.userData.leaf) m.geometry = tier ? TREE.round : TREE.low; });
}
function sceneryLook(D, fogC) { const dark = D > .5; // tun, xarita yoki daraja o'zgarganda
  const s = scen[lvl], n = NAT[lvl]; if (!s) return; UL.value = 1 - .7 * D; gM.value = s.userData.gm; gO.value.set(...s.userData.go); const u = grass.material.uniforms, f = flakes.material.uniforms, p = n.p, gl = p[6] || dark && lvl != 5;
  u.tint.value.set(n.g); u.hh.value = n.h; u.fl.value = n.fl; f.c1.value.set(gl && !p[6] ? 0xfff2a0 : p[0]); f.c2.value.set(gl && !p[6] ? 0xb8ff7a : p[1]); f.sz.value = gl && !p[6] ? .12 : p[2]; f.fall.value = gl && !p[6] ? -.08 : p[3]; f.wind.value = gl ? .5 : p[4]; f.cell.value = gl ? 2 : p[5]; f.glow.value = gl ? 1 : 0; flakes.material.blending = gl ? T.AdditiveBlending : T.NormalBlending;
  FOGU.fc.value.set(fogC); setHills(lvl, fogC, 1 - .7 * D); sceneryTier();
}
function natureTick(t) { UT.value = t % 3600; UC.value.set(pos.x, sus.y, pos.z); UV2.value.copy(vel); hills.position.set(cam.position.x, 0, cam.position.z); flakes.visible = $('fx').checked; }
