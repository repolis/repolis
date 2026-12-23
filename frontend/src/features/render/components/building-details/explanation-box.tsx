import type { Explanation } from "../../hooks/use-explanation";

const SKETCHED_LINES = ["w-full", "w-11/12", "w-3/5"];

interface Props {
  explanation: Explanation;
}

export function ExplanationBox({ explanation }: Props) {
  const { text, error, loading } = explanation;
  if (loading)
    return (
      <div className="bg-paper/10 rounded-md p-2.5 transition-opacity duration-200 starting:opacity-0">
        <p role="status" className="leading-relaxed text-white/65">
          Asking the model
        </p>
        <div
          aria-hidden
          className="skeleton-sweep relative [--sweep:color-mix(in_srgb,var(--color-paper)_10%,var(--color-panel))]"
        >
          {SKETCHED_LINES.map((width) => (
            <div key={width} className="flex h-5 items-center">
              <span className={`h-2 rounded-full bg-white/15 ${width}`} />
            </div>
          ))}
        </div>
      </div>
    );
  if (error)
    return (
      <p
        role="alert"
        className="text-danger-soft transition-opacity duration-200 starting:opacity-0"
      >
        {error}
      </p>
    );
  if (!text) return null;
  return (
    <p className="bg-paper/10 max-h-40 overflow-y-auto rounded-md p-2.5 leading-relaxed transition-opacity duration-200 starting:opacity-0">
      {text}
    </p>
  );
}
