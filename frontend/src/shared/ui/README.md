# Design system

The Repolis design system, used by the home page and the city page. Source of
truth for the look of the home page is the Figma file (frame "Home - mix").

## Tokens

All tokens live in the `@theme` block of `src/index.css`, so Tailwind turns
each one into utility classes (`--color-sun` -> `bg-sun`, `text-sun`, ...).
Do not write raw hex values or pixel shadows in components; add a token.

| Group      | Tokens                                                   | Use                                                            |
| ---------- | -------------------------------------------------------- | -------------------------------------------------------------- |
| Fonts      | `display`, `label`, `body`, `code`                       | Titan One, Roboto Condensed, Rubik, JetBrains Mono             |
| Text sizes | `hero`, `logo`, `button`                                 | `hero` is fluid (`clamp`) from 44 to 90 px                     |
| Colours    | `ink`, `ink-muted`, `ink-faint`, `paper`, `chip`, `edge` | text and surfaces                                              |
|            | `sun`, `sun-hover`, `sun-edge`                           | the main action                                                |
|            | `label`, `danger`, `danger-soft`                         | messages and errors, `danger-soft` is for text on `panel`      |
|            | `sky-deep`, `sky-mid`, `sky-soft`, `sky-light`           | the sky background                                             |
|            | `panel`, `panel-side`                                    | the dark panels and the code window over the city              |
|            | `plate`, `shade`                                         | tooltips and district labels, darkening of the city under text |
|            | `code-*`                                                 | syntax colours of the code window                              |
| Radii      | `tile` (10 px), `card` (14 px), `frame` (16 px)          | buttons, cards, the city and the code window                   |
| Shadows    | `edge`, `sun` and their `-raised` / `-pressed` steps     | the solid "thick paper" edge of buttons                        |
|            | `card`                                                   | floating messages                                              |
| Easing     | `snappy`                                                 | UI feedback                                                    |

Custom utilities, also in `src/index.css`:

- `bg-sky`: the radial sky gradient.
- `bg-hero-fade`: the title fill, white that fades out over the lower
  part of the second line (use with `bg-clip-text text-transparent`).
- `scene-unit`: sets `--u`, one design pixel of the 1440x900 frame, so
  decorations scale with the screen like the Figma frame does.
- `stagger-<n>`: delays an entrance animation by `n` steps of 80 ms.
- `arrive-in-turn`: slides siblings in one after another (the tool rail).
- `skeleton-sweep`: one light band over a whole placeholder while it loads.
- `inner-corner-top`, `inner-corner-bottom`: the rounded joints between the
  city and the code window.
- `settle-dock`: animates `--dock-width` and `--city-width`, the two widths
  the city page is laid out from, when the code window is reset.
- `bg-windows`: the window pattern of the skyline on the loading screen.

## Components

| File                 | What it is                                                          |
| -------------------- | ------------------------------------------------------------------- |
| `button.tsx`         | `<button>` with `variant`, `icon` and `loading` (shows a spinner)   |
| `button-link.tsx`    | the same look on an `<a>`, for links that read as actions           |
| `button-variants.ts` | the class lists both share: `primary` (sun) and `secondary` (paper) |
| `logo.tsx`           | the "repolis.dev" word mark                                         |
| `spinner.tsx`        | loading indicator used inside buttons                               |
| `icons/`             | SVG icons, `currentColor`, sized by the caller                      |

## States

Every interactive element has all of these:

- **hover**: lifts by 2 px, the edge shadow grows (`-raised`).
- **active**: pressed down, the edge shadow almost disappears (`-pressed`).
- **focus-visible**: a 2 px ink outline with an offset, keyboard only.
  A text field shows focus on its whole card (`focus-within`, sun outline).
- **disabled / loading**: no pointer events; loading swaps the icon for the
  spinner and sets `aria-busy`.
- **error** (inputs): red outline and a message under the field with
  `role="alert"`, the card gives a short shake.

## Motion

- Entrances use `animate-rise` (fade and move up) or `animate-appear`
  (fade), 700 to 900 ms on `ease-snappy`, staggered with `stagger-<n>`.
- `animate-settle` (a slight zoom out) brings the city in once it is drawn,
  `animate-arrive` slides the tool rail in.
- `animate-pop` (fade and scale in) marks a value that just changed, like
  the host chip after a link is shortened.
- Hover and press feedback is 150 to 200 ms.
- Entrances animate only `transform` and `opacity`, so they
  never trigger layout.
- Keyframes define only `from` and fill `backwards`. A `both` fill keeps a
  finished entrance on its own GPU layer for the life of the page (the home
  page held 11 layers instead of 1).
- All movement is behind `motion-safe:`. With reduced motion the page is
  static, buttons only change their edge shadow and the error shake is
  skipped. The loading spinner keeps turning, since it is the loading signal.

No animation library is used: CSS keyframes and, for one-off feedback (the
error shake, a pasted link settling into `owner/repo`), the Web Animations
API with the `--ease-snappy` token.

## Fonts

The fonts ship with the site in `fonts/`: the Latin subset Google Fonts
serves, declared in `src/index.css`. The three above the fold (Titan One,
Roboto Condensed, JetBrains Mono) are preloaded in `index.html`, so the
first paint already uses them; Rubik only shows in error messages and
loads when needed. JetBrains Mono is one variable file for weights 400
and 500. All four are under the SIL Open Font License. A new font or
weight needs its file here, an `@font-face`, and a preload only if it is
visible on load.

## Images

Raster images are webp, built from the full-size exports in
`frontend/art/<feature>/` by `scripts/images.sh` (needs `cwebp`,
`brew install webp`):

1. Export from Figma at 2x the frame size into `frontend/art/<feature>/`.
2. Add an `encode` line to `scripts/images.sh`. Crop to the part that is
   ever on screen (`-crop x y w h`) and size it for the largest screen it
   must look sharp on (`-resize w 0`).
3. Run `npm run images`, import the result from the feature's `assets/`,
   and commit both the export and the webp.

`art/` is never shipped; only what a component imports reaches the build.
The four clouds were exported straight to webp before this script and have
no source in `art/`.

## Breakpoints

Tailwind defaults. The layout is fluid between them; the steps are:

- `< 640` (phone): the action button wraps under the input.
- `< 768`: decorations scale to an 860 px wide frame so they stay readable,
  the top-left cloud moves down to keep the logo clear.
- `< 1024`: the small top cloud is hidden.
- `>= 768`: frame margins and decoration sizes follow the 1440x900 design.

## Moving another screen over

1. Use the tokens and the shared components; add a token before adding a
   one-off value.
2. A new shared piece goes into this folder only when a second screen needs
   it; until then it stays in its feature.
3. Give it the same state set as above.
