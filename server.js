// DriftHorizon serveri: o'yin fayllari, xonalar (WebSocket) va Wi-Fi da xonalarni topish (UDP)
const express = require('express'), { WebSocketServer } = require('ws'), path = require('path'), os = require('os'), dgram = require('dgram'), http = require('http'), fs = require('fs'), zlib = require('zlib'), { pipeline } = require('stream'), acc = require('./accounts'), tel = require('./telemetry');
let port = +process.env.PORT || 3000; const UDP = +process.env.UDP_PORT || 41234, SID = Math.random().toString(36).slice(2), MAX = 8;
const app = express(), server = http.createServer(app), wss = new WebSocketServer({ server, maxPayload: 4096 });
// Android (Termux) tarmoq ro'yxatini o'qishni taqiqlashi mumkin: o'yin baribir ishlayveradi
const nets = () => { try { return netList(); } catch { return []; } };
const netList = () => Object.values(os.networkInterfaces()).flat().filter(n => (n.family == 'IPv4' || n.family == 4) && !n.internal);

// --- xonalar ---
let next = 1;
const send = (c, m) => { if (c.readyState == 1 && c.bufferedAmount < 262144) c.send(JSON.stringify(m)); };
const inRoom = r => [...wss.clients].filter(c => c.room && c.room === r && c.readyState == 1);
const level = c => c.p && Number.isInteger(c.p.l) ? c.p.l : null;
function rooms() {
  const m = new Map();
  for (const c of wss.clients) { if (!c.room || !c.p || c.readyState != 1) continue; const id = c.room.replace(/^drift-/, ''), x = m.get(id); if (x) x.n++; else m.set(id, { id, l: level(c) || 0, who: String(c.p.n || 'O’yinchi').slice(0, 14), n: 1 }); }
  return [...m.values()].slice(0, 30);
}
// --- poyga: so'rov -> hamma qabul qiladi -> map uchun ovoz -> start -> natija ---
const races = new Map(), name = c => String(c.p && c.p.n || 'O’yinchi').slice(0, 14);
const after = (r, ms, f) => { clearTimeout(r.timer); r.timer = setTimeout(f, ms); };
const cancel = (room, why, by) => { const r = races.get(room); if (!r) return; clearTimeout(r.timer); races.delete(room); for (const c of inRoom(room)) send(c, { race: 'cancel', why, by }); };
const VOTE = [0, 1, 2, 3, 4, 7, 8]; // 5 = bu nusxada yo'q, 6 = Mashq maydoni, poygaga yaramaydi
const tally = r => { const v = Array(9).fill(0); for (const m of r.pick.values()) v[m]++; return v; };
function finish(room) { const r = races.get(room); if (!r) return; clearTimeout(r.timer); races.delete(room); const l = [...r.who].map(c => ({ c, n: name(c), t: r.fin.get(c) || 0 })).sort((a, b) => (a.t || 1e9) - (b.t || 1e9)); for (const c of inRoom(room)) send(c, { race: 'end', list: l.map(x => ({ n: x.n, t: x.t, me: x.c === c })) }); }
function step(room) {
  const r = races.get(room); if (!r) return; for (const c of r.who) if (c.room !== room || c.readyState != 1) r.who.delete(c);
  const all = s => [...r.who].every(c => s.has(c)); if (r.phase != 'run' && r.who.size < 2) return cancel(room, 'left'); if (!r.who.size) return cancel(room, 'left');
  if (r.phase == 'ask') { if (!all(r.yes)) { for (const c of r.who) send(c, { race: 'ask', by: r.by, mine: c === r.first, ok: r.yes.has(c), yes: r.yes.size, n: r.who.size }); return; } r.phase = 'vote'; r.until = Date.now() + 15000; for (const c of r.who) send(c, { race: 'vote', sec: 15, v: tally(r) }); after(r, 15000, () => { r.late = true; step(room); }); }
  else if (r.phase == 'vote') { const v = tally(r); if (!r.late && !all(r.pick)) { for (const c of r.who) send(c, { race: 'tally', v, sec: Math.max(0, Math.round((r.until - Date.now()) / 1000)) }); return; } const top = Math.max(...v), w = VOTE.filter(i => v[i] == top), m = w[Math.floor(Math.random() * w.length)]; r.phase = 'load'; r.late = false; let slot = 0; for (const c of r.who) send(c, { race: 'go', m, slot: slot++ }); after(r, 30000, () => { r.late = true; step(room); }); }
  else if (r.phase == 'load') { if (!r.late && !all(r.ready)) return; r.phase = 'run'; r.t0 = Date.now(); for (const c of r.who) send(c, { race: 'start' }); after(r, 300000, () => finish(room)); }
  else if (r.phase == 'run' && all(r.fin)) finish(room);
}
function raceMsg(ws, m) {
  const room = ws.room; let r = races.get(room);
  if (m.race == 'ask' && !r) { if (play.busy(room)) return; const l = inRoom(room).filter(c => c.p); if (l.length < 2 || !l.includes(ws)) return; r = { phase: 'ask', by: name(ws), first: ws, who: new Set(l), yes: new Set([ws]), pick: new Map(), ready: new Set(), fin: new Map() }; races.set(room, r); after(r, 25000, () => cancel(room, 'time')); return step(room); }
  if (!r || !r.who.has(ws)) return;
  if (m.race == 'yes' && r.phase == 'ask') r.yes.add(ws); else if (m.race == 'no' && r.phase == 'ask') return cancel(room, 'no', name(ws));
  else if (m.race == 'pick' && r.phase == 'vote' && VOTE.includes(m.m)) r.pick.set(ws, m.m); else if (m.race == 'ready' && r.phase == 'load') r.ready.add(ws);
  else if (m.race == 'fin' && r.phase == 'run' && !r.fin.has(ws)) { const t = (Date.now() - r.t0) / 1000 - 3; if (t < 8) return; r.fin.set(ws, t); if (r.fin.size == 1) after(r, 60000, () => finish(room)); } else return;
  step(room);
}
const play = require('./modes')({ inRoom, send, name, racing: r => races.has(r) });
wss.on('connection', (ws, req) => {
  ws.id = 'p' + next++; ws.alive = true;
  const others = () => inRoom(ws.room).filter(c => c !== ws), leave = () => { const room = ws.room; play.leave(ws, room); for (const c of others()) send(c, { id: ws.id, left: 1 }); ws.room = null; step(room); ws.p = null; };
  ws.on('pong', () => { ws.alive = true; });
  ws.on('message', d => {
    let m; try { m = JSON.parse(d); } catch { return; } if (!m || typeof m != 'object') return;
    if ('tel' in m) return tel.message(ws, req, m.tel, r => send(ws, r));
    if (typeof m.join == 'string' && m.join) {
      if (ws.room) leave();
      const r = m.join.slice(0, 32), list = inRoom(r); if (list.length >= MAX) return ws.close(4001, 'xona to’la');
      ws.room = r; ws.user = acc.userOf(m.tok); send(ws, { joined: 1, id: ws.id, l: list.map(level).find(l => l != null) ?? null });
      for (const c of list) if (c.p) send(ws, { id: c.id, p: c.p });
    } else if (ws.room && typeof m.race == 'string') raceMsg(ws, m); else if (ws.room && m.x) play.msg(ws, m.x);
    else if (ws.room && m.p && typeof m.p == 'object') { m.p.n = ws.user ? ws.user.name : acc.taken(m.p.n) ? 'Mehmon' : m.p.n; ws.p = m.p; for (const c of others()) send(c, { id: ws.id, p: m.p }); }
  });
  ws.on('close', () => { if (ws.room) leave(); }); ws.on('error', () => {});
});
// javob bermay qolgan o'yinchini chiqarish
setInterval(() => { for (const c of wss.clients) { if (!c.alive) { c.terminate(); continue; } c.alive = false; c.ping(); } }, 5000).unref();

