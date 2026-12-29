// Mashina modelini tayyorlash: masshtab, g'ildiraklarni ajratish, bo'laklarni birlashtirish (kam draw call).
const carCache = {};
const used = [];
function getCar(k) {
  const i = used.indexOf(k); if (i >= 0) used.splice(i, 1); used.push(k); const p = carCache[k] || (carCache[k] = prepCar(k).catch(e => { delete carCache[k]; throw e; })); trimCars(); return p;
}
// xotira: garajda ko'p mashina ko'rilsa, ishlatilmayotgan eng eskisi bo'shatiladi
function trimCars() {
  const busy = new Set([cid, ...[...others.values()].flatMap(g => [g.userData.k, g.userData.k + 'low'])]);
  for (const k of used.slice(0, -4)) { if (busy.has(k)) continue; used.splice(used.indexOf(k), 1); const p = carCache[k]; delete carCache[k]; if (p) p.then(g => g.traverse(m => { if (m.isMesh) { m.geometry.dispose(); if (m.material.map) m.material.map.dispose(); m.material.dispose(); } })).catch(() => {}); }
}
// do'stlarning mashinasi: Kino'dan tashqari yengil nusxa (~20 ming uchburchak)
const friendCar = k => tier < 2 ? getCar(k + 'low').catch(() => getCar(k)) : getCar(k);
const quadrant = o => (o.x > 0 ? 'L' : 'R') + (o.z > 0 ? 'F' : 'B');

