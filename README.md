<p align="center"><img src="docs/banner.jpg" alt="DriftHorizon" width="100%"></p>

<p align="center">
  <b>Brauzerda ishlaydigan 3D drift o'yini: yolg'iz yoki do'stlar bilan bitta Wi-Fi'da.</b><br>
  <i>A 3D drift game that runs in the browser, solo or with friends over Wi-Fi.</i>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/versiya-2.1.0-e5176c" alt="Versiya 2.1.0">
  <img src="https://img.shields.io/badge/Three.js-r128-2b1a4d" alt="Three.js r128">
  <img src="https://img.shields.io/badge/Node.js-18%2B-2b1a4d" alt="Node.js 18+">
</p>

<p align="center">
  <a href="https://github.com/xmamurowv/drifthorizon/releases/latest"><img src="https://img.shields.io/badge/Yuklab_olish-e5176c?style=for-the-badge&logo=github&logoColor=white" alt="Yuklab olish"></a>
</p>

![O'yin jarayoni](docs/oyin.jpg)

## Nimalar bor

- 🏎️ **11 ta mashina:** Supra, Skyline GT-R, Silvia, BMW M4, Porsche GT3 R va boshqalar
- 🗺️ **8 ta xarita:** sakura bog'i, tungi shahar, qorli yo'l, tog' serpantini va boshqalar
- 💨 **Drift fizikasi:** qo'l tormozi, nitro, shina qizishi, tramplin va ko'lmaklar
- 👥 **Do'stlar bilan 8 kishigacha:** poyga, quvlashmachoq, jamoaviy drift va duel
- 🎨 **Garaj:** rang, disk, spoyler, neon, tutun, nitro olovi, stiker va raqam
- 🏆 **Rivojlanish:** darajalar, tyuning, yutuqlar, kunlik vazifalar, klublar va reyting
- 📸 **Takror va foto rejim**, 5 soniya orqaga qaytarish, kun va tun almashishi
- 📱 **Telefonda ham ishlaydi:** ekrandagi rul va pedallar, geympad ham ulanadi

## Xaritalardan

| Sakura yo'li | Tungi shahar |
|:---:|:---:|
| ![Sakura yo'li](docs/sakura.jpg) | ![Tungi shahar](docs/tungi-shahar.jpg) |
| **Qishki yo'l** | **Tog' yo'li** |
| ![Qishki yo'l](docs/qishki-yol.jpg) | ![Tog' yo'li](docs/tog-yoli.jpg) |

## Menyu va garaj

| Bosh sahna | Garaj |
|:---:|:---:|
| ![Bosh sahna](docs/menyu.jpg) | ![Garaj](docs/garaj.jpg) |

## Ishga tushirish

[Node.js](https://nodejs.org) 18 yoki yangirog'i kerak.

```bash
npm install
npm start
```

Brauzerda `http://localhost:3000` ni oching. Do'stlaringiz shu Wi-Fi'dan terminalda chiqqan `http://192.168.x.x:3000` manziliga kiradi.

Boshqa port kerak bo'lsa: `PORT=8022 npm start`

> O'yin uy tarmog'i uchun mo'ljallangan. Internetga ochishdan oldin HTTPS sozlang.

## Ilovalar

| Fayl | Qayerda ishlaydi | Yig'ish |
|---|---|---|
| `driftHorizon.exe` | Windows 10/11, 64-bit | `npm run exe` |
| `driftHorizon.deb` | Debian, Ubuntu, 64-bit | `npm run deb` |
| `driftHorizon.dmg` | macOS (Intel va Apple Silicon) | `npm run dmg` (Mac kerak) |
| `driftHorizon.apk` | Android 8.1+ | `bash android/build.sh` |
| `driftHorizon.ipa` | iPhone, iPad, iOS 15+ | `ios/` (Mac va Xcode kerak) |

Kompyuter ilovasida server ichida keladi: do'stlar shu kompyuterga bitta Wi-Fi'da ulanadi. Buyruqlar `desktop/` papkasida, `npm ci` dan keyin ishlaydi. APK'dan boshqa hammasini GitHub Actions ham yig'adi: **Actions → Ilovalar → Run workflow**. `exe`, `dmg` va `ipa` sertifikat bilan imzolanmagan. Kompyuter ilovalarida admin parol doimiy, uning xeshi `desktop/admin.json` da.

## Boshqaruv

| Tugma | Vazifasi |
|---|---|
| `W` `A` `S` `D` yoki strelkalar | Gaz, rul, tormoz |
| `Probel` | Qo'l tormozi |
| `Shift` yoki `N` | Nitro |
| `E` | Clutch kick |
| `B` | 5 soniya orqaga |
| `H` | Signal |
| `T`, `1`–`6` | Tez xabarlar |
| `V` | Do'stni tomosha qilish |

## Tuzilishi

```
server.js      o'yin serveri, xonalar va poyga (Express + WebSocket)
modes.js       quvlashmachoq, jamoaviy drift va duel hakami
accounts.js    hisoblar, tanga, klublar, reyting va admin panel
telemetry.js   telemetriyani tashqi dasturga yuborish (UDP)
game/          o'yinning o'zi: grafika, fizika, garaj, menyu
admin/         admin panel sahifasi
android/       Android ilova qobig'i
```

O'yinchilar ma'lumoti `data/` papkasida saqlanadi va repo'ga kirmaydi.

## Mualliflar va litsenziyalar

3D modellar Sketchfab mualliflariniki, o'yin uchun yengillashtirilgan. Har birining muallifi, havolasi va litsenziyasi [game/credits.txt](game/credits.txt) da yozilgan. **Ayrim modellar faqat notijorat maqsadda ishlatiladi (CC BY-NC), shuning uchun bu loyihani sotib bo'lmaydi.**

Kutubxonalar: [Three.js](https://threejs.org) (MIT), [Lucide](https://lucide.dev) (ISC), [Express](https://expressjs.com) (MIT), [ws](https://github.com/websockets/ws) (MIT).

Avtomobil nomlari va brendlar o'z egalariga tegishli. Bu muxlislar loyihasi, ular bilan rasmiy aloqasi yo'q.
