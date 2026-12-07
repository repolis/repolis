interface Props {
  className?: string;
}

export function Logo({ className = "" }: Props) {
  return (
    <span className={`font-display text-logo text-white ${className}`}>
      repolis<span className="text-white/65">.dev</span>
    </span>
  );
}
