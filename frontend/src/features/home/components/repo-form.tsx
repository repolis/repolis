import {
  useActionState,
  useEffect,
  useId,
  useRef,
  useState,
  type ClipboardEvent,
} from "react";
import { useNavigate } from "@tanstack/react-router";

import { Button } from "@/shared/ui/button";
import { HammerIcon } from "@/shared/ui/icons/hammer-icon";

import {
  DEFAULT_HOST,
  hasHost,
  readRepoInput,
  shortForm,
} from "../utils/repo-input";
import { HostChip } from "./host-chip";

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
const SETTLE: Keyframe[] = [
  { opacity: 0.2, transform: "translateX(1.5rem)" },
  { opacity: 1, transform: "translateX(0)" },
];
const MOTION_MS = 360;
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function play(element: HTMLElement | null, keyframes: Keyframe[]) {
  if (!element || window.matchMedia(REDUCED_MOTION).matches) return;
  const easing = getComputedStyle(element).getPropertyValue("--ease-snappy");
  element.animate(keyframes, { duration: MOTION_MS, easing: easing.trim() });
}

function describedBy(
  hostId: string | null,
  errorId: string | null,
): string | undefined {
  const ids = [hostId, errorId].filter(Boolean);
  if (ids.length === 0) return undefined;
  return ids.join(" ");
}

function outlineOf(error: string | null): string {
  if (error) return "outline-danger";
  return "outline-transparent focus-within:outline-sun";
}

export function RepoForm() {
  const navigate = useNavigate();
  const inputId = useId();
  const errorId = useId();
  const hostId = useId();
  const card = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState("");
  const [host, setHost] = useState(DEFAULT_HOST);
  const [dismissedAttempt, setDismissedAttempt] = useState(0);

  const [state, submit, pending] = useActionState(
    async (previous: FormState, form: FormData): Promise<FormState> => {
      const ref = readRepoInput(
        String(form.get("repo") ?? ""),
        String(form.get("host") ?? DEFAULT_HOST),
      );
      if ("error" in ref) {
        return { error: ref.error, attempt: previous.attempt + 1 };
      }
      await navigate({ to: "/city/$host/$owner/$repo", params: ref });
      return { ...previous, error: null };
    },
    INITIAL_STATE,
  );

  const error = state.attempt === dismissedAttempt ? null : state.error;
  const typedHost = hasHost(value);

  useEffect(() => {
    if (state.attempt > 0) play(card.current, NUDGE);
  }, [state.attempt]);

  function edit(next: string) {
    setValue(next);
    setDismissedAttempt(state.attempt);
    if (!next) setHost(DEFAULT_HOST);
  }

  function shorten(text: string): boolean {
    const ref = readRepoInput(text, host);
    if ("error" in ref) return false;
    const short = shortForm(ref);
    if (!short) return false;
    setHost(ref.host);
    edit(short);
    if (short !== text.trim()) play(field.current, SETTLE);
    return true;
  }

  function shortenTypedLink() {
    if (hasHost(value)) shorten(value);
  }

  function pasteLink(event: ClipboardEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const replacesAll =
      input.selectionStart === 0 && input.selectionEnd === input.value.length;
    if (replacesAll && shorten(event.clipboardData.getData("text"))) {
      event.preventDefault();
    }
  }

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
        <HostChip id={hostId} host={host} collapsed={typedHost} />
        <input type="hidden" name="host" value={host} />
        <input
          ref={field}
          id={inputId}
          name="repo"
          value={value}
          onChange={(event) => edit(event.target.value)}
          onPaste={pasteLink}
          onBlur={shortenTypedLink}
          placeholder="owner/repository"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          inputMode="url"
          enterKeyHint="go"
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(
            typedHost ? null : hostId,
            error ? errorId : null,
          )}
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
