import type { BuildingInfo } from "../../types";
import { Section } from "../section";
import { FileGroups } from "./file-groups";

interface Props {
  info: BuildingInfo;
  onPick: (id: string) => void;
  onLink: (otherId: string) => void;
}

export function LinkLists({ info, onPick, onLink }: Props) {
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <Section title={`Used by ${info.called_by.length}`}>
        {info.called_by.length > 0 ? (
          <FileGroups refs={info.called_by} onPick={onPick} onLink={onLink} />
        ) : (
          <div className="text-white/65">Nothing in the city uses it.</div>
        )}
      </Section>
      <Section title={`Uses ${info.calls.length}`}>
        {info.calls.length > 0 ? (
          <FileGroups refs={info.calls} onPick={onPick} onLink={onLink} />
        ) : (
          <div className="text-white/65">It uses nothing else in the city.</div>
        )}
      </Section>
    </div>
  );
}
