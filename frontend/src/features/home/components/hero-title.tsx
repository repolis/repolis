const LINE =
  "block bg-linear-to-b from-white from-72% to-white/45 to-90% bg-clip-text pb-[0.1em] -mb-[0.1em] text-transparent";

export function HeroTitle() {
  return (
    <h1 className="font-display text-hero motion-safe:animate-rise stagger-1 -mb-[0.11em] text-center font-normal text-balance">
      <span className={LINE}>Every repo</span>
      <span className={LINE}>is a city</span>
    </h1>
  );
}
