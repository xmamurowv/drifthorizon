// Osma (4 g'ildirak alohida), qattiq to'siqlar, tramplin/do'nglik, yuza turlari, ko'lmak, shikastlanish
const sus = { y: 0, v: 0, p: 0, pv: 0, r: 0, rv: 0, nf: 1, nr: 1, air: 0, c: [0, 0, 0, 0], shake: 0 };
let dmg = 0, puddleT = 0, world = null; const worlds = [];
const WH = [[.78, 1.3], [-.78, 1.3], [.78, -1.3], [-.78, -1.3]], SK = 32, SC = 2.6, REST = 9.81 / (4 * SK);
function susReset() { Object.assign(sus, { v: 0, p: 0, pv: 0, r: 0, rv: 0, nf: 1, nr: 1, air: 0, shake: 0 }); sus.y = 0; }

// ---- map ma'lumoti: to'siqlar, qum, tramplinlar, ko'lmaklar ----
function raster(draw) { const c = document.createElement('canvas'), k = Math.min(S, 3); c.width = Math.ceil(mask.width / S * k) + 1; c.height = Math.ceil(mask.height / S * k) + 1; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = g.strokeStyle = '#fff'; g.lineWidth = Math.max(1.6, .5 * k); const n = draw(g, (x, z) => [(x - X0) * k, (z - Z0) * k], k); if (!n) return null; const d = g.getImageData(0, 0, c.width, c.height).data, a = new Uint8Array(c.width * c.height); for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3] > 90 ? 1 : 0; const W = c.width, H = c.height, x0 = X0, z0 = Z0; return (x, z) => { const i = Math.floor((x - x0) * k), j = Math.floor((z - z0) * k); return i >= 0 && j >= 0 && i < W && j < H && a[j * W + i] == 1; }; }
function tris(g, re, f) { const v = [V(0, 0, 0), V(0, 0, 0), V(0, 0, 0)]; g.traverse(m => { if (!m.isMesh || m.isInstancedMesh || !re.test(m.userData.mat || '')) return; const P = m.geometry.attributes.position, I = m.geometry.index, n = I ? I.count : P.count; for (let i = 0; i + 2 < n; i += 3) { for (let j = 0; j < 3; j++) v[j].fromBufferAttribute(P, I ? I.getX(i + j) : i + j).applyMatrix4(m.matrixWorld); f(v); } }); }
function buildWorld(i) {
  if (worlds[i]) return worlds[i]; const g = built[i], w = worlds[i] = { solid: null, hard: null, sand: null, ramps: [], pud: [], grp: new T.Group() };
  // mayda uchburchaklar (panjara taxtalari) bitta to'rtburchak bilan belgilanadi: yuklanish tezlashadi
  const poly = (c, at, v) => { const x0 = Math.min(v[0].x, v[1].x, v[2].x), x1 = Math.max(v[0].x, v[1].x, v[2].x), z0 = Math.min(v[0].z, v[1].z, v[2].z), z1 = Math.max(v[0].z, v[1].z, v[2].z); if (x1 - x0 < .7 && z1 - z0 < .7) { const [a, b] = at(x0, z0), [d, e] = at(x1, z1), q = c.lineWidth / 2; c.fillRect(a - q, b - q, d - a + 2 * q, e - b + 2 * q); return; } c.beginPath(); v.forEach((p, j) => c[j ? 'lineTo' : 'moveTo'](...at(p.x, p.z))); c.closePath(); c.fill(); c.stroke(); };
  w.solid = raster((c, at, k) => { let n = 0;
    tris(g, /props|leafs|decals/i, v => { const lo = Math.min(v[0].y, v[1].y, v[2].y), hi = Math.max(v[0].y, v[1].y, v[2].y); if (lo > 1.3 || hi < .3) return; n++; poly(c, at, v); });
    g.traverse(m => { if (!m.isInstancedMesh) return; const M = new T.Matrix4(); for (let q = 0; q < m.count; q++) { m.getMatrixAt(q, M); const [x, y] = at(M.elements[12], M.elements[14]); c.beginPath(); c.arc(x, y, 1.5 * k, 0, 7); c.fill(); n++; } });
    const sn = scen[i] && scen[i].userData; if (sn) { for (const [x, z, r] of sn.dots) { const [a, b] = at(x, z); c.beginPath(); c.arc(a, b, Math.max(.8, r * k), 0, 7); c.fill(); n++; } for (const l of sn.rails || []) { c.save(); c.lineWidth = Math.max(1.6, .7 * k); c.lineCap = 'round'; c.beginPath(); l.forEach(([x, z], j) => c[j ? 'lineTo' : 'moveTo'](...at(x, z))); c.stroke(); c.restore(); n++; } for (const q of sn.boxes) { c.beginPath(); q.forEach((p, j) => c[j ? 'lineTo' : 'moveTo'](...at(p[0], p[1]))); c.closePath(); c.fill(); n++; } } return n; });
  // panjara asfalt chetida tursa ham o'tkazmaydi; yo'l markazini to'sib qo'ymasligi tekshiriladi
  w.hard = raster((c, at) => { let n = 0; tris(g, /fence|tree_wall|metal/i, v => { const lo = Math.min(v[0].y, v[1].y, v[2].y), hi = Math.max(v[0].y, v[1].y, v[2].y); if (lo > 1.3 || hi < .3) return; n++; poly(c, at, v); }); return n; });
  w.sand = i == 5 ? () => true : raster((c, at) => { let n = 0; tris(g, /centre_ground|sand|dirt/i, v => { n++; poly(c, at, v); }); return n; });
  // to'g'ri uchastkalarga tramplin, do'nglik va ko'lmak
  if (LV[i].pad) { w.rg = new T.Group(); w.pg = new T.Group(); w.sand = null; return w; }
  const P = route().path; w.path = P; const ang = (a, b) => Math.atan2(P[b][0] - P[a][0], P[b][1] - P[a][1]), spots = [];
  for (let q = 34; q < P.length - 24; q++) { const h = ang(q - 7, q + 7), b = ang(q - 7, q), e = ang(q, q + 7); let d = Math.abs(Math.atan2(Math.sin(b - e), Math.cos(b - e))); const [x, z] = P[q], px = Math.cos(h), pz = -Math.sin(h); let l = 0, r = 0; while (l < 14 && onRoad(x + px * l, z + pz * l)) l += .5; while (r < 14 && onRoad(x - px * r, z - pz * r)) r += .5; const o = (l - r) / 2; spots.push({ q, d, h, x: x + px * o, z: z + pz * o, w: l + r }); }
  w.spots = spots; const near = (f, used) => { const c = f * P.length; return spots.filter(s => s.w > 6 && used.every(u => Math.abs(u - s.q) > 25)).sort((a, b) => a.d * 200 + Math.abs(a.q - c) * .3 - b.d * 200 - Math.abs(b.q - c) * .3)[0]; }, used = [];
  [[.3, 0], [.55, 1], [.78, 0]].forEach(([f, hill], j) => { const s = near(f, used); if (!s) return; used.push(s.q); const wd = hill ? Math.min(12, s.w * .9) : Math.min(4.6, s.w * .42), o = hill ? 0 : s.w * .24 * (j ? 1 : -1); w.ramps.push({ hill, x: s.x + Math.cos(s.h) * o, z: s.z - Math.sin(s.h) * o, s: Math.sin(s.h), c: Math.cos(s.h), h: s.h, len: hill ? 20 : 10, wd, ht: hill ? .75 : 1.25 }); });
  for (let f = .08; f < .97; f += Math.max(.06, 45 / P.length)) { const s = spots[Math.floor(f * spots.length)]; if (s && used.every(u => Math.abs(u - s.q) > 14)) w.pud.push({ x: s.x + Math.cos(s.h) * s.w * .2 * (w.pud.length % 2 ? 1 : -1), z: s.z - Math.sin(s.h) * s.w * .2 * (w.pud.length % 2 ? 1 : -1), r: 2 + w.pud.length % 3 * .6 }); }
  w.rg = new T.Group(); w.pg = new T.Group(); w.grp.add(w.rg, w.pg);
  for (const r of w.ramps) { const nl = 24, nw = 8, p = [], col = [], ix = []; for (let a = 0; a <= nl; a++) for (let b = 0; b <= nw; b++) { const l = a / nl * r.len, s = (b / nw - .5) * r.wd; p.push(r.x + r.s * l + r.c * s, rampY(r, l, s) + .03, r.z + r.c * l - r.s * s); const k = r.hill ? (a % 6 < 1 ? [.8, .65, .05] : [.07, .07, .085]) : (a % 6 < 3 ? [.9, .55, .02] : [.05, .05, .06]); col.push(...k); if (a < nl && b < nw) { const i0 = a * (nw + 1) + b; ix.push(i0, i0 + 1, i0 + nw + 1, i0 + 1, i0 + nw + 2, i0 + nw + 1); } }
    if (!r.hill) { const e = nl * (nw + 1); for (const [a, b] of [[0, nw]]) { const n = p.length / 3; for (const t of [a, b]) p.push(p[(e + t) * 3], 0, p[(e + t) * 3 + 2]); col.push(.1, .1, .1, .1, .1, .1); ix.push(e + a, e + b, n, e + b, n + 1, n); for (const t of [a, b]) ix.push(t, e + t, n + (t ? 1 : 0)); } }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(p, 3)); G.setAttribute('color', new T.Float32BufferAttribute(col, 3)); G.setIndex(ix); w.rg.add(new T.Mesh(G, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }))); }
  const pm = new T.MeshBasicMaterial({ color: LV[i].sky, transparent: true, opacity: .38, depthWrite: false }), pgm = new T.CircleGeometry(1, 24); for (const d of w.pud) { const m = new T.Mesh(pgm, pm); m.rotation.x = -Math.PI / 2; m.scale.set(d.r * 1.25, d.r, 1); m.position.set(d.x, .045, d.z); w.pg.add(m); }
  g.add(w.grp); return w;
}
// start joyi: panjaradan uzoq, oldi eng uzun ochiq yo'l
function clearStart(i) {
  const w = worlds[i], u = built[i].userData; if (!w.hard || u.clr) return; u.clr = 1; const ok = (x, z, r) => { for (let a = 0; a < 8; a++) if (!onRoad(x + Math.cos(a * .785) * r, z + Math.sin(a * .785) * r) || w.hard(x + Math.cos(a * .785) * r, z + Math.sin(a * .785) * r)) return false; return onRoad(x, z) && !w.hard(x, z); };
  const run = (x, z, h) => { let d = 0; while (d < 160 && ok(x + Math.sin(h) * d, z + Math.cos(h) * d, 2.4)) d += 2; return d; }; if (run(START.x, START.z, START.h) >= 60) return;
  let best = 0, b = null; for (let x = -60; x <= 60; x += 8) for (let z = -60; z <= 60; z += 8) { const X = START.x + x, Z = START.z + z; if (!ok(X, Z, 3.2)) continue; for (let a = 0; a < 6.28; a += .16) { const s = run(X, Z, a) - Math.hypot(x, z) * .3; if (s > best) { best = s; b = { x: X, z: Z, h: a }; } } }
  if (b) { Object.assign(START, b); u.start = { ...START }; }
}
const smooth = t => t * t * (3 - 2 * t);
function rampY(r, l, s) { if (r.hill) return r.ht * Math.sin(Math.PI * l / r.len) ** 2 * smooth(Math.min(1, Math.max(0, (r.wd / 2 - Math.abs(s)) / 1.5))); return r.ht * (l / r.len) ** 1.35; }
function groundY(x, z) { if (!world || !world.on) return 0; for (const r of world.ramps) { const dx = x - r.x, dz = z - r.z, l = dx * r.s + dz * r.c, s = dx * r.c - dz * r.s; if (l >= 0 && l <= r.len && Math.abs(s) <= r.wd / 2) return rampY(r, l, s); } return 0; }
function solidAt(x, z) { return !!(world && (world.solid && world.solid(x, z) && !onRoad(x, z) || world.hard && world.hard(x, z))) || groundY(x, z) > Math.max(0, sus.y) + .5; }
const inPuddle = (x, z) => world && world.wet && world.pud.some(p => (x - p.x) ** 2 + (z - p.z) ** 2 < p.r * p.r);
function worldTick() { world = built[lvl] && worlds[lvl] || null; if (!world) return; world.on = $('rmp').checked && !race.on; world.wet = $('rain').checked || lvl == 3; world.rg.visible = world.on; world.pg.visible = world.wet; }

