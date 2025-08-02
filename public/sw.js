const CACHE_NAME = "speech-app-v1";
const MODELS_TO_CACHE = [
  "/models/whisper-tiny.wasm",
  "/models/tts-model.bin",
  "/workers/whisper-worker.js",
  "/workers/tts-worker.js",
];

const STATIC_ASSETS = ["/", "/manifest.json", ...MODELS_TO_CACHE];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log("Caching models and assets...");
      return cache.addAll(STATIC_ASSETS);
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.url.includes("/api/openai")) {
    // Always fetch OpenAI calls from network
    return;
  }

  event.respondWith(
    caches.match(event.request).then((response) => {
      return response || fetch(event.request);
    })
  );
});
