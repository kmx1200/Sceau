const C='atdse-sign-v5',A=['./','index.html','manifest.webmanifest','libs/pdf.min.js','libs/pdf.worker.min.js','libs/pdf-lib.min.js','libs/jszip.min.js','libs/docx-preview.min.js','libs/html2canvas.min.js','icons/icon-192.png','icons/icon-512.png'];
// Une réponse issue d'une redirection (ex. Cloudflare Pages : /index.html -> /) ne peut pas être renvoyée telle quelle à une navigation : on en refait une réponse « propre ».
const clean=async res=>{if(!res.redirected)return res;const b=await res.blob();return new Response(b,{status:res.status,statusText:res.statusText,headers:res.headers})};
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(A.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith((async()=>{
    try{
      const res=await clean(await fetch(r.url,{cache:'no-cache'}));
      if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}
      return res;
    }catch{
      return (await caches.match(r,{ignoreSearch:true}))||(await caches.match('index.html'))||(await caches.match('./'))||Response.error();
    }
  })());
});
