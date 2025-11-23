const CACHE_NAME='disasteralert-v1'
const STATIC_ASSETS=[
  './',
  './index.html',
  './styles.css',
  './app.js',
  'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css',
  'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js',
  'https://unpkg.com/leaflet.heat/dist/leaflet-heat.js'
]
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE_NAME).then(c=>c.addAll(STATIC_ASSETS)))})
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE_NAME).map(k=>caches.delete(k)))))})
function cacheFirst(req){return caches.match(req).then(c=>c||fetch(req).then(r=>{const copy=r.clone();caches.open(CACHE_NAME).then(cache=>cache.put(req,copy));return r}))}
function networkFirst(req){return fetch(req).then(r=>{const copy=r.clone();caches.open(CACHE_NAME).then(cache=>cache.put(req,copy));return r}).catch(()=>caches.match(req))}
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url)
  if(e.request.method==='GET'){
    if(url.origin===location.origin){
      if(url.pathname.endsWith('.html')||url.pathname.endsWith('.css')||url.pathname.endsWith('.js')||url.pathname==='/'||url.pathname===''){
        e.respondWith(cacheFirst(e.request));
        return
      }
      if(url.pathname.startsWith('/api/')){
        e.respondWith(networkFirst(e.request))
        return
      }
    } else {
      if(url.hostname.includes('unpkg.com')){
        e.respondWith(cacheFirst(e.request))
        return
      }
    }
  }
})
