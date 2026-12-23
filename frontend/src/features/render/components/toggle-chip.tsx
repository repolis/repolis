interface Props {
  on: boolean;
  label: string;
  onClick: () => void;
}

export function ToggleChip({ on, label, onClick }: Props) {
  return (
    <button
      onClick={onClick}
      className={`cursor-pointer rounded-md border px-1.5 py-0.5 ${
        on
          ? "border-paper bg-paper text-panel"
          : "border-paper/25 hover:border-paper/60 text-white/85"
      }`}
    >
      {label}
    </button>
  );
}
