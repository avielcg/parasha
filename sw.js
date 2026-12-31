/* 1279: the site opens from the device at once and refreshes itself in the background */
const C='parasha-1',FRESH=/\/data\/(days|extra|ext)\.json$/,DAY=864e5*.8;
const il=n=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Jerusalem',year:'numeric',month:'2-digit',day:'2-digit'}).format(Date.now()+n*864e5);
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>grab(c,new Request('./'))).catch(()=>{}))});
/* 1437: once, a window that was opened by the version before the Shabbat closure moves to the new page */
self.addEventListener('activate',e=>e.waitUntil((async()=>{const W=await self.clients.matchAll({type:'window'}),c=await caches.open(C);await self.clients.claim();if(await c.match('shb37'))return;await c.put('shb37',new Response('1'));for(const w of W)w.navigate(w.url).catch(()=>{})})()));
// Every saved copy remembers when it came, and with which version of the site
let gen;const genOf=async c=>gen??=await c.match('gen19').then(r=>r?r.text():'');
const put=async(c,key,r)=>{const h=new Headers(r.headers);h.set('x-at',Date.now());h.set('x-gen',await genOf(c));h.delete('content-encoding');h.delete('content-length');await c.put(key,new Response(await r.blob(),{status:200,headers:h}))};
const grab=async(c,req,opt)=>{const r=await fetch(req.url,{cache:'no-cache',...opt});if(r.ok&&r.status===200)await put(c,req.url,r.clone());return r};
const late=(p,ms)=>Promise.race([p,new Promise((_,n)=>setTimeout(()=>n(Error('late')),ms))]);
async function page(e,c){const key=new URL('./',self.registration.scope).href,had=await c.match(key),net=(async()=>{const r=await fetch(key,{cache:'no-cache'});if(!r.ok)return r;const t=await r.clone().text(),n=String(t.length)+'.'+hash(t);const g=await genOf(c);if(n!==g){gen=n;await c.put('gen19',new Response(n));await put(c,key,r.clone());if(had&&g)for(const w of await self.clients.matchAll({type:'window'}))w.postMessage('new19')}return r})();
 if(had){e.waitUntil(net.catch(()=>{}));return had}return net}
const hash=t=>{let h=5381;for(let i=0;i<t.length;i+=7)h=(h*33^t.charCodeAt(i))>>>0;return h.toString(36)};
async function data(e,c,req){const had=await c.match(req.url),u=new URL(req.url);if(!had)return grab(c,req);
 if(FRESH.test(u.pathname)){const t=await had.clone().text(),ev=+new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Jerusalem',hour:'2-digit',hour12:false}).format()>=16;if(t.includes(il(0))&&(!ev||t.includes(il(1)))){e.waitUntil(grab(c,req).catch(()=>{}));return had}return late(grab(c,req),1500).catch(()=>had)}
 const g=await genOf(c);if(had.headers.get('x-gen')!==g&&/\/data\/(days|daf|week|plus|ms|rb|sm|fonts)\/|\/data\/[A-Z]/.test(u.pathname)){e.waitUntil(grab(c,req).catch(()=>{}));return had}if(had.headers.get('x-gen')!==g)return late(grab(c,req),900).then(r=>r.ok?r:had).catch(()=>had);
 if(Date.now()-(+had.headers.get('x-at')||0)>DAY)e.waitUntil(grab(c,req).catch(()=>{}));return had}
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET'||u.origin!==location.origin||q.headers.has('range')||!q.url.startsWith(self.registration.scope))return;
 e.respondWith(caches.open(C).then(c=>q.mode==='navigate'&&/\/(index\.html)?$/.test(u.pathname)?page(e,c):data(e,c,q)).catch(()=>fetch(q)))});
self.addEventListener('message',e=>{const L=e.data?.keep;if(!Array.isArray(L))return;e.waitUntil(caches.open(C).then(async c=>{for(const u of L.slice(0,160)){if(!u.startsWith(self.registration.scope)||/\/sw\.js$/.test(u))continue;const h=await c.match(u);if(!h||h.headers.get('x-gen')!==await genOf(c))await fetch(u).then(r=>r.ok&&r.status===200?put(c,u,r):0).catch(()=>{})}}))});
