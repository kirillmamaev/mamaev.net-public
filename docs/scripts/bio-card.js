/**
 * Bio card web components by Kirill Mamaev - kirill@mamaev.net
 *
 * <bio-card> shows a person's profile: avatar, name, headline, location,
 * and About, Experience and Skills sections.
 *
 * Attributes (short, single values):
 *   name, headline, location, avatar (image URL), avatar-alt,
 *   email, linkedin (profile handle, or a full URL)
 *
 * Slots (rich or repeated content). A section only shows when its slot has content:
 *   about       - paragraphs (<p>)
 *   experience  - <bio-card-entry> elements
 *   skills      - <bio-card-entry> elements
 *
 * <bio-card-entry> is one line item in a section.
 * Attributes: heading (main line), detail (muted second line). Either can be left out.
 *
 * Design: an Australian Bush paper card, built from its tokens, so it
 * follows the light and dark themes. The page loads tokens.css and the Karla and
 * Young Serif fonts. Ornaments and icons come from the design's sprite.svg.
 * Theme: CSS custom properties on <bio-card> (--bio-card-*), see the :host rule.
 * A list of cards alternates the big leaf corner and the photo blob, like .bush-alt:
 * set --bio-card-radius and the --bio-card-blob-* properties per card.
 *
 * License: MIT
 */

import { LitElement, html, css, nothing } from './vendor/lit-core-3.3.1.min.js';

// Relative to this module, not the page, so the card works at any URL
const SPRITE = new URL('../styles/australian-bush/sprite.svg', import.meta.url).href;

const icon = (id, className = 'icon') =>
  html`<svg class=${className} aria-hidden="true" focusable="false"><use href="${SPRITE}#${id}"></use></svg>`;

const SECTIONS = [
  { slot: 'about', label: 'About' },
  { slot: 'experience', label: 'Experience' },
  { slot: 'skills', label: 'Skills' },
];

export class BioCard extends LitElement {
  static properties = {
    name: { type: String },
    headline: { type: String },
    location: { type: String },
    avatar: { type: String },
    avatarAlt: { type: String, attribute: 'avatar-alt' },
    email: { type: String },
    linkedin: { type: String },
    _avatarFailed: { state: true },
    _filledSlots: { state: true },
  };

