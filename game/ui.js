// Bosh menyu plitkalari va uch ustunli sozlamalar. main.js dan keyin yuklanadi.
const el2 = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
// Sozlamalar: [nomi, (oddiy izoh), input tanlagichi, to'liq izoh, 1 = "Batafsil" ichida]
const SET = [
  ['Haydash', [
    ['Drift rejimi', 'o’yin qiyinligi', '#mo', 'Arcade: oson, o’yin ko’p yordam beradi. Drift: o’rtacha. Pro Drift: yordam yo’q, hammasini o’zingiz qilasiz.'],
    ['Burchak yordamchisi', 'aylanib ketishdan saqlaydi', '[data-t=asst]', 'Driftda mashinani 30–50° atrofida ushlab turadi. Ko’paytirsangiz osonroq, 0 qilsangiz o’chadi. Pro Drift’da ishlamaydi.'],
    ['Rul sezgirligi', 'rul tezligi', '#sens', 'Ko’paytirsangiz mashina tezroq buriladi, kamaytirsangiz yumshoqroq.'],
    ['Qo’lda uzatma', 'tezlikni o’zingiz almashtirasiz', '#man', 'Yoqilsa X tezlikni oshiradi, Z tushiradi. O’chiq bo’lsa mashina o’zi almashtiradi.'],
    ['Shikastlanish', 'urilsa mashina buziladi', '#dmo', 'Qattiq urilsangiz motor kuchi pasayadi, rul to’g’ri qoladi. R bosilsa mashina tuzaladi.']]],
  ['Yo’l', [
    ['Yomg’ir', 'yo’l sirpanchiq bo’ladi', '#rain', 'Shinalar kamroq ushlaydi. Ko’lmakka tez kirsangiz mashina sirpanib ketadi.'],
    ['Kun almashishi', 'tong, kunduz, shom, tun', '#cyc', 'Yoqilsa 12 daqiqada bir kun o’tadi: kunduz, shom, tun va tong. Hamma do’stlarda vaqt bir xil.'],
    ['Tun', 'qorong’i va faralar', '#night', 'Doim tun bo’ladi. Osmon qorayadi, mashina faralari yonadi.'],
    ['Tramplinlar', 'sakrash joylari', '#rmp', 'Yo’lda tramplin va do’ngliklar chiqadi. Poyga paytida ular o’chiriladi.']]],
  ['Mashina', [
    ['Tayyor sozlama', 'bir bosishda sozlash', '#pre', 'Oson drift: orqa qism tez sirpanadi. Muvozanat: o’rtacha, boshlash uchun yaxshi. Tezkor: poyga uchun, yo’lni yaxshi ushlaydi. O’zim: qiymatlarni o’zingiz tanlagansiz.'],
    ['Dvigatel kuchi', 'motor quvvati', '[data-t=power]', 'Ko’p bo’lsa mashina tez va sirpanchiq, lekin boshqarish qiyinroq.'],
    ['Rul burchagi', 'g’ildirak qancha buriladi', '[data-t=lock]', 'Katta bo’lsa chuqur driftda aylanib ketmaysiz.'],
    ['Orqa ushlash', 'orqa shina yopishqoqligi', '[data-t=gr]', 'Kam bo’lsa drift oson boshlanadi, ko’p bo’lsa mashina yo’lni mahkam ushlaydi.'],
    ['Old ushlash', 'old shina yopishqoqligi', '[data-t=gf]', 'Ko’p bo’lsa mashina burilishga tezroq kiradi.', 1],
    ['Orqa osma', 'orqa prujina qattiqligi', '[data-t=bal]', 'Qattiq bo’lsa orqa qism ko’proq sirpanadi.', 1],
    ['Old camber', 'old g’ildirak qiyaligi', '[data-t=camber]', '3° atrofida old shina eng yaxshi ushlaydi.', 1],
    ['Orqa camber', 'orqa g’ildirak qiyaligi', '[data-t=rcam]', '1° atrofida orqa shina eng barqaror.', 1],
    ['Shina bosimi', 'orqa shinadagi havo', '[data-t=psi]', 'Kam havo yaxshiroq ushlaydi, ko’p havo ko’proq sirpanadi.', 1],
    ['Kuzov balandligi', 'mashina yerdan qancha baland', '[data-t=rh]', 'Past bo’lsa barqaror, baland bo’lsa ko’proq chayqaladi.', 1],
    ['Tormoz balansi', 'old yoki orqa tormoz kuchi', '[data-t=bias]', 'Ko’p bo’lsa old g’ildiraklar kuchliroq tormozlaydi.', 1],
    ['Final drive', 'tezlanish yoki yuqori tezlik', '[data-t=final]', 'Ko’p bo’lsa tez tezlashadi, kam bo’lsa eng yuqori tezlik oshadi.', 1]], 1],
  ['Ekran va ovoz', [
    ['Grafika', 'tasvir chiroyi', '#gqs', 'gfx'],
    ['Tasvir sifati', 'aniqlik', '#q', 'O’yin qotsa shuni kamaytiring.'],
    ['Ko’rish burchagi', 'kamera kengligi', '#fov', 'Ko’p bo’lsa yo’l kengroq ko’rinadi.'],
    ['Chizish masofasi', 'yo’l, bino va tuman, metr', '[data-t=rdist]', 'Render Distance. Kamaytirsangiz tuman yaqinroq keladi, uzoqdagi binolar chizilmaydi va o’yin yengillashadi.'],
    ['Tabiat masofasi', 'o’t, gul va daraxt, metr', '[data-t=sdist]', 'Simulation Distance. O’t, gul, daraxt, tosh va chiroqlar shu masofagacha chiziladi. Kamaytirsangiz tezlik oshadi.'],
    ['Kino rangi', 'rang uslubi', '#grd', 'Faqat Kino grafikasida ishlaydi. Kino: soyalar moviy, nurlar iliq. Tabiiy: ranglar deyarli o’zgarmaydi.'],
    ['Spidometr', 'tezlik ko’rsatkichi', '#spd', 'Analog: aylana ichida strelka. Raqamli: pastda chiziqli ko’rsatkich. Tezlik ikkalasida ham raqam bilan yoziladi.'],
    ['Tutun va izlar', 'drift effektlari', '#fx', 'O’chirilsa kuchsiz kompyuterda o’yin yengillashadi.'],
    ['Burchak chizig’i', 'drift ko’rsatkichi', '#abo', 'Ekran tepasidagi yoy. Yashil qism yaxshi drift burchagi.'],
    ['Ovoz', 'motor, shina, urilish', '#snd', 'O’yindagi hamma tovushni yoqadi yoki o’chiradi.'],
    ['Balandlik', 'ovoz kuchi', '[data-t=vol]', 'Ovoz qanchalik baland chiqishi.']]],
  ['Ovoz darajasi', [
    ['Motor', 'dvigatel, turbo, egzoz', '[data-t=veng]', 'Har mashinaning motori har xil: 4, 6, 8 yoki 12 silindr. Shu yerda ularning balandligi sozlanadi.'],
    ['Shina', 'burilish va drift', '[data-t=vtire]', 'Sirpanish kuchaygani sari g’ichirlash kuchayadi.'],
    ['Tormoz', 'qo’l va oyoq tormozi', '[data-t=vbrk]', 'Qo’l tormozi chertilishi, bloklangan g’ildirak va tormoz kolodkasi ovozi.'],
    ['Tezlik', 'shamol va yo’l shovqini', '[data-t=vwind]', 'Tezlik oshgani sari kuchayadi. Yo’ldan chiqsangiz shag’al ovozi ham shu yerda.']]],
  ['Musiqa', null],
  ['Telemetriya', [
    ['Data Out', 'boshqa dasturga yuborish', '#dout', 'Tezlik, aylanish, uzatma, gaz va shinalar ma’lumotini UDP orqali boshqa dasturga yuborib turadi. Paket formati Forza Horizon’niki kabi.'],
    ['Data Out IP', 'qayerga', '#dip', '127.0.0.1 shu kompyuterning o’zi. O’yin server turgan kompyuterda ochilgan bo’lsa, Wi-Fi’dagi boshqa qurilma IP’sini ham yozsa bo’ladi. Boshqa qurilmalarda ma’lumot faqat o’sha qurilmaning o’ziga boradi.'],
    ['Data Out port', 'eshik raqami', '#dpt', 'Qabul qiladigan dasturda ham shu raqam turishi kerak. 1024 dan 65535 gacha.']]],
  ['Geympad', [
    ['Vibratsiya', 'joystik titrashi', '#vib', 'Urilish va driftda geympad titraydi.'],
    ['Rul o’lik zonasi', 'stik bo’sh joyi', '[data-t=dz]', 'Stikka tegmasangiz ham mashina o’zi burilsa, ko’paytiring.'],
    ['Rul yumshoqligi', 'kichik harakat aniqligi', '[data-t=lin]', 'Ko’p bo’lsa stikni ozgina burganda mashina ham ozgina buriladi.', 1],
    ['Gaz o’lik zonasi', 'tepki bo’sh joyi', '[data-t=adz]', 'Gaz yoki tormoz o’zi bosilib tursa, ko’paytiring.', 1],
    ['Uzatma tugmalari', 'RB va LB almashadi', '#swg', 'Tezlikni oshirish va tushirish tugmalari o’rnini almashtiradi.', 1],
    ['Tormoz tugmalari', 'A va B almashadi', '#swh', 'Qo’l tormozi va clutch kick tugmalari o’rnini almashtiradi.', 1]]],
  ['Mashq', null]];
