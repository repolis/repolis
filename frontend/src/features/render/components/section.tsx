import type { ReactNode } from "react";

interface Props {
  title: string;
  children: ReactNode;
}

export function Section({ title, children }: Props) {
  return (
    <div className="border-paper/15 flex min-w-0 flex-col gap-1 border-t pt-2">
      <div className="font-label tracking-label text-[11px] uppercase opacity-70">
        {title}
      </div>
      {children}
    </div>
  );
}
