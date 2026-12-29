// Narxlar va hisob-kitob: brauzer ham, server ham shu faylni ishlatadi, shuning uchun narx ikkalasida doim bir xil.
const SHOP = {
  // garaj bo'limlari: [nechta pullik tanlov, narxi]
  style: [[9, 100], [6, 120], [3, 200], [5, 250], [6, 80], [5, 90], [3, 150], [6, 180], [3, 100]],
  // qismlar: 1-daraja narxi, keyingi darajalar 2 va 3 barobar
  parts: { eng: 200, turbo: 300, tire: 250, brake: 150, nos: 200, body: 350 },
  // [ochiladigan daraja, tanga narxi]
  cars: { evo: [3, 800], gtr: [5, 1500], m4: [7, 2000], porsche: [9, 2600], amg: [11, 3200], race01: [13, 3800], lambo: [15, 4500] }
};
const shopHas = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const xpFor = l => 250 * l * (l - 1), lvlOf = xp => Math.max(1, Math.floor((1 + Math.sqrt(1 + 4 * Math.max(0, xp) / 250)) / 2));
// narx yoki -1 (bunday narsa yo'q yoki allaqachon olingan)
function shopPrice(s, id) {
  const m = /^([spc]):(\w{1,10})$/.exec(String(id)); if (!m) return -1; const k = m[2];
  if (m[1] == 's') { const q = /^(\d)_(\d{1,2})$/.exec(k), c = q && SHOP.style[q[1]]; return c && +q[2] > 0 && +q[2] <= c[0] && !shopHas(s.own, k) ? c[1] : -1; }
  if (m[1] == 'p') { const l = s.parts[k] || 0; return shopHas(SHOP.parts, k) && l < 3 ? SHOP.parts[k] * (l + 1) : -1; }
  return shopHas(SHOP.cars, k) && !shopHas(s.own, 'c_' + k) ? SHOP.cars[k][1] : -1;
}
function shopBuy(s, id, free) {
  const p = shopPrice(s, id); if (p < 0 || !free && s.coins < p) return false; if (!free) s.coins -= p; const k = id.slice(2);
  if (id[0] == 'p') s.parts[k] = (s.parts[k] || 0) + 1; else s.own[id[0] == 'c' ? 'c_' + k : k] = 1; return true;
}
if (typeof module != 'undefined') module.exports = { SHOP, shopHas, shopPrice, shopBuy, lvlOf, xpFor };
