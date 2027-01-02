const V='clin-review-27-01-full793',base=self.registration.scope;
const names=['./index.html','./app.js?v=full793','./review.bin?v=full793','./atlas.bin?v=full793'];
const urls=names.map(path=>new URL(path,base).href);
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const c=await caches.open(V);
 await c.addAll(urls.map(url=>new Request(url,{cache:'reload',referrerPolicy:'no-referrer'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return;
 const u=new URL(event.request.url);u.hash='';
 const path=u.origin+u.pathname;
 const url=event.request.mode==='navigate'&&(path===base||path===urls[0])?urls[0]:u.href;
 if(urls.includes(url))event.respondWith(caches.open(V).then(c=>c.match(url)).then(r=>r||fetch(event.request)))
});
