// Every project on this origin shares one cache store: only touch our own names.
const CACHE_PREFIX = "os-shell-cache-";
const CACHE_NAME = CACHE_PREFIX + "v10";
const STATIC_MEDIA_RE = /\.(?:png|jpe?g|webp|gif|svg|ico|woff2?|ttf|otf)$/i;

const CORE_ASSETS = [
  "./",
  "./desktop.html",
  "./gallery.html",
  "./components.html",
  "./settings.html",
  "./manifest.webmanifest",
  "./assets/css/demo.css",
  "./assets/js/boot.js",
  "./assets/js/window.js",
  "./assets/js/controls.js",
  "./assets/js/prefs.js",
  "./assets/js/tint.js",
  "./assets/js/theme-loader.js",
  "./assets/js/foldable.js",
  "./assets/js/pwa.js",
  "./assets/js/desktop-apps.js",
  "./assets/js/context-menu.js",
  "./assets/js/token-inspector.js",
  "./assets/js/console.js",
  "./assets/js/carousel.js",
  "./dist/themes.json",
  "./dist/core.css",
  "./dist/blue-future.css",
  "./dist/windows95.css",
  "./dist/winxp-luna.css",
  "./assets/icons/icons.svg",
  "./assets/icons/pwa-icon.svg",
  "./assets/icons/pwa-192.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(
        CORE_ASSETS.map((url) =>
          cache.add(new Request(url, { cache: "reload" })).catch(() => null)
        )
      )
    )
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((k) => k.startsWith(CACHE_PREFIX) && k !== CACHE_NAME).map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", (event) => {
  if (event?.data?.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

function cacheKeyFor(url) {
  return url.origin + url.pathname;
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  let url;
  try {
    url = new URL(req.url);
  } catch (_) {
    return;
  }
  if (url.origin !== self.location.origin) return;
  if (url.protocol !== "http:" && url.protocol !== "https:") return;

  const cacheKey = cacheKeyFor(url);

  if (req.mode === "navigate" || !STATIC_MEDIA_RE.test(url.pathname)) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok && res.type !== "opaque") {
            const copy = res.clone();
            const putPromise = caches.open(CACHE_NAME).then((cache) => cache.put(cacheKey, copy)).catch(() => {});
            if (typeof event.waitUntil === "function") event.waitUntil(putPromise);
          }
          return res;
        })
        .catch(() =>
          caches.match(cacheKey, { cacheName: CACHE_NAME }).then((hit) => {
            if (hit) return hit;
            const offlineRes = () =>
              typeof Response !== "undefined" && typeof Response.error === "function"
                ? Response.error()
                : new Response("Offline", { status: 503 });
            if (req.mode === "navigate") {
              return caches.match("./desktop.html", { cacheName: CACHE_NAME }).then((fb) => fb || offlineRes());
            }
            return offlineRes();
          })
        )
    );
    return;
  }

  event.respondWith(
    caches.match(cacheKey, { cacheName: CACHE_NAME }).then((cached) => {
      const fresh = fetch(req)
        .then((res) => {
          if (res && res.ok && res.type !== "opaque") {
            const copy = res.clone();
            return caches.open(CACHE_NAME).then((cache) => cache.put(cacheKey, copy)).catch(() => {}).then(() => res);
          }
          return res;
        })
        .catch(() => cached || (typeof Response !== "undefined" && typeof Response.error === "function"
          ? Response.error()
          : new Response("Offline", { status: 503 })));
      if (typeof event.waitUntil === "function") event.waitUntil(fresh);
      return cached || fresh;
    })
  );
});
