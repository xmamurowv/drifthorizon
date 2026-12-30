// icon.svg dan icon.png (1024x1024) yasaydi: npm run icon
const { app, BrowserWindow } = require('electron'), fs = require('fs'), path = require('path');
app.whenReady().then(async () => {
  const w = new BrowserWindow({ show: false }), svg = fs.readFileSync(path.join(__dirname, 'build/icon.svg')).toString('base64'); await w.loadURL('about:blank');
  const mk = (pad, r) => w.webContents.executeJavaScript(`new Promise(ok=>{const i=new Image();i.onload=()=>{const c=document.createElement('canvas');c.width=c.height=1024;const g=c.getContext('2d');const p=${pad},s=1024-2*p;if(${r}){g.beginPath();g.roundRect(p,p,s,s,${r});g.clip()}g.drawImage(i,p,p,s,s);ok(c.toDataURL('image/png').split(',')[1])};i.src='data:image/svg+xml;base64,${svg}'})`);
  fs.writeFileSync(path.join(__dirname, 'icon.png'), Buffer.from(await mk(64, 200), 'base64')); fs.mkdirSync(path.join(__dirname, '../ios/Assets.xcassets/AppIcon.appiconset'), { recursive: true }); fs.writeFileSync(path.join(__dirname, '../ios/Assets.xcassets/AppIcon.appiconset/icon.png'), Buffer.from(await mk(0, 0), 'base64')); app.quit();
});
