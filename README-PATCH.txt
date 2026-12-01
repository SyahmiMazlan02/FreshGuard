# FreshGuard Mod Ujian Auto Push - GitHub Pages Patch

Only these two files should be uploaded to the root of your existing FreshGuard GitHub repository.

### Important: keep your other existing files
- KEEP `firebase-config.js` (contains your Firebase settings)
- KEEP `onesignal-config.js` (contains your working OneSignal App ID)
- KEEP `service-worker.js` and `push/onesignal/OneSignalSDKWorker.js`
- KEEP all images and icons
- KEEP ESP8266 firmware and Firebase RTDB rules

### Installation
1. In GitHub repository FreshGuard, make a backup of the current index.html first.
2. Replace only index.html using the index.html in this ZIP.
3. Upload freshguard-notify.js to the SAME root folder as index.html.
4. Commit the changes and wait until GitHub Pages publishes them.
5. On your phone, refresh the installed PWA (close/reopen once, then refresh).
6. Log in with the existing Firebase account.
7. Settings > Push Notification (OneSignal) > Aktifkan Push Notification if not already subscribed.
8. Settings > Push Notification (OneSignal) > Tetapkan URL Cloudflare Worker.
9. Paste your public Cloudflare Worker URL, e.g. https://freshguardnotification.YOURNAME.workers.dev (without /health).
10. Monitor > Mod Ujian > Kuning or Merah.
11. A Firebase RTDB write must succeed first; then the cloud notification request is made.
12. Monitor > Mod Ujian > Hijau sends the LED command but no cloud notification.

### If it fails
- Check under Mod Ujian, text `fg-push-status` shows recent result.
- Check OneSignal Dashboard > Audience > Users: your Firebase UID should appear as External ID.
- Check Cloudflare Workers > Logs for /notify requests. Never share OneSignal REST API Key or Firebase ID token.
- Worker /health ready:true only checks variables; it does NOT guarantee notification delivery.
- The app only sends when you press a demo button while the app is open. This is not autonomous monitoring of changes while the app is closed.
- The browser attribution may still say Chrome, since this remains a PWA.
- For multiple user accounts, enable OneSignal Identity Verification before production: unauthenticated external IDs on the client can be impersonated in the SDK. This patch is for a single-user prototype/demo.