// --- Wi-Fi da topish ---
const seen = new Map(), sock = dgram.createSocket({ type: 'udp4', reuseAddr: true }); let udp = false;
sock.on('error', e => { udp = false; console.log('Wi-Fi qidiruv ishlamayapti (' + e.code + '), o’yinning o’zi ishlaydi.'); try { sock.close(); } catch {} });
sock.on('message', (b, from) => {
  let m; try { m = JSON.parse(b); } catch { return; }
  if (!m || m.g != 'drifthorizon' || m.sid === SID || !Array.isArray(m.rooms) || !(m.port > 0 && m.port < 65536)) return;
  const host = from.address + ':' + (m.port | 0); if (!seen.has(host) && seen.size >= 50) return;
  seen.set(host, { t: Date.now(), sid: String(m.sid), rooms: m.rooms.slice(0, 30).filter(r => r && typeof r.id == 'string').map(r => ({ id: r.id.slice(0, 12), l: r.l | 0, who: String(r.who || '').slice(0, 14), n: r.n | 0, host })) });
});
sock.bind(UDP, () => { try { sock.setBroadcast(true); udp = true; } catch {} });
const bcast = n => { const a = n.address.split('.'), k = n.netmask.split('.'); return a.map((x, i) => (+x & +k[i]) | (~+k[i] & 255)).join('.'); };
setInterval(() => {
  for (const [h, s] of seen) if (Date.now() - s.t > 7000) seen.delete(h);
  if (!udp) return; const msg = Buffer.from(JSON.stringify({ g: 'drifthorizon', sid: SID, port, rooms: rooms() }));
  for (const a of new Set(nets().map(bcast))) sock.send(msg, UDP, a, () => {});
}, 2000).unref();
acc.routes(app, () => new Map([...wss.clients].filter(c => c.user && c.room && c.readyState == 1).map(c => [c.user.id, c.room.replace(/^drift-/, '')])));
app.get('/lan', (q, r) => { const ids = new Set(), far = [...seen.values()].filter(s => !ids.has(s.sid) && ids.add(s.sid)).flatMap(s => s.rooms); r.set('Cache-Control', 'no-store').json([...rooms(), ...far]); });
// do'stlarga fayllar siqib yuboriladi (hajmi taxminan yarmi); shu kompyuterning o'ziga kerak emas
const GAME = path.join(__dirname, 'game');
app.get(/^\/[\w-]*(\.(js|css|html))?$/, (q, r, next) => {
  if (q.method != 'GET' || q.headers['if-none-match'] || q.headers.range || !/\bgzip\b/.test(q.headers['accept-encoding'] || '') || /^(::ffff:)?127\.|^::1$/.test(q.socket.remoteAddress || '')) return next();
  const f = path.join(GAME, q.path == '/' ? 'index.html' : q.path); if (!path.extname(f)) return next();
  fs.stat(f, (e, s) => { if (e || !s.isFile()) return next(); r.type(path.extname(f)).set({ 'Content-Encoding': 'gzip', Vary: 'Accept-Encoding', 'Cache-Control': 'public, max-age=0', ETag: `W/"${s.size.toString(16)}-${s.mtime.getTime().toString(16)}"` }); pipeline(fs.createReadStream(f), zlib.createGzip({ level: 5 }), r, () => {}); });
});
app.use(express.static(GAME));

