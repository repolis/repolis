interface Props {
  shape: string;
  children: string;
}

export function ShapeSample({ shape, children }: Props) {
  return (
    <li className="flex items-center gap-3">
      <span className="flex h-6 w-11 shrink-0 items-end gap-1.5" aria-hidden>
        <i className="bg-paper/35 h-2.5 w-2.5 rounded-[2px]" />
        <i className={`bg-paper rounded-[2px] ${shape}`} />
      </span>
      {children}
    </li>
  );
}
