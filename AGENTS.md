# AGENTS.md

Rules for any AI coding agent (Claude Code, Codex, ...) working in this
repository. Read all of it before changing anything. If a request conflicts
with these rules, say so and ask; do not quietly pick one.

## What this project is

Repolis is a diploma (engineering thesis) project: it shows a code repository
as a 3D city. One building per type or file module, districts grouped by how
the code calls itself, dependencies as arcs above the roofs. Supported source
languages: C, Rust, Go.

```
backend/    Go: clone, parse (tree-sitter), call graph, git history,
            clustering, smells, cycles, LLM naming, HTTP API + SSE
engine/     Rust + Bevy compiled to WebAssembly: layout and rendering
frontend/   React 19 + TypeScript + Vite + Tailwind 4 + TanStack Router:
            all UI around the canvas
```

The owner of the project (the thesis author) cares a lot about the code being
**small, clear and easy for a new person to understand**. Large parts of the
history are refactors that removed code, comments and dependencies. An agent
that adds bulk, clever code, or new libraries works against the project even
when the feature works.

## Working safely

- Keep the change inside `frontend/` unless the human explicitly asks
  otherwise and understands what it touches (see "Boundaries").
- Explain what you changed in plain words, not in code terms only.
- Never claim something works without having run the checks (see
  "Before you say done"). If you could not run them, say so.
- When a request is vague or would break a rule below, stop and ask one clear
  question instead of guessing.

## Architecture: where things belong

This split is the most important design rule. Breaking it is the easiest
way to damage the project.

1. **Facts about the code belong in the backend.** Smells, cycles and their
   loops, hubs, metrics, history snapshots: computed once per commit in Go
   and shipped in the city JSON. The frontend must not recompute or invent
   such facts. (Smell logic was moved from the frontend to the backend on
   purpose.)
2. **How you look at the facts belongs in the frontend.** Colour modes,
   filters, selection, path tracing, sorting, tables, link grouping, URL
   state. All of it runs in the browser on data already loaded. No API round
   trip per click or per filter change.
3. **The engine only draws what it is given.** It lays out and renders the
   city and reports hover/select. View logic (which buildings are dimmed,
   which colour a building gets) is decided in the frontend
   (`utils/appearance.ts`) and sent to the engine. Do not move view logic into
   Rust.
   - Dependency arcs are the one deliberate split. The frontend decides which
     kinds are shown (`set_link_kinds`) and which arcs are highlighted (in
     `set_appearance`). The engine owns arc geometry and width, the zoomed-out
     bands and their animation, and fixed drawing rules such as "cycle and
     highlighted arcs never merge into a band". Width needs per-kind weights
     only the engine layout holds, and bands follow the camera every frame, so
     moving them would split one formula across two languages or add a round
     trip per frame. Keep new arc work on the same side of this line.

If a frontend feature needs a fact the city JSON does not have, **stop and
ask** the human. Do not fake it in the frontend and do not edit the backend
on your own. Changing the city shape needs backend work, a cache schema bump
(`cacheSchema` in `backend/cmd/api/citycache.go`) and matching frontend types.

## Boundaries for frontend-only work

Allowed without asking:

- Anything in `frontend/src/` except generated files.
- New frontend tests.

Ask first (explain why it is needed and what else it affects):

- Any file in `backend/`, `engine/`, `.github/`, `Makefile`,
  `docker-compose.yml`, Dockerfiles, `frontend/vite.config.ts`,
  `frontend/tsconfig*.json`, `frontend/eslint.config.js`, `.prettierrc`.
- Adding, removing or upgrading any dependency (npm, Go module, Rust crate).
  See "New libraries and packages" below.
- Deleting or rewriting existing features, tests or widgets.
- Changes to the URL format (`utils/url-state.ts`, `utils/permalink.ts`,
  routes). Shared links in the wild depend on it.

Never:

- Edit generated files: `frontend/src/routeTree.gen.ts` (TanStack Router
  plugin writes it) and anything in `frontend/src/wasm/` (built from
  `engine/`).
- Delete or weaken a test to make checks pass, add `eslint-disable`,
  `@ts-ignore`, `any` to silence errors, or loosen lint/tsconfig rules.
- Commit `.env` files, secrets, API keys, `node_modules`, `dist`, or build
  output.
