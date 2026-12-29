// Race: so'rov, ovoz berish, yo'lak (asfaltdan chiqib bo'lmaydi), nazorat nuqtalari, marra
const race = { on: false, lock: false, t: 0, path: null, cp: 0, done: false, reach: 0 };
const rsend = o => { if (net && net.raw) net.raw(Object.assign({ race: o.k }, o)); };
let rtimer = 0;
function rbox(title, build) { const q = $('rq'); q.textContent = ''; q.hidden = !title; if (!title) return; const h = document.createElement('b'); h.textContent = title; q.appendChild(h); if (build) build(q); }
const rbtn = (q, t, f, c = 'b') => { const b = document.createElement('button'); b.className = c; b.textContent = t; b.onclick = () => { b.blur(); f(b); }; q.appendChild(b); return b; };
function raceQuit() { specOff(); clearInterval(rtimer); clearTimeout(rtimer); race.on = race.lock = race.done = false; race.path = null; rmark.visible = false; $('cd').textContent = ''; $('rq').hidden = true; }

// Start nuqtasidan yo'l bo'ylab eng qisqa yo'lni topadi. Halqa bo'lsa 1 aylana, bo'lmasa ~1200 m.
function route() {
  const C = 2, W = Math.ceil(mask.width / S / C), H = Math.ceil(mask.height / S / C), D = new Int32Array(W * H).fill(-1), P = new Int32Array(W * H).fill(-1), Qe = new Int32Array(W * H), at = (x, z) => Math.floor((z - Z0) / C) * W + Math.floor((x - X0) / C), X = i => X0 + (i % W + .5) * C, Z = i => Z0 + (Math.floor(i / W) + .5) * C;
  const fx = Math.sin(START.h), fz = Math.cos(START.h), back = i => { const x = X(i) - START.x, z = Z(i) - START.z, f = x * fx + z * fz, l = Math.abs(x * fz - z * fx); return l < 16 && f < -3 && f > -9; };
  const hw = worlds[lvl] && worlds[lvl].hard, shut = (x, z) => !!hw && [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1.6, 1.6], [-1.6, 1.6], [1.6, -1.6], [-1.6, -1.6]].some(([p, q]) => hw(x + p, z + q)); // panjara ichidan yo'l o'tmaydi
  let a = 0, b = 0, far = 0, loop = -1; const s = at(START.x, START.z); D[s] = 0; Qe[b++] = s;
  while (a < b) { const i = Qe[a++], x = i % W; if (D[i] * C <= 1200) far = i;
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const nx = x + dx, j = i + dx + dz * W; if (nx < 0 || nx >= W || j < 0 || j >= D.length || D[j] >= 0 || !onRoad(X(j), Z(j)) || shut(X(j), Z(j))) continue;
      if (back(j)) { if (D[i] * C > 250 && loop < 0) loop = i; continue; } D[j] = D[i] + 1; P[j] = i; Qe[b++] = j; } }
  const path = []; for (let i = loop >= 0 ? loop : far; i >= 0; i = P[i]) path.push([X(i), Z(i)]); path.reverse(); if (loop < 0 && path.length * C < 700) { const back = path.slice().reverse(); path.push(...back.slice(1), ...back.reverse().slice(1)); }
  const cps = [], n = Math.max(3, Math.round(path.length * C / 90)); for (let i = 1; i <= n; i++) cps.push(path[Math.min(path.length - 1, Math.round(i / n * (path.length - 1)))]); return { path, cps, len: path.length * C };
}
const rmark = new T.Group(); { const m = new T.MeshBasicMaterial({ color: 0x31e0ff, transparent: true, opacity: .35, side: T.DoubleSide, depthWrite: false }); const c = new T.Mesh(new T.CylinderGeometry(9, 9, 5, 28, 1, true), m); c.position.y = 2.5; rmark.add(c); rmark.visible = false; rmark.userData.m = m; }
// poyga paytida asfalt/bordyur chetida ko'rinmas devor
function wall(nx, nz) {
  if (!race.on || onRoad(nx, nz) || !onRoad(pos.x, pos.z)) return [nx, nz]; const v = vel.length(); let r;
  if (onRoad(nx, pos.z)) { r = [nx, pos.z]; vel.z *= -.25; vel.x *= .985; } else if (onRoad(pos.x, nz)) { r = [pos.x, nz]; vel.x *= -.25; vel.z *= .985; } else { r = [pos.x, pos.z]; vel.multiplyScalar(-.3); }
  // devorga taqalganda mashinani yo'l yo'nalishiga sekin buradi, tiqilib qolmaydi
  const P = race.path.path; let bi = 0, bd = 1e9; for (let i = 0; i < P.length; i++) { const q = Math.hypot(P[i][0] - pos.x, P[i][1] - pos.z) + Math.abs(i / P.length - race.cp / race.path.cps.length) * 60; if (q < bd) { bd = q; bi = i; } }
  let g = P[Math.min(P.length - 1, bi + 1)]; // faqat to'g'ridan-to'g'ri asfalt orqali ko'rinadigan nuqta
  for (let j = 8; j > 1; j--) { const t = P[bi + j]; if (!t) continue; let ok = true; for (let e = .1; e < 1 && ok; e += .1) ok = onRoad(pos.x + (t[0] - pos.x) * e, pos.z + (t[1] - pos.z) * e); if (ok) { g = t; break; } }
  const w = Math.atan2(g[0] - pos.x, g[1] - pos.z) - hd; hd += Math.atan2(Math.sin(w), Math.cos(w)) * .03;
  if (v < 5) { const l = Math.hypot(g[0] - r[0], g[1] - r[1]) || 1, x = r[0] + (g[0] - r[0]) / l * .04, z = r[1] + (g[1] - r[1]) / l * .04; if (onRoad(x, z)) r = [x, z]; }
  const d = v - vel.length(); if (d > 1.5) hitSound(d); return r;
}
function raceReset() { const c = race.cp ? race.path.cps[race.cp - 1] : [START.x, START.z], n = race.path.cps[Math.min(race.cp, race.path.cps.length - 1)]; placeCar(c[0], c[1], race.cp && !race.done ? Math.atan2(n[0] - c[0], n[1] - c[1]) : START.h); }
function raceTick(dt) {
  if (race.on && !race.lock && !race.done && dt > 0 && vel.length() < 3 && pad().gas > .5) { race.st = (race.st || 0) + dt; if (race.st > 2.5) { race.st = 0; raceReset(); say('Yo’lga qaytarildi', 1.5, 2); } } else race.st = 0;
  if (!race.on || race.lock) return; const p = race.path, c = p.cps[race.cp]; if (race.done) return; race.t += dt;
  rmark.visible = true; rmark.position.set(c[0], 0, c[1]); rmark.userData.m.color.set(race.cp == p.cps.length - 1 ? 0xffd23f : 0x31e0ff);
  if (Math.hypot(pos.x - c[0], pos.z - c[1]) < 14) { race.cp++; if (race.cp >= p.cps.length) { race.done = true; rmark.visible = false; rsend({ k: 'fin', t: +race.t.toFixed(2) }); say('MARRA! ' + race.t.toFixed(1) + ' s', 4, 3); specNext(); } }
}
async function raceMsg(m) {
  const me = net; clearInterval(rtimer);
  const tick = (el, s) => { const f = () => { el.textContent = s > 0 ? s-- + ' s' : ''; }; f(); rtimer = setInterval(f, 1000); };
  if (m.race == 'ask') rbox(m.mine ? 'So’rov yuborildi' : nm(m.by) + ' poygaga chaqiryapti!', q => { const s = document.createElement('p'); s.textContent = m.yes + '/' + m.n + ' kishi tayyor'; q.appendChild(s); if (!m.ok) { rbtn(q, 'Qabul qilish', () => rsend({ k: 'yes' }), 'b sel'); rbtn(q, 'Yo’q', () => rsend({ k: 'no' })); } });
  else if (m.race == 'cancel') { rbox(''); say(m.why == 'no' ? nm(m.by) + ' rad etdi' : 'Poyga bekor qilindi', 3, 2); }
  else if (m.race == 'vote') rbox('Mapga ovoz bering', q => { const s = document.createElement('small'); q.appendChild(s); tick(s, m.sec | 0); const g = document.createElement('div'); g.className = 'g'; q.appendChild(g); LV.forEach((L, i) => { if (L.pad || L.off) return; const b = rbtn(g, L.n, () => { rsend({ k: 'pick', m: i }); g.querySelectorAll('button').forEach(x => x.classList.toggle('sel', x == b)); }, 'b lv'); b.style.setProperty('--i', 'url(img/map' + i + '.webp)'); const e = document.createElement('em'); e.dataset.i = i; e.textContent = m.v[i] || ''; b.appendChild(e); }); });
  else if (m.race == 'tally') { clearInterval(rtimer); document.querySelectorAll('#rq em').forEach(e => { e.textContent = m.v[e.dataset.i] || ''; }); const s = document.querySelector('#rq small'); if (s) tick(s, m.sec | 0); }
  else if (m.race == 'go' && LV[m.m]) {
    rbox('Map: ' + LV[m.m].n); $('p').hidden = true; race.on = false; race.lock = true; clearKeys(); if (m.m !== lvl) await setLevel(m.m); if (net !== me) return;
    race.path = route(); Object.assign(race, { on: true, cp: 0, t: 0, done: false }); score = 0; const s = m.slot | 0, a = START.h, r = (s % 2 ? 1 : -1) * 1.8, b = Math.floor(s / 2) * 6; let x = START.x + Math.cos(a) * r - Math.sin(a) * b, z = START.z - Math.sin(a) * r - Math.cos(a) * b; if (!onRoad(x, z)) { x = START.x; z = START.z; } placeCar(x, z, a); rsend({ k: 'ready' });
  } else if (m.race == 'start' && race.on) { rbox(''); let n = 3; const f = () => { $('cd').textContent = n || 'GO!'; if (!n) { race.lock = false; race.t = 0; clearInterval(rtimer); setTimeout(() => { $('cd').textContent = ''; }, 900); } n--; }; f(); rtimer = setInterval(f, 1000); }
  else if (m.race == 'end') { raceQuit(); const i = m.list.findIndex(x => x.me), prize = i >= 0 && m.list[i].t ? [200, 120, 80][i] || 50 : 0; if (prize) { earn(prize, prize); stat('races'); if (!i) stat('wins'); } specOff(); rbox('Natijalar', q => { m.list.forEach((x, j) => { const p = document.createElement('p'); p.textContent = (j + 1) + '. ' + nm(x.n) + (x.me ? ' (siz)' : '') + ' — ' + (x.t ? (+x.t).toFixed(1) + ' s' : 'yetib kelmadi'); q.appendChild(p); }); if (prize) { const p = document.createElement('p'); p.textContent = '+' + prize + ' tanga'; q.appendChild(p); } rbtn(q, 'Yopish', () => rbox(''), 'b sel'); }); }
}
