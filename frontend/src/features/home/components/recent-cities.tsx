import { useState } from "react";
import { Link } from "@tanstack/react-router";

import { loadRecent } from "@/shared/recent-cities";
import { BUTTON_VARIANTS } from "@/shared/ui/button-variants";

export function RecentCities() {
  const [cities] = useState(loadRecent);
  if (cities.length === 0) return null;

  return (
    <nav
      aria-label="Your cities"
      className="motion-safe:animate-rise stagger-3 mt-10 flex max-w-3xl flex-col items-center gap-3.5"
    >
      <h2 className="font-label tracking-label text-sm text-white uppercase">
        Back to your cities
      </h2>
      <div className="flex flex-wrap justify-center gap-3">
        {cities.map((c) => (
          <Link
            key={`${c.host}/${c.owner}/${c.repo}`}
            to="/city/$host/$owner/$repo"
            params={{ host: c.host, owner: c.owner, repo: c.repo }}
            className={BUTTON_VARIANTS.secondary}
          >
            {c.owner} / {c.repo}
          </Link>
        ))}
      </div>
    </nav>
  );
}
