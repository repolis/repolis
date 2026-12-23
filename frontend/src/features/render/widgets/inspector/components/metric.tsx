interface Props {
  label: string;
  value: string;
}

export function Metric({ label, value }: Props) {
  return (
    <div className="border-paper/20 min-w-0 rounded border p-1.5">
      <div className="text-[11px] text-white/70">{label}</div>
      <div className="truncate font-semibold text-white">{value}</div>
    </div>
  );
}
