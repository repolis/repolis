import { createRootRoute, Outlet } from "@tanstack/react-router";

import { openOnFreshPage } from "@/shared/city-page";

export const Route = createRootRoute({
  beforeLoad: openOnFreshPage,
  component: () => (
    <div className="w-full space-y-1">
      <Outlet />
    </div>
  ),
});
