import { Hint } from "../../../components/hint";
import { Icon, type IconName } from "../../../components/icon";

interface Props {
  icon: IconName;
  label: string;
  detail: string;
  pressed?: boolean;
  onClick: () => void;
}

export function RailButton({ icon, label, detail, pressed, onClick }: Props) {
  const surface = pressed
    ? "bg-panel text-white"
    : "text-panel/70 hover:bg-chip hover:text-panel";
  return (
    <div className="motion-safe:arrive-in-turn">
      <Hint detail={detail} side="right" off={pressed}>
        <button
          onClick={onClick}
          aria-pressed={pressed}
          className={`font-label ease-snappy focus-visible:outline-sun flex h-11.5 w-12 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] leading-none transition-[background-color,color,scale] duration-150 focus-visible:outline-2 motion-safe:active:scale-95 max-sm:w-10 ${surface}`}
        >
          <Icon name={icon} className="size-5" />
          {label}
        </button>
      </Hint>
    </div>
  );
}
