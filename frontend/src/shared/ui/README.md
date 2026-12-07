# Design system

The first version of the Repolis design system. Today it is used by the home
page; the rest of the app keeps its old look until it moves over piece by
piece. Source of truth for the look is the Figma file (frame "Home - mix").

## Tokens

All tokens live in the `@theme` block of `src/index.css`, so Tailwind turns
each one into utility classes (`--color-sun` -> `bg-sun`, `text-sun`, ...).
Do not write raw hex values or pixel shadows in components; add a token.

| Group      | Tokens                                                   | Use                                                |
| ---------- | -------------------------------------------------------- | -------------------------------------------------- |
| Fonts      | `display`, `label`, `body`, `code`                       | Titan One, Roboto Condensed, Rubik, JetBrains Mono |
| Text sizes | `hero`, `logo`, `button`                                 | `hero` is fluid (`clamp`) from 44 to 90 px         |
| Colours    | `ink`, `ink-muted`, `ink-faint`, `paper`, `chip`, `edge` | text and surfaces                                  |
|            | `sun`, `sun-hover`, `sun-edge`                           | the main action                                    |
|            | `label`, `danger`                                        | messages and errors                                |
|            | `sky-deep`, `sky-mid`, `sky-soft`, `sky-light`           | the sky background                                 |
| Radii      | `tile` (10 px), `card` (14 px)                           | buttons, cards                                     |
| Shadows    | `edge`, `sun` and their `-raised` / `-pressed` steps     | the solid "thick paper" edge of buttons            |
|            | `card`                                                   | floating messages                                  |
| Easing     | `snappy`, `float`                                        | UI feedback, slow ambient motion                   |

Custom utilities, also in `src/index.css`:

- `bg-sky`: the radial sky gradient.
- `scene-unit`: sets `--u`, one design pixel of the 1440x900 frame, so
  decorations scale with the screen like the Figma frame does.
- `stagger-<n>`: delays an entrance animation by `n` steps of 80 ms.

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
- Ambient motion (`animate-drift`, the clouds) is slow and alternates, set
  per element with `--drift-distance` and an inline `animation-duration`.
- `animate-pop` (fade and scale in) marks a value that just changed, like
  the host chip after a link is shortened.
- Hover and press feedback is 150 to 200 ms.
- Entrances and drift animate only `transform` and `opacity`, so they
  never trigger layout.
- All movement is behind `motion-safe:`. With reduced motion the page is
  static, buttons only change their edge shadow and the error shake is
  skipped. The loading spinner keeps turning, since it is the loading signal.

No animation library is used: CSS keyframes and, for one-off feedback (the
error shake, a pasted link settling into `owner/repo`), the Web Animations
API with the `--ease-snappy` token.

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
