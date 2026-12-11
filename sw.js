// يحفظ التطبيق ونص القرآن في الهاتف ليعمل دون إنترنت، ويجلب آخر نسخة كلما وُجد اتصال
const CACHE='linataahad-v57';
const FILES=['./','./index.html','./quran.json','./mtx.json','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable.png','./apple-touch-icon.png','./fonts/warsh_kfgqpc.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.all(FILES.map(u=>fetch(new Request(u,{cache:'reload'})).then(r=>{if(r.ok)return c.put(u,r)})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET'||new URL(req.url).origin!==location.origin)return;
  const isPage=req.mode==='navigate'||/\/(index\.html)?$/.test(new URL(req.url).pathname);
  e.respondWith(caches.open(CACHE).then(async c=>{
    if(isPage){
      // الصفحة: الشبكة أولًا (بحد 4 ثوانٍ) ثم المحفوظ
      const net=fetch(new Request(req.url,{cache:'no-store'})).then(r=>{if(r&&r.ok)c.put('./index.html',r.clone());return r});
      const timeout=new Promise(res=>setTimeout(()=>res(null),4000));
      try{const r=await Promise.race([net,timeout]);if(r&&r.ok)return r;}catch(_){}
      return (await c.match('./index.html'))||(await c.match('./'))||fetch(req);
    }
    const hit=await c.match(req,{ignoreSearch:true});
    const net=fetch(req).then(r=>{if(r&&r.ok)c.put(req,r.clone());return r}).catch(()=>null);
    return hit||(await net);
  }))});
