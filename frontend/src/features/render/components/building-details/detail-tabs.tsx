import type { DetailTab, TabItem } from "../../utils/detail-tabs";

interface Props {
  tabs: TabItem[];
  active: DetailTab | null;
  onTab: (tab: DetailTab) => void;
}

export function DetailTabs({ tabs, active, onTab }: Props) {
  return (
    <div
      role="group"
      aria-label="Building details"
      className="flex flex-wrap gap-x-3"
    >
      {tabs.map((t) => (
        <button
          key={t.id}
          onClick={() => onTab(t.id)}
          aria-pressed={t.id === active}
          className={`font-label focus-visible:outline-sun flex h-8 cursor-pointer items-center gap-1 border-b-2 text-[13px] transition-[color,border-color] duration-150 focus-visible:outline-2 ${
            t.id === active
              ? "border-sun text-white"
              : "border-transparent text-white/65 hover:text-white"
          }`}
        >
          {t.label}
          {t.count !== null && (
            <span className="text-white/50">
              {t.count.toLocaleString("en-US")}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}