function surfGrip(sp) {
  const road = onRoad(pos.x, pos.z), rainy = $('rain').checked; const sn = LV[lvl].sn; let g = sn ? (road ? .66 : .58) : road ? (rainy ? .76 : 1) : world && world.sand && world.sand(pos.x, pos.z) ? (rainy ? .72 : .84) : rainy ? .7 : .88;
  if (road && !sus.air && inPuddle(pos.x, pos.z)) { g *= sp > 17 ? Math.max(.28, 1 - (sp - 17) * .06) : .85; if (puddleT <= 0 && sp > 8) { splash(Math.min(5, sp * .16)); if (sp > 17) say('Akvaplaning! Rulni to’g’ri tuting', 1, 1); } puddleT = .6; } return g;
}
// yo'ldan tashqarida tezlik keskin tushmaydi: eng yuqori tezlik taxminan 10% ga kamayadi, xolos
const offDrag = () => sus.air || onRoad(pos.x, pos.z) ? 0 : world && world.sand && world.sand(pos.x, pos.z) ? .045 : .035;

// ---- osma ----
function susStep(dt, ax, ay, sp) {
  const s = Math.sin(hd), c = Math.cos(hd), off = !onRoad(pos.x, pos.z), b = off && sp > 3 ? Math.min(.012, sp * .0006) : 0; let F = 0, tp = 0, tr = 0, f = 0, r = 0;
  for (let i = 0; i < 4; i++) { const [x, z] = WH[i], wx = pos.x + s * z + c * x, wz = pos.z + c * z - s * x, g = groundY(wx, wz) + (b ? b * (Math.sin(wx * 2.7 + wz * 1.3) + Math.sin(wz * 3.9 - wx * 1.7)) : 0) + (!off && !onRoad(wx, wz) ? .03 : 0);
    const cm = Math.min(.3, g + REST - (sus.y - sus.p * z + sus.r * x)), cv = sus.v - sus.pv * z + sus.rv * x; sus.c[i] = cm; const n = cm > 0 ? Math.max(0, SK * cm * (1 + Math.max(0, cm - .15) * 12) - SC * cv) : 0; F += n; tp -= n * z; tr += n * x; if (i < 2) f += n; else r += n; }
  const had = sus.air; sus.v += (F - 9.81) * dt; sus.y += sus.v * dt; sus.pv += (tp / 1.5 - (F > 0 ? ax * .75 / 1.5 : 0)) * dt; sus.rv += (tr / .55 + (F > 0 ? ay * .36 / .55 : 0)) * dt; sus.p += sus.pv * dt; sus.r += sus.rv * dt; sus.p = Math.max(-.4, Math.min(.4, sus.p)); sus.r = Math.max(-.3, Math.min(.3, sus.r));
  const gc = groundY(pos.x, pos.z); if (sus.y < gc - .16) { sus.y = gc - .16; if (sus.v < 0) sus.v *= -.1; }
  // old/orqa vazn ko'chishi driftStep'da hisoblangan; bu yerda faqat umumiy bosim va g'ildirak yerdan uzilishi
  const nt = Math.min(1.12, (f + r) / 9.81); sus.nf = nt * Math.min(1, f / 1.5); sus.nr = nt * Math.min(1, r / 1.5);
  if (F <= 0) { sus.air += dt; } else if (had) { const t = sus.air; sus.air = 0; if (t > .25) { sus.shake = Math.min(1, t * .8); hitSound(3 + t * 6); if (t > .35) { say('SAKRASH ' + t.toFixed(1) + ' s', 1.5, 2); if (combo || drifting) combo += Math.round(t * 80); } } }
}
const slope = f => { if (sus.air) return 0; const e = 1.2, h = HZ.w ? -7.8 * (hzY(pos.x + f.x * e, pos.z + f.z * e) - hzY(pos.x - f.x * e, pos.z - f.z * e)) / (2 * e) : 0; return h - 9.81 * (groundY(pos.x + f.x * e, pos.z + f.z * e) - groundY(pos.x - f.x * e, pos.z - f.z * e)) / (2 * e); };

