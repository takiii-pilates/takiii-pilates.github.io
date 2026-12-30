const CACHE = "pilates-v34";
const ASSETS = [
  "./",
  "./index.html",
  "./admin.html",
  "./manifest.json",
  "./icon.svg",
  "./icon-512.png",
  "./admin-icon.svg",
  "./admin-icon-512.png",
  "./assets/hero.webp",
  "./assets/hero.jpg",
  "./assets/app.css",
  "./assets/config.js",
  "./assets/lib.js",
  "./assets/app.js",
  "./assets/student.js",
  "./assets/admin.js",
  "./assets/admin-app.js",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== self.location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});

self.addEventListener("push", (e) => {
  const data = e.data ? e.data.json() : { title: "takiii pilates reformer", body: "" };
  e.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: "icon.svg",
      tag: "pilates",
      lang: "fa",
      dir: "rtl",
    })
  );
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(
    self.clients.matchAll({ type: "window" }).then((clients) =>
      clients.length ? clients[0].focus() : self.clients.openWindow("./")
    )
  );
});
