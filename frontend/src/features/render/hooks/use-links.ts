import { useState } from "react";

import { set_link_kinds, set_show_links } from "@/wasm/engine";

import type { LinkKinds } from "../types";

const ALL_KINDS: LinkKinds = { calls: true, types: true };

export function useLinks() {
  const [shown, setShown] = useState(false);
  const [kinds, setKinds] = useState(ALL_KINDS);

  function showKinds(next: LinkKinds) {
    setKinds(next);
    set_link_kinds(next.calls, next.types);
  }

  function show(on: boolean) {
    setShown(on);
    set_show_links(on);
    if (!on) showKinds(ALL_KINDS);
  }

  return { shown, kinds, show, showKinds };
}
