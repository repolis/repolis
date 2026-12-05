import { useState } from "react";

import type { BundleInfo } from "../../../types";
import { bundleArrow, bundleSummary } from "../../../utils/bundles";
import { linkKey } from "../../../utils/links";
import { LinkRow } from "./link-row";
import { Section } from "./section";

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
      <div className="min-w-0 border-b border-gray-700 pr-5 pb-2">
        <div className="text-[11px] text-gray-400">Between districts</div>
        <div className="mt-1 text-sm font-bold break-words text-white">
          {info.a.name}{" "}
          <span className="font-normal text-gray-400">{bundleArrow(info)}</span>{" "}
          {info.b.name}
        </div>
        <div className="mt-1 text-gray-400">{bundleSummary(info)}</div>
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
            className="self-start text-[10px] text-gray-500 hover:text-gray-300"
          >
            {expanded
              ? "show less"
              : `+${info.links.length - LINKS_SHOWN} more links`}
          </button>
        )}
        <div className="text-[10px] text-gray-500">
          Click a link to see its calls. Zoom in to see each arc.
        </div>
      </Section>
    </div>
  );
}
