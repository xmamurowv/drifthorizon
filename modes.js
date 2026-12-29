// Xona o'yinlari: quvlashmachoq, jamoaviy drift, duel; tez xabarlar va signal. Hakam server.
const SEC = { tag: 180, team: 120, duel: 40 }, WAIT = 4000;
module.exports = ({ inRoom, send, name, racing }) => {
  const G = new Map(), lvl = c => c.p && c.p.l, pts = c => { const p = c.p || {}; return Math.max(0, Math.min(1e7, (+p.s || 0) + (+p.c || 0))); };
  const all = (g, o) => { for (const c of g.who) send(c, { x: o }); }, stop = g => { clearTimeout(g.t); clearInterval(g.iv); if (G.get(g.room) === g) G.delete(g.room); };
  const cancel = (g, why) => { const l = new Set(g.on ? g.who : [...g.who, ...inRoom(g.room)]); stop(g); for (const c of l) send(c, { x: { k: 'off', why } }); };
  const list = g => [...g.who].map(c => ({ id: c.id, n: name(c), tm: g.team.get(c) || 0, s: Math.round(g.sc.get(c) || 0) }));
  function begin(g) {
    clearTimeout(g.t); for (const c of g.who) if (c.room !== g.room || c.readyState != 1 || lvl(c) !== lvl(g.host)) { g.who.delete(c); g.no.delete(c); }
    for (const c of inRoom(g.room)) if (!g.who.has(c) && !g.no.has(c)) send(c, { x: { k: 'off', why: 'usiz' } }); // javob bermagan yoki boshqa xaritadagilar kutib qolmasin
    if (g.who.size < 2) return cancel(g, 'kam'); if (racing(g.room)) return cancel(g, 'poyga');
    g.on = true; let i = 0; for (const c of g.who) { g.team.set(c, i++ % 2 + 1); g.sc.set(c, 0); }
    if (g.m == 'duel') { g.turn = -1; all(g, { k: 'go', m: g.m, list: list(g) }); return next(g); }
    if (g.m == 'tag') g.it = [...g.who][Math.floor(Math.random() * g.who.size)];
    g.end = Date.now() + WAIT + SEC[g.m] * 1000; g.last = Date.now() + WAIT; all(g, { k: 'go', m: g.m, list: list(g), it: g.it && g.it.id, wait: WAIT / 1000 });
    g.t = setTimeout(() => { g.base = new Map([...g.who].map(c => [c, pts(c)])); g.iv = setInterval(() => tick(g), 1000); }, WAIT);
  }
  function tick(g) {
    if (g.m == 'tag') g.sc.set(g.it, (g.sc.get(g.it) || 0) + 1); else for (const c of g.who) g.sc.set(c, Math.max(g.sc.get(c) || 0, pts(c) - (g.base.get(c) || 0)));
    const left = Math.round((g.end - Date.now()) / 1000); if (left <= 0) return finish(g); all(g, { k: 'st', left, it: g.it && g.it.id, list: list(g) });
  }
  function next(g) { // duel: navbat bilan
    g.turn++; const c = [...g.who][g.turn]; if (!c) return finish(g); g.cur = c; g.end = Date.now() + WAIT + SEC.duel * 1000; all(g, { k: 'turn', id: c.id, n: name(c), wait: WAIT / 1000, sec: SEC.duel }); clearInterval(g.iv); let b = 0; g.t = setTimeout(() => { b = pts(c); }, WAIT);
    g.iv = setInterval(() => { const left = Math.round((g.end - Date.now()) / 1000); if (left <= SEC.duel) g.sc.set(c, Math.max(g.sc.get(c) || 0, pts(c) - b)); if (left <= 0) return next(g); all(g, { k: 'st', left: Math.min(left, SEC.duel), list: list(g) }); }, 1000);
  }
  function finish(g) {
    const l = list(g).sort((a, b) => g.m == 'tag' ? a.s - b.s : b.s - a.s); let win; const tm = [1, 2].map(t => l.filter(x => x.tm == t).reduce((a, x) => a + x.s, 0));
    if (g.m == 'team') win = tm[0] == tm[1] ? [] : l.filter(x => x.tm == (tm[0] > tm[1] ? 1 : 2)).map(x => x.id); else win = l.length > 1 && l[0].s == l[1].s ? [] : [l[0].id];
    all(g, { k: 'end', m: g.m, list: l, win, tm }); stop(g);
  }
  function msg(ws, m) {
    if (!m || typeof m != 'object') return; const room = ws.room; let g = G.get(room); const now = Date.now();
    if (m.k == 'say' || m.k == 'horn') { if (now - (ws.xt || 0) < 600) return; ws.xt = now; const o = { k: m.k, id: ws.id, n: name(ws), i: m.i | 0 }; for (const c of inRoom(room)) if (c !== ws) send(c, { x: o }); return; }
    if (m.k == 'play') {
      if (!Object.keys(SEC).includes(m.m) || !ws.p) return; if (g || racing(room)) return send(ws, { x: { k: 'off', why: 'band' } }); if (inRoom(room).length < 2) return send(ws, { x: { k: 'off', why: 'kam' } });
      g = { room, m: m.m, host: ws, who: new Set([ws]), no: new Set(), team: new Map(), sc: new Map() }; G.set(room, g); g.t = setTimeout(() => begin(g), 20000);
      for (const c of inRoom(room)) send(c, { x: { k: 'inv', m: g.m, n: name(ws), mine: c === ws } }); return;
    }
    if (!g) return;
    if (!g.on && (m.k == 'yes' || m.k == 'no')) { if (m.k == 'yes') { g.who.add(ws); g.no.delete(ws); } else { g.who.delete(ws); g.no.add(ws); if (ws === g.host) return cancel(g, 'rad'); } if (g.m == 'duel' && g.who.size == 2 || g.who.size + g.no.size >= inRoom(room).length) begin(g); return; }
    if (g.on && m.k == 'yes' && !g.who.has(ws)) return send(ws, { x: { k: 'off', why: 'usiz' } });
    if (g.on && m.k == 'hit' && g.m == 'tag' && ws === g.it && now - g.last > 2500) {
      const c = [...g.who].find(c => c.id === m.id), a = ws.p && ws.p.p, b = c && c.p && c.p.p; if (!c || c === ws || !Array.isArray(a) || !Array.isArray(b) || !(Math.hypot(a[0] - b[0], a[1] - b[1]) < 9)) return;
      g.it = c; g.last = now; all(g, { k: 'it', id: c.id, n: name(c), by: name(ws) });
    } else if (g.on && m.k == 'quit') leave(ws, room);
  }
  function leave(ws, room) {
    const g = G.get(room); if (!g) return; g.no.delete(ws); if (!g.who.delete(ws)) return; if (ws.readyState == 1) send(ws, { x: { k: 'off', why: 'chiq' } });
    if (g.on ? g.who.size < 2 || g.m == 'duel' : ws === g.host) return cancel(g, 'chiqdi'); if (g.it === ws) { g.it = [...g.who][0]; all(g, { k: 'it', id: g.it.id, n: name(g.it), by: '' }); }
  }
  return { msg, leave, busy: r => G.has(r) };
};
