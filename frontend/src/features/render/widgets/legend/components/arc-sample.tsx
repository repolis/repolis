import { useId } from "react";

interface Props {
  colors: string[];
  children: string;
}

export function ArcSample({ colors: [from, to], children }: Props) {
  const gradient = useId();
  return (
    <li className="flex items-center gap-3">
      <svg viewBox="0 0 44 16" className="h-4 w-11 shrink-0" aria-hidden>
        <linearGradient id={gradient}>
          <stop offset="0" stopColor={from} />
          <stop offset="1" stopColor={to} />
        </linearGradient>
        <path
          d="M1 15C8-3 34-3 43 15C33 2 11 2 6 15Z"
          fill={`url(#${gradient})`}
        />
      </svg>
      {children}
    </li>
  );
}
