# FreshGuard OneSignal update (GitHub Pages)

This is an INCREMENTAL PATCH for the existing `FreshGuard_NodeMCU_Mobile_PWA` project.

## Important: Do not replace Firebase config
Your original `firebase-config.js` already contains your personal Firebase settings. KEEP that file. Do **not** upload a blank template over it. This patch intentionally does not contain `firebase-config.js`, Firestore rules, or ESP8266 firmware.

## Update instructions

1. Edit `onesignal-config.js` and replace `YOUR_ONESIGNAL_APP_ID` with the public **OneSignal App ID**, NOT the OneSignal REST API key.
2. In GitHub repo `freshguard`, replace the existing `index.html` and `service-worker.js` with the copies in this patch.
3. Add new `onesignal-config.js` at the repo root (next to `index.html`).
4. Add the file `push/onesignal/OneSignalSDKWorker.js`, retaining its directory structure.
5. Commit changes and make sure GitHub Pages still deploys `main` > `/(root)`.
6. On a typical GitHub Pages project site check these URLs:
   - `https://YOUR-USERNAME.github.io/freshguard/` (app)
   - `https://YOUR-USERNAME.github.io/freshguard/onesignal-config.js` (app ID config)
   - `https://YOUR-USERNAME.github.io/freshguard/push/onesignal/OneSignalSDKWorker.js` (should display importScripts(...)).
7. OneSignal dashboard `Settings > Push & In-App Setup > Web`: `Site URL` must be EXACT origin `https://YOUR-USERNAME.github.io` (not `/freshguard/`). Integration Custom Code.
8. Open the app from Chrome Android. On iOS 16.4+, first Add to Home Screen from Safari and open installed app.
9. FreshGuard > Settings > Push Notification (OneSignal) > **Aktifkan Push Notification** > allow permission.
10. OneSignal Dashboard > Audience > Subscriptions/Users, confirm browser subscription exists; use OneSignal Dashboard send **Test Notification**. Minimize/close app to verify push.

## What is included / not included

- Updated HTML retains your original FreshGuard UI, Firebase and ESP8266 demo controls.
- Dedicated OneSignal service worker scope `/freshguard/push/onesignal/` is separate from existing PWA scope `/freshguard/`.
- The path is computed from the actual app directory; if you deploy at `/myrepo/`, it adjusts automatically.
- No automatic Warning / Danger push on Firebase status changes YET. That requires a secured Cloudflare Worker/backend sender; next step after this subscription test.
- OneSignal REST API key must never be published in GitHub or browser code.
- DO NOT claim push works when network unavailable or notification permission denied.

References:
- https://documentation.onesignal.com/docs/en/onesignal-service-worker
- https://documentation.onesignal.com/docs/en/web-push-custom-code-setup
