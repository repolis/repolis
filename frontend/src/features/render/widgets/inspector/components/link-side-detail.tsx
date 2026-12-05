import type { BuildingRef, LinkSide } from "../../../types";
import { unlistedCalls } from "../../../utils/links";
import { Chips } from "./chips";
import { Section } from "./section";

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
          <div className="flex flex-col gap-0.5 font-mono text-[10px]">
            {side.calls.map((c) => (
              <div
                key={`${c.from}->${c.to}`}
                className="flex min-w-0 items-center gap-1.5 rounded bg-gray-800/60 px-1.5 py-0.5"
              >
                <span className="truncate text-gray-200" title={c.from}>
                  {c.from}()
                </span>
                <span className="shrink-0 text-gray-500">{"->"}</span>
                <span className="truncate text-gray-200" title={c.to}>
                  {c.to}()
                </span>
                {c.count > 1 && (
                  <span className="ml-auto shrink-0 text-gray-500">
                    x{c.count}
                  </span>
                )}
              </div>
            ))}
          </div>
          {unlisted > 0 && (
            <div className="text-[10px] text-gray-500">
              and {unlisted} more call{unlisted === 1 ? "" : "s"} not listed
            </div>
          )}
          <div className="font-mono text-[10px] break-all text-gray-500">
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