// port band bo'lsa: yangi DriftHorizon allaqachon ishlayotgan bo'lsa shuni aytadi, eski versiya yoki boshqa dastur bo'lsa keyingi portni oladi
const first = port, fail = e => { console.error(e.message); process.exit(1); };
const busy = async e => {
  if (e.code != 'EADDRINUSE') return fail(e);
  let live = false; try { const r = await fetch('http://127.0.0.1:' + port + '/api/u/hello', { signal: AbortSignal.timeout(1500) }), j = r.ok && await r.json(); live = !!(j && j.id === acc.id()); } catch {}
  if (live) { console.log('DriftHorizon allaqachon ishlab turibdi: http://localhost:' + port + '\nQayta yoqish kerak bo’lsa, avval o’sha terminalda Ctrl+C bosing.'); process.exit(0); }
  if (process.env.PORT || port >= first + 9) { console.error(port + '-port band. Boshqasini tanlang: PORT=' + (port + 1) + ' npm start'); process.exit(1); }
  port++; server.listen(port, '0.0.0.0');
};
server.on('error', busy); wss.on('error', () => {});
server.on('listening', () => {
  if (port != first) console.log(first + '-portda eski server yoki boshqa dastur ishlayapti, shuning uchun ' + port + '-port ochildi.');
  console.log('DriftHorizon ishga tushdi. O’zingiz: http://localhost:' + port); if (!nets().length) console.log('IP aniqlanmadi. Do’stlar uchun: http://TELEFON-IP:' + port + ' (IP Wi-Fi sozlamalarida yozilgan)'); for (const n of nets()) console.log('Do’stlar: http://' + n.address + ':' + port); console.log('Admin panel: http://localhost:' + port + '/admin/');
});
server.listen(port, '0.0.0.0');
