// schedule-share A동 서비스 워커
// 화면 파일만 캐시하고, Supabase 같은 서버 통신은 절대 캐시 안 함
const CACHE = 'schedule-share-A-v2';   // 옛 캐시 정리용으로 v2로 올림 (이후 index.html만 바꿔도 즉시 반영됨)
const SHELL = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  // 다른 도메인(Supabase, CDN 등)이나 GET 아닌 요청은 그냥 통과
  if (url.origin !== location.origin || e.request.method !== 'GET') return;
  // 네트워크 우선 → 실패하면 캐시 (항상 최신 버전 유지)
  e.respondWith(
    // cache:'no-store' → 브라우저 HTTP 캐시(깃허브 페이지는 최대 10분)를 건너뛰고 항상 서버에서 새로 받음
    fetch(e.request, { cache: 'no-store' }).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
      return res;
    }).catch(() => caches.match(e.request))
  );
});
