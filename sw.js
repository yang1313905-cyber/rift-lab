const cacheName='rift-lab-86e32d924972'
const root=new URL('./',self.location.href).href
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const c=await caches.open(cacheName)
 await c.add(new Request(root,{cache:'reload'}))
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const all=await caches.keys()
 await Promise.all(all.filter(k=>k.startsWith('rift-lab-')&&k!==cacheName).map(k=>caches.delete(k)))
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 if(event.request.mode!=='navigate'||!event.request.url.startsWith(root))return
 event.respondWith((async()=>{
  const c=await caches.open(cacheName)
  try{
   const r=await fetch(event.request)
   if(r.ok)return r
   return await c.match(root)||r
  }catch{return await c.match(root)||Response.error()}
 })())
})
