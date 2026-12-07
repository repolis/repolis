import { useActionState, useEffect, useId, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";

import { Button } from "@/shared/ui/button";
import { GithubIcon } from "@/shared/ui/icons/github-icon";
import { HammerIcon } from "@/shared/ui/icons/hammer-icon";

import { hostOf, readRepoInput } from "../utils/repo-input";

interface FormState {
  error: string | null;
  attempt: number;
}

const INITIAL_STATE: FormState = { error: null, attempt: 0 };

const NUDGE: Keyframe[] = [
  { transform: "translateX(0)" },
  { transform: "translateX(-6px)" },
  { transform: "translateX(5px)" },
  { transform: "translateX(-3px)" },
  { transform: "translateX(0)" },
];
const NUDGE_TIMING: KeyframeAnimationOptions = {
  duration: 360,
  easing: "cubic-bezier(0.23, 1, 0.32, 1)",
};
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function outlineOf(error: string | null): string {
  if (error) return "outline-danger";
  return "outline-transparent focus-within:outline-sun";
}

export function RepoForm() {
  const navigate = useNavigate();
  const inputId = useId();
  const errorId = useId();
  const card = useRef<HTMLDivElement>(null);
  const [value, setValue] = useState("");
  const [dismissedAttempt, setDismissedAttempt] = useState(0);

  const [state, submit, pending] = useActionState(
    async (previous: FormState, form: FormData): Promise<FormState> => {
      const ref = readRepoInput(String(form.get("repo") ?? ""));
      if ("error" in ref) {
        return { error: ref.error, attempt: previous.attempt + 1 };
      }
      await navigate({ to: "/city/$host/$owner/$repo", params: ref });
      return { ...previous, error: null };
    },
    INITIAL_STATE,
  );

  const error = state.attempt === dismissedAttempt ? null : state.error;

  useEffect(() => {
    if (state.attempt === 0 || window.matchMedia(REDUCED_MOTION).matches) {
      return;
    }
    card.current?.animate(NUDGE, NUDGE_TIMING);
  }, [state.attempt]);

  return (
    <form
      action={submit}
      noValidate
      className="motion-safe:animate-rise stagger-2 relative z-10 w-full max-w-170"
    >
      <div
        ref={card}
        className={`rounded-card bg-paper ease-snappy flex flex-wrap items-center gap-2.5 py-2.5 pr-2.5 pl-3.5 outline-3 transition-[outline-color] duration-200 ${outlineOf(error)}`}
      >
        <label htmlFor={inputId} className="sr-only">
          Repository link or owner/name
        </label>
        <span
          aria-hidden
          className="bg-chip font-code text-ink-muted flex shrink-0 items-center gap-1.5 rounded-lg px-3.5 py-2.5 text-sm font-medium sm:text-base"
        >
          <GithubIcon className="size-4.5" />
          {hostOf(value)} /
        </span>
        <input
          id={inputId}
          name="repo"
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
            setDismissedAttempt(state.attempt);
          }}
          placeholder="owner/repository"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          inputMode="url"
          enterKeyHint="go"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className="font-code text-ink caret-sun-edge placeholder:text-ink-faint min-w-0 flex-1 bg-transparent py-2 text-base outline-none sm:text-lg"
        />
        <Button
          type="submit"
          loading={pending}
          icon={
            <HammerIcon className="ease-snappy size-5 transition-transform duration-200 motion-safe:group-hover:-rotate-12 motion-safe:group-active:rotate-6" />
          }
          className="max-sm:basis-full"
        >
          Build city
        </Button>
      </div>
      {error && (
        <p
          key={state.attempt}
          id={errorId}
          role="alert"
          className="motion-safe:animate-rise absolute inset-x-0 top-full mt-3 text-center"
        >
          <span className="bg-label font-body shadow-card inline-block rounded-lg px-3 py-2 text-sm font-medium text-white">
            {error}
          </span>
        </p>
      )}
    </form>
  );
}
