// Mashq maydoni (donut, sakkiz) va ekrandagi burchak chizig'i
const CONES = [[0, -15], [-19, 48], [19, 48]], DR = 11;
function makePad() {
  const g = new T.Group(), c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d'), k = 1024 / 200, at = (a, b) => [(a + 100) * k, (b + 100) * k];
  x.fillStyle = '#34363d'; x.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 9000; i++) { x.fillStyle = i % 2 ? '#ffffff09' : '#00000014'; x.fillRect(Math.random() * 1024, Math.random() * 1024, 2, 2); }
  x.strokeStyle = '#ffffff16'; x.lineWidth = 2; for (let i = 0; i <= 200; i += 20) { x.beginPath(); x.moveTo(i * k, 0); x.lineTo(i * k, 1024); x.moveTo(0, i * k); x.lineTo(1024, i * k); x.stroke(); }
  x.lineWidth = 3; x.setLineDash([16, 12]); CONES.forEach(([a, b], i) => { x.strokeStyle = i ? '#7fe9ff' : '#fdf734'; x.beginPath(); x.arc(...at(a, b), DR * k, 0, 7); x.stroke(); }); x.setLineDash([]);
  x.strokeStyle = '#ffffffb0'; x.lineWidth = 6; x.strokeRect(6, 6, 1012, 1012);
  const pad = new T.Mesh(new T.PlaneGeometry(200, 200), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c) })); pad.rotation.x = -Math.PI / 2; pad.material.map.anisotropy = 8; pad.material.map.flipY = false; { const uv = pad.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i)); } g.add(pad);
  const fl = new T.Mesh(new T.PlaneGeometry(1600, 1600), new T.MeshBasicMaterial({ color: new T.Color(0x6d8a5a).convertSRGBToLinear() })); fl.rotation.x = -Math.PI / 2; fl.position.y = -.12; g.add(fl);
  const cg = new T.ConeGeometry(.32, .9, 12), cm = new T.MeshBasicMaterial({ color: new T.Color(0xff6a13).convertSRGBToLinear() }), wg = new T.CylinderGeometry(.15, .21, .2, 12), wm = new T.MeshBasicMaterial({ color: 0xffffff });
  for (const [a, b] of CONES) { const m = new T.Mesh(cg, cm), w = new T.Mesh(wg, wm); m.position.set(a, .45, b); w.position.set(a, .5, b); g.add(m, w); }
  g.userData = { road: [pad], start: { x: 0, z: -75, h: 0 } }; return g;
}
const dl = { k: -1, a: null, sum: 0, n: 0, last: -1, sign: 0, out: 0 };
function drill(dt) {
  lessonTick(dt); if (!LV[lvl].pad) return; let k = -1, bd = 24; CONES.forEach(([x, z], i) => { const d = Math.hypot(pos.x - x, pos.z - z); if (d < bd) { bd = d; k = i; } });
  dl.out = drifting ? 0 : dl.out + dt; if (k < 0 || dl.out > .8) { if (dl.out > 2.5) { dl.n = 0; dl.last = -1; } dl.k = -1; dl.sum = 0; dl.a = null; return; }
  const a = Math.atan2(pos.x - CONES[k][0], pos.z - CONES[k][1]); if (k != dl.k) { dl.k = k; dl.sum = 0; dl.a = a; return; }
  const d = Math.atan2(Math.sin(a - dl.a), Math.cos(a - dl.a)); dl.a = a; if (drifting) dl.sum += d;
  if (Math.abs(dl.sum) < 6.283) return; const s = Math.sign(dl.sum); dl.sum = 0;
  if (k && dl.last > 0 && dl.last != k && s != dl.sign) { combo += 400; say('SAKKIZ! +400', 2, 3); dl.n = 0; les.ev = 'eight'; } else { dl.n++; combo += 100 * Math.min(5, dl.n); say('DONUT ×' + dl.n + ' +' + 100 * Math.min(5, dl.n), 1.6, 3); les.ev = 'donut'; } dl.last = k; dl.sign = s;
}
let abA = 0, abK = null;
function angBar(sp) {
  const cv = $('ab'), on = $('abo').checked && !race.lock; cv.style.display = on ? '' : 'none'; if (!on) return; const g = cv.getContext('2d'), f = Math.sin(hd), c = Math.cos(hd), b = sp > 3 ? Math.atan2(vel.x * c - vel.z * f, Math.abs(vel.x * f + vel.z * c)) : 0;
  abA += (b - abA) * .35; const ak = Math.round(abA * 115); if (ak === abK) return; abK = ak; const A = Math.max(-1.4, Math.min(1.4, abA)), d = Math.abs(abA) * 57.3, X = 260, Y = 200, R = 165, arc = (a, e, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.arc(X, Y, R, a * .72 - Math.PI / 2, e * .72 - Math.PI / 2); g.stroke(); }, ok = d >= 25 && d <= 50;
  g.clearRect(0, 0, 520, 150); arc(-1.45, 1.45, '#0b1a2bb0', 16); for (const s of [-1, 1]) { const a = s * .436, e = s * .873, z = s * 1.2; arc(Math.min(a, e), Math.max(a, e), ok && s * A > 0 ? '#4dff88' : '#4dff8866', 12); arc(Math.min(e, z), Math.max(e, z), '#ffb02066', 12); arc(Math.min(z, s * 1.45), Math.max(z, s * 1.45), '#ff3b4d77', 12); }
  const q = A * .72 - Math.PI / 2; g.strokeStyle = '#fff'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(X + Math.cos(q) * (R - 18), Y + Math.sin(q) * (R - 18)); g.lineTo(X + Math.cos(q) * (R + 14), Y + Math.sin(q) * (R + 14)); g.stroke(); g.lineCap = 'butt';
  g.fillStyle = d > 69 ? '#ff6b78' : ok ? '#4dff88' : '#fff'; g.font = '800 44px "Barlow Condensed","Arial Narrow",system-ui'; g.textAlign = 'center'; g.shadowColor = '#000'; g.shadowBlur = 6; g.fillText(Math.round(d) + '°', X, 118); g.shadowBlur = 0;
}