- Push to `main`, force-push, rewrite history, or merge pull requests.
- Run destructive git commands (`reset --hard`, `clean -fd`, `checkout -- .`,
  `stash drop`) without the human confirming. Uncommitted work has been lost
  here before.
- Bring back things that were removed on purpose (see "Decided, do not
  reopen").

## Frontend layout

Group by feature (domain) first, then by role.

```
frontend/src/
  routes/                    TanStack file routes (thin: params + component)
  shared/                    code used by more than one feature
  features/
    home/                    landing page, repo link input
    render/                  the city page
      render-page.tsx        page component, wires hooks and widgets
      types.ts               types of the city JSON and view state
      components/            small reusable pieces (chips, tooltip, swatch)
      widgets/               larger UI blocks (legend, timeline, top table)
        inspector/           a widget with its own parts gets a folder
          inspector-panel.tsx
          components/        parts used only by this widget
      hooks/                 use-*.ts (city loading, engine events, URL sync)
      utils/                 pure logic, one job per file
      tests/                 one test file per utils module + fixtures.ts
```

Rules:

- **One JSX component per file.** If a file can hold just one component, it
  must. The file holds `interface Props`, the component, and small plain
  helpers used only by that component (formatting, picking a label, an
  early-return function instead of a ternary). A second component, even a
  tiny one, goes into its own file next to it, or into a nested
  `components/` folder if it belongs to one widget.
  - The one exception: a shared UI component (a generic piece reused across
    widgets or features) may keep small sub-components that exist only as
    its parts and make no sense on their own, in the same file. Everywhere
    else, split.
  - When unsure, split. Splitting costs one small file; a file with three
    components is what review sends back.
  - Examples from the history: `refactor: frontend conventions` (6d03174)
    split the building inspector into `chips.tsx`, `metric.tsx`,
    `section.tsx` and moved `toggle-chip.tsx` and `swatch.tsx` out of
    `view-controls.tsx`. Later `kind-chip.tsx`, `link-row.tsx`,
    `building-button.tsx` and `link-side-detail.tsx` were moved out of the
    inspector and view-controls files the same way.
- Props are always declared as `interface Props` right above the component.
- **Code lives in the narrowest folder that uses it.** Used by one widget ->
  that widget's `components/`. Used across the feature -> the feature's
  `components/` or `utils/`. Used by more than one feature -> `src/shared/`.
- **One job per `utils` file** (e.g. `filter.ts`, `colors.ts`,
  `color-modes.ts`, `graph.ts`). Do not grow a catch-all helpers file.
- **One test file per `utils` module**, named after it
  (`utils/links.ts` -> `tests/links.test.ts`). Shared test data goes in
  `tests/fixtures.ts`. A new `utils` module comes with its test file.
- File names are kebab-case. Named exports, except where the router needs a
  default (`render-page.tsx`).
- **Images and fonts** follow `src/shared/ui/README.md`: webp images are
  built from `frontend/art/` by `npm run images`, never hand-exported into
  `assets/`; fonts are self-hosted in `src/shared/ui/fonts/`. Do not link
  Google Fonts or other font CDNs.
- Imports use `@/` for `src/` (`@/shared/constants`, `@/wasm/engine`);
  Prettier sorts them. Relative imports inside a feature are fine.

## Frontend code style

- **Modern React.** Function components and hooks only. React 19 is in use
  (`useEffectEvent` exists here). Do not add `useCallback`/`useMemo` by
  reflex; use them only where there is a real reason (an expensive
  computation, a stable identity something depends on). Prefer controlled
  components (the timeline is one). Split a big page into named hooks rather
  than one huge component.
- **State lives where it is used**; lift it only when two siblings need it.
  View state that should survive a reload or be shareable goes through the
  URL fragment (`utils/url-state.ts`), like the existing modes and filters.
- **Logic out of JSX.** Non-trivial computation goes into a pure function in
  `utils/` with a test, not inline in a component.
- **Styling:** Tailwind classes inline. No CSS frameworks, no component
  libraries, no new global CSS unless asked. The current dark grey look is
  only a placeholder (see "The current UI is a draft" below); keep to it for
  small changes, but do not treat it as a design to protect.
- **Types:** keep `types.ts` in sync with the city JSON the backend sends.
  Field names follow the JSON (`snake_case`) there; frontend-only names are
  `camelCase`.
- **The engine API** is the functions exported from `@/wasm/engine`
  (`load_city_data`, `set_appearance`, `focus_building`, `frame_buildings`,
  `set_show_links`, `set_link_kinds`, `reset_camera`, `camera_state`,
  `set_camera_state`, `label_positions`) plus window events
  `repolis:hover`, `repolis:select`, `repolis:city` (see
  `hooks/use-engine-events.ts`). The frontend can only use what is
  exported. A visual that needs new engine behaviour is an engine change:
  ask.

## Code style (all languages)

These come straight from the project owner and are enforced in review.

- **Avoid comments; write code that does not need them.** The default is no
  comment at all. If something seems to need one, first make the code
  clearer: a better name, a named constant, a small named function, a
  simpler structure. A comment is allowed only in the rare critical spot
  where the logic is impossible or extremely hard to understand otherwise,
  and making it clearer would mean a complicated rewrite or a real
  performance loss. Then it says why, in one or two short lines.
  - Never: comments that restate the code, file header comments,
    section-divider comments, JSDoc on functions or props whose name already
    says it, commented-out code, TODO notes.
  - When you touch code and a nearby comment is no longer needed (the code
    now says it), delete the comment.
  - In review, every new comment has to justify itself. Expect to be asked
    to remove it.
- **Clear over clever.** Someone new to the project should understand a
  function without knowing the rest of the system. Specifically avoid:
  - nested ternaries: use a small function with early returns
    (see `arrowOf` in `widgets/inspector/components/link-row.tsx`);
  - assignments inside expressions (`f((x ??= y))`, `if ((a = b))`);
  - anonymous tuples read by position (`pair[0]`, `.0/.1` in Rust): use a
    named object/struct;
  - inline magic numbers: give them a named constant;
  - cryptic short names outside tiny loops.
- **Small named functions over long ones with closures.** If a block needs a
  comment to say what it does, it should probably be a function with that
  name.
- **No bloat.** No generic helpers, wrappers, abstractions, config options
  or "for later" code that read worse than the plain code they replace. No
  dead parameters, no unused exports. Simple, explicit, native.
- **ASCII only** in code, UI text and docs: `...` not the ellipsis
  character, `->` not an arrow character, `>=` not the symbol, `,` or `;`
  not a middle dot, straight quotes. No HTML entities like `&middot;` or
  `-&gt;` in JSX; write `{"->"}`. No emoji.
- **Refactors keep behaviour identical** unless the human asked for a
  change, and the same or better speed. If a cleanup would change what the
  user sees or what data comes out, flag it instead of doing it.
- **Implement the simple version first.** When asked for a feature, build
  the smallest clear version, then report briefly how it works. Do not add
  extras that were not asked for.

## UI and product principles

### The current UI is a draft

Everything about the UI as it is now was put together quickly with no real
design thought: panel placement, text formatting, button sizes and
positions, where content sits, the conditions for when and how something is
shown, wording, spacing. None of it is a deliberate decision, so none of it
is a pattern to copy or a convention to keep.

Example: the building inspector panel is close to unusable. It is small,
stuck in a corner, and dumps raw data at the user instead of answering
what they want to know about that building.

What this means for an agent:

- Do not copy existing UI as "the house style" when building something new.
  Matching it only spreads the problems.
- Real UI design work (layout, hierarchy, readability, what to show and
  when, how a panel should behave) needs a human in the loop. Propose a
  layout in words or a rough sketch first, with the reasoning about what the
  user needs at that moment, and let the human decide before building it.
- Judge UI by whether it is better for the user (more usable, more
  readable, easier to understand at a glance), not by whether it fits what
  is already there.
- Point out UI problems you notice while working, even outside the task,
  but do not redesign parts nobody asked about.

### Principles

What the owner wants the product to feel like:

- **Simple and calm, not a wall of controls.** A main goal is to be easier
  to use than existing tools (CodeCharta was judged "confusing, overwhelms
  with UI"). Do not add panels, toggles or settings for things the user can
  already do. Example: a "copy link" button was rejected because the URL bar
  already holds the permalink.
- **Do not imitate CodeCharta's look.** Repolis must look and feel like its
  own thing, a city, not a generic treemap tool.
- **The city metaphor matters.** Features should read like a real city
  (streets, districts, redevelopment over time), because that is the
  thesis.
- **Optional features must not hurt the default view.** History, for
  example, is opt-in and the normal city at "today" must look exactly the
  same with or without it.
- **Visual continuity.** When one view turns into another (a district band
  splitting into its arcs, zooming, selecting), it should visibly animate as
  the same thing. "Works but does not look right" counts as not done.
- **New UI must be obvious to a first-time user.** If an encoding needs
  explaining, it needs a legend entry or a clearer design, not a paragraph.
- **Defaults:** dependency arcs are hidden at rest and shown for the
  selection; there is a single toggle to show all.
- UI text is short, plain English, ASCII.

## Decided, do not reopen

These were removed or rejected on purpose. Do not reintroduce them, even if
it looks like an improvement, unless the human explicitly asks:

- WebGL2 support (WebGPU only, removed 2026-11-26 after measuring).
- Bloom, churn roof caps, module plinths, fly camera mode, Voronoi districts
  (replaced by the treemap layout).
- LLM deciding district membership or anything open-ended; the model only
  picks from AST-derived candidates and names districts.
- A union-of-all-commits layout for history (left the city half empty).
- Moving view logic (filters, colour modes) to the backend or engine.

## New libraries and packages

Every new dependency (npm package, Go module, Rust crate, GitHub Action)
needs a justification, an evaluation and the human's approval **before** it
is installed. Do not run `npm install <pkg>`, `go get` or `cargo add` first
and ask later. Upgrades of existing dependencies follow the same rule when
they are major versions or change behaviour.

Present, in a few short lines:

- **Why:** what problem it solves here, and why the plain-code version
  (a few lines of React, TypeScript, Go or Rust) is not good enough.
- **Cost:** bundle or binary size added (for the frontend, the minified and
  gzipped size, and whether it tree-shakes), runtime and startup cost, and
  how many transitive dependencies it pulls in. Measure when you can (for
  example `npm run build` before and after) instead of quoting a website.
- **Health:** maintained, widely used, license compatible, works with the
  versions in use here (React 19, Vite 8, TypeScript 6, Bevy 0.20, Go 1.26).
- **Alternatives:** the plain-code option and any lighter library.
- **Recommendation**, then wait for approval.

The default answer is no when plain code does the job with less to learn
and less to ship; a library for something small (a hook, a formatter, a
class name helper, a date helper, an icon set, a UI kit) will be rejected.

The exception goes the other way: if a well-known, industry-standard
library would **replace a lot of self-written code** that does the same
job (for example a hand-rolled parser, graph algorithm, layout routine,
virtualised list or animation system), say so clearly and recommend it,
even if nobody asked and even if the current code works. Explain what it
would replace (files and roughly how many lines), why the library is
better (correctness, edge cases, speed, maintenance, how familiar it is to
other developers), what it costs, and what the switch would involve. Then
let the human decide; do not do the swap without approval.

## Working with the human

- **Proposals:** when asked for ideas or "what next", give short options
  with a recommendation, then wait. Do not start implementing until told.
- **"Skip"** means skip. Move on without arguing for it.
- **"Explain", "analyze", "ideas", "no actions"** means answer only; do not
  edit files.
- **Measure before claiming improvement.** Do not say something is faster,
  smaller or clearer without having measured or compared it.
- **Experiments go on a separate branch** so they are easy to throw away,
  ideally with before/after screenshots for visual changes.
- Keep answers short and plain. Report what changed, what was verified, and
  what was not.

## Git and pull requests

- **Never push to `main`, and never try to.** No `git push origin main`, no
  pushing a local `main`, no committing on `main` "just this once", no
  working around branch protection. If you find yourself on `main`, create a
  branch before the first commit.
- **Every code change goes through a pull request.** Create a branch
  (`feat/...`, `fix/...`), commit there, push the branch, open a PR against
  `main`. No exceptions for small or "obvious" changes.
- **Every PR is reviewed and approved by another team member** before it is
  merged. The review checks code quality, alignment with the rules and
  preferences in this file, performance, and fit with the project's goals.
  A PR that breaks these rules will be sent back, so follow them up front.
- Never merge a PR yourself, never approve your own PR, and never bypass a
  failing check or a missing approval.
- Keep a PR to one topic so it can be reviewed. The description says in
  plain words what changed and why, how it was checked (which `make check-*`
  targets passed, whether the app was opened and looked at), and anything
  not verified. Add screenshots for visual changes.
- When review asks for changes, push new commits to the same branch;
  do not force-push over the reviewed history unless the reviewer asks.
- **CodeRabbit reviews every PR.** A bot (`coderabbitai`) comments on each
  non-draft PR a few minutes after it is opened or updated: a summary, then
  inline findings. It reads this file as its review guidelines
  (`.coderabbit.yaml` holds its settings). Use it as a first reviewer:
  - After opening a PR, wait for its review and read it:
    `gh pr view <n> --comments` for the summary,
    `gh api repos/repolis/repolis/pulls/<n>/comments` for inline findings.
  - Check every finding against the code before acting. It is often right
    and sometimes confidently wrong. Fix the real ones in new commits; reply
    on the thread to explain why a finding does not apply.
  - All review threads must be resolved before merging (branch protection),
    including the bot's.
  - Ask it again after fixes with a PR comment `@coderabbitai review`.
  - It is advisory only. It never approves or blocks, and it does not
    replace the team member's approval.
- Commit messages: one short line, conventional prefix, lower case,
  imperative: `feat: add file groups`, `fix: unstable strongest sorting`,
  `refactor: frontend conventions`, `docs: ...`, `chore: ...`. No body, no
  `Co-Authored-By` or other trailers.
- Commit only when the human asks. Stage new files too (`git add` them):
  test files were lost here once because they were never staged.
- Do not commit generated wasm, `dist/`, `.env`, or local data.

## Running it

Requirements: Go 1.26, Node 22 (`frontend/.nvmrc`), git, Rust via rustup
(version pinned in `engine/rust-toolchain.toml`) and `wasm-pack`, and a
browser with WebGPU.

```bash
cp backend/.env.example backend/.env
cd frontend && npm ci && cd ..
make dev        # backend on :8081 (air), Vite on :5173
```

Open http://localhost:5173/city/github.com/sqlite/sqlite.

- `npm run dev` rebuilds a fast unoptimised wasm only when `engine/`
  changed. `make wasm` builds the release one.
- **Do not use port 8080**; it is reserved for a local LLM server
  (llama-server). The backend is :8081, Vite proxies `/api` to it.
- The LLM is optional. Without one, districts are named after directories.
- Stop any dev server you started when you are done.

## Debugging and the develop loop

What worked well in earlier sessions. The general rule: find the fastest
loop that shows the problem (a unit test, a CLI dump, one HTTP call) before
reaching for the full app in a browser, and look at real output instead of
guessing from the code.

General:

- Reproduce first, then fix. State the cause you found, not a guess.
- Put scratch scripts, dumps and screenshots in `/tmp/<something>/`, never
  in the repository, and delete them when done. Temporary debug code inside
  the repo (a dump test, a log line) must be removed before you finish;
  check `git diff` for leftovers.
- Before starting a server, check whether one already runs:
  `lsof -nP -iTCP:5173 -iTCP:8081 -sTCP:LISTEN`. Reuse it if it does. Only
  stop processes you started yourself.
- Run long commands in the background with output to a log file
  (`> /tmp/x/backend.log 2>&1`) and read the log, instead of blocking.
- Engine release builds (`make wasm`, `cargo test --release`) are heavy.
  Run one heavy build at a time.

### Frontend

- Most logic is pure functions in `features/*/utils/`. Debug it with a
  Vitest case in the matching `tests/*.test.ts` using data from
  `tests/fixtures.ts`: `cd frontend && npx vitest run tests/filter`
  (a name filter keeps it fast). A failing test that reproduces the bug is
  the best first step, and it stays as the regression test.
- `npx tsc -b` catches most mistakes faster than opening the browser.
- Real city JSON to test against: open a city once in the app, then read
  `backend/data/cities/*.json` (one file per repo and commit; keys
  `districts[].buildings[]`). A small `node` script in `/tmp` that loads
  one of these files is the quickest way to check what the data actually
  contains before writing UI for it.
- View state is in the URL fragment (`utils/url-state.ts`): colour mode,
  filters, selection, timeline, camera, focused folder (`in=`). To
  reproduce a view, open the exact URL; to set up a test state, build the
  URL instead of clicking.
- Engine events reach React as `repolis:hover`, `repolis:select`,
  `repolis:city` window events (`hooks/use-engine-events.ts`). When a click
  "does nothing", log there first to see whether the engine sent it.
- Looking at the result: a visual change is not verified until someone has
  seen it. Earlier sessions used a throwaway `playwright-core` installed in
  `/tmp/<dir>` (never add it to `frontend/package.json`) driving a
  Chromium-based browser with `--enable-unsafe-webgpu`, at a fixed window
  size (1280x800), waiting for the canvas, then saving screenshots for
  before/after comparison. If WebGPU does not start headless (blank canvas,
  adapter error in the console), say so and ask the human to look in a
  real browser instead of claiming it works.

### Backend

- `cd backend && go run ./cmd/analyze <path>` prints what the analyzer
  extracts from a local checkout, no server needed. Try it on the fixtures
  (`internal/analyzer/testdata/{cfixture,rustfixture,gofixture}`) or on a
  real clone. `go run ./cmd/analyze -out /tmp/x/city.json <path>` writes
  the draft city JSON; `-llm` also runs the model pass (flags go before the
  path).
- `go test ./internal/<package>/ -run <Name>` for one test; the fixture
  tests (`<lang>_fixture_test.go`) cover whole small repositories.
- The API by hand (backend on :8081):
  - `curl -s localhost:8081/api/health`
  - `curl -s -X POST localhost:8081/api/analyze -H 'Content-Type: application/json' -d '{"repo_url":"https://github.com/tsoding/nothing"}'`
    returns either the cached city (`cityData`) or a `job_id`;
  - follow a job with `curl -N localhost:8081/api/jobs/<job_id>/events`
    (SSE: draft city first, refined city second);
  - add `"refresh": "city"` (or `"model"`, `"clone"`) to force the work
    again at increasing depth.
- Small repos keep the loop short: `tsoding/nothing`, `spf13/cobra`. Use
  `libgit2/libgit2` or `sqlite/sqlite` only to check scale and speed.
- A stale cached city after a shape change means `cacheSchema` was not
  bumped.

### Engine

- `cd engine && cargo test` runs the layout invariant tests (no overlap,
  buildings inside their district) and `tests/schedule_smoke.rs`, which
  runs the Bevy schedule headless. Add an invariant test for layout bugs.
- `cargo clippy --all-targets` and `cargo fmt` while iterating; CI runs
  clippy with `-D warnings`.
- To prove a refactor did not change the layout, earlier sessions added a
  temporary `#[ignore]` test that writes every position to a file, ran it
  before and after (`cargo test --lib <name> -- --ignored`), and compared
  the files with `cmp`. Remove the test afterwards.
- After an engine change the frontend needs a new wasm: `npm run dev`
  rebuilds a fast one automatically; `make wasm` for the release build.

### Proving a refactor kept behaviour

Compare real output before and after, not only tests: run the old code from
a `git worktree add /tmp/<dir> HEAD` and the new code from the working tree
on the same inputs (analyzer output on the fixtures, the layout dump,
`computeAppearance` results, screenshots), then diff. Report "identical" or
list exactly what differs.

## Before you say done

Run the same checks CI runs, for every part you touched:

```bash
make check-frontend   # tsc, eslint, prettier --check, vitest
make check-backend    # gofmt, go vet, go test -race
make check-engine     # cargo fmt, clippy -D warnings, cargo test
make check            # all three
```

For frontend work `make check-frontend` is the minimum. `npx prettier
--write .` inside `frontend/` fixes formatting. All checks must pass; a red
check is not "almost done". If a visual change was made, also open the app
and look at it (or tell the human you could not).

Then reread your diff against this file: one JSX component per file,
`interface Props`, no comments unless truly critical, no nested ternaries,
no magic numbers, ASCII only, tests for new `utils`, nothing outside the
allowed boundaries.

## Other places that must stay in sync

- Allowed git hosts are listed twice: `backend/internal/git/cloner.go` and
  `frontend/src/shared/constants.ts`. Change both or neither.
- City JSON shape: `backend/internal/models/city.go`, `engine/src/data.rs`,
  `frontend/src/features/render/types.ts`, plus the `cacheSchema` bump.
