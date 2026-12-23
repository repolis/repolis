interface Props {
  count: number;
  className?: string;
}

export function CountCell({ count, className = "" }: Props) {
  return (
    <span
      className={`font-label tracking-label bg-white/15 px-1.5 py-0.5 text-[13px] text-white tabular-nums ${className}`}
    >
      {count.toLocaleString("en-US")}
    </span>
  );
}
