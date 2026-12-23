import { Spinner } from "@/shared/ui/spinner";

import { Drawer } from "../components/drawer";

/** Mirrors the Refresh* constants in backend/internal/models/api.go. */
const REFRESH_LEVELS = [
  {
    level: "city",
    label: "Re-analyse",
    hint: "Parse, cluster and lay out again. Keeps the checkout and cached model answers.",
  },
  {
    level: "model",
    label: "Re-ask the model",
    hint: "Also discards cached model answers, so every name and attribution is asked again.",
  },
  {
    level: "clone",
    label: "Re-clone",
    hint: "Also deletes the checkout and downloads the repository again.",
  },
] as const;

interface Props {
  running: string | null;
  onReset: () => void;
  onRegenerate: (level: string) => void;
}

export function SettingsPanel({ running, onReset, onRegenerate }: Props) {
  return (
    <Drawer title="Settings">
      <div className="-mx-2 flex min-h-0 flex-col overflow-y-auto">
        <button
          onClick={onReset}
          className="hover:bg-paper/10 cursor-pointer rounded-md px-2 py-2 text-left text-sm"
        >
          Reset the view
        </button>
        {REFRESH_LEVELS.map((r) => (
          <button
            key={r.level}
            disabled={running !== null}
            aria-busy={running === r.level}
            onClick={() => onRegenerate(r.level)}
            className={`hover:bg-paper/10 cursor-pointer rounded-md px-2 py-2 text-left transition-[background-color,opacity] duration-150 disabled:pointer-events-none ${running === null || running === r.level ? "" : "opacity-45"}`}
          >
            <div className="flex items-center gap-2 text-sm">
              {r.label}
              {running === r.level && <Spinner className="size-3.5" />}
            </div>
            <div className="mt-0.5 leading-snug opacity-60">{r.hint}</div>
          </button>
        ))}
      </div>
    </Drawer>
  );
}
