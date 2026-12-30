// Hisoblar: o'zgarmas username, pochta, cheksiz pul va admin panel. Hammasi data/ papkasida saqlanadi.
const express = require('express'), fs = require('fs'), path = require('path'), C = require('crypto'), net = require('net'), os = require('os'), { SHOP, shopHas, shopBuy, lvlOf } = require('./game/shop');
const nets = () => { try { return os.networkInterfaces(); } catch { return {}; } };
const DIR = process.env.DH_DATA || path.join(__dirname, 'data'), UF = path.join(DIR, 'users.json'), AF = path.join(DIR, 'admin.json');
const APPS = ['https://appassets.androidplatform.net', 'dh://appassets.androidplatform.net']; // Android va iPhone ilovalari
const rid = (n = 16) => C.randomBytes(n).toString('hex'), sha = s => C.createHash('sha256').update(String(s)).digest('hex');
fs.mkdirSync(DIR, { recursive: true, mode: 0o700 });
const read = (f, d) => { let s; try { s = fs.readFileSync(f, 'utf8'); } catch (e) { if (e.code == 'ENOENT') return d; throw e; } return JSON.parse(s); };
// avval yangi faylga, keyin almashtirish: server o'chib qolsa ham eski fayl buzilmaydi
const write = (f, o) => { fs.writeFileSync(f + '.tmp', JSON.stringify(o), { mode: 0o600 }); fs.renameSync(f + '.tmp', f); };
const db = read(UF, null) || { id: rid(8), users: [] }; db.clubs = db.clubs || [];
let dirty = true; const flush = () => { if (!dirty) return; dirty = false; try { write(UF, db); } catch (e) { dirty = true; console.log('Saqlab bo’lmadi:', e.code); } }; flush();
setInterval(flush, 3000).unref(); for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => { flush(); process.exit(0); });
const byTok = new Map(), byName = new Map(); for (const u of db.users) { u.th.forEach(t => byTok.set(t, u)); byName.set(u.name.toLowerCase(), u); }
const userOf = t => typeof t == 'string' && t.length < 100 ? byTok.get(sha(t)) : undefined, taken = n => byName.has(String(n).toLowerCase());
const newTok = u => { const t = rid(24), h = sha(t); u.th.push(h); if (u.th.length > 6) byTok.delete(u.th.shift()); byTok.set(h, u); dirty = true; return t; };
const int = (v, a, b) => Math.max(a, Math.min(b, Math.round(+v) || 0));
// urinishlar cheklovi
const hits = new Map(); setInterval(() => { const t = Date.now(); for (const [k, h] of hits) if (h.end < t) hits.delete(k); }, 60000).unref();
const over = (k, max, ms) => { const t = Date.now(); let h = hits.get(k); if (!h || h.end < t) hits.set(k, h = { n: 0, end: t + ms }); return ++h.n > max; };

const hash = (p, s) => C.scryptSync(p, s, 32).toString('hex'), PASS_E = 'Parol 4 dan 200 belgigacha bo’lsin', passOk = p => p.length >= 4 && p.length <= 200, setPass = p => { const s = rid(); write(AF, { s, h: hash(p, s) }); };

