const root = self.registration.scope;
const cacheName = `spravy-shell-v1:${root}`;
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
  const {request} = event;
  if (request.method !== 'GET' || !request.url.startsWith(root)) return;
  const file = request.url.slice(root.length).split('?')[0];
  if (!/^(|index\.html|manifest\.json|update\.js|spravy_push\.js|flutter_bootstrap\.js|main\.dart\.js|sqflite_sw\.js|sqlite3\.wasm|(?:assets|canvaskit|icons)\/.+)$/.test(file)) return;
  event.respondWith((async()=>{
    const cache = await caches.open(cacheName);
    const key = root+file;
    try {
      const response = await fetch(request);
      if (response.ok) await cache.put(key,response.clone()).catch(()=>{});
      return response;
    } catch {
      return (await cache.match(key)) || Response.error();
    }
  })());
});
self.addEventListener('push',event=>{
  let payload={};
  try {payload=event.data.json();} catch {}
  const task=payload.task ? String(payload.task) : null;
  const due=!payload.notice;
  event.waitUntil(self.registration.showNotification('Справи',{
    body:payload.notice || 'Час розпочати справу',icon:new URL('icons/Icon-192.png',root).href,
    tag:task ? 'spravy-'+task : undefined, data:{task:payload.task},
    renotify:Boolean(task), requireInteraction:Boolean(task && due), silent:false
  }));
});
self.addEventListener('notificationclick',event=>{
  event.notification.close();
  event.waitUntil((async()=>{
    const tabs=await self.clients.matchAll({type:'window',includeUncontrolled:true});
    const tab=tabs.find(client=>client.url.startsWith(root));
    return tab?tab.focus():self.clients.openWindow(root);
  })());
});
