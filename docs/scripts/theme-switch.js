/**
 * Theme switch web component by Kirill Mamaev - kirill@mamaev.net
 *
 * <theme-switch> is a round icon button that switches the page between the light and dark
 * themes. It sets data-theme="light" or "dark" on <html>, which the design tokens read
 * (styles/australian-bush/tokens.css), and saves the choice in localStorage.
 * Until the visitor chooses, the page follows the OS setting.
 *
 * The button shows and names the theme a click switches to: a moon and "Switch to dark theme"
 * in the light theme, a sun and "Switch to light theme" in the dark theme.
 *
 * The page applies a saved choice before it paints, so it doesn't flash the wrong theme.
 * That's a small inline script in <head> (see index.html), using the same storage key.
 *
 * It also keeps <meta name="theme-color"> in step with the page background,
 * so mobile browser bars match the theme.
 *
 * Styled as an Australian Bush ghost button: a current-colour ring that tints on hover.
 *
 * License: MIT
 */

import { LitElement, html, css } from './vendor/lit-core-3.3.1.min.js';

// Keep in step with the inline script in index.html
const THEME_STORAGE_KEY = 'theme';

// Relative to this module, not the page, so the switch works at any URL
const SPRITE = new URL('../styles/australian-bush/sprite.svg', import.meta.url).href;

const darkQuery = matchMedia('(prefers-color-scheme: dark)');

export class ThemeSwitch extends LitElement {
  static properties = {
    _dark: { state: true },
  };

  static styles = css`
    :host {
      display: inline-block;
    }

    button {
      display: grid;
      place-items: center;
      box-sizing: border-box;
      width: var(--bush-tap);
      height: var(--bush-tap);
      margin: 0;
      padding: 0;
      border: 2px solid currentColor;
      border-radius: 50%;
      background: transparent;
      color: var(--bush-text);
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;
    }

    button:hover {
      background: var(--bush-tint-euc);
    }

    button:focus-visible {
      outline: 3px solid var(--bush-focus);
      outline-offset: 3px;
    }

    /* Both icons share one grid cell. Design icon style: 24px grid, 2px round strokes. */
    .icon {
      grid-area: 1 / 1;
      width: 22px;
      height: 22px;
    }

    .moon {
      fill: none;
      stroke: currentColor;
      stroke-width: 2;
      stroke-linecap: round;
      stroke-linejoin: round;
    }

    /* Show the theme a click switches to. The other icon is turned away and hidden. */
    .is-light .sun,
    .is-dark .moon {
      opacity: 0;
      rotate: -90deg;
      scale: 0.6;
    }

    /* Motion: the button lifts 2px on hover, and the icons turn as they swap */
    @media (prefers-reduced-motion: no-preference) {
      button {
        transition:
          translate var(--bush-dur-fast) var(--bush-ease),
          background-color var(--bush-dur-fast);
      }

      button:hover {
        translate: 0 -2px;
      }

      .icon {
        transition:
          opacity var(--bush-dur) var(--bush-ease),
          rotate var(--bush-dur-slow) var(--bush-ease),
          scale var(--bush-dur-slow) var(--bush-ease);
      }
    }

    @media print {
      :host {
        display: none;
      }
    }
  `;

  #observer = new MutationObserver(() => this.#sync());

  constructor() {
    super();
    this._dark = false;
  }

  connectedCallback() {
    super.connectedCallback();
    this.#sync();
    darkQuery.addEventListener('change', this.#sync);
    this.#observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    darkQuery.removeEventListener('change', this.#sync);
    this.#observer.disconnect();
  }

  // The theme is <html data-theme>, or the OS setting when that isn't set.
  // An arrow function, so it can be added and removed as a listener as is.
  #sync = () => {
    const root = document.documentElement;
    this._dark = root.dataset.theme ? root.dataset.theme === 'dark' : darkQuery.matches;

    const meta = document.querySelector('meta[name="theme-color"]');
    const background = getComputedStyle(root).getPropertyValue('--bush-bg').trim();
    if (meta && background) meta.content = background;
  };

  #toggle() {
    const theme = this._dark ? 'light' : 'dark';
    // The observer picks this up and calls #sync, so every switch on the page updates
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Storage is blocked (for example in some private modes): the choice lasts until the page reloads
    }
  }

  // The label names the action, so the button has no aria-pressed: "Switch to light theme, pressed"
  // would contradict itself. The sun is the design's icon. The moon path is from Lucide (ISC licence).
  render() {
    const next = this._dark ? 'light' : 'dark';
    return html`<button
      type="button"
      part="button"
      class=${this._dark ? 'is-dark' : 'is-light'}
      aria-label="Switch to ${next} theme"
      @click=${this.#toggle}
    >
      <svg class="icon sun" aria-hidden="true" focusable="false"><use href="${SPRITE}#bush-i-sun"></use></svg>
      <svg class="icon moon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
      </svg>
    </button>`;
  }
}

customElements.define('theme-switch', ThemeSwitch);