// ---- urilish ----
const HULL = [[.9, 2.15], [-.9, 2.15], [0, 2.25], [.92, 0], [-.92, 0], [.9, -2.15], [-.9, -2.15], [0, -2.25]];
function damage(v, side) { if (!$('dmo').checked || v < 6) return; dmg = Math.min(1, dmg + (v - 6) / 45); }
// ---- nitro: Shift, N, geympad X yoki telefon tugmasi. 3 soniyaga yetadi, driftda taxminan 5 barobar tez to'ladi ----
let nos = 1, nosOn = false, nosK = 0; const nosFx = [];
function nitroTick(dt, i, live) {
  if (live) {
    nosOn = !!i.nitro && !sink && !race.lock && nos > (nosOn ? 0 : .08); if (nosOn) { i.gas = 1; nos = Math.max(0, nos - dt / (3.2 + part('nos') * .5)); } else nos = Math.min(1, nos + dt * (drifting && !sus.air ? .2 : .04) * (1 + part('nos') * .12));
  } else nosOn = false;
  cfg.nos = nosOn; nosK += ((nosOn ? 1 : 0) - nosK) * (1 - Math.exp(-6 * dt));
  if (!nosFx.length) for (const x of [-.42, .42]) for (let k = 0; k < 3; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: st, color: [0xffffff, 0x6fd0ff, 0x2f6bff][k], transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.position.set(x, .36, -2.2 - k * .3); s.k = k; s.visible = false; body.add(s); nosFx.push(s); }
  const on = nosK > .05 && mode != 2; for (const s of nosFx) { s.visible = on; if (on) { s.scale.setScalar((.34 + s.k * .16) * nosK * (.8 + Math.random() * .5)); s.material.opacity = .95 - s.k * .2; } }
  const b = document.querySelector('#k .kn'); if (b && n % 6 == 0) { b.style.setProperty('--nos', Math.round(nos * 100) + '%'); b.classList.toggle('on', nosOn); }
}
let touch = 0; const stuckP = { x: 0, z: 0 };
// tiqilgan mashinani oxirgi toza joyga, eng ochiq yo'nalishga qo'yadi
function rescue() {
  let h = safe.h, best = -1; for (let k = 0; k < 32; k++) { const a = safe.h + k * .19635; let d = 0; while (d < 60 && onRoad(safe.x + Math.sin(a) * d, safe.z + Math.cos(a) * d) && !solidAt(safe.x + Math.sin(a) * d, safe.z + Math.cos(a) * d)) d += 1.5; const s = d + Math.cos(a - safe.h) * 8; if (s > best) { best = s; h = a; } }
  touch = 0; placeCar(safe.x, safe.z, h);
}
function hitSolids() {
  touch = Math.max(0, touch - .02);
  if (!world || race.on || sus.y > 1.6) return; // poygada wall() ushlab turadi
  const s = Math.sin(hd), c = Math.cos(hd);
  for (const [x, z] of HULL) { const rx = s * z + c * x, rz = c * z - s * x, px = pos.x + rx, pz = pos.z + rz; if (!solidAt(px, pz)) continue; touch = 1;
    let nx = 0, nz = 0; for (const R of [.6, 1.2]) for (let a = 0; a < 12; a++) { const q = a * .5236, ux = Math.sin(q), uz = Math.cos(q); if (!solidAt(px + ux * R, pz + uz * R)) { nx += ux; nz += uz; } } let l = Math.hypot(nx, nz); if (l < .6) { nx = -rx; nz = -rz; l = Math.hypot(nx, nz); } nx /= l; nz /= l;
    // yupqa panjara: normal doim mashina kelgan tomonga qaraydi
    if (nx * rx + nz * rz > 0) { nx = -nx; nz = -nz; }
    let q = 0; do { pos.x += nx * .06; pos.z += nz * .06; } while (++q < 6 && solidAt(pos.x + rx, pos.z + rz)); const vx = vel.x + yaw * rz, vz = vel.z - yaw * rx, vn = vx * nx + vz * nz; if (vn >= 0) continue;
    const m = rz * nx - rx * nz, j = -(1 + (vn < -3 ? .32 : 0)) * vn / (1 + m * m / 2.2), tx = vx - vn * nx, tz = vz - vn * nz, tl = Math.hypot(tx, tz) || 1, fr = Math.min(j * .3, tl * .4) / tl;
    vel.x += nx * j - tx * fr; vel.z += nz * j - tz * fr; yaw = Math.max(-6, Math.min(6, yaw + m * j / 2.2)); if (-vn > 1.5) { hitSound(-vn); sus.shake = Math.max(sus.shake, Math.min(1, -vn / 14)); sus.rv += m * j * .03; } damage(-vn, x > 0 ? 1 : x < 0 ? -1 : Math.sign(m) || 1); if (-vn > 5 && combo) { combo = time = 0; say('Urildi! Kombo kuydi', 2, 2); } }
}
const repair = () => { dmg = 0; };
function poseCar(dt) {
  if (sink) return; body.position.y = 0; body.rotation.x = sus.p * 1.3; body.rotation.z = sus.r; for (const w of wheels) { if (w.y0 == null) { w.y0 = w.p.position.y; w.q = (w.front ? 0 : 2) + (w.p.position.x > 0 ? 0 : 1); } w.p.position.y = w.y0 + Math.max(-.11, Math.min(.12, sus.c[w.q] - REST)); }
  puddleT -= dt; sus.shake *= Math.exp(-5 * dt); if (dmg > .55 && n % 14 == 0 && $('fx').checked) { const s = puffs[pi++ % 36]; s.position.set(pos.x + Math.sin(hd) * 1.7, .9 + sus.y, pos.z + Math.cos(hd) * 1.7); s.life = 1; s.visible = true; }
}
