// Fa que la web es pugui instal·lar i s'obri encara que la connexió falli (v78).
// Només toca la pàgina d'entrada: sempre es demana la nova. Si no arriba de seguida (ESPERA), s'obre la desada i la nova queda a punt per al proper cop.
// La pàgina desada és la mateixa que és pública (xifrada). Cap dada, cap crida i cap altra carpeta (foto/, lector/, motor/, v65/) no hi passen.
// Per desactivar-ho: publicar un sw.js amb «self.registration.unregister()» dins de l'activate.
const CAU = "prep-pagina", ESPERA = 300, PORTA = new URL("./", self.location).pathname;
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.mode !== "navigate" || e.request.method !== "GET" || u.origin !== self.location.origin || (u.pathname !== PORTA && u.pathname !== PORTA + "index.html")) return;
  const nova = fetch(PORTA, { cache: "no-cache" }).then(async r => {
    if (r.ok && !r.redirected) await (await caches.open(CAU)).put(PORTA, r.clone());
    return r;
  });
  nova.catch(() => {}); e.waitUntil(nova.catch(() => {}));
  e.respondWith((async () => {
    const desada = await (await caches.open(CAU)).match(PORTA);
    if (!desada) return nova;
    const bona = nova.then(async r => { if (!r.ok) return desada.clone(); await r.clone().arrayBuffer(); return r; }).catch(() => desada.clone());   // sencera, no només començada
    return Promise.race([bona, new Promise(f => setTimeout(() => f(desada.clone()), ESPERA))]);
  })());
});
