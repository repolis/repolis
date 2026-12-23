import { Section } from "../../../components/section";
import type { BuildingRef, LinkSide } from "../../../types";
import { unlistedCalls } from "../../../utils/links";
import { Chips } from "./chips";

function filesLine(from: BuildingRef, to: BuildingRef): string {
  if (from.file === to.file) return `both in ${from.file}`;
  return `${from.file} -> ${to.file}`;
}

function fieldsTitle(from: BuildingRef, to: BuildingRef, count: number) {
  const fields = count === 1 ? "a field" : `${count} fields`;
  return `${from.name} has ${fields} of type ${to.name}`;
}

interface Props {
  from: BuildingRef;
  to: BuildingRef;
  side: LinkSide;
}

export function LinkSideDetail({ from, to, side }: Props) {
  const unlisted = unlistedCalls(side);
  return (
    <>
      {side.callCount > 0 && (
        <Section title={`${from.name} calls ${to.name} (${side.callCount})`}>
          <div className="font-code flex flex-col gap-0.5 text-[11px]">
            {side.calls.map((c) => (
              <div
                key={`${c.from}->${c.to}`}
                className="bg-paper/10 flex min-w-0 items-center gap-1.5 rounded px-1.5 py-0.5"
              >
                <span className="truncate text-white" title={c.from}>
                  {c.from}()
                </span>
                <span className="shrink-0 text-white/55">{"->"}</span>
                <span className="truncate text-white" title={c.to}>
                  {c.to}()
                </span>
                {c.count > 1 && (
                  <span className="ml-auto shrink-0 text-white/55">
                    x{c.count}
                  </span>
                )}
              </div>
            ))}
          </div>
          {unlisted > 0 && (
            <div className="text-[11px] text-white/55">
              and {unlisted} more call{unlisted === 1 ? "" : "s"} not listed
            </div>
          )}
          <div className="font-code text-[11px] break-all text-white/55">
            {filesLine(from, to)}
          </div>
        </Section>
      )}
      {side.fieldCount > 0 && (
        <Section title={fieldsTitle(from, to, side.fieldCount)}>
          <Chips items={side.fields} limit={8} />
        </Section>
      )}
    </>
  );
}
