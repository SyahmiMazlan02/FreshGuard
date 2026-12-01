# FreshGuard NodeMCU ESP8266 — Phone-controlled RGB LED PWA

## What this build DOES

- Retains your FreshGuard HTML UI, mobile-friendly layout, cat mascot, test mode, graphs, multilingual screens and PWA install support.
- Uses Firebase Authentication and Firestore for account/onboarding (as in the previous build).
- Adds Firebase **Realtime Database** ONLY for sending demo LED commands from the installed phone PWA to the NodeMCU using internet Wi-Fi.
- Uses FirebaseClient library on ESP8266. Phone does NOT need Bluetooth, USB, or to be on the same Wi-Fi as the ESP8266.
- Three Mod Ujian buttons send the exact strings `GREEN`, `YELLOW`, `RED` to `/ledCommands/USER_UID/color`.
- NodeMCU polls that cloud path about every 2 seconds and changes RGB LED pins. NodeMCU also writes `/ledCommands/USER_UID/ack`, which the PWA displays.
- No gas sensor. All PPM values and freshness states are simulations for the presentation, NOT physical readings.

## Hardware wiring (NodeMCU ESP8266)

Parts: 4-leg RGB LED, NodeMCU, breadboard, USB power cable, **three 330-ohm current limiting resistors**, 4 jumper wires.

| RGB LED leg | Wire | NodeMCU |
| -- | -- | -- |
| Red (R) | LED R → 330-ohm resistor → D5 (GPIO14) | D5 |
| Green (G) | LED G → 330-ohm resistor → D6 (GPIO12) | D6 |
| Blue (B) | LED B → 330-ohm resistor → D7 (GPIO13) | D7 |
| Common cathode (-) | Direct wire | GND |
| Common anode (+), if yours is this type instead | Direct wire | 3V3 |

IMPORTANT: A four-pin LED's physical leg order depends on its exact model. Identify R/G/B/common from its datasheet or carefully test with a resistor. The longest leg is often common but is NOT reliable for every LED. Set `COMMON_ANODE = true` in the firmware if your LED has common anode. Do not use 5V for anode or LED GPIO. Do not connect RGB colour legs directly to GPIO without resistors.

## Firebase (one-time setup)

1. Go to https://console.firebase.google.com, create `FreshGuard` Firebase project and add Web app (`</>`).
2. Open `Authentication > Sign-in method`, enable `Email/Password`.
3. Under `Firestore Database`, create database and paste the supplied `firestore.rules` into its Rules tab, then Publish. This is used for the account profile / questionnaire.
4. Under **Realtime Database** (DIFFERENT from Firestore), click `Create Database` (choose a region), start locked, open **Rules**, paste `realtime-database.rules.json` in the Rules editor, then Publish.
5. Go to Realtime Database > Data and copy the **full database URL**. It can end in `firebaseio.com` or `REGION.firebasedatabase.app` depending on location. Paste exact URL into `firebase-config.js` under `databaseURL`.
6. Firebase Project settings > Web app: copy `apiKey`, `authDomain`, `projectId`, `appId` into `firebase-config.js`.
7. Firebase Authentication > Settings > Authorized domains: add `YOUR_GITHUB_USERNAME.github.io`, no scheme/path (and `localhost` for local tests if needed).
8. Once hosted, sign up through FreshGuard using a demo-only email account, verify the confirmation email, log in and complete your questionnaire.
9. Firebase Authentication > Users > select/copy that account's **User UID**. Required by NodeMCU firmware.

### RTDB rules

The included rules allow `/ledCommands/<UID>/{color,ack}` access only when Firebase Authentication `auth.uid` equals `<UID>`. Values are restricted to `GREEN`, `YELLOW` or `RED`. Do NOT enable public read/write. For simple prototype demo, use the SAME disposable demo Firebase account on your phone PWA and in NodeMCU Arduino firmware. Production should use separate, scoped device credentials and verified TLS.

## Arduino IDE setup & flashing

