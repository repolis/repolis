import { useEffect, useRef, type MouseEvent } from "react";
import { Link } from "@tanstack/react-router";

const BUTTON =
  "ease-snappy font-label tracking-label rounded-tile focus-visible:outline-panel flex h-11 flex-1 cursor-pointer items-center justify-center text-sm uppercase transition-[translate,box-shadow] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-0.5";

interface Props {
  owner: string;
  repo: string;
  onStay: () => void;
}

export function LeaveDialog({ owner, repo, onStay }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  function stay() {
    dialog.current?.close();
  }

  function closeOnBackdrop(e: MouseEvent<HTMLDialogElement>) {
    if (e.target === dialog.current) stay();
  }

  return (
    <dialog
      ref={dialog}
      onClose={onStay}
      onClick={closeOnBackdrop}
      aria-labelledby="leave-title"
      className="rounded-frame ease-snappy bg-paper text-panel m-auto w-[22rem] max-w-[calc(100vw-2rem)] transition-[opacity,scale] duration-200 backdrop:bg-black/60 starting:scale-96 starting:opacity-0"
    >
      <div className="flex flex-col gap-2 p-5">
        <h2 id="leave-title" className="font-label text-2xl leading-tight">
          Leave this city?
        </h2>
        <p className="text-panel/75 text-sm leading-normal">
          {owner} / {repo} closes and you go back to the start page. You can
          open it again from there.
        </p>
        <div className="mt-3 flex gap-2.5">
          <button
            autoFocus
            onClick={stay}
            className={`${BUTTON} bg-chip shadow-edge active:shadow-edge-pressed`}
          >
            Stay
          </button>
          <Link
            to="/"
            className={`${BUTTON} bg-sun shadow-sun active:shadow-sun-pressed`}
          >
            Leave
          </Link>
        </div>
      </div>
    </dialog>
  );
}
