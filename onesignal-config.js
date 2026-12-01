/* FreshGuard OneSignal Web Push config - public app ID only.
 * IMPORTANT: Replace YOUR_ONESIGNAL_APP_ID with the App ID from OneSignal Settings.
 * This is for GitHub Pages repository /freshguard/ (or any folder hosting this index.html).
 * Secret OneSignal REST API keys must NEVER be put in this file.
 */
(function(){
  'use strict';
  var APP_ID = 'e5240710-136e-4f96-b5e9-66af24be2d89';
  var SDK = null;
  var ready = false;
  var basePath = new URL('./', window.location.href).pathname;
  var workerDir = basePath + 'push/onesignal/';

  // Button added to Settings. Only request permission after the user taps it.
  window.fgEnablePush = async function(){
    if (APP_ID === 'YOUR_ONESIGNAL_APP_ID') {
      alert('Sila isi App ID dalam onesignal-config.js dahulu.');
      return;
    }
    if (!ready || !SDK) {
      alert('OneSignal belum sedia. Pastikan online dan refresh FreshGuard.');
      return;
    }
    try {
      if (!SDK.Notifications.isPushSupported()) {
        alert('Push notification tidak disokong dalam browser ini. Pada iPhone, install PWA ke Home Screen dahulu.');
        return;
      }
      await SDK.Notifications.requestPermission();
      if (SDK.Notifications.permission) {
        // A previously opted-out subscription can be opted in again.
        if (!SDK.User.PushSubscription.optedIn) {
          await SDK.User.PushSubscription.optIn();
        }
        alert('Push notification diaktifkan. Boleh hantar Test Notification dari OneSignal Dashboard.');
      } else {
        alert('Kebenaran notifikasi belum diberikan. Semak setting notifikasi telefon/browser.');
      }
    } catch (err) {
      console.error('FreshGuard OneSignal subscription error:',err);
      alert('OneSignal: '+(err && err.message ? err.message : String(err)));
    }
  };

  if (APP_ID === 'YOUR_ONESIGNAL_APP_ID') {
    console.warn('FreshGuard OneSignal: Replace YOUR_ONESIGNAL_APP_ID in onesignal-config.js');
    return;
  }
  window.OneSignalDeferred = window.OneSignalDeferred || [];
  window.OneSignalDeferred.push(async function(OneSignal){
    try {
      await OneSignal.init({
        appId: APP_ID,
        serviceWorkerPath: workerDir.replace(/^\//,'' )+'OneSignalSDKWorker.js',
        serviceWorkerParam: {scope: workerDir},
        autoResubscribe: true
      });
      SDK=OneSignal;
      ready=true;
      console.info('FreshGuard OneSignal ready; scope',workerDir);
    } catch (error) {
      console.error('FreshGuard OneSignal initialization failed:',error);
    }
  });
})();
