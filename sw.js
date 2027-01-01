'use strict';
// Incrémenter BUILD (et la balise app-version d'index.html) à chaque livraison.
const BUILD = '1.3.0';
const ROOT = new URL(self.registration.scope);
const BASE = 'calendrier-des-pwa:' + ROOT.href + ':';
const CACHE = BASE + BUILD;
const INDEX = new URL('index.html', ROOT).href;
const ASSETS = ['index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png']
  .map(path => new URL(path, ROOT).href);
const ASSET_SET = new Set(ASSETS);
let installing = null;

// Télécharge toutes les ressources avant d'activer le nouveau worker.
// Le contrôle du numéro de version évite une mise à jour mixte si le CDN
// sert momentanément l'ancien HTML avec le nouveau service worker.
function precache() {
  if (installing) return installing;
  installing = (async () => {
    const responses = await Promise.all(ASSETS.map(async url => {
      const response = await fetch(new Request(url, { cache: 'reload', credentials: 'same-origin' }));
      if (!response.ok || response.type === 'opaque') throw new Error('Ressource indisponible : ' + url);
      if (url === INDEX) {
        const html = await response.clone().text();
        if (!html.includes('<meta name="app-version" content="' + BUILD + '">')) {
          throw new Error('Le déploiement de cette version n’est pas encore complet.');
        }
      }
      return [url, response];
    }));
    const cache = await caches.open(CACHE);
    await Promise.all(responses.map(([url, response]) => cache.put(url, response)));
  })().finally(() => { installing = null; });
  return installing;
}

async function completeCache(repair = false) {
  async function check() {
    const cache = await caches.open(CACHE);
    const files = await Promise.all(ASSETS.map(url => cache.match(url)));
    return files.every(Boolean);
  }
  if (await check()) return true;
  if (!repair) return false;
  try { await precache(); return await check(); }
  catch (_) { return false; }
}

self.addEventListener('install', event => {
  // Pas de skipWaiting automatique : on laisse l'utilisateur terminer sa session.
  event.waitUntil(precache());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    // Nettoyer exclusivement les versions de CETTE application, sous CE chemin.
    for (const key of await caches.keys()) {
      if (key.startsWith(BASE) && key !== CACHE) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  const data = event.data || {};
  if (data.type === 'SKIP_WAITING') {
    event.waitUntil(self.skipWaiting());
  } else if (data.type === 'CHECK_CACHE') {
    event.waitUntil((async () => {
      let ready = false;
      try { ready = await completeCache(true); } catch (_) {}
      if (event.ports[0]) event.ports[0].postMessage({ type: 'CACHE_STATUS', ready, version: BUILD });
    })());
  }
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== ROOT.origin || !url.pathname.startsWith(ROOT.pathname)) return;
  // Seul le shell de l'application et ses ressources sont gérés. Pas de cache
  // des pages d'autres dépôts, des API ou des ressources tierces.
  const navigation = request.mode === 'navigate';
  const shellNavigation = navigation && (url.pathname === ROOT.pathname || url.href.split(/[?#]/)[0] === INDEX);
  const canonical = shellNavigation ? INDEX : url.href.split(/[?#]/)[0];
  if (!shellNavigation && !ASSET_SET.has(canonical)) return;
  event.respondWith((async () => {
    try {
      const cache = await caches.open(CACHE);
      const cached = await cache.match(canonical);
      if (cached) return cached;
    } catch (_) {}
    // Le cache peut avoir été effacé par le système. Retour au réseau si possible.
    // Ne jamais injecter une nouvelle version dans le cache de l'ancien worker.
    try { return await fetch(request); }
    catch (_) {
      if (shellNavigation) {
        return new Response('<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Calendrier hors ligne</title><body style="background:#100b15;color:#f6f2f7;font:16px system-ui;padding:24px"><h1>Connexion nécessaire</h1><p>Le cache de l’application est absent. Reconnecte-toi à Internet et rouvre le calendrier.</p></body></html>', { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
      }
      return new Response('', { status: 503 });
    }
  })());
});
