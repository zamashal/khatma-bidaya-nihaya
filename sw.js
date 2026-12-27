/* يحفظ التطبيق كاملًا على الهاتف. غيّر SHELL عند نشر نسخة جديدة. */
const SHELL='shell-8',MUSHAF='mushaf-v2';
const FILES=['./','index.html','style.css','nights.js','app.js','data/pages.json','manifest.webmanifest','icon-192.png','icon-512.png','icon-180.png','f/sura.woff2','f/amiri-arabic-400-normal.woff2','f/amiri-arabic-700-normal.woff2','f/ibm-plex-sans-arabic-arabic-400-normal.woff2','f/ibm-plex-sans-arabic-arabic-600-normal.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(SHELL).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>(x.startsWith('shell-')&&x!==SHELL)||(x.startsWith('mushaf-')&&x!==MUSHAF)).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith((async()=>{
    const hit=await caches.match(r,{ignoreSearch:true})||(r.mode==='navigate'&&await caches.match('index.html'));
    return hit||fetch(r);
  })());
});
