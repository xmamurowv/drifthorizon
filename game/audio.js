// Ovoz: har mashinaning motori silindrlar portlash tartibidan hisoblab chiqariladi. Daraja bo'yicha alohida: motor, shina, tormoz, tezlik.
const snd = { ac: null }, vol = k => cfg[k] == null ? 1 : cfg[k];
// n: silindr, b: portlash kuchi naqshi, f: egzoz ohangi, r: qizil chiziq, t: turbo, w: baritonlik, pop: gaz qo'yilganda portlash, g: umumiy kuch
const ENG = {
  bomex: { n: 6, b: [1, .82, .94], f: 118, r: 7400, t: 1, pop: .5, g: 1 }, gr: { n: 6, b: [1, .9, .96], f: 132, r: 7300, t: .8, pop: .4, g: .95 }, targa: { n: 6, b: [1, .72, .9, .8], f: 104, r: 7000, t: .6, pop: .25, g: .95 },
  evo: { n: 4, b: [1, .74, .92, .7], f: 138, r: 7800, t: 1, pop: 1, g: 1 }, s14: { n: 4, b: [1, .8, .9, .86], f: 152, r: 7600, t: .85, pop: .6, g: .95 }, gtr: { n: 6, b: [1, .88, .8], f: 146, r: 8600, t: .9, pop: .6, g: 1 },
  amg: { n: 8, b: [1, .42, .5, 1, .46, 1, .9, .4], f: 82, r: 7200, t: 0, pop: .9, g: 1.1 }, lambo: { n: 12, b: [1, .92, .97], f: 172, r: 8800, t: 0, pop: .7, g: 1 }, m4: { n: 6, b: [1, .7, .95, .76], f: 112, r: 7800, t: .7, pop: .8, g: 1 },
  porsche: { n: 6, b: [1, .6], f: 158, r: 9300, t: 0, pop: .5, g: 1 }, race01: { n: 8, b: [1, .9], f: 186, r: 9600, t: 0, pop: .8, g: 1.05 } };
