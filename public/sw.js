/* Only public static assets are eligible. Never cache HTML from the app,
   session data, API results, uploads, map tiles or server component payloads. */
const PREFIX = "dawa-ai-public-";
const CACHE = PREFIX + "v1";
const OFFLINE = "/offline.html";
const SHELL = [OFFLINE, "/dawa-192.png", "/dawa-512.png", "/manifest.webmanifest"];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache =>
    cache.addAll(SHELL.map(path => new Request(path, { cache: "reload", credentials: "omit" })))
  ));
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(key => key.startsWith(PREFIX) && key !== CACHE).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

async function asset(request) {
  const cache = await caches.open(CACHE).catch(() => null);
  const hit = await cache?.match(request).catch(() => null);
  if (hit) return hit;
  const response = await fetch(request);
  if (cache && response.status === 200 && !response.redirected &&
      !/private|no-store/i.test(response.headers.get("Cache-Control") || "") &&
      /javascript|text\/css|font\//i.test(response.headers.get("Content-Type") || "")) {
    try {
      await cache.put(request, response.clone());
      const keys = (await cache.keys()).filter(key => !SHELL.includes(new URL(key.url).pathname));
      await Promise.all(keys.slice(0, Math.max(0, keys.length - 80)).map(key => cache.delete(key)));
    } catch {
      // Storage may be unavailable in private mode. Keep the network response.
    }
  }
  return response;
}

self.addEventListener("fetch", event => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin ||
      /^\/api(?:\/|$)/.test(url.pathname) || req.headers.has("RSC") ||
      req.headers.has("Range") || req.headers.has("Authorization")) return;
  if (req.mode === "navigate") {
    event.respondWith(fetch(req).catch(async () =>
      (await caches.match(OFFLINE, { cacheName: CACHE }).catch(() => null)) ||
      new Response("Offline. Reconnect and reload Dawa-AI.", { headers: { "Content-Type": "text/plain" } })
    ));
  } else if (!url.search && (SHELL.includes(url.pathname) ||
      /^\/_next\/static\/(chunks|css|media)\/.+[a-f0-9]{8,}[^/]*\.(js|css|woff2?)$/i.test(url.pathname))) {
    event.respondWith(asset(req));
  }
});
