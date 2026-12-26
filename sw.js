const version='rekishi-trip-1';
const files=['index.html','manifest.webmanifest','cat180.png','cat192.png','cat512.png',...["0.png","2.png","4.png","5.png","6.png","12.png","13.png","29.png","32.png","35.png","36.png","41.png","42.png","50.png","52.png","54.png","55.png","57.png","62.png","64.png","66.png","69.png","70.png","72.png","73.png","74.png","77.png","79.png","87.png"]].map(x=>new URL(x,self.registration.scope).href);
async function fill(){
 const c=await caches.open(version);
 const has=new Set((await c.keys()).map(r=>r.url));
 const todo=files.filter(x=>!has.has(x));
 await Promise.all(Array.from({length:5},async()=>{
  while(todo.length){
   const url=todo.pop(),res=await fetch(url,{cache:'reload'});
   if(!res.ok||res.redirected||url.endsWith('.png')&&!res.headers.get('Content-Type')?.startsWith('image/'))throw Error('asset');
   await c.put(url,res);
  }
 }));
}
self.oninstall=e=>e.waitUntil(fill().then(()=>self.skipWaiting()));
self.onactivate=e=>e.waitUntil(self.clients.claim());
self.onmessage=e=>e.waitUntil(fill().then(()=>e.ports[0].postMessage(true),()=>e.ports[0].postMessage(false)));
self.onfetch=e=>{
 if(e.request.method!=='GET')return;
 const u=new URL(e.request.url);
 if(!u.href.startsWith(self.registration.scope))return;
 const url=u.pathname===new URL(self.registration.scope).pathname?files[0]:u.origin+u.pathname;
 if(files.includes(url))e.respondWith(caches.open(version).then(async c=>await c.match(url)||fetch(e.request)));
};
