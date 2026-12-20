const CACHE='safe-zone-v1-20261218';
const ASSETS=['./','./index.html','./style.css','./app.js','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('safe-zone-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
function storeShare(payload){return new Promise((resolve,reject)=>{const req=indexedDB.open('safe-zone',1);req.onupgradeneeded=()=>{const db=req.result;if(!db.objectStoreNames.contains('items'))db.createObjectStore('items',{keyPath:'id'});if(!db.objectStoreNames.contains('meta'))db.createObjectStore('meta');if(!db.objectStoreNames.contains('shares'))db.createObjectStore('shares',{autoIncrement:true})};req.onerror=()=>reject(req.error);req.onsuccess=()=>{const db=req.result,t=db.transaction('shares','readwrite');t.objectStore('shares').add(payload);t.oncomplete=()=>{db.close();resolve()};t.onerror=()=>{db.close();reject(t.error)}}})}
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method==='POST'&&u.pathname.endsWith('/share-receive')){e.respondWith((async()=>{try{const fd=await e.request.formData();await storeShare({title:String(fd.get('title')||''),text:String(fd.get('text')||''),url:String(fd.get('url')||''),files:fd.getAll('files').filter(f=>f instanceof Blob)});return Response.redirect(new URL('./index.html#shared',self.registration.scope).href,303)}catch(err){return new Response('تعذر حفظ المشاركة. افتح SAFE ZONE واستورد الملف يدويًا.',{status:500,headers:{'Content-Type':'text/plain;charset=utf-8'}})}})());return}
 if(e.request.method!=='GET'||u.origin!==location.origin)return;
 if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).catch(()=>caches.match('./index.html')));return}
 e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request).then(r=>{if(r.ok&&ASSETS.some(a=>new URL(a,self.registration.scope).href===e.request.url)){const c=r.clone();caches.open(CACHE).then(cache=>cache.put(e.request,c))}return r})));
});
