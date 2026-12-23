import type { ReactNode } from "react";

interface Props {
  title: string;
  note?: string;
  children: ReactNode;
}

export function Drawer({ title, note, children }: Props) {
  return (
    <aside
      aria-label={title}
      className="bg-panel rounded-card flex max-h-full min-h-0 flex-col p-4 text-xs text-white"
    >
      <div className="font-label tracking-label mb-3 flex shrink-0 items-baseline justify-between text-sm uppercase">
        {title}
        {note && <span className="text-xs opacity-70">{note}</span>}
      </div>
      <div className="flex min-h-0 flex-1 flex-col">{children}</div>
    </aside>
  );
}
