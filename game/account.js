// Username (bir marta tanlanadi, o'zgarmaydi), pochta va cheksiz pul. Hisob serverda, nusxasi shu qurilmada.
let srvId = '', mails = [], syncing = false;
const saveAcct = () => { try { localStorage.setItem('acct', JSON.stringify(acct)); } catch (e) {} };
function acctTok() { return acct.tok && acct.tok[srvId] || ''; }
const apiBase = () => APP ? ($('ip').value.trim() ? 'http://' + $('ip').value.trim() : null) : location.protocol.startsWith('http') && !window.claude ? '' : null;
async function api(p, body) {
  const b = apiBase(); if (b == null) return { s: 0, j: {} }; const c = new AbortController(), t = setTimeout(() => c.abort(), 4000);
  try { const r = await fetch(b + '/api/u/' + p, body ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal: c.signal } : { signal: c.signal }); return { s: r.status, j: await r.json().catch(() => ({})) }; } catch (e) { return { s: 0, j: {} }; } finally { clearTimeout(t); }
}
async function hello() { const r = await api('hello'); srvId = r.s == 200 && typeof r.j.id == 'string' ? r.j.id : ''; return srvId; }
const putTok = j => { acct.name = j.name; (acct.tok = acct.tok || {})[srvId] = j.token; saveAcct(); };
function showName() { $('nick').value = acct.name || ''; drawHome(true); }

// --- birinchi kirish ---
const un = document.createElement('div'); un.id = 'un'; un.className = 'dlg'; un.hidden = true;
un.innerHTML = '<form><h2>USERNAME TANLANG</h2><p>Username bir marta tanlanadi, keyin o’zgarmaydi. Boshqa o’yinchida bo’lgan username olinmaydi.</p><label for="unn">Username</label><input type="text" id="unn" maxlength="14" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="masalan drift_king"><p class="er" role="alert"></p><button class="go">DAVOM ETISH</button><button type="button" class="lk">Menda kirish kodi bor</button></form>'; document.body.appendChild(un);
let byCode = false; const unE = t => { un.querySelector('.er').textContent = t || ''; };
un.querySelector('.lk').onclick = () => { byCode = !byCode; unE(); un.querySelector('label').textContent = byCode ? 'Admin bergan kod' : 'Username'; $('unn').value = ''; $('unn').placeholder = byCode ? '8 ta belgi' : 'masalan drift_king'; un.querySelector('.lk').textContent = byCode ? 'Yangi username tanlash' : 'Menda kirish kodi bor'; $('unn').focus(); };
un.addEventListener('keydown', e => e.stopPropagation());
un.querySelector('form').onsubmit = async e => {
  e.preventDefault(); const n = $('unn').value.trim(), b = un.querySelector('.go'); if (b.disabled) return; unE();
  if (!byCode && !/^[A-Za-z0-9_]{3,14}$/.test(n)) return unE('3–14 ta lotin harfi, raqam yoki _ yozing'); b.disabled = true;
  try {
    if (await hello()) { const r = await api(byCode ? 'code' : 'register', byCode ? { code: n } : { name: n }); if (r.s != 200) return unE(r.j.e || 'Server javob bermadi, qayta urinib ko’ring'); putTok(r.j); }
    else if (byCode) return unE('Kod uchun serverga ulanish kerak'); else if (APP || apiBase() == null) { acct.name = n; saveAcct(); } // APK, serversiz: server topilganda ro'yxatdan o'tadi
    else return unE('Server javob bermadi. npm start ni qayta ishga tushiring.');
    un.hidden = true; showName(); sync();
  } finally { b.disabled = false; }
};

