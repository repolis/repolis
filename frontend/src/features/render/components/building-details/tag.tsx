const TONES = {
  plain: "border-paper/45",
  strong: "border-paper bg-paper text-panel",
  cycle: "border-danger text-danger-soft",
  model: "border-sun/70 text-sun",
};

interface Props {
  label: string;
  tone?: keyof typeof TONES;
  hint?: string;
}

export function Tag({ label, tone = "plain", hint }: Props) {
  return (
    <span
      title={hint}
      className={`font-label tracking-label rounded border px-1.5 py-0.5 text-[11px] uppercase ${TONES[tone]}`}
    >
      {label}
    </span>
  );
}