// Mashq bo'limi: o'yindagi hamma narsa nima qilishi
const GUIDE = [
  ['Tugmalar', [['W', 'gaz (tezlashish)'], ['S', 'tormoz, to’xtagach orqaga yurish'], ['A / D', 'chapga va o’ngga burilish'], ['Space', 'qo’l tormozi (orqani sirpantiradi)'], ['E', 'clutch kick (orqa g’ildirakka birdan kuch beradi)'], ['Shift yoki N', 'nitro: 3 soniya kuchli tezlanish. O’zi sekin to’ladi, drift qilsangiz 5 barobar tez. Geympadda X tugmasi'], ['X / Z', 'tezlikni oshirish va tushirish (qo’lda uzatma yoqilganda)'], ['C', 'kamerani almashtirish'], ['R', 'boshiga qaytish, mashina ham tuzaladi'], ['B', '5 soniya orqaga qaytish (faqat yolg’iz o’yinda)'], ['H', 'signal, xonadagilar ham eshitadi'], ['T', 'do’stlarga tez xabar, 1–6 tugmalari ham yuboradi'], ['V', 'boshqa o’yinchini tomosha qilish'], ['P yoki Esc', 'pauza va sozlamalar'], ['Telefon', 'chapda rul, o’ngda ▲ gaz, ▼ tormoz, ✋ qo’l tormozi, K clutch kick']]],
  ['Drift qilish', [['1. Kirish', 'tezlashing, buriling va Space’ni qisqa bosing'], ['2. Ushlash', 'gazni bosib turing, rul bilan burchakni to’g’rilang'], ['3. Burchak', 'gaz ko’p bo’lsa burchak kengayadi, qo’yib yuborsangiz torayadi'], ['4. S-o’tish', 'rulni teskari tomonga bosing, mashina boshqa tomonga o’tadi'], ['5. Chiqish', 'gazni kamaytirib, rulni to’g’rilang']]],
  ['Ekrandagi belgilar', [['Tepadagi yoy', 'drift burchagi: yashil yaxshi, qizil aylanib ketishga yaqin'], ['Ochko va ×', 'drift qancha uzoq bo’lsa, ko’paytirgich shuncha katta'], ['CLIP', 'yo’l chetiga yaqin drift, ochko 1.6 marta ko’p'], ['TANDEM', 'do’stingiz yonida drift, qo’shimcha ochko'], ['Shina', 'harorati va qancha qolgani, juda qizisa sirpanadi'], ['Shikast', 'mashina qancha buzilgani'], ['Pochta', 'bosh menyu tepasida: sizga yuborilgan tanga va xabarlar'], ['Tanga', 'har 100 ochkoga 1 tanga, garajda ishlatiladi'], ['Drift zonasi', 'pushti darvozalar orasidagi burilish. Qancha chuqur drift qilsangiz, 1–3 yulduz olasiz'], ['Sovg’a', 'har xaritada 10 ta quti yashiringan, har biri 50 tanga'], ['Tezlik kamerasi', 'yonidan o’tganda tezligingizni yozib qoladi'], ['RACE', 'xonadagi do’stlarga poyga taklif qiladi'], ['O’YINLAR', 'quvlashmachoq, jamoaviy drift va duel']]]];
