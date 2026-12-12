/* Mon Cycle AI — cache hors ligne progressif pour l'application et ses moteurs locaux. */
'use strict';
const CACHE='mon-cycle-shell-v21';
const CORE=[
 './',
 './index.html',
 './manifest.webmanifest',
 './icon.svg',
 './auth-client.js',
 './mon-cycle-french-engine.js',
 './mon-cycle-health-knowledge.js',
 './mon-cycle-user-memory.js',
 './glodi-ai-guide.js',
 './glodi-ai-reasoning.js',
 './glodi-ai-readiness.js',
 './glodi-ai-conversation.js',
 './glodi-ai-reference-library.js',
 './glodi-ai-conversation-corpus.js',
 './avatars/glodi-avatars.webp',
 './worker.js'
];
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  await Promise.all(CORE.map(async path=>{try{const response=await fetch(path,{cache:'reload'});if(response.ok)await cache.put(path,response)}catch(e){}}));
  await self.skipWaiting();
 })());
});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(key=>key.startsWith('mon-cycle-shell-')&&key!==CACHE).map(key=>caches.delete(key)));
  await self.clients.claim();
 })());
});
self.addEventListener('fetch',event=>{
 const request=event.request;
 if(request.method!=='GET')return;
 const url=new URL(request.url);
 if(url.origin!==self.location.origin)return;
 if(url.pathname==='/api/knowledge/medlineplus'||url.pathname==='/api/knowledge/conversations'){
  event.respondWith((async()=>{
   const libraryCache=await caches.open('mon-cycle-reference-v1');
   const cached=await libraryCache.match(request);
   if(cached)return cached;
   try{
    const fresh=await fetch(request);
    if(fresh&&fresh.ok){try{await libraryCache.put(request,fresh.clone())}catch(cacheError){console.warn('Cache local MedlinePlus indisponible:',cacheError)}}
    return fresh;
   }catch(e){return cached||new Response('Bibliothèque de référence non disponible hors ligne.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}})}
  })());
  return;
 }
 if(url.pathname.startsWith('/api/')||url.pathname.includes('/api/assistant'))return;
 if(request.mode==='navigate'){
  event.respondWith((async()=>{
   try{
    const fresh=await fetch(request);
    if(fresh&&fresh.ok){const cache=await caches.open(CACHE);cache.put('./index.html',fresh.clone())}
    return fresh;
   }catch(e){
    const cache=await caches.open(CACHE);
    return await cache.match(request)||await cache.match('./index.html')||new Response('Application indisponible hors ligne. Ouvre Mon Cycle une première fois avec Internet pour préparer le cache.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
   }
  })());
  return;
 }
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  const cached=await cache.match(request);
  try{
   const fresh=await fetch(request);
   if(fresh&&fresh.ok&&url.pathname.match(/\.(js|css|json|webmanifest)$/i))await cache.put(request,fresh.clone());
   return fresh;
  }catch(e){return cached||Response.error()}
 })());
});
