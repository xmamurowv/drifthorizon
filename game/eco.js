// Tanga, daraja va xaridlar. Har bir hodisa navbatga (ops) yoziladi va serverga yuboriladi; internet bo'lmasa ham o'yin davom etadi.
const ecoNew = () => ({ sv: { coins: 0, xp: 0, own: {}, parts: {} }, ops: [], init: null });
let ecoAll = null, xp = 0; try { ecoAll = JSON.parse(localStorage.getItem('eco')); } catch (e) {}
if (!ecoAll || !ecoAll.s || !ecoAll.s[ecoAll.cur]) { // birinchi marta: eski tanga, bezak va mashinalar o'tkaziladi
  let old = false; try { old = !!(localStorage.getItem('career') || localStorage.getItem('best') || localStorage.getItem('acct')); } catch (e) {}
  const e = ecoNew(); e.sv.coins = coins; e.sv.own = { ...gar.own }; e.sv.parts = up ? { eng: up } : {}; if (old) for (const k in SHOP.cars) e.sv.own['c_' + k] = 1;
  e.init = { coins, own: gar.own, up, legacy: old }; ecoAll = { cur: '-', s: { '-': e } };
}
let eco = ecoAll.s[ecoAll.cur];
const ecoSave = () => { try { localStorage.setItem('eco', JSON.stringify(ecoAll)); } catch (e) {} };
const level = () => lvlOf(xp), part = k => (ecoNow.parts[k] || 0), carOpen = k => !SHOP.cars[k] || !!ecoNow.own['c_' + k] || rich() || level() >= SHOP.cars[k][0];
let ecoNow = eco.sv;
function ecoCalc() {
  const s = ecoNow = { coins: eco.sv.coins, xp: eco.sv.xp, own: { ...eco.sv.own }, parts: { ...eco.sv.parts } };
  for (const o of eco.ops) if (o.k == 'earn') { s.coins += o.c; s.xp += o.x; } else if (o.k == 'buy') shopBuy(s, o.i, rich()); else if (o.k == 'mail') s.coins += o.c;
  const l0 = lvlOf(xp), first = !ecoCalc.on; coins = s.coins; xp = s.xp; up = s.parts.eng || 0; gar.own = s.own; ecoCalc.on = 1;
  if (!first && lvlOf(xp) > l0) { const c = CARS.find(c => SHOP.cars[c[0]] && SHOP.cars[c[0]][0] == level()); say(level() + '-DARAJA!' + (c ? ' Yangi mashina ochildi: ' + c[1] : ''), 4, 4); }
}
const ecoId = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-6);
function ecoOp(o) { eco.ops.push({ id: ecoId(), ...o }); ecoSave(); ecoCalc(); }
// yuborilmagan oxirgi yozuvga qo'shiladi, shunda uzoq vaqt aloqasiz o'ynalsa ham navbat o'smaydi
function earn(c, x = 0) { c = Math.max(0, Math.round(c)); x = Math.max(0, Math.round(x)); if (!c && !x) return; const l = eco.ops[eco.ops.length - 1]; if (l && l.k == 'earn' && !l.f && l.c + c < 5000 && l.x + x < 15000) { l.c += c; l.x += x; ecoSave(); ecoCalc(); } else ecoOp({ k: 'earn', c, x }); }
function ecoBuy(id) { const p = shopPrice(ecoNow, id); if (p < 0 || !rich() && coins < p) return false; ecoOp({ k: 'buy', i: id }); if (window.sync) sync(); return true; }
// serverdan javob: tasdiqlangan yozuvlar olib tashlanadi, qolganlari ustiga qayta hisoblanadi
function ecoServer(id) { if (ecoAll.cur == id) return; const old = eco; if (ecoAll.s[id]) eco = ecoAll.s[id]; else if (ecoAll.cur == '-') { ecoAll.s[id] = eco; delete ecoAll.s['-']; } else { eco = ecoAll.s[id] = ecoNew(); eco.init = { coins: ecoNow.coins, own: old.sv.own, up, legacy: Object.keys(SHOP.cars).every(k => old.sv.own['c_' + k]) }; eco.sv = { ...old.sv, xp: 0 }; } ecoAll.cur = id; ecoCalc(); ecoSave(); }
function ecoSend() { const l = eco.ops.slice(0, 60); l.forEach(o => { o.f = 1; }); ecoSave(); return l.map(({ f, ...o }) => o); }
function ecoGot(j) { if (!Array.isArray(j.ack)) return; const a = new Set(j.ack); eco.ops = eco.ops.filter(o => !a.has(o.id)); eco.sv = { coins: +j.coins || 0, xp: +j.xp || 0, own: j.own || {}, parts: j.parts || {} }; eco.init = null; ecoCalc(); ecoSave(); if (!carOpen(cid) && !$('st').hidden) setCar('bomex'); }
ecoCalc(); ecoSave();

// tyuning va shina mashinaga qanday ta'sir qiladi
const wetNow = () => $('rain').checked || !!LV[lvl].sn;
function carSpec() {
  const S = SPEC[cid], y = styleOf(cid)[6], w = wetNow();
  return { ...S, p: S.p * (1 + up * .06 + part('turbo') * .045) * (1 - .4 * dmg), m: S.m * (1 - part('body') * .03), g: S.g * (1 + part('tire') * .015) * (y == 2 ? (w ? 1.2 : .95) : y == 3 ? (w ? .82 : 1.06) : 1), gr: y == 1 ? .92 : 1, b: 1 + part('brake') * .12 };
}
