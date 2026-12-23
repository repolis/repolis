interface Props {
  on: boolean;
  label: string;
  color: string;
  title: string;
  onClick: () => void;
}

export function KindToggle({ on, label, color, title, onClick }: Props) {
  return (
    <button
      onClick={onClick}
      title={title}
      aria-pressed={on}
      className={`font-label focus-visible:outline-sun hover:bg-chip flex h-6 cursor-pointer items-center justify-center gap-1 rounded-md px-1 text-[11px] transition-[background-color,color] duration-150 focus-visible:outline-2 ${on ? "text-panel" : "text-panel/55 line-through"}`}
    >
      <span
        className={`size-2 rounded-full ${on ? color : "bg-panel/25"}`}
        aria-hidden
      />
      {label}
    </button>
  );
}
