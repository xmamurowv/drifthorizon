// Data Out: mashina ma'lumotini UDP orqali boshqa dasturga uzatadi (Forza Horizon "Car Dash" formati, 324 bayt, little-endian).
// O'yin faqat sonlar yuboradi, paketni server o'zi yig'adi: begona sayt yoki o'yinchi istalgan manzilga istalgan narsa jo'nata olmaydi.
const dgram = require('dgram'), net = require('net');
const SIZE = 324, APP = 'https://appassets.androidplatform.net';
const plain = a => String(a || '').replace(/^::ffff:/, ''), loop = a => a == '::1' || /^127\./.test(a);
const local = a => net.isIPv4(a) && !/\.255$/.test(a) && /^(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(a);
// maydonlar tartibi game/telem.js bilan bir xil: [joyi, turi]
const F = [];
const add = (at, n, t) => { for (let i = 0; i < n; i++) F.push([at + i * (t == 'u8' || t == 's8' ? 1 : t == 'u16' ? 2 : 4), t]); };
add(0, 1, 's32'); add(4, 1, 'u32'); add(8, 27, 'f'); add(116, 4, 's32'); add(132, 20, 'f'); add(212, 5, 's32'); // "sled" qismi, 0-231
add(244, 17, 'f'); add(312, 1, 'u16'); add(314, 6, 'u8'); add(320, 3, 's8'); // "dash" qismi
const LIM = { s32: [-2147483648, 2147483647], u32: [0, 4294967295], u16: [0, 65535], u8: [0, 255], s8: [-128, 127] };
const PUT = { s32: 'writeInt32LE', u32: 'writeUInt32LE', u16: 'writeUInt16LE', u8: 'writeUInt8', s8: 'writeInt8', f: 'writeFloatLE' };
function packet(v) {
  const b = Buffer.alloc(SIZE);
  F.forEach(([at, t], i) => { let x = Number.isFinite(v[i]) ? v[i] : 0; if (t != 'f') x = Math.max(LIM[t][0], Math.min(LIM[t][1], Math.round(x))); else if (Math.abs(x) > 1e9) x = 0; b[PUT[t]](x, at); }); return b;
}
const okOrigin = q => { const o = q.headers.origin; if (!o || o == APP || o == 'dh://appassets.androidplatform.net') return true; try { const u = new URL(o); return u.host == q.headers.host && (u.hostname == 'localhost' || net.isIP(u.hostname.replace(/[[\]]/g, '')) > 0); } catch { return false; } };
let sock = null;
// xabar: {tel:{ip,port}} sozlash, {tel:0} to'xtatish, {tel:[sonlar]} ma'lumot
function message(ws, req, t, reply) {
  if (Array.isArray(t)) { const o = ws.tel, now = Date.now(); if (!o || t.length != F.length) return; if (now - o.t >= 1000) { o.t = now; o.n = 0; } if (++o.n > 130) return; sock.send(packet(t), o.port, o.ip, () => {}); return; }
  ws.tel = null; if (!t || typeof t != 'object') return;
  const me = plain(req.socket.remoteAddress), port = t.port, want = String(t.ip || ''); let ip = want;
  if (!okOrigin(req)) return reply({ tel: 0, e: 'Ruxsat yo’q' });
  if (!Number.isInteger(port) || port < 1024 || port > 65535) return reply({ tel: 0, e: 'Port 1024–65535 bo’lsin' });
  if (!local(want)) return reply({ tel: 0, e: 'Faqat Wi-Fi ichidagi IP yoziladi' });
  if (!loop(me)) { if (want != me && !loop(want)) return reply({ tel: 0, e: 'Faqat o’z qurilmangizga yuboriladi' }); if (!net.isIPv4(me)) return reply({ tel: 0, e: 'IPv4 kerak' }); ip = me; }
  if (!sock) { sock = dgram.createSocket('udp4'); sock.on('error', () => {}); sock.unref(); }
  ws.tel = { ip, port, t: 0, n: 0 }; reply({ tel: 1, to: ip + ':' + port });
}
module.exports = { message, packet, SIZE, FIELDS: F };
