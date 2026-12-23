import { Activity, type ReactNode } from "react";

import { Reveal } from "../components/reveal";

interface Props {
  search: ReactNode;
  card: ReactNode;
  panel: string | null;
  wide: boolean;
  raised: boolean;
  leaving: boolean;
  children: ReactNode;
}

export function SideColumn({
  search,
  card,
  panel,
  wide,
  raised,
  leaving,
  children,
}: Props) {
  return (
    <div
      className={`absolute top-16 left-4 z-30 flex w-[clamp(16rem,var(--city-width)-5.5rem,22rem)] flex-col gap-2.5 ${raised ? "bottom-22" : "bottom-4"}`}
    >
      <div className="pointer-events-auto relative z-10 shrink-0">{search}</div>
      {card && (
        <Reveal
          from="left"
          leaving={leaving}
          className="pointer-events-auto flex min-h-0 flex-col"
        >
          {card}
        </Reveal>
      )}
      {panel && (
        <Activity key={panel} mode={card ? "hidden" : "visible"}>
          <Reveal
            from="left"
            leaving={leaving}
            className={`pointer-events-auto flex min-h-0 flex-col ${wide ? "w-[min(30rem,var(--city-width)-5.5rem)] min-w-full" : ""}`}
          >
            {children}
          </Reveal>
        </Activity>
      )}
    </div>
  );
}
