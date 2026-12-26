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
/* Mitteilungen vom Daten-Repo; antippen öffnet die App oder holt sie nach vorn */
self.addEventListener("push",e=>{let d={};try{d=e.data.json()}catch(x){}
 e.waitUntil(self.registration.showNotification(String(d.title||"KingStats"),{body:String(d.body||""),icon:"icon-180.png",tag:String(d.tag||"kingstats"),renotify:true}))});
self.addEventListener("notificationclick",e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(L=>L.length?L[0].focus():self.clients.openWindow("./")))});