  static styles = css`
    /*
     * Paper card: paper surface, soft bark shadow, one big leaf corner.
     * Text pairs come from the design's contrast table (light, dark):
     * gum and sand-200 for text, bark-900 and sand-500 for copy, bark and euc-300 for meta,
     * ochre-700 and wattle for accents. All pass WCAG AA on paper and gum-900.
     */
    :host {
      --bio-card-background: var(--bush-surface);
      --bio-card-shadow: var(--bush-shadow-sm);
      --bio-card-radius: var(--bush-leaf);
      --bio-card-padding: clamp(24px, 2.8vw, 36px);
      --bio-card-text: var(--bush-text);
      --bio-card-heading: var(--bush-heading);
      --bio-card-text-muted: var(--bush-text-muted);
      --bio-card-text-subtle: var(--bush-text-subtle);
      --bio-card-accent: var(--bush-text-accent);
      --bio-card-avatar-size: 96px;
      --bio-card-blob: var(--bush-blob-a);
      --bio-card-blob-back: var(--bush-blob-back-a);
      --bio-card-blob-tint: var(--bush-blob-tint-euc);
      --bio-card-blob-turn: -7deg;
      --bio-card-blob-spin: 48s; /* one full turn of the tinted blob */

      /* Flex column so the card fills the host when the page stretches it to the tallest card */
      display: flex;
      flex-direction: column;
      container-type: inline-size;
      box-sizing: border-box;
      width: 100%;
      max-width: 464px;
      color: var(--bio-card-text);
      font-family: var(--bush-font-body);
    }

    article {
      position: relative;
      isolation: isolate;
      flex: 1;
      padding: var(--bio-card-padding);
      background: var(--bio-card-background);
      border-radius: var(--bio-card-radius);
      box-shadow: var(--bio-card-shadow);
    }

    /* A small gum leaf in the bottom right corner (.bush-card__leaf) */
    .leaf {
      position: absolute;
      right: 22px;
      bottom: 6px;
      width: 22px;
      height: 66px;
      color: var(--bush-o-leaf);
      rotate: 32deg;
      transform-origin: 50% 100%;
      pointer-events: none;
    }

    header {
      display: flex;
      gap: var(--bush-space-4);
      align-items: center;
    }

    /* min-width: 0 lets the text column shrink, so long lines show an ellipsis */
    header > div {
      flex: 1;
      min-width: 0;
    }

    /* Edged blob photo with a tinted blob behind it (.bush-blob--edged). Blobs never have shadows. */
    .avatar-frame {
      position: relative;
      isolation: isolate;
      flex: none;
      width: var(--bio-card-avatar-size);
      height: var(--bio-card-avatar-size);
    }

    .avatar-frame::before {
      content: '';
      position: absolute;
      inset: -4% -3% -3% -5%;
      z-index: -1;
      border-radius: var(--bio-card-blob-back);
      background: var(--bio-card-blob-tint);
      transform: rotate(var(--bio-card-blob-turn));
    }

    .avatar {
      box-sizing: border-box;
      width: 100%;
      height: 100%;
      border: 6px solid var(--bush-photo-edge);
      border-radius: var(--bio-card-blob);
      background: var(--bush-surface-feature);
      object-fit: cover;
    }

    .initials {
      display: grid;
      place-items: center;
      font-family: var(--bush-font-display);
      font-size: calc(var(--bio-card-avatar-size) * 0.3);
      color: var(--bio-card-text-subtle);
    }

    h2 {
      margin: 0 0 var(--bush-space-1);
      color: var(--bio-card-heading);
      font-family: var(--bush-font-display);
      font-size: var(--bush-text-h3);
      font-weight: var(--bush-weight-regular);
      /* Snug, not the heading leading: Young Serif's glyphs are taller than 1.12,
         and the overflow: hidden that the ellipsis needs would clip them */
      line-height: var(--bush-leading-snug);
      letter-spacing: var(--bush-tracking-heading);
    }

    /* Lines that must stay on one line and end with "..." when too long */
    h2,
    .location {
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
    }

    /* Always 2 lines tall: a short headline gets a blank line, a long one ends with "..." */
    .headline {
      --bio-card-headline-lines: 2;

      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: var(--bio-card-headline-lines);
      overflow: hidden;
      min-height: calc(var(--bio-card-headline-lines) * 1lh);
      margin: 0 0 var(--bush-space-1);
      font-size: var(--bush-text-sm);
      font-weight: var(--bush-weight-semibold);
      line-height: var(--bush-leading-snug);
    }

    .location,
    .contact {
      margin: 0;
      font-size: var(--bush-text-sm);
      line-height: 1.5;
    }

    .location {
      color: var(--bio-card-text-subtle);
    }

    /* Icons take the accent colour in contact lists */
    .icon {
      width: 1.15em;
      height: 1.15em;
      margin-right: 0.35em;
      vertical-align: -0.2em;
      fill: none;
      color: var(--bio-card-accent);
    }

    /* The envelope is short, and the email address is all lowercase, so it sat high.
       Centre it on the lowercase letters instead. */
    .icon.mail {
      vertical-align: middle;
    }

    .contact {
      display: flex;
      flex-wrap: wrap;
      gap: 0 var(--bush-space-4);
      margin-top: var(--bush-space-1);
    }

    .contact a {
      color: var(--bush-link);
      font-weight: var(--bush-weight-bold);
      text-decoration: none;
      white-space: nowrap;
    }

    .contact a:hover {
      color: var(--bush-link-hover);
    }

    .contact a:hover span {
      text-decoration: underline;
      text-decoration-color: var(--bush-link-underline);
      text-decoration-thickness: 2px;
      text-underline-offset: 4px;
    }

    .contact a:focus-visible {
      outline: 3px solid var(--bush-focus);
      outline-offset: 3px;
      border-radius: 2px;
    }

    section {
      margin-top: var(--bush-space-5);
    }

    section[hidden] {
      display: none;
    }

    /* The corner leaf reaches 42px in from the card's right edge, across the bottom 68px.
       The last visible section keeps its text out of that corner (48px, with a small gap). */
    section:not([hidden]):not(:has(~ section:not([hidden]))) .section-body {
      padding-right: max(0px, 48px - var(--bio-card-padding));
    }

    /* Section titles are eyebrows with a leaf mark (.bush-eyebrow) */
    h3 {
      display: flex;
      align-items: center;
      gap: 0.55em;
      margin: 0 0 var(--bush-space-3);
      font-size: var(--bush-text-xs);
      font-weight: var(--bush-weight-heavy);
      line-height: var(--bush-leading-snug);
      letter-spacing: var(--bush-tracking-label);
      text-transform: uppercase;
      color: var(--bio-card-accent);
    }

    h3::before {
      content: '';
      width: 1.1em;
      height: 0.62em;
      background: currentColor;
      border-radius: var(--bush-leaf-mark);
      transform: rotate(-18deg);
      opacity: 0.85;
    }

    .section-body {
      display: flex;
      flex-direction: column;
      gap: var(--bush-space-3);
    }

    /*
     * About: always a fixed number of lines tall, cut after that with "...".
     * Line clamping counts lines across all paragraphs. It ignores flex gap,
     * so paragraphs are spaced with a margin, and min-height includes one gap.
     */
    .section-body.about {
      --bio-card-about-lines: 12;

      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: var(--bio-card-about-lines);
      overflow: hidden;
      min-height: calc(var(--bio-card-about-lines) * 1lh + var(--bush-space-3));
      font-size: var(--bush-text-sm);
      line-height: var(--bush-leading-lead);
    }

    /*
     * The margins are !important because page styles beat ::slotted() rules, whatever
     * their specificity, and bush.css's base p margin would change the spacing the
     * About line clamp relies on. For !important, the component wins.
     */
    ::slotted(p) {
      margin: 0 !important;
      font-size: var(--bush-text-sm);
      line-height: var(--bush-leading-lead);
      color: var(--bio-card-text-muted);
    }

    ::slotted(p:not(:first-of-type)) {
      margin-top: var(--bush-space-3) !important;
    }

    /*
     * Narrow cards (phones, and two cards on a small tablet): more room instead of cutting text.
     * The photo moves above the text, and every line wraps and shows in full. No clamps and
     * no reserved heights: in narrow cards, aligning sections across cards isn't worth
     * hiding text or adding empty space.
     */
    @container (max-width: 449px) {
      /* The photo sits above the text, so the text gets the full card width.
         Set on header, not :host: a container query can't style the container itself. */
      header {
        --bio-card-avatar-size: 80px;

        flex-direction: column;
        align-items: flex-start;
      }

      header > div {
        width: 100%;
      }

      h2,
      .location {
        white-space: normal;
      }

      h2 {
        text-wrap: balance;
      }

      .headline,
      .section-body.about {
        display: block;
        min-height: 0;
      }

      /* Wrapped lines reach the corner, so the leaf would sit behind text */
      .leaf {
        display: none;
      }
    }

    /*
     * Motion, all off for reduced motion:
     * - The corner leaf sways gently all the time (transform, on top of its 32deg tilt).
     *   Each card starts its sway at a random point (--bio-card-leaf-delay, a negative delay set
     *   when the card connects), so the leaves on a page never move in step.
     * - The tinted blob behind the photo spins slowly all the time (rotate, on top of its tilt).
     *   It also starts at a random point (--bio-card-blob-delay), so the blobs never turn in step.
     */
    @media (prefers-reduced-motion: no-preference) {
      .leaf {
        animation: leaf-sway var(--bush-dur-sway) ease-in-out var(--bio-card-leaf-delay, 0s) infinite;
      }

      .avatar-frame::before {
        animation: blob-spin var(--bio-card-blob-spin) linear var(--bio-card-blob-delay, 0s) infinite;
      }
    }

    @keyframes leaf-sway {
      0%,
      100% {
        transform: rotate(-3deg);
      }

      50% {
        transform: rotate(3deg);
      }
    }

    @keyframes blob-spin {
      to {
        rotate: 360deg;
      }
    }

    @media print {
      .leaf,
      .avatar-frame::before {
        display: none;
      }

      article {
        box-shadow: none;
        border: 1px solid;
      }
    }
  `;

