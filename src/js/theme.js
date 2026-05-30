/**
 * theme.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Theme management: color schemes + light/dark/system mode.
 *
 * Persists selections in localStorage so they survive page navigation.
 * Applied on every page load via a tiny inline script in each HTML head
 * (prevents flash of wrong theme).
 * ─────────────────────────────────────────────────────────────────────────────
 */

/** Available color accent themes */
export const COLOR_THEMES = [
    { id: 'default', label: 'Padrão',   labelEn: 'Default'  },
    { id: 'neon',    label: 'Neon',     labelEn: 'Neon'     },
    { id: 'red',     label: 'Vermelho', labelEn: 'Red'      },
    { id: 'ocean',   label: 'Oceano',   labelEn: 'Ocean'    },
    { id: 'forest',  label: 'Floresta', labelEn: 'Forest'   },
    { id: 'gold',    label: 'Ouro',     labelEn: 'Gold'     },
];

/** Available brightness modes */
export const BRIGHTNESS_MODES = [
    { id: 'system', label: 'Sistema',  labelEn: 'System'  },
    { id: 'light',  label: 'Claro',    labelEn: 'Light'   },
    { id: 'dark',   label: 'Escuro',   labelEn: 'Dark'    },
];

const LS_MODE  = 'ft-brightness';
const LS_COLOR = 'ft-color';

/** Read saved preferences (with defaults) */
export function getSavedMode()  { return localStorage.getItem(LS_MODE)  ?? 'system'; }
export function getSavedColor() { return localStorage.getItem(LS_COLOR) ?? 'default'; }

/** Persist and apply both settings */
export function applyTheme(mode, color) {
    localStorage.setItem(LS_MODE,  mode);
    localStorage.setItem(LS_COLOR, color);
    _apply(mode, color);
}

/** Apply without saving (used by the inline script) */
export function applyThemeNoPersist(mode, color) { _apply(mode, color); }

function _apply(mode, color) {
    const root = document.documentElement;

    // Resolve 'system' to actual dark/light
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const isDark = mode === 'dark' || (mode === 'system' && prefersDark);

    root.setAttribute('data-brightness', isDark ? 'dark' : 'light');
    root.setAttribute('data-color', color);
}

/**
 * Inline script content — paste into <head> of every HTML page.
 * Runs before paint to avoid flash of wrong theme.
 */
export const THEME_INIT_SCRIPT = `
(function(){
    var m=localStorage.getItem('ft-brightness')||'system';
    var c=localStorage.getItem('ft-color')||'default';
    var dark=m==='dark'||(m==='system'&&window.matchMedia('(prefers-color-scheme:dark)').matches);
    document.documentElement.setAttribute('data-brightness',dark?'dark':'light');
    document.documentElement.setAttribute('data-color',c);
})();
`;
