let claimed: string | null = null;

export function claimPage(pathname: string) {
  claimed = pathname;
}

export function isClaimedByAnother(pathname: string): boolean {
  return claimed !== null && claimed !== pathname;
}

// The engine draws into the canvas it started on for as long as the page
// lives, so another city, or no city, needs a page of its own.
export async function openOnFreshPage() {
  if (!isClaimedByAnother(window.location.pathname)) return;
  window.location.reload();
  await new Promise(() => {});
}
