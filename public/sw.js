/**
 * sw.js — Service Worker
 * ─────────────────────────────────────────────────────────────────────────────
 * Runtime cache strategy for the Vite build output.
 *
 * Because Vite adds content hashes to asset filenames (e.g. dashboard-Abc123.js),
 * we can't pre-cache a static list at install time. Instead we use a
 * stale-while-revalidate strategy for all same-origin assets, and always
 * go to the network for Supabase API calls.
 * ─────────────────────────────────────────────────────────────────────────────
 */

const CACHE_NAME = 'fintrack-v2';

/* ── Install: claim clients immediately ──────────────────────────────────── */
self.addEventListener('install', () => self.skipWaiting());

/* ── Activate: remove old caches ─────────────────────────────────────────── */
self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys()
            .then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))))
            .then(() => self.clients.claim())
    );
});

/* ── Fetch: network-first for Supabase, stale-while-revalidate for assets ── */
self.addEventListener('fetch', event => {
    const url = new URL(event.request.url);

    // Always use network for Supabase API calls — never serve stale auth/data
    if (url.hostname.includes('supabase.co')) return;

    // For same-origin GET requests: try cache first, update in background
    if (event.request.method === 'GET' && url.origin === location.origin) {
        event.respondWith(
            caches.open(CACHE_NAME).then(async cache => {
                const cached = await cache.match(event.request);
                const networkFetch = fetch(event.request).then(response => {
                    if (response.ok) cache.put(event.request, response.clone());
                    return response;
                });
                return cached ?? networkFetch;
            })
        );
    }
});
