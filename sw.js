// Fa que la web es pugui instal·lar i s'obri encara que la connexió falli (v78).
// Només toca la pàgina d'entrada: sempre es demana la nova, i la desada només serveix si no hi ha connexió o triga més de 5 segons.
// La pàgina desada és la mateixa que és pública (xifrada). Cap dada, cap crida i cap altra carpeta (foto/, lector/, motor/, v65/) no hi passen.
// Per desactivar-ho: publicar un sw.js amb «self.registration.unregister()» dins de l'activate.
const CAU = "prep-pagina", PORTA = new URL("./", self.location).pathname;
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
    const bona = nova.then(r => r.ok ? r : desada.clone(), () => desada.clone());
    return Promise.race([bona, new Promise(f => setTimeout(() => f(desada.clone()), 5000))]);
  })());
});
