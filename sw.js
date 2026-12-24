const C='parasha-1';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['./','index.html','data/index.json','data/halacha.json','data/events.json','data/days.json','data/sum.json','data/topics.json'])))});
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
// Newest from the network; the saved copy only when there is no connection.
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;e.respondWith(fetch(e.request).then(r=>{if(r.ok){const copy=r.clone();caches.open(C).then(c=>c.put(e.request,copy))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
