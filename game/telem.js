// Data Out: tezlik, aylanish, uzatma va boshqalar serverga, server esa UDP orqali tanlangan IP va portga yuboradi.
// Forza'da X o'ngga qaraydi, bu o'yinda chapga: shuning uchun X, burilish va rul ishorasi almashtiriladi.
const TEL = { ws: null, ok: false, msg: '', last: 0, idle: 0, wait: 0, key: '', dist: 0, v: null, laps: 0, best: 0, prevT: 0 };
const MAXRPM = 8000, telIP = s => /^(\d{1,3})(\.\d{1,3}){3}$/.test(s) && s.split('.').every(x => +x < 256);
function telSay(t) { TEL.msg = t; if (window.telShow) telShow(); }
function telStop(t) { const w = TEL.ws; TEL.ws = null; TEL.ok = false; if (w) { w.onclose = null; w.close(); } telSay(t || ''); }
function telOpen() {
  const b = apiBase(); if (b == null) return telSay('server kerak'); telSay('ulanmoqda');
  let w; try { w = new WebSocket(b ? b.replace(/^http/, 'ws') : (location.protocol == 'https:' ? 'wss://' : 'ws://') + location.host); } catch (e) { return telSay('server topilmadi'); }
  TEL.ws = w; w.onopen = () => w.send(JSON.stringify({ tel: { ip: cfg.dip, port: cfg.dpt } }));
  w.onmessage = e => { if (w != TEL.ws) return; let m; try { m = JSON.parse(e.data); } catch (x) { return; } if (!m || !('tel' in m)) return; TEL.ok = !!m.tel; telSay(m.tel ? 'yuborilmoqda: ' + String(m.to) : String(m.e || 'xato')); };
  w.onclose = () => { if (w == TEL.ws) { TEL.ws = null; TEL.ok = false; telSay('server javob bermadi'); } };
}
function telData(ms, dt, on, i) {
  const f = on ? 1 : 0, s = Math.sin(hd), c = Math.cos(hd), u = vel.x * s + vel.z * c, l = vel.x * c - vel.z * s, S = SPEC[cid], vy = sus.v, p = TEL.v || { u, l, vy }, k = on && dt > 0 ? 1 / dt : 0;
  const a = [-(l - p.l), vy - p.vy, u - p.u].map(x => Math.max(-60, Math.min(60, x * k))); TEL.v = { u, l, vy };
  const L = S.L / 2, au = Math.max(Math.abs(u), 3), sg = u < 0 ? -1 : 1, sf = -(Math.atan2(l + L * yaw, au) - ang * sg), sr = -Math.atan2(l - L * yaw, au), hb = i.hand && Math.abs(u) > .3 ? 1 : 0, wr = u / .34, rr = hb ? 0 : wr, w4 = (x, y) => [x, x, y, y], mv = Math.abs(u) > 1 ? 1 : 0;
  // quvvat va moment taxminiy: o'yin fizikasida haqiqiy kVt yo'q
  const rp = Math.max(.12, rpm), pw = 260000 * S.p * cfg.power * (1 + up * .06) * (1 - .4 * dmg) * thr * Math.sin(Math.PI * Math.min(.9, .1 + rp * .55)), tq = pw / (rp * MAXRPM * Math.PI / 30);
  const W = WH.map(([x, z]) => [pos.x + s * z + c * x, pos.z + c * z - s * x]); // WH tartibi Forza bilan bir xil: old chap, old o'ng, orqa chap, orqa o'ng
  const rum = W.map(([x, z]) => mv && !onRoad(x, z) ? 1 : 0), pud = W.map(([x, z]) => inPuddle(x, z) ? 1 : 0), st = sus.c, C = x => x * 1.8 + 32;
  const lapT = race.on ? Math.max(0, race.t) : ghostT, heatF = C(30 + heat * 80), frontF = C(30 + heat * 55), P = RANK[cid] || ['B', 700];
  return [f, ms % 4294967295, MAXRPM, 900, rp * MAXRPM, ...a, -l, vy, u, sus.pv, -yaw, sus.rv, Math.atan2(-Math.sin(hd), Math.cos(hd)), sus.p, -sus.r,
    ...st.map(x => Math.max(0, Math.min(1, x / .3))), ...w4(0, -hb), ...w4(wr, rr), ...rum, ...pud, ...rum.map(x => x * .5), ...w4(sf, sr), ...w4(Math.abs(sf) / .14, Math.hypot(sr / .14, hb)), ...st,
    CARS.findIndex(x => x[0] == cid) + 1, { D: 0, C: 1, B: 2, A: 3, S: 4 }[P[0]] ?? 2, P[1], S.awd ? 2 : 1, { lambo: 12, amg: 8, race01: 8 }[cid] || 6,
    -pos.x, sinkY + sus.y, pos.z, vel.length(), pw, tq, ...w4(frontF, heatF), Math.max(0, thr * rp * 14), 1, TEL.dist, TEL.best, TEL.prevT, lapT, lapT,
    TEL.laps, race.on ? 1 : 0, Math.min(1, i.gas || 0) * 255, Math.min(1, i.brake || 0) * 255, i.kick ? 255 : 0, i.hand ? 255 : 0, u < -.5 ? 0 : gear, -steer * 127, 0, 0];
}
function telLap(t) { TEL.laps++; TEL.prevT = t; TEL.best = TEL.best ? Math.min(TEL.best, t) : t; }
function telTick(ms, dt, on, i) {
  if (!cfg.dout) { if (TEL.ws || TEL.msg) telStop(); return; }
  const key = cfg.dip + ':' + cfg.dpt + '|' + apiBase(); if (key != TEL.key) { TEL.key = key; telStop(); TEL.wait = 0; }
  if (!TEL.ws) { if (ms >= TEL.wait) { TEL.wait = ms + 4000; telOpen(); } return; }
  if (on) TEL.dist += vel.length() * dt;
  TEL.idle += dt; if (!TEL.ok || TEL.ws.readyState != 1 || TEL.ws.bufferedAmount > 32768 || !on && TEL.idle < .2) return;
  if (on && TEL.idle < .015) return; const d = telData(ms, TEL.idle, on, i); TEL.idle = 0; TEL.ws.send(JSON.stringify({ tel: d.map(x => +(+x).toFixed(4)) }));
}