function routes(app, online) {
  const json = express.json({ limit: '32kb' });
  // --- o'yinchi ---
  app.use('/api/u', (q, r, next) => { if (APPS.includes(q.headers.origin)) { r.set({ 'Access-Control-Allow-Origin': q.headers.origin, Vary: 'Origin', 'Access-Control-Allow-Headers': 'content-type', 'Access-Control-Allow-Private-Network': 'true' }); if (q.method == 'OPTIONS') return r.sendStatus(204); } r.set('Cache-Control', 'no-store'); next(); }, json);
  app.get('/api/u/hello', (q, r) => r.json({ id: db.id }));
  app.post('/api/u/register', (q, r) => {
    const n = String(q.body.name || ''), k = n.toLowerCase(); if (!/^[A-Za-z0-9_]{3,14}$/.test(n)) return r.status(400).json({ e: 'Username 3–14 ta lotin harfi, raqam yoki _ bo’lsin' });
    if (byName.has(k)) return r.status(409).json({ e: 'Bu username band, boshqasini tanlang' }); if (over('r' + q.ip, 30, 3600000) || db.users.length >= 5000) return r.status(429).json({ e: 'Juda ko’p urinish, keyinroq kiring' });
    const u = { id: rid(6), name: n, th: [], made: Date.now(), seen: Date.now(), nw: 1, coins: 0, best: 0, inf: false, uncle: false, mail: [] }; db.users.push(u); byName.set(k, u); r.json({ name: n, token: newTok(u) }); flush();
  });
  app.post('/api/u/code', (q, r) => { // admin bergan bir martalik kod bilan boshqa qurilmadan kirish
    if (over('c' + q.ip, 8, 600000)) return r.status(429).json({ e: 'Juda ko’p urinish, 10 daqiqadan keyin kiring' }); const h = sha(String(q.body.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '')), u = db.users.find(u => u.code && u.code.h == h && u.code.end > Date.now());
    if (!u) return r.status(400).json({ e: 'Kod noto’g’ri yoki eskirgan' }); delete u.code; r.json({ name: u.name, token: newTok(u) }); flush();
  });
  // Tanga va daraja hisobi serverda. Brauzer faqat "nima bo'ldi" ro'yxatini (ops) yuboradi, har biri bir marta hisoblanadi.
  const RATE = 8, HOLD = 6000, XR = 25, XH = 20000, view = u => ({ coins: u.coins, xp: u.xp, own: u.own, parts: u.parts });
  function start(u, b) { // eski versiyadan o'tish: tanga, bezak va mashinalar saqlanadi, boshqa brauzer yoki portdan kirilsa ham
    const i = b && typeof b == 'object' ? b : {}, old = !u.nw;
    if (!u.v) { const had = u.coins || 0; Object.assign(u, { v: 2, xp: 0, own: {}, parts: {}, ops: [], rec: {}, bk: HOLD, bt: Date.now() }); u.coins = Math.max(old ? had : 0, int(i.coins, 0, Math.max(5000, had + 2000))); if (old || i.legacy) for (const k in SHOP.cars) u.own['c_' + k] = 1; }
    else if (!old || !b) return; // eski hisobning boshqa brauzerdagi bezaklari keyin ham qo'shiladi
    if (i.own && typeof i.own == 'object') for (const k of Object.keys(i.own).slice(0, 80)) { const q = /^(\d)_(\d{1,2})$/.exec(k), c = q && SHOP.style[q[1]]; if (c && +q[2] > 0 && +q[2] <= c[0]) u.own[k] = 1; }
    u.parts.eng = Math.max(u.parts.eng || 0, int(i.up, 0, 3));
  }
  const claim = (u, id) => { const m = u.mail.find(m => m.id === id); if (!m) return; u.mail = u.mail.filter(x => x !== m); u.coins = Math.min(1e12, u.coins + (m.coins || 0)); };
  function op(u, o) {
    if (o.k == 'earn') { const c = Math.min(int(o.c, 0, 1e6), Math.floor(u.bk)); u.bk -= c; u.coins += c; const x = Math.min(int(o.x, 0, 20000), Math.floor(u.xk)); u.xk -= x; u.xp = Math.min(1e9, u.xp + x); }
    else if (o.k == 'buy') shopBuy(u, String(o.i), u.inf || u.uncle); else if (o.k == 'mail') claim(u, o.m);
  }
  app.post('/api/u/sync', (q, r) => {
    const b = q.body, u = userOf(b.token); if (!u) return r.status(401).json({ e: 'token' }); const now = Date.now(); u.seen = now; u.best = Math.max(u.best, int(b.best, 0, 1e8)); dirty = true;
    if (!Array.isArray(b.ops)) { // 1.9 versiyali ilova: eski tartib
      if (!u.v) u.coins = int(b.coins, 0, 1e12); if (Array.isArray(b.got)) for (const g of b.got.slice(0, 200)) u.v ? claim(u, g) : u.mail = u.mail.filter(m => m.id !== g); return r.json({ name: u.name, inf: u.inf, uncle: u.uncle, mail: u.mail });
    }
    start(u, b.init); const el = Math.max(0, now - u.bt) / 1000; u.bk = Math.min(HOLD, u.bk + el * RATE); u.xk = Math.min(XH, (u.xk ?? XH) + el * XR); u.bt = now; const ack = [];
    for (const o of b.ops.slice(0, 60)) { if (!o || typeof o.id != 'string' || o.id.length > 24) continue; if (!u.ops.includes(o.id)) { op(u, o); u.ops.push(o.id); } ack.push(o.id); } if (u.ops.length > 300) u.ops.splice(0, u.ops.length - 300);
    if (b.rec && typeof b.rec == 'object') for (let l = 0; l < 9; l++) { const x = b.rec[l]; if (!x) continue; const y = u.rec[l] = u.rec[l] || {}, d = int(x.d, 0, 2e6), t = Math.round(+x.t * 10) / 10; if (d > (y.d || 0)) y.d = d; if (t >= 15 && t < 1200 && (!y.t || t < y.t)) y.t = t; }
    r.json({ name: u.name, inf: u.inf, uncle: u.uncle, mail: u.mail, ack, ...view(u), club: u.club ? 1 : 0 });
  });
  app.get('/api/u/board', (q, r) => {
    const l = int(q.query.l, 0, 8), k = q.query.k == 't' ? 't' : 'd', a = db.users.filter(u => u.rec && u.rec[l] && u.rec[l][k]).sort((a, b) => (a.rec[l][k] - b.rec[l][k]) * (k == 't' ? 1 : -1)).slice(0, 20); r.json(a.map(u => ({ n: u.name, v: u.rec[l][k], l: lvlOf(u.xp || 0) })));
  });
  // --- klublar ---
  const cl = c => { const m = db.users.filter(u => u.club === c.id).sort((a, b) => (b.xp || 0) - (a.xp || 0)); return { name: c.name, n: m.length, xp: m.reduce((a, u) => a + (u.xp || 0), 0), m }; };
  app.post('/api/u/club', (q, r) => {
    const b = q.body, u = userOf(b.token); if (!u) return r.status(401).json({ e: 'Avval username tanlang' }); const mine = db.clubs.find(c => c.id === u.club), name = String(b.name || '').trim();
    if (b.a == 'new') {
      if (mine) return r.status(400).json({ e: 'Avval hozirgi klubdan chiqing' }); if (!/^[\p{L}\p{N}_ ’'-]{3,16}$/u.test(name)) return r.status(400).json({ e: 'Klub nomi 3–16 ta harf yoki raqam bo’lsin' }); if (db.clubs.some(c => c.name.toLowerCase() == name.toLowerCase())) return r.status(409).json({ e: 'Bunday klub bor' }); if (over('k' + u.id, 5, 3600000) || db.clubs.length >= 1000) return r.status(429).json({ e: 'Juda ko’p urinish, keyinroq kiring' });
      const L = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', c = { id: rid(6), name, code: Array.from({ length: 6 }, () => L[C.randomInt(L.length)]).join('') }; db.clubs.push(c); u.club = c.id; dirty = true;
    } else if (b.a == 'join') {
      if (mine) return r.status(400).json({ e: 'Avval hozirgi klubdan chiqing' }); if (over('j' + u.id, 10, 600000)) return r.status(429).json({ e: 'Juda ko’p urinish, 10 daqiqadan keyin kiring' }); const c = db.clubs.find(c => c.code === String(b.code || '').trim().toUpperCase()); if (!c) return r.status(400).json({ e: 'Klub kodi noto’g’ri' }); if (cl(c).n >= 30) return r.status(400).json({ e: 'Klub to’la (30 kishi)' }); u.club = c.id; dirty = true;
    } else if (b.a == 'leave' && mine) { delete u.club; if (!db.users.some(x => x.club === mine.id)) db.clubs = db.clubs.filter(c => c !== mine); dirty = true; }
    const c = db.clubs.find(c => c.id === u.club), x = c && cl(c); r.json({ my: x ? { name: x.name, code: c.code, xp: x.xp, m: x.m.map(u => ({ n: u.name, xp: u.xp || 0, l: lvlOf(u.xp || 0) })) } : null, top: db.clubs.map(cl).sort((a, b) => b.xp - a.xp).slice(0, 10).map(({ name, n, xp }) => ({ name, n, xp })) });
  });
  // --- admin ---
  const A = express.Router(), ses = new Map(), mine = a => /^(::1|127\.\d+\.\d+\.\d+)$/.test(a) || Object.values(nets()).flat().some(n => n.address == a),
    local = q => mine(String(q.socket.remoteAddress || '').replace(/^::ffff:/, '')) && (h => h == 'localhost' || net.isIP(h) > 0 && mine(h))(String(q.headers.host || '').replace(/:\d+$/, '').replace(/[[\]]/g, '')); // shu kompyuterning o'zi: localhost yoki o'z Wi-Fi IP manzili
  const FIX = process.env.DH_ADMIN ? JSON.parse(process.env.DH_ADMIN) : null; // ilovalarda parol doimiy (faqat xeshi)
  const adm = () => FIX || read(AF, null), sid = q => (/(?:^|; )dha=([a-f0-9]{48})/.exec(q.headers.cookie || '') || [])[1];
  const okS = q => { const s = sid(q), e = s && ses.get(sha(s)); const a = e && adm(); return !!a && e.end > Date.now() && e.s === a.s; }, open = r => { const s = rid(24); ses.set(sha(s), { end: Date.now() + 12 * 3600000, s: adm().s }); // parol almashsa eski kirishlar bekor bo'ladi
    r.cookie('dha', s, { httpOnly: true, sameSite: 'strict', path: '/api/admin', maxAge: 12 * 3600000 }).json({ ok: 1 }); };
  A.use((q, r, next) => { r.set('Cache-Control', 'no-store'); const o = q.headers.origin; if (q.method != 'GET' && (!q.is('json') || o && o.replace(/^https?:\/\//, '') != q.headers.host)) return r.sendStatus(403); next(); }, json);
  A.get('/state', (q, r) => r.json({ setup: !adm(), fixed: !!FIX, local: local(q), in: okS(q) }));
  A.post('/setup', (q, r) => { if (adm()) return r.status(409).json({ e: 'Parol allaqachon qo’yilgan' }); if (!local(q)) return r.status(403).json({ e: 'Parolni faqat server turgan qurilmada, localhost orqali qo’yish mumkin' }); const p = String(q.body.pass || ''); if (!passOk(p)) return r.status(400).json({ e: PASS_E }); setPass(p); open(r); });
  A.post('/login', (q, r) => { const a = adm(); if (!a) return r.status(409).json({ e: 'Avval parol qo’ying' }); if (over('a' + q.ip, 6, 300000)) return r.status(429).json({ e: 'Juda ko’p xato urinish. 5 daqiqa kuting' }); const h = Buffer.from(hash(String(q.body.pass || '').slice(0, 200), a.s)); if (!C.timingSafeEqual(h, Buffer.from(a.h))) return r.status(401).json({ e: 'Parol noto’g’ri' }); hits.delete('a' + q.ip); open(r); });
  A.use((q, r, next) => okS(q) ? next() : r.status(401).json({ e: 'Qayta kiring' }));
  A.post('/logout', (q, r) => { ses.delete(sha(sid(q))); r.json({ ok: 1 }); });
  A.post('/pass', (q, r) => { if (FIX) return r.status(403).json({ e: 'Bu ilovada admin parol doimiy, almashtirib bo’lmaydi' }); const a = adm(), p = String(q.body.pass || ''); if (over('a' + q.ip, 6, 300000)) return r.status(429).json({ e: 'Juda ko’p xato urinish. 5 daqiqa kuting' }); if (!C.timingSafeEqual(Buffer.from(hash(String(q.body.old || '').slice(0, 200), a.s)), Buffer.from(a.h))) return r.status(400).json({ e: 'Hozirgi parol noto’g’ri' }); if (!passOk(p)) return r.status(400).json({ e: PASS_E }); hits.delete('a' + q.ip); setPass(p); open(r); });
  A.get('/users', (q, r) => { const on = online(); r.json(db.users.map(u => ({ id: u.id, name: u.name, made: u.made, seen: u.seen, coins: u.coins, best: u.best, inf: u.inf, uncle: u.uncle, mail: u.mail.length, room: on.get(u.id) || '', on: on.has(u.id) || Date.now() - u.seen < 40000 }))); });
  const find = q => db.users.find(u => u.id === q.body.id);
  A.post('/flag', (q, r) => { const u = find(q), k = q.body.k; if (!u || !['inf', 'uncle'].includes(k)) return r.status(400).json({ e: 'Topilmadi' }); u[k] = !!q.body.v; dirty = true; flush(); r.json({ ok: 1 }); });
  A.post('/code', (q, r) => { const u = find(q); if (!u) return r.status(400).json({ e: 'Topilmadi' }); const L = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', c = Array.from({ length: 8 }, () => L[C.randomInt(L.length)]).join(''); u.code = { h: sha(c), end: Date.now() + 86400000 }; dirty = true; r.json({ code: c }); });
  A.post('/mail', (q, r) => {
    const b = q.body, to = b.id == '*' ? db.users : [find(q)].filter(Boolean), text = String(b.text || '').trim().slice(0, 300), uncle = b.cur == 'uncle', coins = uncle ? 0 : int(b.coins, 0, 1e9);
    if (!to.length) return r.status(400).json({ e: 'O’yinchi topilmadi' }); if (!text && !coins && !uncle) return r.status(400).json({ e: 'Xabar yoki tanga miqdorini yozing' });
    for (const u of to) { if (uncle) u.uncle = true; u.mail.push({ id: rid(8), text, coins, uncle, t: Date.now() }); if (u.mail.length > 100) u.mail.shift(); } dirty = true; flush(); r.json({ n: to.length });
  });
  app.use('/api/admin', A);
  app.use('/admin', (q, r, next) => { r.set({ 'Content-Security-Policy': "default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; form-action 'none'; frame-ancestors 'none'; base-uri 'none'", 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-cache' }); next(); }, express.static(path.join(__dirname, 'admin')));
  app.use('/api', (e, q, r, next) => r.status(400).json({ e: 'So’rov noto’g’ri' }));
}
module.exports = { routes, userOf, taken, flush, id: () => db.id };
