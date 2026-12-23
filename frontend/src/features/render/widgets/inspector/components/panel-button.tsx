import { Spinner } from "@/shared/ui/spinner";

import { Icon, type IconName } from "../../../components/icon";

interface Props {
  icon: IconName;
  label: string;
  pressed?: boolean;
  busy?: boolean;
  title?: string;
  onClick: () => void;
}

export function PanelButton({
  icon,
  label,
  pressed,
  busy,
  title,
  onClick,
}: Props) {
  const surface = pressed
    ? "bg-sun translate-y-0.5 shadow-sun-pressed"
    : "bg-paper shadow-edge motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-0.5 active:shadow-edge-pressed";
  return (
    <button
      onClick={onClick}
      title={title}
      aria-pressed={pressed}
      aria-busy={busy}
      className={`text-panel ease-snappy rounded-tile font-label tracking-label focus-visible:outline-paper flex min-w-0 cursor-pointer items-center justify-center gap-2 px-3 py-2.5 text-xs uppercase transition-[translate,box-shadow,background-color] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 @max-xs:px-1.5 ${surface}`}
    >
      {busy ? (
        <Spinner className="size-4 shrink-0" />
      ) : (
        <Icon name={icon} className="size-4 shrink-0 @max-xs:hidden" />
      )}
      <span className="truncate">{label}</span>
    </button>
  );
}
