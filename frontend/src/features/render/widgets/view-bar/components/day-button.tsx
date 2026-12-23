import { Hint } from "../../../components/hint";
import { Icon } from "../../../components/icon";

interface Props {
  date: string;
  open: boolean;
  compact: boolean;
  onToggle: () => void;
}

export function DayButton({ date, open, compact, onToggle }: Props) {
  return (
    <Hint
      title="History"
      detail={open ? "Back to today." : "See how the city grew, day by day."}
      side="bottom"
    >
      <button
        onClick={onToggle}
        aria-expanded={open}
        className={`font-label flex cursor-pointer items-center gap-2 border-b-2 pb-0.5 text-lg transition-opacity duration-150 hover:opacity-85 ${open ? "border-sun" : "border-paper/85"}`}
      >
        <Icon name="calendar" className="size-5" />
        <span className={compact ? "sr-only" : ""}>{date}</span>
      </button>
    </Hint>
  );
}
