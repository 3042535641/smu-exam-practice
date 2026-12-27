const V='clin-review-27-01-v3',files=['./','./index.html','./app.js','./review.bin','./atlas.bin'];
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(V);await c.addAll(files);await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);u.hash='';if(e.request.method==='GET'&&files.some(f=>new URL(f,self.registration.scope).href===u.href))e.respondWith(caches.open(V).then(c=>c.match(u.href)).then(r=>r||fetch(e.request)))})
