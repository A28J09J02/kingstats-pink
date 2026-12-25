/* Start ohne Netz: Seite zuerst frisch vom Netz (höchstens 3 s), sonst aus dem Speicher. Datenbanken, Symbole und Scanner zuerst aus dem Speicher.
   Anfragen an GitHub und Open Food Facts laufen nie hier durch. */
const APP="kpink-app-1",KERN=["index.html","manifest.webmanifest","icon-180.png","daten/bls.json","daten/off_de.json"];
self.addEventListener("install",e=>e.waitUntil(caches.open(APP).then(c=>Promise.all(KERN.map(f=>c.add(new Request(f,{cache:"no-cache"})).catch(()=>{})))).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("kpink-app-")&&x!==APP).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{const r=e.request,u=new URL(r.url);if(r.method!=="GET"||u.origin!==self.location.origin||u.pathname.endsWith("version.txt"))return;
 e.respondWith((async()=>{const c=await caches.open(APP),nav=r.mode==="navigate",key=nav?"index.html":r,hit=await c.match(key);
  const netz=fetch(nav?new Request(r.url,{cache:"no-cache"}):r).then(x=>{if(x.ok)c.put(key,x.clone());return x});
  if(!nav&&hit){netz.catch(()=>{});return hit}if(!hit)return netz;
  return Promise.race([netz,new Promise(k=>setTimeout(k,3000,hit))]).catch(()=>hit)})())});
