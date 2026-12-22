/* QARZ-DAFTAR-PRO: internetsiz ishlash uchun. Ma'lumotlar bu yerda emas, telefon xotirasida (localStorage/IndexedDB) saqlanadi. */
const V="qdp-v16";
const CORE=["./","./index.html","./manifest.webmanifest","./privacy.html","./icons/icon-192.png","./icons/icon-512.png","./icons/maskable-512.png","./icons/apple-touch-icon.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith("qdp-")&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
function timeout(ms){return new Promise((_,rej)=>setTimeout(()=>rej(new Error("timeout")),ms))}
self.addEventListener("fetch",e=>{
  const r=e.request;if(r.method!=="GET")return;
  const u=new URL(r.url);if(u.origin!==location.origin)return;
  const page=r.mode==="navigate"||u.pathname.endsWith(".html")||u.pathname.endsWith("/");
  if(page){
    /* Avval internetdan yangi versiya (4 soniya), bo'lmasa saqlangan nusxa */
    e.respondWith((async()=>{const c=await caches.open(V);
      try{const res=await Promise.race([fetch(r,{cache:"no-store"}),timeout(4000)]);if(res&&res.ok){c.put(u.pathname.endsWith("privacy.html")?"./privacy.html":"./index.html",res.clone())}return res}
      catch(err){return (await c.match(u.pathname.endsWith("privacy.html")?"./privacy.html":"./index.html"))||(await c.match(r,{ignoreSearch:true}))||Response.error()}})());
    return}
  e.respondWith(caches.open(V).then(async c=>{const hit=await c.match(r,{ignoreSearch:true});
    const net=fetch(r).then(res=>{if(res&&res.ok)c.put(r,res.clone());return res}).catch(()=>hit);
    return hit||net}));
});