const REFS = [1500, 3300, 6200];
function engBuf(a, e, ref, load) { // bitta halqa: 10 ta to'liq sikl, uchma-uch ulanadi
  const sr = a.sampleRate, cyc = 10, N = Math.round(cyc * 120 / ref * sr), B = a.createBuffer(1, N, sr), d = B.getChannelData(0), F = cyc * e.n, md = [[e.f, .022, 1], [e.f * 2.1, .012, .62], [e.f * 3.7, .007, .3 + .35 * load], [e.f * 7.3, .0035, .1 + .38 * load], [e.f * 13, .0016, .02 + .22 * load]];
  let s = 77; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, L = Math.min(N, Math.floor(sr * .085)), P = [0, 1, 2].map(() => { const p = new Float32Array(L); for (const [f, tau, g] of md) for (let i = 0, M = Math.min(L, tau * 7 * sr); i < M; i++) { const t = i / sr; p[i] += g * Math.exp(-t / tau) * Math.sin(6.2832 * f * t); } for (let i = 0, M = Math.min(L, sr * .016); i < M; i++) p[i] += (R() - .5) * (.12 + .5 * load) * Math.exp(-i / sr / .0028); return p; });
  for (let k = 0; k < F; k++) { const t0 = Math.floor((k + (R() - .5) * .05) / F * N), A = e.b[k % e.b.length] * (.9 + R() * .2), p = P[k % 3]; for (let i = 0; i < L; i++) d[(t0 + i + N) % N] += p[i] * A; }
  let m = 0, q = 0; for (let i = 0; i < N; i++) m += d[i]; m /= N; for (let i = 0; i < N; i++) { d[i] = Math.tanh((d[i] - m) * (1 + load * .8)); q += d[i] * d[i]; } q = .3 / Math.sqrt(q / N); for (let i = 0; i < N; i++) d[i] *= q; return B;
}
const engs = {};
function acx() { if (!snd.ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; snd.ac = new A(); } return snd.ac; }
function soundOn() {
  if (window.musicStart) musicStart(); if (!$('snd').checked) return; const a = acx(); if (!a) return;
  if (!snd.out) {
    const G = (v, to) => { const g = a.createGain(); g.gain.value = v; g.connect(to); return g; }, F = (type, f, q, to) => { const b = a.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.connect(to); return b; };
    const comp = a.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5; comp.connect(a.destination); snd.out = G(0, comp);
    const nb = snd.nb = a.createBuffer(1, a.sampleRate * 2, a.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const noise = to => { const s = a.createBufferSource(); s.buffer = nb; s.loop = true; s.connect(to); s.start(0, Math.random()); };
    snd.bus = { eng: G(1, snd.out), tire: G(1, snd.out), brk: G(1, snd.out), wind: G(1, snd.out) };
    snd.cut = G(1, snd.bus.eng); snd.lp = F('lowpass', 900, .7, snd.cut);
    snd.tb = G(0, snd.bus.eng); snd.tf = F('bandpass', 5000, 14, snd.tb); noise(snd.tf); snd.tw = a.createOscillator(); snd.twg = G(0, snd.bus.eng); snd.tw.connect(snd.twg); snd.tw.start();
    // tezlik: shamol va g'ildirak shovqini; yo'l chetida shag'al
    snd.air = G(0, snd.bus.wind); snd.af = F('bandpass', 500, .5, snd.air); noise(snd.af); snd.roll = G(0, snd.bus.wind); noise(F('lowpass', 170, .6, snd.roll)); snd.grav = G(0, snd.bus.wind); noise(F('bandpass', 520, .7, snd.grav)); snd.rn = G(0, snd.bus.wind); noise(F('highpass', 3800, .4, snd.rn));
    // shina: yengil g'ichirlash -> to'liq sirpanish -> guvillash
    snd.sq = G(0, snd.bus.tire); snd.s1 = F('bandpass', 1150, 13, snd.sq); snd.s2 = F('bandpass', 1720, 17, snd.sq); snd.s3 = F('bandpass', 2550, 20, G(.5, snd.sq)); [snd.s1, snd.s2, snd.s3].forEach(noise); snd.scr = G(0, snd.bus.tire); noise(F('bandpass', 640, 1, snd.scr));
    snd.ns = G(0, snd.bus.eng); noise(F('bandpass', 2300, .8, snd.ns)); noise(F('lowpass', 260, .8, snd.ns));
    snd.hb = G(0, snd.bus.brk); noise(F('bandpass', 780, 6, snd.hb)); snd.bk = G(0, snd.bus.brk); noise(F('bandpass', 3100, 5, snd.bk)); snd.bs = G(0, snd.bus.brk); const o = a.createOscillator(); o.type = 'triangle'; o.frequency.value = 2350; o.connect(snd.bs); o.start(); snd.bo = o;
  }
  a.resume();
}
function setEngine(k) {
  const a = snd.ac, e = ENG[k] || ENG.bomex; if (snd.lay) { const old = snd.lay; old.forEach(l => l.g.gain.setTargetAtTime(0, a.currentTime, .05)); setTimeout(() => old.forEach(l => { l.s.stop(); l.g.disconnect(); }), 400); }
  const bufs = engs[k] || (engs[k] = REFS.flatMap(r => [0, 1].map(l => engBuf(a, e, r, l)))); snd.k = k; snd.e = e;
  snd.lay = bufs.map((b, i) => { const s = a.createBufferSource(), g = a.createGain(); g.gain.value = 0; s.buffer = b; s.loop = true; s.connect(g); g.connect(snd.lp); s.start(); return { s, g, ref: REFS[i >> 1], i: i >> 1, load: i & 1 }; });
}
function burst(bus, type, f0, f1, q, v, len, at = 0) { const a = snd.ac, t = a.currentTime + at, s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = snd.nb; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(.001, t + len); s.connect(f); f.connect(g); g.connect(bus); s.start(t, Math.random(), len + .05); }
const au = { g: 0, gear: 1, hb: 0, boost: 0, rpm: 900, pop: 0 };
function audioTick(gas, slip, sp, live) {
  if (!snd.out) return; const t = snd.ac.currentTime, to = (p, v, k = .05) => p.setTargetAtTime(v, t, k), B = snd.bus;
  to(snd.out.gain, live && $('snd').checked ? .85 * cfg.vol : 0, .08); if (!live) return; if (snd.k != cid) setEngine(cid);
  to(B.eng.gain, vol('veng')); to(B.tire.gain, vol('vtire')); to(B.brk.gain, vol('vbrk')); to(B.wind.gain, vol('vwind'));
  const e = snd.e, i = pad(), hand = i.hand && !race.lock, off = !onRoad(pos.x, pos.z) && !sus.air, r = Math.max(.12, Math.min(1.03, Math.max(rpm, sp < 4 ? gas * .55 : 0, sus.air ? gas : 0)));
  // motor
  const want = e.r * (r + (rpm > .97 && gas ? (Math.random() - .5) * .05 : 0)); au.rpm += (want - au.rpm) * .35; const R = Math.max(850, au.rpm), x = Math.log(R / REFS[0]) / Math.log(REFS[2] / REFS[0]) * 2, ld = Math.max(.12, gas);
  for (const l of snd.lay) { l.s.playbackRate.setTargetAtTime(R / l.ref, t, .03); const w = Math.max(0, 1 - Math.abs(Math.max(0, Math.min(2, x)) - l.i)); to(l.g.gain, Math.sqrt(w) * (l.load ? ld : 1 - ld * .75) * e.g * (.5 + .3 * r), .04); }
  to(snd.lp.frequency, 700 + R * (.35 + gas * 1.25), .05);
  au.boost += ((gas * Math.max(0, (r - .3) / .7)) - au.boost) * (gas ? .035 : .2); to(snd.tf.frequency, 2600 + au.boost * 5200); to(snd.tb.gain, e.t * au.boost * .16); to(snd.tw.frequency, 3400 + au.boost * 6800); to(snd.twg.gain, e.t * au.boost * .010);
  if (e.t && au.g > .5 && gas < .2 && au.boost > .35) { burst(B.eng, 'bandpass', 3600, 900, 1.1, .32 * e.t * au.boost, .34); if (e.t > .8) for (let q = 1; q < 5; q++) burst(B.eng, 'bandpass', 2300 - q * 240, 1100, 3, .14 * au.boost, .06, .05 + q * .055); au.boost *= .2; }
  if (gas < .15 && r > .52 && t > au.pop && Math.random() < e.pop * .14) { au.pop = t + .07; burst(B.eng, 'lowpass', 1500, 160, .8, .3 + Math.random() * .45 * e.pop, .1); }
  if (gear != au.gear) { if (sp > 3) { snd.cut.gain.setValueAtTime(.25, t); snd.cut.gain.setTargetAtTime(1, t + .06, .05); burst(B.eng, 'lowpass', 420, 90, 1, .4, .09); if (gear > au.gear && e.pop > .5 && r > .4) burst(B.eng, 'lowpass', 1900, 180, .8, .5 * e.pop, .12, .03); } au.gear = gear; } au.g = gas;
  // shina
  const w = $('rain').checked ? .35 : 1, s = sp > 4 && !sink && !sus.air ? Math.max(0, Math.min(1, (slip - .1) / .55)) * Math.min(1, sp / 13) : 0, rd = off ? 0 : w, wob = 1 + .05 * Math.sin(t * 31) + .04 * Math.sin(t * 47);
  to(snd.sq.gain, rd * (s < .3 ? s * 1.6 : .48 + s * .6), .05); to(snd.s1.frequency, (920 + sp * 9 + slip * 230) * wob); to(snd.s2.frequency, (1450 + sp * 11 + slip * 330) * wob); to(snd.s3.frequency, 2250 + sp * 15); to(snd.scr.gain, rd * s * s * .9, .06);
  to(snd.ns.gain, nosOn ? .42 : 0, nosOn ? .05 : .12); if (nosOn && !au.ns) burst(B.eng, 'bandpass', 900, 4200, 1.2, .5, .3); au.ns = nosOn;
  // tormozlar
  const br = i.brake && sp > 2 && vel.x * Math.sin(hd) + vel.z * Math.cos(hd) > 1 ? +i.brake : 0; if (hand && !au.hb) for (let q = 0; q < 4; q++) burst(B.brk, 'bandpass', 2600, 1700, 5, .5, .025, q * .032); if (!hand && au.hb) burst(B.brk, 'bandpass', 1200, 500, 2, .35, .05); au.hb = hand;
  to(snd.hb.gain, hand && sp > 4 && !off ? Math.min(1, sp / 15) * 1.3 * w : 0, .03); to(snd.bk.gain, br * Math.min(.22, sp * .008), .05); to(snd.bs.gain, br && sp < 11 ? br * .025 * (1 - sp / 11) : 0, .08); to(snd.bo.frequency, 2100 + sp * 40);
  // tezlik
  const v = sp / 55; to(snd.air.gain, Math.min(.5, v * v * .75), .1); to(snd.af.frequency, 350 + sp * 17); to(snd.roll.gain, sus.air ? 0 : Math.min(.55, sp * .013), .08); to(snd.grav.gain, off ? Math.min(.55, sp * .03) * (.7 + Math.random() * .6) : 0, .04); to(snd.rn.gain, $('rain').checked ? .05 : 0, .3);
}
let lastHit = 0;
function hitSound(v) {
  rumble(v / 12, 180); const a = snd.ac; if (!snd.out || !$('snd').checked || a.currentTime - lastHit < .12) return; lastHit = a.currentTime; const p = Math.min(1, v / 14);
  burst(snd.out, 'lowpass', 900 + p * 3000, 200, .7, .3 + p, .35); if (p > .35) for (let i = 0; i < 4; i++) burst(snd.out, 'bandpass', 1800 + Math.random() * 3200, 1300, 9, .5 * p, .16, i * .03);
  const t = a.currentTime, o = a.createOscillator(), g = a.createGain(); g.gain.setValueAtTime(.4 + p * .6, t); g.gain.exponentialRampToValueAtTime(.001, t + .3); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(35, t + .25); o.connect(g); g.connect(snd.out); o.start(t); o.stop(t + .32);
}
