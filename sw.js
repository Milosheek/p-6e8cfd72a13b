const prefix='vault:'+self.registration.scope+':';
const version=prefix+'15e87390e7c5e4dcffc43778203eb466';
const files=['./','index.html','unlock.js','icon-192.png','icon-512.png','manifest.webmanifest','data.bin'];
const urls=files.map(f=>new URL(f,self.registration.scope).href);
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const cache=await caches.open(version);
  await cache.addAll(urls.map(url=>new Request(url,{cache:'reload'})));
  await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const name of await caches.keys()) if(name.startsWith(prefix)&&name!==version) await caches.delete(name);
  await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const url=new URL(e.request.url);
  url.search='';
  if(!urls.includes(url.href))return;
  e.respondWith(caches.open(version).then(async cache=>(await cache.match(url.href))||fetch(e.request)));
});