// --- server bilan moslash ---
window.sync = async function sync() {
  if (syncing || !acct.name) return; syncing = true;
  try {
    if (!await hello()) return;
    if (!acctTok()) { const r = await api('register', { name: acct.name }); if (r.s == 200) putTok(r.j); else { $('ns').textContent = r.s == 409 ? '“' + acct.name + '” bu serverda band. Admindan kirish kodini so’rang.' : ''; if (r.s == 409 && !acct.pend) { acct.pend = 1; saveAcct(); $('unn').value = ''; un.hidden = $('st').hidden; if (!byCode) un.querySelector('.lk').click(); unE('“' + acct.name + '” bu serverda band. Admindan kirish kodini oling yoki boshqa username tanlang.'); } return; } }
    const r = await api('sync', (ecoServer(srvId), { token: acctTok(), best, coins, ops: ecoSend(), init: eco.init, rec: prog.rec })); if (r.s == 401) { delete acct.tok[srvId]; saveAcct(); return; } if (r.s != 200 || !Array.isArray(r.j.mail)) return;
    delete acct.pend; const ch = acct.inf !== r.j.inf || acct.uncle !== r.j.uncle; Object.assign(acct, { inf: !!r.j.inf, uncle: !!r.j.uncle }); saveAcct();
    // server olib tashlagan xatlar endi ro'yxatda kerak emas
    const ids = new Set(r.j.mail.map(m => m.id)); gotMail = gotMail.filter(i => ids.has(i)); keep(); ecoGot(r.j); mails = r.j.mail.filter(m => !gotMail.includes(m.id)); mailUI(); if (ch) { buyLabel(); garUI(); drawHome(true); }
  } finally { syncing = false; }
}
// --- pochta ---
const ml = document.createElement('div'); ml.id = 'ml'; ml.className = 'dlg'; ml.hidden = true; ml.innerHTML = '<div><h2>POCHTA</h2><div id="mll"></div><button class="go">YOPISH</button></div>'; document.body.appendChild(ml);
ml.querySelector('.go').onclick = () => { ml.hidden = true; }; // ADMIN tugmasi faqat ilovalarda: panel ilovadagi (telefonda: ulangan kompyuterdagi) serverniki, parol so'raydi
$('ad').hidden = !(APP || /Electron\//.test(navigator.userAgent)); $('hd').classList.toggle('adm', !$('ad').hidden);
$('ad').onclick = () => { $('ad').blur(); const b = apiBase(); if (b == null) return pop('Admin panel kompyuterda ishlaydi. Avval Do’stlar bo’limida server manzilini yozing.', () => {}); window.open(b + '/admin/', 'admin'); };
$('mb').onclick = () => { $('mb').blur(); ml.hidden = false; mailUI(); sync(); };
addEventListener('keydown', e => { if (!un.hidden) { e.stopImmediatePropagation(); return; } if (!ml.hidden) { e.stopImmediatePropagation(); if (e.key == 'Escape') ml.hidden = true; } }, true);
function mailUI() {
  $('mbn').hidden = !mails.length; $('mbn').textContent = mails.length; if (ml.hidden) return; const box = $('mll'); box.textContent = ''; if (!mails.length) { box.appendChild(el2('p', '', 'Yangi xat yo’q.')); return; }
  for (const m of mails) { const r = el2('div', 'mi2'), t = el2('div'); if (m.uncle) t.appendChild(el2('b', '', 'Tog’am uchun free: pul cheksiz')); else if (m.coins) t.appendChild(el2('b', '', '+' + (+m.coins).toLocaleString('ru') + ' tanga')); if (m.text) t.appendChild(el2('p', '', m.text)); const b = el2('button', '', m.coins || m.uncle ? 'OLISH' : 'O’QIDIM');
    // tanga va xat raqami bitta yozuvda saqlanadi: aloqa uzilsa ham ikki marta tushmaydi
    b.onclick = () => { if (gotMail.includes(m.id)) return; gotMail.push(m.id); ecoOp({ k: 'mail', m: m.id, c: Math.max(0, +m.coins || 0) }); keep(); mails = mails.filter(x => x != m); mailUI(); buyLabel(); garUI(); drawHome(true); sync(); }; r.append(t, b); box.appendChild(r); }
}
showName(); if (!acct.name) { try { $('unn').value = (localStorage.getItem('nick') || '').replace(/[^A-Za-z0-9_]/g, ''); } catch (e) {} un.hidden = false; } else sync();
setInterval(() => { if (!document.hidden) sync(); }, 12000);
