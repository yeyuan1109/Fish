const CACHE_NAME = 'fish-map-preview-cache-v1';
const ASSETS = ['./','./index.html','./manifest.webmanifest','./sw.js','./icon.svg'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS.map(url=>new Request(url,{cache:'reload'})))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k=>k.startsWith('fish-map-preview-cache-')&&k!==CACHE_NAME).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch', event => {
  if(event.request.method!=='GET'||!event.request.url.startsWith(self.registration.scope))return;
  event.respondWith(caches.open(CACHE_NAME).then(async cache=>{
    const cached=await cache.match(event.request);
    return cached||fetch(event.request).then(resp=>{if(resp.ok)cache.put(event.request,resp.clone());return resp;}).catch(()=>event.request.mode==='navigate'?cache.match('./index.html'):Response.error());
  }));
});
