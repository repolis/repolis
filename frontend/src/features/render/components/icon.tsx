const PATHS = {
  back: "M15 5l-7 7 7 7",
  close: "M6 6l12 12M18 6 6 18",
  search: "M4 11a7 7 0 1 0 14 0a7 7 0 1 0-14 0M20 20l-4-4",
  files: "M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6",
  explore: "M4 20V10M9 20V4M14 20v-7M19 20V8M3 20h18",
  cycles:
    "M9.5 6a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M3.5 17a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M15.5 17a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M10.5 8 7.5 15M8.5 17h7M16.5 15l-3-7",
  links: "M4 19c2-8 6-12 8-12s6 4 8 12M2 19h4M18 19h4",
  legend: "M4 5h4v4H4zM4 15h4v4H4zM12 7h8M12 17h8",
  leave: "M14 4H6v16h8M10 12h11M17 8l4 4-4 4",
  chevron: "M6 9l6 6 6-6",
  external: "M14 4h6v6M20 4l-9 9M10 5H5v14h14v-5",
  settings:
    "M4 6h10M4 12h4M12 12h8M4 18h12M14 6a2 2 0 1 0 4 0a2 2 0 1 0-4 0M8 12a2 2 0 1 0 4 0a2 2 0 1 0-4 0M16 18a2 2 0 1 0 4 0a2 2 0 1 0-4 0",
  calendar:
    "M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 10h18M8 3v4M16 3v4",
  building: "M3 21h18M5 21V9l5-3v15M10 21V4l9 4v13M13 11h3M13 15h3",
  layers: "M12 3l9 5-9 5-9-5zM3 13l9 5 9-5",
  code: "M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16",
  path: "M3 19a2 2 0 1 0 4 0a2 2 0 1 0-4 0M7 19h5a4 4 0 0 0 0-8H9a4 4 0 0 1 0-8h8M15 1l2 2-2 2",
  zoom: "M4 11a7 7 0 1 0 14 0a7 7 0 1 0-14 0M20 20l-4-4M11 8v6M8 11h6",
  play: "M7 4v16l13-8z",
  stop: "M6 6h12v12H6z",
  fanin: "M3 12h7M14 12h7M7 8l4 4-4 4M17 8l-4 4 4 4",
  complexity:
    "M4 5a2 2 0 1 0 4 0a2 2 0 1 0-4 0M4 19a2 2 0 1 0 4 0a2 2 0 1 0-4 0M16 12a2 2 0 1 0 4 0a2 2 0 1 0-4 0M6 7v10M6 12c0-3 4-3 10 0",
  churn: "M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3M18 3v4h-4M6 21v-4h4",
  clock: "M4 12a8 8 0 1 0 16 0a8 8 0 1 0-16 0M12 7v5l3 2",
  balance: "M4 18h16M7 18l5-12 5 12",
  text: "M4 6h16M4 12h10M4 18h13",
  drop: "M12 3s6 6 6 10a6 6 0 0 1-12 0c0-4 6-10 6-10z",
  sprout:
    "M12 21v-9M12 12c0-4 3-7 8-7 0 5-3 7-8 7zM12 15c0-3-2-5-6-5 0 3 2 5 6 5",
  uses: "M4 12h12M12 8l4 4-4 4M20 5v14",
  plus: "M12 5v14M5 12h14",
  minus: "M5 12h14",
  center:
    "M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M10 12a2 2 0 1 0 4 0a2 2 0 1 0-4 0",
};

export type IconName = keyof typeof PATHS;

interface Props {
  name: IconName;
  className?: string;
}

export function Icon({ name, className = "size-6" }: Props) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
