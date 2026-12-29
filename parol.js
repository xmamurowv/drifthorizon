// Admin parolini unutganda: npm run parol (eski parol so'ralmaydi, serverni qayta yoqish shart emas)
const C = require('crypto'), fs = require('fs'), path = require('path');
const DIR = process.env.DH_DATA || path.join(__dirname, 'data'), F = path.join(DIR, 'admin.json');
const save = p => {
  p = p.replace(/\r?\n$/, ''); if (p.length < 4 || p.length > 200) { console.log('Parol 4 dan 200 belgigacha bo’lsin'); process.exit(1); }
  const s = C.randomBytes(16).toString('hex'); fs.mkdirSync(DIR, { recursive: true, mode: 0o700 }); fs.writeFileSync(F + '.tmp', JSON.stringify({ s, h: C.scryptSync(p, s, 32).toString('hex') }), { mode: 0o600 }); fs.renameSync(F + '.tmp', F); console.log('Admin paroli saqlandi.'); process.exit(0);
};
if (process.stdin.isTTY) require('readline').createInterface({ input: process.stdin, output: process.stdout }).question('Yangi admin paroli: ', save);
else save(fs.readFileSync(0, 'utf8'));