// ---------- bosqichli darslar (Mashq maydonida) ----------
const les = { i: 0, t: 0, ev: '', on: false, end: 0 };
const angNow = () => Math.abs(Math.atan2(vel.x * Math.cos(hd) - vel.z * Math.sin(hd), Math.abs(vel.x * Math.sin(hd) + vel.z * Math.cos(hd)))) * 57.3;
// [nomi, nima qilish kerak, bajarildimi]
const LES = [
  ['Gaz', 'W (telefonda ▲) ni bosib 50 km/soat tezlikka chiqing', () => vel.length() * 3.6 >= 50],
  ['Tormoz', 'S (telefonda ▼) ni bosib to’xtang', () => vel.length() < 1],
  ['Drift boshlash', '50 km/soatga chiqing, A yoki D ni bosib turib Space (✋) ni qisqa bosing', () => drifting && angNow() > 20],
  ['Burchakni ushlash', 'Gazni bosib turing, tepadagi chiziqni 2 soniya yashilda ushlang', dt => (les.t = drifting && angNow() > 24 && angNow() < 51 ? les.t + dt : 0) > 2],
  ['S-o’tish', 'Drift paytida rulni boshqa tomonga bosing', () => drifting && ph.link > 0],
  ['Donut', 'Sariq doira ichidagi konus atrofida to’liq aylana drift qiling', () => les.ev == 'donut' || les.ev == 'eight'],
  ['Sakkiz', 'Ko’k doiralarda: bittasini chapdan, ikkinchisini o’ngdan aylaning', () => les.ev == 'eight']];
function lessonStart() { Object.assign(les, { i: 0, t: 0, ev: '', on: true, end: 0 }); }
function lessonTick(dt) {
  const b = $('les'), on = LV[lvl].pad && les.on && !race.on; if (b.hidden != !on) b.hidden = !on; if (!on) return;
  if (les.i >= LES.length) { if ((les.end += dt) > 6) les.on = false; return lessonText(); }
  if (LES[les.i][2](dt)) { say('Barakalla! ' + LES[les.i][0] + ' ✔', 1.6, 4); les.i++; les.t = 0; les.ev = ''; if (ph.link) ph.link = 0; }
  lessonText();
}
let lesKey = '';
function lessonText() { if (lesKey === String(les.i)) return; lesKey = String(les.i); const L = LES[les.i]; $('lt').textContent = L ? les.i + 1 + '/' + LES.length + ' · ' + L[0] : 'Hamma dars tugadi!'; $('ld').textContent = L ? L[1] : 'Endi istalgan mapda drift qila olasiz.'; $('lb').style.width = les.i / LES.length * 100 + '%'; $('lx').hidden = !L; }
document.getElementById('lx').onclick = e => { e.target.blur(); les.i++; les.t = 0; les.ev = ''; };
