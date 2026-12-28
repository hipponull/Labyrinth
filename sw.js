/* Network first, so a new release shows up as soon as you're online; cache when you're not.
   Only ever touches caches named labyrinth-*: other games share this github.io origin. */
var C='labyrinth-2026.12.28-d',F=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(C).then(function(c){return c.addAll(F.map(function(u){return new Request(u,{cache:'reload'});}));}));self.skipWaiting();});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x.indexOf('labyrinth-')===0&&x!==C;}).map(function(x){return caches.delete(x);}));}));self.clients.claim();});
self.addEventListener('fetch',function(e){
  var u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.endsWith('version.json'))return;
  e.respondWith(fetch(e.request,{cache:'no-cache'}).then(function(r){if(r.ok){var cp=r.clone();caches.open(C).then(function(c){c.put(e.request,cp);});}return r;})
    .catch(function(){return caches.open(C).then(function(c){return c.match(e.request,{ignoreSearch:true}).then(function(m){return m||(e.request.mode==='navigate'?c.match('index.html'):Response.error());});});}));
});
