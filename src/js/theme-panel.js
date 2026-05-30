/**
 * theme-panel.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Injects the theme toggle button and bottom-sheet panel into any page.
 * Call initThemePanel() after DOMContentLoaded.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { COLOR_THEMES, BRIGHTNESS_MODES, getSavedMode, getSavedColor, applyTheme } from './theme.js';

const SWATCHES = {
    default: '#6366f1',
    neon:    '#a855f7',
    red:     '#dc2626',
    ocean:   '#0284c7',
    forest:  '#16a34a',
    gold:    '#d97706',
};

export function initThemePanel() {
    _injectHTML();
    _bindEvents();
    _syncUI();
}

function _injectHTML() {
    // Toggle button (fixed top-right)
    const btn = document.createElement('button');
    btn.className      = 'theme-toggle-btn';
    btn.id             = 'theme-toggle-btn';
    btn.setAttribute('aria-label', 'Personalizar tema');
    btn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24"
        fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="4"/>
        <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41
                 M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>
    </svg>`;
    document.body.appendChild(btn);

    // Overlay + bottom sheet
    const overlay = document.createElement('div');
    overlay.className = 'theme-panel-overlay';
    overlay.id        = 'theme-panel-overlay';

    const lang = document.documentElement.lang || 'pt-BR';
    const ptBR = lang.startsWith('pt');

    overlay.innerHTML = `
        <div class="theme-panel" role="dialog" aria-modal="true"
             aria-label="${ptBR ? 'Personalizar tema' : 'Customize theme'}">
            <div class="theme-panel-handle"></div>

            <h3>${ptBR ? 'Aparência' : 'Appearance'}</h3>
            <div class="theme-brightness-row" id="brightness-row">
                ${BRIGHTNESS_MODES.map(m => `
                    <button class="theme-mode-btn" data-mode="${m.id}">
                        <span>${_modeIcon(m.id)}</span>
                        <span>${ptBR ? m.label : m.labelEn}</span>
                    </button>
                `).join('')}
            </div>

            <h3>${ptBR ? 'Cor' : 'Color'}</h3>
            <div class="theme-color-grid" id="color-grid">
                ${COLOR_THEMES.map(t => `
                    <button class="theme-color-btn" data-color="${t.id}">
                        <span class="theme-swatch" style="background:${SWATCHES[t.id]}"></span>
                        <span>${ptBR ? t.label : t.labelEn}</span>
                    </button>
                `).join('')}
            </div>
        </div>
    `;
    document.body.appendChild(overlay);
}

function _bindEvents() {
    const overlay = document.getElementById('theme-panel-overlay');
    const toggleBtn = document.getElementById('theme-toggle-btn');

    // Open/close
    toggleBtn.addEventListener('click', () => overlay.classList.toggle('open'));
    overlay.addEventListener('click', e => {
        if (e.target === overlay) overlay.classList.remove('open');
    });

    // Brightness selection
    document.getElementById('brightness-row').addEventListener('click', e => {
        const btn = e.target.closest('[data-mode]');
        if (!btn) return;
        applyTheme(btn.dataset.mode, getSavedColor());
        _syncUI();
    });

    // Color selection
    document.getElementById('color-grid').addEventListener('click', e => {
        const btn = e.target.closest('[data-color]');
        if (!btn) return;
        applyTheme(getSavedMode(), btn.dataset.color);
        _syncUI();
    });
}

function _syncUI() {
    const mode  = getSavedMode();
    const color = getSavedColor();

    document.querySelectorAll('.theme-mode-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.mode === mode);
    });
    document.querySelectorAll('.theme-color-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.color === color);
    });
}

function _modeIcon(id) {
    return { system: '💻', light: '☀️', dark: '🌙' }[id] ?? '🎨';
}
