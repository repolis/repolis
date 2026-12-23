import {
  useEffect,
  useRef,
  useState,
  type FocusEvent,
  type ReactNode,
} from "react";

type Side = "right" | "bottom" | "bottom-end" | "left";

const SHOW_DELAY_MS = 350;
const WARM_MS = 600;

const PLACEMENT: Record<Side, string> = {
  right: "top-1/2 left-full ml-3 -translate-y-1/2",
  bottom: "top-full left-1/2 mt-3 -translate-x-1/2",
  "bottom-end": "top-full right-0 mt-3",
  left: "top-1/2 right-full mr-3 -translate-y-1/2",
};

const HIDDEN_SHIFT: Record<Side, string> = {
  right: "-translate-x-1",
  bottom: "-translate-y-1",
  "bottom-end": "-translate-y-1",
  left: "translate-x-1",
};

let lastClosedAt = 0;

function isWarm(): boolean {
  return performance.now() - lastClosedAt < WARM_MS;
}

interface Props {
  title?: string;
  detail?: string;
  side: Side;
  off?: boolean;
  children: ReactNode;
}

export function Hint({ title, detail, side, off, children }: Props) {
  const [open, setOpen] = useState(false);
  const [instant, setInstant] = useState(false);
  const timer = useRef(0);

  useEffect(() => () => clearTimeout(timer.current), []);

  function show() {
    const warm = isWarm();
    setInstant(warm);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(
      () => setOpen(true),
      warm ? 0 : SHOW_DELAY_MS,
    );
  }

  function showOnKeyboardFocus(e: FocusEvent) {
    if (e.target.matches(":focus-visible")) show();
  }

  function hide() {
    clearTimeout(timer.current);
    if (open) lastClosedAt = performance.now();
    setOpen(false);
  }

  const visible = open && !off;
  const motion = instant ? "duration-0" : "duration-150";
  return (
    <span
      className="relative inline-flex"
      onPointerEnter={show}
      onPointerLeave={hide}
      onPointerDown={hide}
      onFocus={showOnKeyboardFocus}
      onBlur={hide}
    >
      {children}
      <span
        role="tooltip"
        aria-hidden={!visible}
        className={`bg-plate ease-snappy pointer-events-none absolute z-50 w-max max-w-60 rounded-md px-3 py-2 text-left text-xs leading-snug text-white transition-[opacity,translate] ${motion} ${PLACEMENT[side]} ${visible ? "opacity-100" : `opacity-0 ${HIDDEN_SHIFT[side]}`}`}
      >
        {title && (
          <span className="font-label tracking-label block uppercase">
            {title}
          </span>
        )}
        {detail && (
          <span className={`font-body block ${title ? "opacity-75" : ""}`}>
            {detail}
          </span>
        )}
      </span>
    </span>
  );
}
