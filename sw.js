/* يحفظ التطبيق كاملًا على الهاتف. غيّر SHELL عند نشر نسخة جديدة. */
const SHELL='shell-18',MUSHAF='mushaf-v3',PREV='mushaf-v2';      // PREV تبقى حتى يكتمل تحميل الملفات الأصلية
const FILES=['./','index.html','style.css','nights.js','app.js','data/pages.json','data/mushaf-sha256.txt','manifest.webmanifest','icon-192.png','icon-512.png','icon-180.png','f/QPC1BSML.ttf','f/amiri-arabic-400-normal.woff2','f/amiri-arabic-700-normal.woff2','f/ibm-plex-sans-arabic-arabic-400-normal.woff2','f/ibm-plex-sans-arabic-arabic-600-normal.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(SHELL).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(async()=>{
  // النسخ الأقدم من ٩ ليس فيها زر تحديث، فتُستبدل مباشرة. وما بعدها ينتظر ضغط المستخدم على «تحديث»
  if((await caches.keys()).some(k=>/^shell-[1-8]$/.test(k)))return self.skipWaiting();
})));
self.addEventListener('message',e=>{if(e.data==='activate')self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>(x.startsWith('shell-')&&x!==SHELL)||(x.startsWith('mushaf-')&&x!==MUSHAF&&x!==PREV)).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith((async()=>{
    const from=(q,cacheName)=>caches.match(q,{ignoreSearch:true,cacheName});      // من ملفات هذه النسخة وحدها، لا من نسخة تنتظر
    const hit=await from(r,SHELL)||await from(r,MUSHAF)||(r.mode==='navigate'&&await from('index.html',SHELL));
    if(hit)return hit;
    if(r.cache==='reload'||!/\/f\/p\d/.test(u.pathname))return fetch(r);
    // صفحة لم يُحفظ ملفها الأصلي بعد: من الشبكة، فإن تعذّرت فمن الحفظ السابق
    const net=fetch(r),old=await from(r,PREV);if(!old)return net;
    return Promise.race([net.then(x=>x.ok?x:old),new Promise(k=>setTimeout(()=>k(old),navigator.onLine?4000:0))]).catch(()=>old);
  })());
});
