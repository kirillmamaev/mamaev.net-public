/**
 * Site header web component by Kirill Mamaev - kirill@mamaev.net
 *
 * <site-header heading="mamaev.net" logo="icon-192.png"> is the Australian Bush header bar:
 * the logo and the site title (an <h1>) on the left, a light and dark theme switch
 * on the right, stuck to the top of the page while it scrolls.
 *
 * Attributes:
 *   heading      - the title text
 *   logo         - optional logo image URL, shown before the title. Decorative: the title names the site
 *   theme-switch - shows the <theme-switch>. On by default. Set theme-switch="false" to hide it.
 *
 * The page loads tokens.css and the Comfortaa font (fonts must be registered by the document,
 * not inside a shadow root). Comfortaa is the site's wordmark font. Without it, the title
 * falls back to sans-serif.
 *
 * CSS custom properties:
 *   --site-header-color, --site-header-background, --site-header-font-size
 *
 * License: MIT
 */

import { LitElement, html, css, nothing } from './vendor/lit-core-3.3.1.min.js';
import './theme-switch.js';

export class SiteHeader extends LitElement {
  static properties = {
    heading: { type: String },
    logo: { type: String },
    // True unless the attribute is "false", so the switch shows by default
    themeSwitch: {
      attribute: 'theme-switch',
      converter: { fromAttribute: (value) => value !== 'false' },
    },
  };

  static styles = css`
    /* The host is sticky, not the bar inside it: sticky only works within the parent's box */
    :host {
      --site-header-color: var(--bush-heading);
      --site-header-background: var(--bush-bg);
      --site-header-font-size: clamp(1.45rem, 1.2rem + 1vw, 1.9rem);

      display: block;
      position: sticky;
      top: 0;
      z-index: var(--bush-z-header);
      background: var(--site-header-background);
      border-bottom: 1px solid var(--bush-border);
    }

    /* Centred wrap, like the rest of the design: min(1200px, 100% - 2 x gutter) */
    header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--bush-space-4);
      box-sizing: border-box;
      width: min(var(--bush-wrap), 100% - 2 * var(--bush-gutter));
      min-height: 92px;
      margin-inline: auto;
    }

    .brand {
      display: flex;
      align-items: center;
      gap: var(--bush-space-3);
      min-width: 0;
    }

    .logo {
      flex: none;
      width: 48px;
      height: 48px;
      border-radius: 50%;
    }

    h1 {
      margin: 0;
      overflow: hidden;
      color: var(--site-header-color);
      font-family: 'Comfortaa', sans-serif;
      font-size: var(--site-header-font-size);
      font-weight: 700;
      line-height: 1.2;
      letter-spacing: -0.01em;
      white-space: nowrap;
      text-overflow: ellipsis;
    }

    .theme-switch {
      flex: none;
    }

    @media (max-width: 639px) {
      header {
        min-height: 80px;
      }

      .logo {
        width: 40px;
        height: 40px;
      }
    }

    /* Motion: the title drops in (the design's one title moment per page) */
    @media (prefers-reduced-motion: no-preference) {
      .brand {
        animation: title-in 800ms var(--bush-ease) backwards;
      }
    }

    @keyframes title-in {
      from {
        opacity: 0;
        translate: 0 -12px;
      }
    }

    @media print {
      :host {
        position: static;
      }
    }
  `;

  constructor() {
    super();
    this.heading = '';
    this.logo = '';
    this.themeSwitch = true;
  }

  render() {
    return html`
      <header>
        <div class="brand">
          ${this.logo ? html`<img class="logo" src=${this.logo} alt="" width="48" height="48" />` : nothing}
          <h1>${this.heading}</h1>
        </div>
        ${this.themeSwitch ? html`<theme-switch class="theme-switch"></theme-switch>` : nothing}
      </header>
    `;
  }
}

customElements.define('site-header', SiteHeader);
