import { Spinner } from "@/shared/ui/spinner";

interface Props {
  message: string;
  action: string;
  busy: boolean;
  onAction: () => void;
}

export function SourceError({ message, action, busy, onAction }: Props) {
  return (
    <div className="ease-snappy flex min-h-0 flex-1 flex-col items-start gap-3 p-4 transition-opacity duration-200 starting:opacity-0">
      <p role="alert" className="text-danger-soft">
        {message}
      </p>
      <button
        onClick={onAction}
        disabled={busy}
        aria-busy={busy}
        className="focus-visible:outline-sun flex h-8 cursor-pointer items-center gap-2 rounded-md bg-white/10 px-3 text-white transition-[background-color,opacity] duration-150 hover:bg-white/20 focus-visible:outline-2 disabled:pointer-events-none disabled:opacity-70"
      >
        {busy && <Spinner className="size-3.5" />}
        {action}
      </button>
    </div>
  );
}
