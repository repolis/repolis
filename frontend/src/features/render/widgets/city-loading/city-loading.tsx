import { Link } from "@tanstack/react-router";

import { Button } from "@/shared/ui/button";
import { Spinner } from "@/shared/ui/spinner";

import {
  stageLabel,
  stepOf,
  STEPS_TO_CITY,
  type LoadStage,
} from "../../utils/load-stages";
import { Skyline } from "./components/skyline";

interface Props {
  owner: string;
  repo: string;
  stage: LoadStage;
  error: string | null;
  leaving: boolean;
}

export function CityLoading({ owner, repo, stage, error, leaving }: Props) {
  const step = leaving ? STEPS_TO_CITY : stepOf(stage);
  return (
    <div
      inert={leaving}
      className={`bg-sky fixed inset-0 z-50 grid place-items-center overflow-clip pb-[36dvh] text-center text-white transition-opacity duration-500 ${leaving ? "opacity-0" : ""}`}
    >
      <Skyline step={step} stopped={error !== null} />
      <div className="relative flex w-full max-w-4xl flex-col items-center gap-5 px-6">
        <h1 className="font-display line-clamp-3 w-full px-2 text-[clamp(1.75rem,1rem+3vw,3rem)] leading-tight tracking-wide text-balance wrap-anywhere">
          {owner} / {repo}
        </h1>
        {error ? (
          <>
            <p
              role="alert"
              className="bg-label font-body rounded-lg px-3 py-2 text-sm font-medium"
            >
              {error}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-5">
              <Button onClick={() => window.location.reload()}>
                Try again
              </Button>
              <Link
                to="/"
                className="font-label tracking-label border-paper border-b-2 text-sm uppercase"
              >
                Another repository
              </Link>
            </div>
          </>
        ) : (
          <div
            role="status"
            className="font-label tracking-label flex items-center gap-3 text-lg uppercase max-sm:text-base"
          >
            <Spinner />
            <span key={stage.name} className="motion-safe:animate-appear">
              {stageLabel(stage)}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
