/* Erst Internet (damit Updates ankommen), ohne Netz die gespeicherte Kopie */
const CACHE="einkauf";
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.add("./")));self.skipWaiting()});
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",e=>{
  const r=e.request;
  if(r.method!=="GET"||new URL(r.url).origin!==location.origin)return;
  e.respondWith(fetch(r).then(res=>{
    if(res.ok){const copy=res.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put(r,copy)))}
    return res;
  }).catch(async()=>(await caches.match(r,{ignoreSearch:true}))||(r.mode==="navigate"?caches.match("./"):Response.error())));
});
