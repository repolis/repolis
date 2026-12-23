import { Hint } from "../../../components/hint";
import { Icon, type IconName } from "../../../components/icon";

interface Props {
  icon: IconName;
  label: string;
  detail?: string;
  onClick: () => void;
}

export function CameraButton({ icon, label, detail, onClick }: Props) {
  return (
    <Hint title={label} detail={detail} side="left">
      <button
        onClick={onClick}
        aria-label={label}
        className="bg-paper shadow-edge active:shadow-edge-pressed ease-snappy text-panel focus-visible:outline-paper grid size-10 cursor-pointer place-items-center rounded-md transition-[translate,box-shadow] duration-150 focus-visible:outline-2 focus-visible:outline-offset-3 motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-0.5"
      >
        <Icon name={icon} className="size-5" />
      </button>
    </Hint>
  );
}
