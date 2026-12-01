/* FreshGuard: Mod Ujian -> Firebase -> Cloudflare -> OneSignal.
 * Keep your existing firebase-config.js and onesignal-config.js unchanged.
 * Cloudflare REST API Key is stored ONLY in Cloudflare Secrets.
 */
(function(){
  'use strict';
  var STORAGE_KEY = 'freshguard_cloudflare_worker_url_v1';
  var lastPush = { status: '', at: 0 };

  function report(message){
    console.info('[FreshGuard Push]',message);
    if(typeof window.fgShowPushStatus==='function') window.fgShowPushStatus(message);
  }

  function getWorkerUrl(){
    try { return localStorage.getItem(STORAGE_KEY)||''; }
    catch(e){return '';}
  }

  // Configure in Settings once per device. Only the PUBLIC Worker URL is stored.
  window.fgSetWorkerUrl = function(){
    var input = prompt('Paste URL Worker Cloudflare (https://freshguardnotification.XXXXX.workers.dev)',getWorkerUrl());
    if(input===null)return;
    try{
      var candidate = new URL(input.trim());
      if(candidate.protocol!=='https:' || !candidate.hostname)throw Error('URL perlu bermula dengan https://');
      // Trim any accidentally copied /health suffix. For a workers.dev Worker the origin is its base.
      var base = candidate.origin;
      if(!candidate.hostname.endsWith('.workers.dev')){
        if(!confirm('Ini bukan alamat workers.dev. Teruskan dengan HTTPS custom domain ini?'))return;
      }
      localStorage.setItem(STORAGE_KEY,base);
      report('URL Worker sudah disimpan: '+base);
      alert('URL Worker berjaya disimpan. Sekarang cuba Mod Ujian Kuning atau Merah.');
    }catch(e){ alert('URL Worker tidak sah. Copy URL Worker sebenar dari Cloudflare Overview.'); }
  };

  function callOneSignal(callback){
    return new Promise(function(resolve,reject){
      window.OneSignalDeferred = window.OneSignalDeferred || [];
      window.OneSignalDeferred.push(function(OneSignal){
        Promise.resolve().then(function(){return callback(OneSignal);}).then(resolve,reject);
      });
    });
  }

  // The SDK associates the web subscription with the signed-in Firebase UID.
  window.fgPushLogin = async function(uid){
    if(typeof uid!=='string'||!uid)return false;
    try{
      await callOneSignal(async function(OneSignal){
        if(!window.firebase||!firebase.auth().currentUser||firebase.auth().currentUser.uid!==uid){
          throw Error('Firebase pengguna sudah berubah');
        }
        if(OneSignal.User.externalId!==uid)await OneSignal.login(uid);
      });
      report('OneSignal dipautkan kepada akaun Firebase.');
      return true;
    }catch(e){
      console.warn('OneSignal login not ready:',e);
      report('OneSignal belum berjaya dipautkan. Semak sambungan internet/subscribe.');
      return false;
    }
  };

  window.fgPushLogout = function(){
    return callOneSignal(async function(OneSignal){
      await OneSignal.logout();
      report('OneSignal dilog keluar daripada akaun Firebase.');
    }).catch(function(err){console.warn('OneSignal logout failed',err);});
  };

  window.fgPushNotify = async function(status){
    if(status!=='WARNING' && status!=='DANGER')return;
    var url = getWorkerUrl();
    if(!url){report('Sila buka Settings → Push Notification → Tetapkan URL Worker dahulu.');return;}

    var user = window.firebase && firebase.auth().currentUser;
    if(!user){report('Sila log masuk ke Firebase dahulu.');return;}
    var now=Date.now();
    // A light client-side repeat guard prevents accidental double taps. Not a security rate limit.
    if(lastPush.status===status && now-lastPush.at < 12000){
      report('Ujian '+status+' baru dihantar. Cuba semula selepas beberapa saat.');
      return;
    }
    lastPush={status:status,at:now};
    report('Memproses '+status+' melalui OneSignal...');

    try{
      // Identity must be linked before the Worker targets this user's external_id.
      var linked = await Promise.race([
        window.fgPushLogin(user.uid),
        new Promise(function(resolve){setTimeout(function(){resolve(false)},10000)})
      ]);
      if(!linked)throw Error('OneSignal belum dipautkan. Buka Settings dan aktifkan Push Notification.');
      var idToken = await user.getIdToken();
      var res = await fetch(url+'/notify',{
        method:'POST',
        headers:{'Content-Type':'application/json','Authorization':'Bearer '+idToken},
        body:JSON.stringify({status:status})
      });
      var data = await res.json().catch(function(){return {}});
      if(!res.ok || !data.ok){
        var reason = data.error || ('HTTP '+res.status);
        if(data.providerStatus)reason += ' (OneSignal '+data.providerStatus+')';
        throw Error(reason);
      }
      report(status+' berjaya dihantar ke OneSignal. Semak notifikasi telefon.');
    }catch(e){
      console.error('FreshGuard /notify failed:',e);
      report('Gagal menghantar '+status+': '+(e.message||String(e)));
      // Allow retry without waiting 12 seconds after failures.
      lastPush.at=0;
    }
  };
})();