1. Install Arduino IDE from https://www.arduino.cc/en/software, then File > Preferences > Additional Boards Manager URLs: `https://arduino.esp8266.com/stable/package_esp8266com_index.json`.
2. Tools > Board > Boards Manager > search `esp8266` > install **esp8266 by ESP8266 Community**.
3. Arduino IDE > Sketch > Include Library > Manage Libraries > install **FirebaseClient by Mobizt**. Install ESP_SSLClient too if prompted. This build uses the current `FirebaseClient`, **not** the deprecated Firebase-ESP-Client.
4. Open `FreshGuard_NodeMCU_WiFi_RGB.ino` in Arduino IDE.
5. Fill in `WIFI_SSID` and `WIFI_PASSWORD` for a **2.4 GHz** Wi-Fi network (e.g. Android hotspot set to 2.4 GHz); `API_KEY`, `DATABASE_URL`, `USER_EMAIL`, `USER_PASSWORD`, and `USER_UID` from your Firebase demo account. Check Common Anode setting.
6. Connect NodeMCU to laptop **only to upload the Arduino sketch once** (use a USB data cable). Tools > Board > `NodeMCU 1.0 (ESP-12E Module)`; choose Port; click Upload.
7. Arduino Serial Monitor at `115200` should print connected Wi-Fi and Firebase auth status. LED starts green and follows commands in about 2 seconds. Keep the NodeMCU USB powered via power bank during presentation.
8. **Do not upload actual populated Arduino code, passwords, Firebase user account password or Wi-Fi password to public GitHub.** Keep only the placeholder `.ino` template in the repository or omit firmware entirely from the public repository.

Note: the sketch sets `setInsecure()` for TLS **only for quick isolated student prototype testing**. This encrypts but DOES NOT authenticate the server certificate. It is not appropriate for real user credentials or production. Use a throwaway demo-only account, and migrate to certificate validation and device-specific credentials for a real deployment. In some Wi-Fi/certificate environments FirebaseClient connectivity may require troubleshooting.

## GitHub Pages / PWA

1. Open https://github.com/new, create a public repo named `freshguard`.
2. Edit `firebase-config.js` with your real **WEB** Firebase config, including exact Realtime Database URL. This configuration is public by design, not a service-account key.
3. Upload repo-root files `index.html`, `firebase-config.js`, `manifest.webmanifest`, `service-worker.js`, `firestore.rules`, `realtime-database.rules.json`, `README.md`, `.nojekyll` and `icons/*`. Keep `index.html` in root. **Never upload your personalized .ino sketch with secrets.**
4. GitHub repo > Settings > Pages > Source `Deploy from a branch` > branch `main`, `/(root)` > Save.
5. Visit `https://YOUR_GITHUB_USERNAME.github.io/freshguard/`. Use Chrome Android (Install app / Add to Home Screen) or Safari iPhone (Share > Add to Home Screen).
6. If existing PWA is cached, close app, refresh from browser, or reinstall PWA to update service worker.

## Demo sequence (phone, no laptop)

1. Give NodeMCU power using a power bank and connect to a 2.4 GHz Wi-Fi router or configured mobile hotspot.
2. Phone has internet, open FreshGuard PWA, log in with the **same demo Firebase account** whose UID the firmware uses.
3. Monitor > pick a demo device (e.g. Fridge) > Mod Ujian > set `Rawak: Mati` for stable display.
4. Tap `Hijau` → app simulates normal and writes `GREEN`; LED goes green.
5. Tap `Kuning` → app simulates warning and writes `YELLOW`; LED lights red+green to appear yellow.
6. Tap `Merah` → app simulates danger and writes `RED`; LED goes red.
7. The UI reports `Firebase command saved` and shows the latest `ESP8266 last applied` acknowledgement from cloud.

## Troubleshooting

- No LED: confirm common anode/cathode; three 330-ohm resistors; correct D5/D6/D7; adequate power.
- ESP fails Wi-Fi: ESP8266 works on **2.4 GHz**, not a 5 GHz-only hotspot. Disable captive portal and verify credentials.
- App cloud command fails: check Firebase `databaseURL`, Realtime Database rules, browser online status and user UID.
- Board reads `permission_denied`: firmware User Email/Password and `USER_UID` must match signed-in user for rules.
- Firebase auth fails: enable Email/Password provider and check throwaway demo credentials; observe Arduino Serial Monitor.
- PWA loads an old version: service worker old cache. Reload on HTTPS, uninstall/reinstall if needed.

References:
- https://firebase.google.com/docs/database/web/start
- https://firebase.google.com/docs/database/security
- https://github.com/mobizt/FirebaseClient
- https://github.com/esp8266/Arduino
