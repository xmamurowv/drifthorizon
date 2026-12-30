// Wi-Fi multiplayer: WebSocket xona va /lan ro'yxati
function wsRoom(url) {
  return { join: name => new Promise((ok, no) => {
    const ws = new WebSocket(url), P = new Map(); let rc = () => {}, xc = () => {}, cb = () => {}, down = () => {}, mine = false, ready = false;
    const fire = left => cb({ peers: [...P.values()], left }), timer = setTimeout(() => { mine = true; ws.close(); no(Error('vaqt tugadi')); }, 5000);
    ws.onopen = () => ws.send(JSON.stringify({ join: name, tok: acctTok() }));
    ws.onclose = e => { clearTimeout(timer); if (!ready) no(Error(e.code == 4001 ? 'Xona to’la (8 kishi)' : 'ws')); else if (!mine) down(); };
    ws.onmessage = e => {
      let m; try { m = JSON.parse(e.data); } catch (x) { return; } if (!m) return;
      if (m.joined) { if (ready) return; ready = true; clearTimeout(timer); ok({ id: m.id, onX: f => { xc = f; }, level: Number.isInteger(m.l) && LV[m.l] ? m.l : null, raw: o => { if (ws.readyState == 1) ws.send(JSON.stringify(o)); }, onRace: f => { rc = f; }, presence: async p => { if (ws.readyState == 1 && ws.bufferedAmount < 65536) ws.send(JSON.stringify({ p })); }, onPeers: (f, d) => { cb = f; down = d || down; fire([]); }, leave: async () => { mine = true; ws.close(); }, peers: () => [...P.values()] }); }
      else if (m.race) rc(m); else if (m.x) xc(m.x);
      else if (m.left) { P.delete(m.id); fire([{ peer: m.id }]); }
      else if (m.id && m.p && typeof m.p == 'object') { P.set(m.id, { peer: m.id, presence: m.p }); fire([]); }
    };
  }) };
}
const wsUrl = ip => ip.includes('://') ? ip.replace(/^http/, 'ws') : (location.protocol == 'https:' && ip == location.host ? 'wss://' : 'ws://') + ip;

// APK: o'yin fayllari ilova ichida, shuning uchun do'stlar serveri alohida topiladi yoki yoziladi
const APP = location.host == 'appassets.androidplatform.net';
function appPause(p) { clearKeys(); const a = snd.ac; if (a) (p ? a.suspend() : a.resume()).catch(() => {}); if (mus.el && mus.on) { if (p) mus.el.pause(); else if (mus.el.src) mus.el.play().catch(() => {}); } }
function appBack() { if (!$('p').hidden) { closeSet(); return 1; } if ($('st').hidden) { $('bp').click(); return 1; } if (gtab) { homeTab(0); return 1; } return 0; }

// Ochiq xonalar: o'z serverimiz va Wi-Fi dagi boshqa serverlar
let lanSeen = '';
async function lanTick() {
  if (window.claude || !APP && !location.protocol.startsWith('http')) return;
  if (!$('st').hidden && !document.hidden) {
    let list = null; try { const r = await fetch('lan' + (APP ? '?h=' + encodeURIComponent($('ip').value.trim()) : ''), { cache: 'no-store' }); if (r.ok) list = await r.json(); if (APP) { const s = (r.headers.get('X-Servers') || '').split(',')[0]; if (s && !$('ip').value && document.activeElement != $('ip')) $('ip').value = s; } } catch (e) {}
    const key = JSON.stringify(list);
    if (key != lanSeen) {
      lanSeen = key; const box = $('rooms');
      if (!Array.isArray(list)) box.textContent = 'Server javob bermadi. Terminalda npm start ishlab turibdimi?';
      else {
        box.textContent = list.length ? '' : 'Hozircha yo’q. "Xona yaratish" ni bosing.';
        for (const x of list) {
          const id = clean(x.id), l = LV[x.l] ? x.l : 0; if (!id) continue;
          const b = document.createElement('button'); b.className = 'b'; b.textContent = nm(x.who) + ' · ' + LV[l].n + ' · ' + (+x.n || 1) + ' kishi · ID ' + id;
          b.onclick = () => { $('rid').value = id; $('ip').value = x.host ? String(x.host) : location.host; $('go').click(); }; box.appendChild(b);
        }
      }
    }
  }
  setTimeout(lanTick, 2000);
}
