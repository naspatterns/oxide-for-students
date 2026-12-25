// 오프라인용 작업자. 빌드할 때 vite.config.ts가 판 이름과 파일 목록을 채운다.
const VERSION = '__VERSION__';
const PREFIX = 'oxide-for-students-';
const CACHE = PREFIX + VERSION;
const FILES = [/*__FILES__*/];

self.addEventListener('install', (event) => {
  // 'reload'로 받아, 브라우저가 갖고 있던 옛 파일이 새 판에 섞이지 않게 한다.
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(FILES.map((f) => new Request(f, { cache: 'reload' }))))
      .catch((error) =>
        caches.delete(CACHE).then(() => {
          throw error;
        }),
      ),
  );
});

self.addEventListener('activate', (event) => {
  // 같은 주소를 쓰는 다른 앱(oXide 등)의 것은 건드리지 않는다.
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k)),
        ),
      ),
  );
});

// 같은 주소의 다른 앱이나 브라우저가 우리 파일을 지웠으면, 인터넷이 될 때 다시 채운다.
self.addEventListener('message', (event) => {
  if (event.data !== 'refill') return;
  event.waitUntil(
    caches.open(CACHE).then(async (cache) => {
      const have = new Set((await cache.keys()).map((r) => r.url));
      const missing = FILES.filter((f) => !have.has(new URL(f, self.location.href).href));
      if (missing.length > 0) await cache.addAll(missing).catch(() => undefined);
    }),
  );
});

const cached = async (request) => {
  const cache = await caches.open(CACHE);
  return cache.match(request, { ignoreSearch: true, ignoreVary: true });
};

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  if (request.mode === 'navigate') {
    // 페이지는 인터넷이 되면 늘 새것을, 안 되면 갖고 있던 것을 연다.
    event.respondWith(
      fetch(request).catch(async () => (await cached(request)) ?? Response.error()),
    );
  } else {
    event.respondWith(cached(request).then((hit) => hit ?? fetch(request)));
  }
});