  constructor() {
    super();
    this.name = '';
    this.headline = '';
    this.location = '';
    this.avatar = '';
    this.avatarAlt = '';
    this.email = '';
    this.linkedin = '';
    this._avatarFailed = false;
    this._filledSlots = new Set();
  }

  connectedCallback() {
    super.connectedCallback();
    this.#updateFilledSlots();
    // Start the leaf sway and the blob spin at random points in their loops, so cards don't move in step
    this.#randomStart('--bio-card-leaf-delay', 'var(--bush-dur-sway)');
    this.#randomStart('--bio-card-blob-delay', 'var(--bio-card-blob-spin)');
  }

  // A negative delay of a random fraction of the loop, unless the page has set one
  #randomStart(property, duration) {
    if (!this.style.getPropertyValue(property)) {
      this.style.setProperty(property, `calc(${duration} * -${Math.random().toFixed(3)})`);
    }
  }

  willUpdate(changed) {
    // Try a new avatar URL even if the previous one failed to load
    if (changed.has('avatar')) this._avatarFailed = false;
  }

  // Checks the light DOM so empty sections stay hidden from the first render
  #updateFilledSlots() {
    this._filledSlots = new Set(
      SECTIONS.map(({ slot }) => slot).filter((slot) => this.querySelector(`:scope > [slot="${slot}"]`)),
    );
  }

  get #initials() {
    return this.name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0].toUpperCase())
      .join('');
  }

  get #linkedinUrl() {
    if (/^https?:\/\//i.test(this.linkedin)) return this.linkedin;
    return `https://www.linkedin.com/in/${encodeURIComponent(this.linkedin)}`;
  }

  #renderContact() {
    const links = [];
    if (this.email) links.push(html`<a href="mailto:${this.email}">${icon('bush-i-mail', 'icon mail')}<span>${this.email}</span></a>`);
    if (this.linkedin) {
      links.push(
        html`<a href=${this.#linkedinUrl} aria-label="${this.name} on LinkedIn">${icon('bush-i-user')}<span>LinkedIn</span></a>`,
      );
    }
    if (!links.length) return nothing;
    return html`<p class="contact">${links}</p>`;
  }

  #renderAvatar() {
    if (this.avatar && !this._avatarFailed) {
      // Decorative by default: the name is right next to it
      return html`<span class="avatar-frame"
        ><img
          class="avatar"
          part="avatar"
          src=${this.avatar}
          alt=${this.avatarAlt}
          @error=${() => (this._avatarFailed = true)}
      /></span>`;
    }
    return html`<span class="avatar-frame" aria-hidden="true"
      ><span class="avatar initials" part="avatar">${this.#initials}</span></span
    >`;
  }

  render() {
    return html`
      <article part="card" aria-labelledby="name">
        ${icon('bush-leaf', 'leaf')}
        <header>
          ${this.#renderAvatar()}
          <div>
            <h2 id="name">${this.name}</h2>
            ${this.headline ? html`<p class="headline">${this.headline}</p>` : nothing}
            ${this.location ? html`<p class="location">${icon('bush-i-pin')}${this.location}</p>` : nothing}
            ${this.#renderContact()}
          </div>
        </header>
        ${SECTIONS.map(
          ({ slot, label }) => html`
            <section ?hidden=${!this._filledSlots.has(slot)} aria-labelledby="${slot}-heading">
              <h3 id="${slot}-heading">${label}</h3>
              <div class="section-body ${slot}">
                <slot name=${slot} @slotchange=${() => this.#updateFilledSlots()}></slot>
              </div>
            </section>
          `,
        )}
      </article>
    `;
  }
}

