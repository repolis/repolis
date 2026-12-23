import { useEffect, useEffectEvent } from "react";

function closesItself(target: EventTarget | null): boolean {
  return (
    target instanceof Element && !!target.closest("dialog, [data-own-keys]")
  );
}

function isTyping(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.matches(
    "textarea, [contenteditable], input:not([type=range], [type=checkbox])",
  );
}

function isControl(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.matches("button, a, input, select, textarea");
}

interface Actions {
  close: () => void;
  search: () => void;
  read: () => void;
}

export function useHotkeys(active: boolean, actions: Actions) {
  const onKey = useEffectEvent((e: KeyboardEvent) => {
    if (!active || isTyping(e.target) || closesItself(e.target)) return;
    if (e.key === "Escape") {
      e.stopPropagation();
      actions.close();
    } else if (e.key === "/") {
      e.preventDefault();
      actions.search();
    } else if (e.key === "Enter" && !isControl(e.target)) {
      actions.read();
    }
  });

  // Capture phase, so Esc closes what is on top before the engine clears the
  // selection.
  useEffect(() => {
    const listener = (e: KeyboardEvent) => onKey(e);
    window.addEventListener("keydown", listener, true);
    return () => window.removeEventListener("keydown", listener, true);
  }, []);
}
