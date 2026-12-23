interface Props {
  bottom: boolean;
}

export function HudShade({ bottom }: Props) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-20">
      <div className="from-shade/55 absolute inset-x-0 top-0 h-44 bg-linear-to-b to-transparent" />
      <div className="from-shade/40 absolute inset-y-0 left-0 w-96 bg-linear-to-r to-transparent" />
      <div
        className={`from-shade/50 absolute inset-x-0 bottom-0 h-56 bg-linear-to-t to-transparent transition-opacity duration-300 ${bottom ? "opacity-100" : "opacity-0"}`}
      />
    </div>
  );
}
