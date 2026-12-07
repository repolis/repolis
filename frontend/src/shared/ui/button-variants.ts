const BASE =
  "group inline-flex cursor-pointer items-center justify-center gap-2 rounded-tile font-label font-bold uppercase tracking-label text-ink transition-[translate,box-shadow,background-color] duration-150 ease-snappy select-none focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ink disabled:pointer-events-none disabled:opacity-70";

export const BUTTON_VARIANTS = {
  primary: `${BASE} bg-sun px-5.5 py-3.25 text-button shadow-sun motion-safe:hover:-translate-y-0.5 hover:bg-sun-hover hover:shadow-sun-raised motion-safe:active:translate-y-0.75 active:shadow-sun-pressed`,
  secondary: `${BASE} bg-paper p-3.5 text-sm shadow-edge motion-safe:hover:-translate-y-0.5 hover:shadow-edge-raised motion-safe:active:translate-y-0.5 active:shadow-edge-pressed`,
};

export type ButtonVariant = keyof typeof BUTTON_VARIANTS;
