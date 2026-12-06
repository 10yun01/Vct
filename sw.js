/* VCT MANAGE offline cache. The version changes on every build so phones pick up new versions. */
const VER="vct-20261206-172742";
const FILES=["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png", "apple-touch-icon.png"];
self.addEventListener("install",e=>{ e.waitUntil(caches.open(VER).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())); });
self.addEventListener("activate",e=>{ e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VER).map(k=>caches.delete(k)))).then(()=>self.clients.claim())); });
self.addEventListener("fetch",e=>{ const r=e.request; if(r.method!=="GET") return; const u=new URL(r.url);
  const font=u.hostname==="fonts.gstatic.com";
  if(u.origin!==location.origin&&!font) return;   /* other sites (save transfer etc.) go straight to the network */
  const page=u.origin===location.origin&&(r.mode==="navigate"||u.pathname.endsWith("/")||u.pathname.endsWith(".html")||u.pathname.endsWith(".webmanifest"));
  if(page){ /* the game page: network first so a new version shows on the next open; cache only when offline */
    e.respondWith(fetch(r,{cache:"no-store"}).then(res=>{ if(res&&res.ok){ const cp=res.clone(); caches.open(VER).then(c=>c.put(u.pathname.endsWith("/")?"index.html":r,cp)); } return res; }).catch(()=>caches.match(r,{ignoreSearch:true}).then(h=>h||caches.match("index.html")))); return; }
  e.respondWith(caches.match(r,{ignoreSearch:u.origin===location.origin}).then(hit=>hit||fetch(r).then(res=>{ if(res&&(res.ok||res.type==="opaque")){ const cp=res.clone(); caches.open(VER).then(c=>c.put(r,cp)); } return res; }).catch(()=>caches.match("index.html")))); });
