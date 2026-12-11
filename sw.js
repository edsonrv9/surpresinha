// Funciona sem internet: guarda o app na primeira visita.
// A página tenta a rede primeiro (para receber atualizações) e cai no que está guardado quando está offline.
const VERSAO='surpresinha-v1';
const BASE=['./','./index.html','./manifest.webmanifest','./icone-192.png','./icone-512.png','./icone-maskable-512.png','./apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSAO).then(c=>c.addAll(BASE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSAO).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 if(u.origin===location.origin){
  if(r.mode==='navigate'||u.pathname.endsWith('/index.html')){
   e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(VERSAO).then(c=>c.put('./index.html',cp));return res}).catch(()=>caches.match('./index.html')));return}
  e.respondWith(caches.match(r).then(m=>m||fetch(r)));return}
 // Fontes do Google: usa a guardada e atualiza por trás; sem internet, o app usa a fonte do sistema.
 if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){
  e.respondWith(caches.open(VERSAO).then(c=>c.match(r).then(m=>{const rede=fetch(r).then(res=>{c.put(r,res.clone());return res}).catch(()=>m);return m||rede})))}
});
