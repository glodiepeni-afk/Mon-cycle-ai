/* OneSignal Web Push — Mon Cycle AI.
   L'identifiant d'application est public; la clé REST reste exclusivement côté Cloudflare. */
(() => {
  "use strict";
  let initialized = null;
  const api = async (path, options={}) => {
    const r = await fetch("/api"+path, {credentials:"same-origin",cache:"no-store",...options,
      headers:{"content-type":"application/json",...(options.headers||{})}});
    const data = await r.json().catch(()=>({}));
    if(!r.ok) throw new Error(data.error || "Service Push indisponible.");
    return data;
  };
  async function initOneSignal(){
    if(initialized) return initialized;
    initialized = (async()=>{
      const cfg = await api("/push/config");
      if(!cfg.appId) throw new Error("L'identifiant OneSignal n'est pas encore configuré.");
      if(!window.OneSignalDeferred) window.OneSignalDeferred=[];
      await new Promise((resolve,reject)=>{
        const timer=setTimeout(()=>reject(new Error("Le SDK OneSignal ne répond pas.")),15000);
        window.OneSignalDeferred.push(async OneSignal=>{
          try{
            await OneSignal.init({appId:cfg.appId,serviceWorkerPath:"/sw.js",serviceWorkerParam:{scope:"/"}});
            clearTimeout(timer);resolve(OneSignal);
          }catch(e){clearTimeout(timer);reject(e);}
        });
      });
      return await new Promise((resolve,reject)=>{
        window.OneSignalDeferred.push(async OneSignal=>resolve(OneSignal));
        setTimeout(()=>reject(new Error("Initialisation OneSignal impossible.")),10000);
      });
    })().catch(e=>{initialized=null;throw e;});
    return initialized;
  }
  window.enableOneSignalPush = async function(){
    const me=await api("/me");
    if(!me.user) throw new Error("Connecte-toi pour activer les notifications.");
    const OneSignal=await initOneSignal();
    await OneSignal.login(me.user.id);
    if(!OneSignal.Notifications.permission) await OneSignal.Notifications.requestPermission();
    if(!OneSignal.Notifications.permission) throw new Error("Autorisation de notification non accordée.");
    await OneSignal.User.PushSubscription.optIn();
    return true;
  };
  window.scheduleCyclePushReminders = async function(reminders){
    if(!Array.isArray(reminders)) return;
    await api("/push/schedule",{method:"POST",body:JSON.stringify({reminders})});
  };
  window.disableOneSignalPush = async function(){
    try{const OneSignal=await initOneSignal();await OneSignal.User.PushSubscription.optOut();await OneSignal.logout();}catch(e){}
    try{await api("/push/schedule",{method:"DELETE",body:"{}"});}catch(e){}
  };
  // Réassocier les appareils déjà abonnés au compte après restauration de session.
  document.addEventListener("visibilitychange",async()=>{
    if(document.visibilityState!=="visible"||!initialized)return;
    try{const me=await api("/me");if(me.user){const OneSignal=await initOneSignal();await OneSignal.login(me.user.id);}}catch(e){}
  });
})();
