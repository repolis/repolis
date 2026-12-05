interface Props {
  on: boolean;
  label: string;
  arcColor: string;
  title: string;
  onClick: () => void;
}

export function KindChip({ on, label, arcColor, title, onClick }: Props) {
  return (
    <button
      onClick={onClick}
      title={title}
      className={`flex items-center gap-1 rounded border px-1 py-0.5 text-[10px] ${
        on
          ? "border-gray-500 text-gray-200"
          : "border-gray-800 text-gray-500 line-through hover:border-gray-600"
      }`}
    >
      <span
        className={`inline-block h-1.5 w-1.5 rounded-full ${on ? arcColor : "bg-gray-600"}`}
      />
      {label}
    </button>
  );
}
