/**
 * vite.config.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Vite build configuration.
 * Multi-page app (MPA) — each HTML file becomes a separate entry point.
 * Environment variables prefixed with VITE_ are injected at build time.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { resolve } from 'path';
import { defineConfig } from 'vite';

export default defineConfig({
  // Resolve project root so all HTML files are discovered
  root: resolve(__dirname, 'src'),

  build: {
    outDir: resolve(__dirname, 'dist'),
    emptyOutDir: true,

    rollupOptions: {
      // Declare every HTML page as an entry point
      input: {
        index:        resolve(__dirname, 'src/index.html'),
        dashboard:    resolve(__dirname, 'src/dashboard.html'),
        transactions: resolve(__dirname, 'src/transactions.html'),
        settings:     resolve(__dirname, 'src/settings.html'),
      },
    },
  },

  // Dev server: serve from src/, proxy nothing (Supabase is called directly)
  server: {
    port: 3000,
    open: '/index.html',
  },
});