export class BioCardEntry extends LitElement {
  static properties = {
    heading: { type: String },
    detail: { type: String },
  };

  static styles = css`
    /* A leaf-list item: entries with a heading get a eucalyptus leaf mark (.bush-leaf-list) */
    :host {
      position: relative;
      display: block;
      padding-left: 1.6rem;
      font-size: var(--bush-text-sm);
      line-height: var(--bush-leading-snug);
    }

    :host([heading]:not([heading='']))::before {
      content: '';
      position: absolute;
      left: 0.1rem;
      top: 0.3em;
      width: 0.95rem;
      height: 0.62rem;
      background: var(--bush-o-leaf);
      border-radius: var(--bush-leaf-mark);
      transform: rotate(-24deg);
    }

    /* Each line stays on one line and ends with "..." when too long */
    p {
      margin: 0;
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
    }

    /* Skills lines wrap instead of being cut. Skills is the last section,
       so wrapping doesn't move any section out of line with the other cards. */
    :host([slot='skills']) p {
      white-space: normal;
    }

    /* Narrow cards: every line wraps. The query finds the <bio-card> container around this entry. */
    @container (max-width: 449px) {
      p {
        white-space: normal;
      }
    }

    .heading {
      font-weight: var(--bush-weight-bold);
      color: var(--bio-card-text, var(--bush-text));
    }

    .detail {
      color: var(--bio-card-text-subtle, var(--bush-text-subtle));
    }

    .heading + .detail {
      margin-top: 2px;
    }
  `;

  constructor() {
    super();
    this.heading = '';
    this.detail = '';
  }

  render() {
    return html`
      ${this.heading ? html`<p class="heading">${this.heading}</p>` : nothing}
      ${this.detail ? html`<p class="detail">${this.detail}</p>` : nothing}
    `;
  }
}

customElements.define('bio-card', BioCard);
customElements.define('bio-card-entry', BioCardEntry);