const setP = { cat: 0, row: 0, more: false };
{ // eski panel ichidagi inputlar shu yerga ko'chadi, hodisalari o'zgarmaydi
  const p = $('p'), pool = el2('div'); pool.hidden = true; [...p.childNodes].forEach(n => pool.appendChild(n)); p.appendChild(pool);
  const cats = el2('div', 'sc'), list = el2('div', 'sl'), info = el2('div', 'sd'); info.append(el2('b', '', 'BU NIMA?'), el2('p')); p.append(cats, list, info); cats.appendChild(el2('b', 'sh', 'Sozlamalar'));
  const fire = (i, t) => i.dispatchEvent(new Event(t, { bubbles: true })), show = i => { const v = +i.value; return i.type == 'range' ? (+i.max <= 2 ? Math.round(v * 100) : v) : i.type == 'checkbox' ? (i.checked ? 'Yoqiq' : 'O’chiq') : i.type == 'text' ? '' : i.selectedOptions[0].text; };
  // tayyor sozlamalar
  const pre = el2('select'); pre.id = 'pre'; ['Oson drift', 'Muvozanat', 'Tezkor', 'O’zim'].forEach((t, i) => pre.appendChild(new Option(t, i))); pool.appendChild(pre);
  const T_ALL = ['power', 'lock', 'gf', 'gr', 'bal', 'camber', 'rcam', 'psi', 'rh', 'bias', 'final'], tin = k => p.querySelector('[data-t=' + k + ']'), PRE = [{ power: 1.05, lock: 60, gr: .9 }, {}, { power: 1.2, gf: 1.1, gr: 1.1, final: .95 }], goal = (j, k) => PRE[j][k] ?? +tin(k).defaultValue;
  const preNow = () => { const j = PRE.findIndex((_, j) => T_ALL.every(k => Math.abs(+tin(k).value - goal(j, k)) < .001)); return j < 0 ? 3 : j; };
  const setPre = j => T_ALL.forEach(k => { tin(k).value = goal(j, k); fire(tin(k), 'input'); });
  const pages = SET.map(([name, rows, reset], c) => {
    const b = el2('button', 'sk', name); b.onclick = () => openCat(c); cats.appendChild(b); const page = el2('div'); page.hidden = true; list.appendChild(page);
    if (!rows) { name == 'Musiqa' ? musicPage(page) : guide(page); return { b, page, rs: [] }; }
    const rs = rows.map(([label, hint, sel, desc, adv], r) => {
      const i = pool.querySelector(sel), row = el2('div', 'rw'), val = el2('span', 'vl'), nm = el2('span', 'nm', label), mk = (s, d) => { const a = el2('button', 'ar', s); a.setAttribute('aria-label', label + (d < 0 ? ' oldingi' : ' keyingi')); a.onclick = () => { step(d); a.blur(); }; return a; };
      nm.appendChild(el2('small', '', ' (' + hint + ')'));
      const step = d => { if (sel == '#pre') { const q = preNow(); setPre(q == 3 ? 1 : (q + d + 3) % 3); } else if (i.type == 'range') { i.value = +i.value + d * (+i.step || 1); fire(i, 'input'); } else if (i.type == 'checkbox') { i.checked = !i.checked; fire(i, 'change'); } else if (i.type == 'text') { i.focus(); i.select(); } else { i.selectedIndex = (i.selectedIndex + d + i.options.length) % i.options.length; fire(i, 'change'); } rs.forEach(x => x.upd()); };
      const upd = () => { if (sel == '#pre') i.value = preNow(); if (i.type == 'checkbox') row.classList.toggle('ok', i.checked); val.textContent = show(i); };
      row.appendChild(nm); if (i.type == 'range') { i.setAttribute('aria-label', label); i.addEventListener('input', () => rs.forEach(x => x.upd())); row.append(i, val); }
      else if (i.type == 'text') { i.setAttribute('aria-label', label); i.className = 'tx'; row.append(i); }
      else if (i.type == 'checkbox') { i.hidden = true; row.append(mk('◀', -1), val, mk('▶', 1), i); } else { i.hidden = true; row.append(mk('◀', -1), val, mk('▶', 1), i); }
      row.onpointerenter = row.onpointerdown = () => pick(r); page.appendChild(row); return { row, step, upd, desc, adv };
    });
    const bar = el2('div', 'bt'); let more = null;
    if (rows.some(x => x[4])) { more = el2('button', 'rst'); more.onclick = () => { setP.more = !setP.more; openCat(c, setP.row); more.blur(); }; bar.appendChild(more); }
    if (reset) { const x = el2('button', 'rst', 'Asl holiga qaytarish'); x.onclick = () => { setPre(1); rs.forEach(r => r.upd()); x.blur(); }; bar.appendChild(x); $('buy').className = 'rst buy'; bar.appendChild($('buy')); }
    if (bar.firstChild) page.appendChild(bar); return { b, page, rs, more };
  });
  function guide(page) {
    const top = el2('div', 'gt'), go = el2('button', 'rst buy', 'Mashqni boshlash'); top.append(el2('p', '', '7 ta qisqa dars: gazdan boshlab sakkizgacha. O’yin har qadamda nima qilishni aytib turadi.'), go); page.appendChild(top);
    go.onclick = async () => { go.blur(); if (!built[0] || $('go').disabled) return; $('rid').value = ''; await setLevel(LV.findIndex(l => l.pad)); lessonStart(); $('go').click(); };
    for (const [t, rows] of GUIDE) { page.appendChild(el2('h3', '', t)); for (const [a, b] of rows) { const r = el2('div', 'gd'); r.append(el2('b', '', a), el2('span', '', b)); page.appendChild(r); } }
  }
  const foot = [['Davom etish', () => closeSet()], ['Takror ko’rish', () => replayStart()], ['Foto rejim', () => photoOn()], ['Bosh menyu', () => { $('home').click(); homeTab(0); }]].map(([t, f]) => { const b = el2('button', 'sk ex', t); b.onclick = f; cats.appendChild(b); return b; });
  const pick = (r, d = 1) => { const P = pages[setP.cat].rs; if (!P.length) { info.lastChild.textContent = SET[setP.cat][0] == 'Musiqa' ? 'O’yin paytida chaladigan musiqa. O’z musiqangizni istalgan paytda oynaga sichqoncha bilan tashlasangiz ham bo’ladi. Fayllar faqat shu qurilmada saqlanadi, do’stlaringiz eshitmaydi.' : 'Bu yerda o’yindagi hamma tugma, belgi va usul nima qilishi yozilgan. Amalda o’rganish uchun “Mashqni boshlash”ni bosing.'; return; }
    r = (r + P.length) % P.length; while (P[r].row.hidden) r = (r + d + P.length) % P.length; setP.row = r; P.forEach((x, j) => x.row.classList.toggle('on', j == r)); const t = P[r].desc; info.lastChild.textContent = t == 'gfx' ? 'Avto: o’yin kompyuteringizga qarab o’zi tanlaydi. Past: tez ishlaydi. Kino: eng chiroyli. ' + $('gi').textContent : t; };
  const go = (d) => { if (!pages[setP.cat].rs.length) { list.scrollBy(0, d * 60); return; } pick(setP.row + d, d); pages[setP.cat].rs[setP.row].row.scrollIntoView({ block: 'nearest' }); };
  window.openCat = (c, r = 0) => { const ch = c != setP.cat; setP.cat = (c + pages.length) % pages.length; if (ch) { setP.more = false; list.scrollTop = 0; } pages.forEach((g, j) => { g.page.hidden = j != setP.cat; g.b.classList.toggle('on', j == setP.cat); g.rs.forEach(x => { x.row.hidden = !!x.adv && !setP.more; x.upd(); }); if (g.more) g.more.textContent = setP.more ? 'Kamroq' : 'Batafsil'; }); pick(r); };
  window.closeSet = () => { $('p').hidden = true; clearKeys(); if (!$('st').hidden) homeTab(0); };
  window.openSet = () => { $('p').hidden = false; foot[0].textContent = $('st').hidden ? 'Davom etish' : 'Orqaga'; foot[1].hidden = foot[2].hidden = foot[3].hidden = !$('st').hidden; buyLabel(); clearKeys(); openCat(setP.cat); };
  $('bp').onclick = e => { e.target.blur(); $('p').hidden ? openSet() : closeSet(); };
  $('gqs').value = gmode; $('gqs').onchange = e => { setGfxMode(+e.target.value); pick(setP.row); };
  for (const id of ['grd', 'spd']) { const i = $(id); i.value = cfg[id] = +cfg[id] || 0; if (i.selectedIndex < 0) i.value = cfg[id] = 0; i.onchange = () => { cfg[id] = +i.value; gKey = ''; save(); }; }
  { // Data Out
    cfg.dout = cfg.dout === true; if (!telIP(cfg.dip || '')) cfg.dip = '127.0.0.1'; if (!(cfg.dpt >= 1024 && cfg.dpt <= 65535)) cfg.dpt = 20066;
    const o = $('dout'), a = $('dip'), q = $('dpt'), sm = o.closest('.rw').querySelector('small'), h = sm.textContent; o.checked = cfg.dout; a.value = cfg.dip; q.value = cfg.dpt;
    window.telShow = () => { sm.textContent = cfg.dout && TEL.msg ? ' (' + TEL.msg + ')' : h; }; o.onchange = () => { cfg.dout = o.checked; TEL.wait = 0; save(); telShow(); };
    a.onchange = () => { const v = a.value.trim(); if (telIP(v)) { cfg.dip = v; save(); } a.value = cfg.dip; }; q.onchange = () => { const v = +q.value; if (Number.isInteger(v) && v >= 1024 && v <= 65535) { cfg.dpt = v; save(); } q.value = cfg.dpt; };
    for (const x of [a, q]) x.addEventListener('keydown', e => { e.stopPropagation(); if (e.key == 'Enter' || e.key == 'Escape') x.blur(); });
  }
  let distT = 0; for (const k of ['rdist', 'sdist']) p.querySelector('[data-t=' + k + ']').addEventListener('input', () => { clearTimeout(distT); distT = setTimeout(applyDist, 60); }); applyDist();
  for (const id of ['vib', 'swg', 'swh', 'dmo', 'rmp', 'abo', 'cyc']) { const i = $(id); i.checked = cfg[id] == null ? !id.startsWith('sw') : !!cfg[id]; cfg[id] = i.checked; i.onchange = () => { cfg[id] = i.checked; if (id == 'dmo') repair(); if (id == 'cyc') night(); save(); }; }
  addEventListener('keydown', e => { if (typing(e) || $('p').hidden) return; const k = code(e), P = pages[setP.cat].rs; let hit = true;
    if (e.code == 'ArrowDown') go(1); else if (e.code == 'ArrowUp') go(-1); else if (e.code == 'ArrowLeft') P[setP.row] && P.length && P[setP.row].step(-1); else if (e.code == 'ArrowRight') P.length && P[setP.row] && P[setP.row].step(1); else if (k == 'q') openCat(setP.cat - 1); else if (k == 'e') openCat(setP.cat + 1); else if (k == 'escape' && !$('st').hidden) closeSet(); else hit = false;
    if (hit) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
}
// ---------- bosh menyu ----------
const tabs = [...document.querySelectorAll('nav [data-t]')]; let curTab = 0;
tabs.forEach((b, i) => b.addEventListener('click', () => { curTab = i; b.blur(); if (i == 4) openSet(); drawHome(); }));
function homeTab(i) { tabs[i].click(); }
const RANK = { gtr: ['S', 842], lambo: ['S', 880], amg: ['S', 868], race01: ['S', 860], porsche: ['S', 851], m4: ['S', 835], gr: ['A', 797], bomex: ['A', 781], evo: ['A', 774], targa: ['B', 705], s14: ['B', 688] };
let homeKey = '';
function drawHome(force) {
  const d = MS.map((m, j) => done[j] ? 1 : 0), nick = $('nick').value || 'O’yinchi', key = [cid, lvl, best, coins, rich(), acct.uncle, up, nick, d, xp, plusKeyHome(), others.size, $('go').disabled].join(); if (key == homeKey && !force) return; homeKey = key;
  const car = CARS.find(c => c[0] == cid), q = RANK[cid]; $('cl').textContent = q[0]; $('pi').textContent = q[1]; $('crn').textContent = acct.uncle ? 'TOG’AM UCHUN FREE' : 'TANGA'; $('cr').textContent = rich() ? '∞' : coins.toLocaleString('ru'); $('who').textContent = nick;
  const h = $('hm'); h.textContent = ''; const tile = (c, t, f, img) => { const b = el2('button', 'tl ' + c); b.appendChild(el2('b', '', t)); if (img) b.style.backgroundImage = 'linear-gradient(#0006,#0000 45%),url(' + img + ')'; b.onclick = f; h.appendChild(b); return b; };
  const sub = (b, t) => b.appendChild(el2('small', '', t)), icon = (t, ic, f, x) => { const b = tile('ic', t, f); if (x) sub(b, x); b.insertAdjacentHTML('beforeend', '<i data-lucide="' + ic + '"></i>'); };
  sub(tile('w2 ph', 'O’YNASH', () => $('go').click(), 'img/map' + lvl + '.webp'), LV[lvl].n);
  sub(tile('w2 ph', 'GARAJ', () => homeTab(1), 'img/' + cid + '.webp'), car[1]);
  icon('XARITALAR', 'map-pin', () => homeTab(2), LV.filter(x => !x.off).length + ' ta'); icon('DO’STLAR', 'users', () => homeTab(3), others.size ? others.size + ' kishi' : '');
  const s = tile('nm2', 'REKORD', () => $('go').click()); s.appendChild(el2('strong', '', best.toLocaleString('ru'))); sub(s, 'drift ochkosi');
  const u = tile('nm2', 'DVIGATEL', () => { $('buy').onclick(); drawHome(true); }); u.appendChild(el2('strong', '', up + '/3')); sub(u, up < 3 ? (up + 1) * 200 + ' tanga' : 'maksimal');
  icon('MASHQ', 'graduation-cap', () => { homeTab(4); openCat(SET.findIndex(x => x[0] == 'Mashq')); }, '7 dars'); icon('SOZLAMALAR', 'settings', () => homeTab(4));
  const m = tile('w2 yl', 'MISSIYALAR ' + d.reduce((a, b) => a + b, 0) + '/' + MS.length, () => $('go').click()); MS.forEach((x, j) => m.appendChild(el2('small', d[j] ? 'ok' : '', (d[j] ? '✔ ' : '○ ') + x[0] + ' · ' + x[2])));
  plusTiles(tile, sub, icon);
  if (window.lucide) lucide.createIcons();
}
drawHome(true); setInterval(() => { if (!$('st').hidden && !document.hidden) drawHome(); }, 600); $('hq').onclick = () => homeTab((curTab + 4) % 5); $('he').onclick = () => homeTab((curTab + 1) % 5);
addEventListener('keydown', e => { if ($('st').hidden || !$('p').hidden || typing(e) || e.repeat) return; const k = code(e); if (k == 'q') homeTab((curTab + 4) % 5); else if (k == 'e') homeTab((curTab + 1) % 5); else if (k == 'escape') homeTab(0); else if (e.code == 'Enter' && document.activeElement == document.body) $('go').click(); });
