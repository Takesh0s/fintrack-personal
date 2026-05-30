/**
 * sw.js — Service Worker
 * ─────────────────────────────────────────────────────────────────────────────
 * Implements a cache-first strategy for static assets (HTML, CSS, JS).
 * Network requests to Supabase always bypass the cache.
 * ─────────────────────────────────────────────────────────────────────────────
 */

const CACHE_NAME = 'fintrack-v1';

const STATIC_ASSETS = [
    './',
    './index.html',
    './dashboard.html',
    './transactions.html',
    './settings.html',
    './css/main.css',
    './css/components.css',
    './js/config.js',
    './js/supabase-client.js',
    './js/auth.js',
    './js/dashboard.js',
    './js/transactions.js',
    './js/settings.js',
    './manifest.json',
];

/* ── Install: pre-cache static shell ─────────────────────────────────────── */
self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(STATIC_ASSETS))
            .then(() => self.skipWaiting())
    );
});

/* ── Activate: remove old caches ─────────────────────────────────────────── */
self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys().then(keys =>
            Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
        ).then(() => self.clients.claim())
    );
});

/* ── Fetch: cache-first for static, network-only for Supabase ────────────── */
self.addEventListener('fetch', event => {
    const url = new URL(event.request.url);

    // Always go to the network for Supabase API calls
    if (url.hostname.includes('supabase.co') || url.hostname.includes('jsdelivr.net')) {
        return; // Default browser fetch
    }

    event.respondWith(
        caches.match(event.request).then(cached => {
            if (cached) return cached;

            return fetch(event.request).then(response => {
                // Only cache successful GET responses
                if (!response || response.status !== 200 || event.request.method !== 'GET') {
                    return response;
                }
                const clone = response.clone();
                caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
                return response;
            });
        })
    );
});