async function prepCar(k) {
  const c = await load(k), low = /low$/.test(k), def = low ? [k, '', 0] : CARS.find(x => x[0] == k), root = new T.Group(), w = new T.Group(), size3 = b => b.getSize(V(0, 0, 0));
  c.updateMatrixWorld(true);
  const all = size3(new T.Box3().setFromObject(c)), L = Math.max(all.x, all.z), del = [];
  c.traverse(n => { if (!n.isMesh) return; const d = size3(new T.Box3().setFromObject(n)); if (/shadow|underlight/i.test(n.material.name) || d.y < L * .004 && d.x > L * .25 && d.z > L * .25) del.push(n); });
  del.forEach(n => n.parent.remove(n));
  w.add(c); w.rotation.y = def[2]; root.add(w); root.updateMatrixWorld(true);
  let B = new T.Box3().setFromObject(w); const sz = size3(B);
  if (sz.x > sz.z * 1.2) { w.rotation.y += Math.PI / 2; root.updateMatrixWorld(true); B.setFromObject(w); }
  w.scale.setScalar(4.6 / (B.max.z - B.min.z)); root.updateMatrixWorld(true); B.setFromObject(w);
  const m = B.getCenter(V(0, 0, 0)); w.position.set(-m.x, -B.min.y, -m.z); root.updateMatrixWorld(true);

  const meshes = []; w.traverse(n => { if (n.isMesh) meshes.push(n); });
  // 1) nomidan, 2) FL/FR/RL/RR burchak nomidan, 3) yaxlit modelda shina joyidan
  const byName = re => {
    const q = {};
    for (const n of meshes) {
      let p = n, hit = false; while (p && p != w) { if (re.test(p.name) && !/steer/i.test(p.name)) hit = true; p = p.parent; }
      if (!hit) continue;
      const b = new T.Box3().setFromObject(n), o = b.getCenter(V(0, 0, 0)), d = size3(b);
      if (Math.max(d.x, d.y, d.z) > 1.2 || Math.abs(o.x) < .4 || Math.abs(o.z) < .6) continue;
      const e = q[quadrant(o)] = q[quadrant(o)] || { b: new T.Box3(), l: new Set() }; e.l.add(n); e.b.union(b);
    }
    return q;
  };
  let q = byName(/wheel|tire|tyre|(^|_)rim/i), cut = null;
  if (Object.keys(q).length < 4) q = byName(/^(FL|FR|RL|RR)(_|$)/);
  if (Object.keys(q).length < 4) {
    q = {}; const v = V(0, 0, 0);
    for (const n of meshes) if (/^(tire|tyre)/i.test(n.material.name)) { const P = n.geometry.attributes.position; for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(n.matrixWorld); const e = q[quadrant(v)] = q[quadrant(v)] || { b: new T.Box3(), l: new Set() }; e.b.expandByPoint(v); } }
    if (Object.keys(q).length == 4) cut = /^(tire|tyre|lugs|rotor|material_23|badge)/i; else q = {};
  }
  const W = {}; for (const key in q) { const o = q[key].b.getCenter(V(0, 0, 0)), d = size3(q[key].b); W[key] = { o, r: Math.max(d.y, d.z) / 2 * 1.03, x: d.x / 2 + .03, l: q[key].l }; }

  const out = {}, v = V(0, 0, 0), t = V(0, 0, 0), N = new T.Matrix3();
  const bucket = (key, n) => {
    const o = n.material, glass = /window|glass|gls_/i.test(o.name), paint = /paint|body/i.test(o.name), alpha = !glass && !!(o.transparent || o.alphaTest);
    const metal = paint ? .55 : Math.round(Math.min(o.metalness || 0, .6) * 5) / 5, rough = paint ? .22 : Math.round(Math.max(.25, o.roughness == null ? 1 : o.roughness) * 5) / 5;
    const id = [key, o.map ? o.map.uuid + o.color.getHexString() : '', glass, paint, alpha, metal, rough].join('|');
    return out[id] || (out[id] = { key, glass, paint, alpha, metal, rough, map: o.map, color: o.color, p: [], n: [], u: [], c: [], i: [] });
  };
  for (const n of meshes) {
    const G = n.geometry; if (!G.attributes.normal) G.computeVertexNormals();
    const P = G.attributes.position, A = G.attributes.normal, U = G.attributes.uv, I = G.index, cnt = I ? I.count : P.count, flip = n.matrixWorld.determinant() < 0, col = n.material.color;
    N.getNormalMatrix(n.matrixWorld); let own = ''; for (const key in W) if (W[key].l.has(n)) own = key;
    const split = cut && cut.test(n.material.name), seen = {};
    const put = (key, i) => {
      const s = seen[key] || (seen[key] = new Map()), b = bucket(key, n); let j = s.get(i);
      if (j == null) {
        j = b.p.length / 3; s.set(i, j); v.fromBufferAttribute(P, i).applyMatrix4(n.matrixWorld); if (key) v.sub(W[key].o);
        b.p.push(v.x, v.y, v.z); v.fromBufferAttribute(A, i).applyMatrix3(N).normalize(); b.n.push(v.x, v.y, v.z);
        b.u.push(U ? U.getX(i) : 0, U ? U.getY(i) : 0); if (!b.map) b.c.push(col.r, col.g, col.b);
      }
      b.i.push(j);
    };
    for (let i = 0; i + 2 < cnt; i += 3) {
      const a = I ? I.getX(i) : i, b = I ? I.getX(i + 1) : i + 1, d = I ? I.getX(i + 2) : i + 2; let key = own;
      if (split) {
        t.set(0, 0, 0); for (const x of [a, b, d]) t.add(v.fromBufferAttribute(P, x)); t.multiplyScalar(1 / 3).applyMatrix4(n.matrixWorld);
        const e = W[quadrant(t)]; key = Math.hypot(t.y - e.o.y, t.z - e.o.z) < e.r && Math.abs(t.x - e.o.x) < e.x ? quadrant(t) : '';
      }
      put(key, a); put(key, flip ? d : b); put(key, flip ? b : d);
    }
    G.dispose();
  }
  // bo'yaladigan material belgilanmagan bo'lsa eng katta yuzali bo'lak kuzov hisoblanadi
  const area = b => { let s = 0; const p = b.p; for (let i = 0; i < b.i.length; i += 3) { const [x, y, z] = [b.i[i] * 3, b.i[i + 1] * 3, b.i[i + 2] * 3], a = p[y] - p[x], c = p[y + 1] - p[x + 1], d = p[y + 2] - p[x + 2], e = p[z] - p[x], f = p[z + 1] - p[x + 1], h = p[z + 2] - p[x + 2]; s += Math.hypot(c * h - d * f, d * e - a * h, a * f - c * e); } return s; };
  const shell = Object.values(out).filter(b => !b.key && !b.glass).map(b => [area(b), b]).sort((a, b) => b[0] - a[0]);
  if (shell.length && !shell[0][1].paint) shell[0][1].paint = shell[0][1].soft = true;
  const g = new T.Group(), spin = {};
  for (const key in W) { const p = new T.Group(), s = new T.Group(); p.position.copy(W[key].o); p.userData = { wheel: 1, front: W[key].o.z > 0 }; p.add(s); g.add(p); spin[key] = s; }
  for (const b of Object.values(out)) {
    const G = new T.BufferGeometry(), F = T.Float32BufferAttribute; G.setAttribute('position', new F(b.p, 3)); G.setAttribute('normal', new F(b.n, 3)); G.setAttribute('uv', new F(b.u, 2)); if (!b.map) G.setAttribute('color', new F(b.c, 3)); G.setIndex(b.i);
    const M = new T.MeshStandardMaterial({ map: b.map, color: b.map ? b.color : 0xffffff, vertexColors: !b.map, metalness: b.metal, roughness: b.rough, envMap: cube.texture, transparent: b.glass, opacity: b.glass ? .35 : 1, depthWrite: !b.glass, alphaTest: b.alpha ? .4 : 0, side: T.DoubleSide });
    M.userData.paint = b.paint; M.userData.soft = !!b.soft; const x = new T.Mesh(G, M); x.castShadow = !b.glass; (b.key ? spin[b.key] : g).add(x);
  }
  return g;
}
const carWheels = g => g.children.filter(p => p.userData.wheel).map(p => ({ p, s: p.children[0], front: p.userData.front }));
