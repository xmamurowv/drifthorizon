// DriftHorizon kompyuter ilovasi: o'yin serveri shu yerda ishga tushadi, oyna esa uni ochadi. Do'stlar ham shu kompyuterga ulanadi.
const { app, BrowserWindow, shell, dialog, Menu, session } = require('electron'), path = require('path'), fs = require('fs'), net = require('net');
const SRV = app.isPackaged ? path.join(process.resourcesPath, 'srv') : path.join(__dirname, '..');
if (!app.requestSingleInstanceLock()) app.quit(); else main();

// port o'zgarsa brauzer xotirasi (garaj, sozlamalar) ham yangidan boshlanadi, shuning uchun oxirgi port eslab qolinadi
const free = p => new Promise(ok => { const s = net.createServer(); s.once('error', () => ok(false)); s.listen(p, '0.0.0.0', () => s.close(() => ok(true))); });
async function pickPort(file) {
  let last = 3000; try { last = +fs.readFileSync(file, 'utf8') || 3000; } catch {}
  for (const p of [last, ...Array.from({ length: 20 }, (_, i) => 3000 + i)]) if (p > 1023 && p < 65536 && await free(p)) { try { fs.writeFileSync(file, String(p)); } catch {} return p; }
  throw Error('3000–3019 portlarning hammasi band');
}
function main() {
  let win = null, acc = null, home = '';
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.on('window-all-closed', () => app.quit()); app.on('will-quit', () => { if (acc) acc.flush(); });
  const away = u => { if (/^https?:\/\//.test(u)) shell.openExternal(u); };
  app.whenReady().then(async () => {
    Menu.setApplicationMenu(process.platform == 'darwin' ? Menu.buildFromTemplate([{ role: 'appMenu' }, { role: 'editMenu' }, { role: 'windowMenu' }]) : null);
    const dir = app.getPath('userData'); fs.mkdirSync(dir, { recursive: true });
    const port = await pickPort(path.join(dir, 'port.txt')); process.env.PORT = String(port); process.env.DH_ADMIN = fs.readFileSync(path.join(__dirname, 'admin.json'), 'utf8'); process.env.DH_DATA = process.env.DH_DATA || path.join(dir, 'data'); home = 'http://localhost:' + port;
    require(path.join(SRV, 'server.js')); acc = require(path.join(SRV, 'accounts.js'));
    for (const s of ['SIGINT', 'SIGTERM']) { process.removeAllListeners(s); process.on(s, () => { acc.flush(); app.exit(0); }); }
    for (let i = 0; i < 100; i++) { try { if ((await fetch(home + '/api/u/hello')).ok) break; } catch {} await new Promise(r => setTimeout(r, 50)); }
    // faqat o'yinning o'ziga kerakli ruxsatlar
    session.defaultSession.setPermissionRequestHandler((w, p, ok) => ok(['fullscreen', 'pointerLock', 'clipboard-sanitized-write'].includes(p)));
    win = new BrowserWindow({ width: 1280, height: 760, minWidth: 740, minHeight: 420, backgroundColor: '#12082e', title: 'DriftHorizon', icon: process.platform == 'linux' ? path.join(__dirname, 'icon.png') : undefined, autoHideMenuBar: true, show: false, webPreferences: { contextIsolation: true, sandbox: true, nodeIntegration: false } });
    win.once('ready-to-show', () => win.show()); win.on('closed', () => { win = null; });
    win.webContents.setWindowOpenHandler(({ url }) => { if (url.startsWith(home + '/')) return { action: 'allow', overrideBrowserWindowOptions: { autoHideMenuBar: true } }; away(url); return { action: 'deny' }; });
    win.webContents.on('will-navigate', (e, u) => { if (!u.startsWith(home + '/')) { e.preventDefault(); away(u); } });
    win.webContents.on('before-input-event', (e, i) => { if (i.type == 'keyDown' && i.key == 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); } });
    await win.loadURL(home + '/');
  }).catch(e => { dialog.showErrorBox('DriftHorizon ochilmadi', String(e && e.message || e)); app.exit(1); });
}
