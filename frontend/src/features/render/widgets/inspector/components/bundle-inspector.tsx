import { useState } from "react";

import { Section } from "../../../components/section";
import type { BundleInfo } from "../../../types";
import { bundleArrow, bundleSummary } from "../../../utils/bundles";
import { linkKey } from "../../../utils/links";
import { LinkRow } from "./link-row";

const LINKS_SHOWN = 12;

interface Props {
  info: BundleInfo;
  onLink: (fromId: string, toId: string) => void;
}

export function BundleInspector({ info, onLink }: Props) {
  const [expanded, setExpanded] = useState(false);
  const shown = expanded ? info.links : info.links.slice(0, LINKS_SHOWN);

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="border-paper/20 min-w-0 border-b pr-5 pb-2">
        <div className="text-[11px] text-white/70">Between districts</div>
        <div className="mt-1 text-sm font-bold break-words text-white">
          {info.a.name}{" "}
          <span className="font-normal text-white/70">{bundleArrow(info)}</span>{" "}
          {info.b.name}
        </div>
        <div className="mt-1 text-white/70">{bundleSummary(info)}</div>
      </div>

      <Section title="Links, strongest first">
        <div className="flex flex-col gap-0.5">
          {shown.map((link) => (
            <LinkRow
              key={linkKey(link.a.id, link.b.id)}
              link={link}
              onOpen={() => onLink(link.a.id, link.b.id)}
            />
          ))}
        </div>
        {info.links.length > LINKS_SHOWN && (
          <button
            onClick={() => setExpanded(!expanded)}
            className="self-start text-[11px] text-white/55 hover:text-white"
          >
            {expanded
              ? "show less"
              : `+${info.links.length - LINKS_SHOWN} more links`}
          </button>
        )}
        <div className="text-[11px] text-white/55">
          Click a link to see its calls. Zoom in to see each arc.
        </div>
      </Section>
    </div>
  );
}
