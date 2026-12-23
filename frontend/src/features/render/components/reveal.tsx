import type { ReactNode } from "react";

type From = "below" | "above" | "left";

const HIDDEN: Record<From, string> = {
  below: "translate-y-2",
  above: "-translate-y-2",
  left: "-translate-x-3",
};

const ENTERING: Record<From, string> = {
  below: "translate-y-0 starting:translate-y-2",
  above: "translate-y-0 starting:-translate-y-2",
  left: "translate-x-0 starting:-translate-x-3",
};

interface Props {
  from: From;
  leaving: boolean;
  className?: string;
  children: ReactNode;
}

export function Reveal({ from, leaving, className = "", children }: Props) {
  const state = leaving
    ? `pointer-events-none opacity-0 duration-150 ${HIDDEN[from]}`
    : `opacity-100 duration-250 starting:opacity-0 ${ENTERING[from]}`;
  return (
    <div
      inert={leaving}
      className={`ease-snappy transition-[opacity,translate] ${state} ${className}`}
    >
      {children}
    </div>
  );
}
