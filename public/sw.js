// Jaringan dulu, salinan di perangkat saat offline. Halaman yang pernah dibuka bisa dibuka lagi.
const V = "noymets-v4";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) =>
  e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== V && x !== "noymets-simpan").map((x) => caches.delete(x)))).then(() => self.clients.claim()))
);
self.addEventListener("fetch", (e) => {
  const r = e.request;
  const u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin || u.pathname.startsWith("/__/")) return;
  // Jawaban API berisi data akun, jadi tidak disimpan. Media boleh.
  if (u.pathname.startsWith("/api/")) {
    if (u.pathname === "/api/media") e.respondWith(caches.match(r).then((hit) => hit || fetch(r)));
    return;
  }
  e.respondWith(
    fetch(r)
      .then((res) => {
        if (res.ok) {
          const salin = res.clone();
          e.waitUntil(caches.open(V).then((c) => c.put(r, salin)));
        }
        return res;
      })
      .catch(async () => (await caches.match(r)) || Response.error())
  );
});
