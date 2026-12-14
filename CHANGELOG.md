# Decision log — Weather Dashboard (Task 1)

## 2026-12-11 — Feature 2: controlled search input & accessible label

- **Did:** `SearchBar` holds the city text in `useState('')`; the input is controlled (`value` + `onChange` → `setCity(e.target.value)`); the field gets its accessible name from a visible `<label>` associated via `htmlFor` ↔ `id`.
- **Options considered:** Accessible name for the search field — (A) visible `<label>` associated with the input, (B) `aria-label` only, (C) `placeholder` only. Criteria: is the name visible on screen; is the label a click target for the field; what happens to the name once the field is filled; can a test find the field by role + accessible name.
- **Decision & justification:** Chose A — "the field is the main thing on screen, the name should be visible, and a click should land in the field wherever you aim in the search area".
- **Concepts explained:** JSX expression containers (`{...}` needs an expression, not an empty window); why `value` without `onChange` freezes the field; the data flow event → handler → setter → state → re-render → `value`; `useState`'s initial value applies only to the first render; `e` is an arbitrary parameter name holding the event object, while `e.target` is the element; a label only works when it is actually associated.
- **TODO:** `<select>` for units next. The units decision (state lives in `SearchBar`, passed up on submit) was made in a previous session — its justification still needs its own entry before that code is written.

## 2026-12-11 — Where the units value lives

- **Did:** Units state lifted to `App`; `SearchBar` receives `units` (read-only) and `onUnitsChange` (callback) as props. The `Units` type is declared and exported from `SearchBar` and imported by `App`.
- **Options considered:** (A) units state inside `SearchBar`, passed up on submit; (B) state in `App`, passed down as a value + a change callback; (C) units in a shared context or custom hook. Criteria: which components still need units after the form is done (the request in Feature 3, `SavedLocation.units` in Feature 4, displaying °C/°F in `WeatherCard`); how many props each option threads and whether they leak through components that don't need them; where the single source of truth sits; which option is easiest to test.
- **Decision & justification:** Chose B — "I picked it from the 'Sharing State Between Components' example with the ladder: two different components use the same value, so it has to live above both of them." Type placement: `Units` stays in `SearchBar` and `App` imports it from there.
- **Concepts explained:** lifting state up; why a child cannot change the parent's state without a callback prop; units outliving the form; local state vs. shared state and what each makes easy to test.
- **TODO:** 4b — `SearchBar` accepts the props and renders the `<select>`; 4c — `e.target.value` arrives as `string`, so TypeScript has to be convinced (the student picks the approach); 4d — label for the select, checks, first Feature 2 commit.

## 2026-12-11 — `string` → `Units` at the select boundary

- **Did:** The `<select>` calls `onUnitsChange` only after the raw `string` from the DOM has been compared against the allowed `Units` values — no type assertion anywhere.
- **Options considered:** (1) assert with `e.target.value as Units`; (2) compare the value before calling the callback; (3) extract a reusable type guard (`value is Units`). Criteria: how many places will convert a string into `Units` later (Feature 5 reads untyped JSON from `localStorage`); how much trust the untested `<option value>` markup deserves; what you can defend in a live session; whether a test could catch an unexpected value slipping through.
- **Decision & justification:** Chose 2 — "it is easier to understand straight from the code what is being checked and how".
- **Concepts explained:** why the DOM hands back `string`; why a narrow union cannot accept a general string; assertion vs. narrowing; TypeScript narrowing inside an `if`; where a type guard would start paying off.
- **TODO:** 4d — label for the select, all checks green, first Feature 2 commit. Then the submit path: `onSubmit` with `preventDefault`, trimmed input, empty-input guard, and `onSearch(city, units)` going up to `App` (start of Feature 3).

## 2026-12-12 — Session wrap-up: Feature 2 complete

- **Did:** Feature 2 finished: controlled city input with an associated label, units selector wired to `App` state, `string` → `Units` narrowing (no assertions) inside the selector handler, and markup regrouped into label/control pairs with the selector next to the Submit button. `tsc`, `lint`, `format` and `test` are all green.
- **Options considered:** Submit contract — (A) one `onSearch(city, units)` callback with the city kept local to `SearchBar`, (B) lift `city` to `App` the same way `units` was lifted, (C) fetch inside `SearchBar`. Criteria: who needs the typed text after submit; who owns the request (the network lives in `App`); how many props get threaded; how many places touch the network once per-item refetch arrives (Features 4/6); what is easiest to mock in a test.
- **Decision & justification:** Deferred by student — the session ended before this was answered. Revisit at the start of the next session, before the submit handler is written.
- **Concepts explained:** `submit` fires from both the button and Enter (hence `onSubmit` on the form, not `onClick`); a form submit navigates by default, so `preventDefault()` comes first; `trim()` plus an empty-input guard; typing the event by hand (`React.FormEvent<HTMLFormElement>`) once the handler leaves JSX; a VS Code tab holding an unsaved buffer while Vite serves the file from disk.
- **TODO:** Answer the submit-contract question, then `onSubmit` + `onSearch`. Remaining scope: Feature 3 (fetch, loading, human-readable error), Feature 6 (effect cleanup), Feature 4 (saved list with per-item lifecycle), Feature 5 (`useLocalStorage`), Feature 7 (Error Boundary), Feature 8 (tests + coverage), deploy and PR.

## 2026-12-13 — The request lives in `App`; `city` lifted too

- **Did:** `city` is lifted to `App` next to `units`; `SearchBar` becomes presentational — it receives `city`, `onCityChange` and `onSearch`, and holds no state of its own. The `trim()` + empty-input guard move to `App`, the side that decides whether a request should happen at all.
- **Options considered:** Request placement — (A) form calls `onSearch(city, units)` and keeps the text local; (B) lift `city` to `App` the way `units` was lifted, and the form only signals "search"; (C) fetch inside `SearchBar`. Criteria: who needs the typed text after submit; one network entry point vs. two once per-item refetch arrives (Features 4/6); how many props get threaded; who clears the field afterwards.
- **Decision & justification:** Chose B — "the request lives in `App`, and the search inputs should have one owner: `city` goes up like `units` did".
- **Concepts explained:** a pure render vs. a side effect, and why a request does not belong in the component body; `useEffect` with `[]` = once after the first render; why an effect cannot be `async` (it must return nothing or a cleanup function); the three separate state slices (`data`, `error`, `isLoading`); `fetch` does not reject on 404/500, so `response.ok` must be checked; `finally` clears the loading flag either way.
- **TODO:** Step 1 — props contract in `App` + a temporary probe showing the submitted city. Step 2 — replace the probe with a `useEffect` fetch (Feature 3), then add abort/ignore-stale cleanup (Feature 6).

## 2026-12-13 — Custom hook `useWeather` for the request

- **Did:** Decided to move the request into `src/hooks/useWeather.ts`, leaving `App` with just the hook call and the markup. Two defects were found and fixed in the previous step: the JSX string `'°C}'` (a stray brace inside the literal) and stale data shown after a failed search (`setTemperature(null)` at the start of every request).
- **Options considered:** (1) leave the effect in `App` and extract only a `fetchWeather` function into `src/api/weather.ts`; (2) extract a custom hook `useWeather(query, units)` returning `{ temperature, isLoading, error }`. Criteria: what gets unit-tested in Feature 8 (a function with a mocked `fetch`, or a hook); whether the logic is reused by per-item refetch in Feature 4; how much code stays in `App`; the `max-lines-per-function` warning the linter already reports (75 > 50).
- **Decision & justification:** Chose 2 — "`App` is already close to the line cap, so the effect and its three states should leave it".
- **Concepts explained:** a custom hook is a function starting with `use` that calls other hooks — React relies on the name for its rules; the hook returns state, not markup; hooks' rules still apply (top level, unconditional); why the cleanup of Feature 6 will land inside this hook.
- **TODO:** Write the hook and wire it into `App`. Feature 6 — abort/ignore stale responses in the hook's cleanup. Optional: move `Units` out of `SearchBar` into a neutral module once a third file imports it.

## 2026-12-13 — Feature 3 working; `Units` moved to `src/types.ts`

- **Did:** `useWeather(query, units)` runs geocoding → forecast and returns `{ temperature, isLoading, error }`. `App` shows a loading line, an error with `role="alert"`, and the temperature. Fixed during review: `language-ru` → `language=ru`, `&{...}` → `${...}` in the forecast URL, and the `temperture_2m` typo. `Units` now lives in `src/types.ts` and is imported by `SearchBar`, `App` and the hook.
- **Options considered:** where the shared `Units` type should live — keep exporting it from `SearchBar` (where it was first needed) vs. a neutral `src/types.ts`. Criteria: how many modules import the type; dependency direction (nothing should import a type from a presentational component); how readable the owning file stays.
- **Decision & justification:** Moved it to `src/types.ts` — "the less unrelated stuff in one file, the easier it is to read".
- **Concepts explained:** template-literal interpolation (`${}` substitutes, `&{` is plain text) and why neither `tsc` nor `lint` can see a broken URL — only the Network tab shows the real request; `as` asserts a response shape, so a typo like `temperture_2m` compiles and yields `undefined` at runtime; `response.ok` and 400/500 replies; verifying an endpoint by hand before wiring it in.
- **TODO:** Feature 6 — abort or ignore stale responses when `query` changes while a request is in flight. Then Feature 4, which needs the `useState` vs `useReducer` decision.

## 2026-12-13 — Feature 6: cancel stale requests

- **Did:** `useWeather` creates one `AbortController` per effect run, passes `signal` to both `fetch` calls, and returns a cleanup that aborts it. An aborted run touches neither `error` nor `isLoading`: the newer effect already owns those.
- **Options considered:** (1) ignore-flag — let the request finish and drop the result (`let ignore = false` set in the cleanup); (2) `AbortController` — cancel the request itself. Criteria: whether the request is really cancelled (in-flight/duplicate requests), how many places must remember a guard, how each mocks in tests, what is easier to defend in a live session.
- **Decision & justification:** Chose 2 — "it looks simpler to kill the request itself than to cancel its result".
- **Concepts explained:** the effect cleanup function (runs before the next run and on unmount); why `finally` needs the aborted guard as well, otherwise the old run turns off the loading state of the new one; the race between two in-flight searches; reproducing it with DevTools network throttling.
- **TODO:** Feature 4 plus the `useState` vs `useReducer` decision for the saved-locations collection.

## 2026-12-14 — `useState` for the saved-locations collection

- **Did:** Chose `useState` for the collection. Feature 4 is sliced into four steps: shared types → the hook exposing the found place → add/remove list → per-item refetch.
- **Options considered:** `useState` with 5–6 explicit setters vs. `useReducer` with a pure reducer and a typed action union. Criteria: how many near-identical "patch one item by `id`" updates exist (add / remove / loading / success / error / hydrate from `localStorage`); where the spread-and-keep-the-other-fields risk lives and how often it repeats; what can be unit-tested without rendering; how a mistake gets caught (a loose `{ type: string; payload?: ... }` vs. a discriminated union); what is defensible in a live session.
- **Decision & justification:** Chose `useState` — "it is easier for me to keep 5–6 setters where each place is checked on its own than to hold one reducer with a typed action union in my head".
- **Concepts explained:** the "update one item by id" pattern (`map` + spread) and the risk of silently dropping other fields when they are optional; why a reducer does not remove that risk, only concentrates it in one place; discriminated unions vs. loose action types; what a pure update function makes testable without rendering.
- **TODO:** Step 4a — `Status` / `SavedLocation` in `src/types.ts` and `useWeather` returning the found place. Then 4b (list + add), 4c (remove + per-item refetch, which is the second network entry point and the moment to extract `src/api/weather.ts`).

## 2026-12-14 — Feature 4 in progress: saved list + weather API module

- **Did:** `Status` / `SavedLocation` added to `src/types.ts`; `useWeather` now returns the found place and the weather code; saving goes through the module-level factory `toSavedLocation` (`crypto.randomUUID()`, `Date.now()`), so nothing impure runs in the component body; the list renders the name plus temperature in the entry's own units. Both requests moved to `src/api/weather.ts` (`searchPlace`, `fetchForecast`), leaving the hook with state and the effect only.
- **Options considered:** what to store in the `tempC` field — the number as fetched in the entry's units, or converted to Celsius on save (and back for display). Criteria: whether the field name stays truthful; where the conversion lives; what the saved list shows.
- **Decision & justification:** Declined by student — the code stores the value as fetched (`tempC: temperature`, i.e. °F under imperial units); the justification was asked twice and is still owed.
- **Concepts explained:** `react(purity)` — `Date.now()` / `crypto.randomUUID()` must not be called in the component body, hence the module-level factory; functional updates (`setSaved((prev) => ...)`) vs. reading state from the closure; per-entry units vs. the global selector; an api module as the single place holding URLs, casts and `response.ok` checks.

**2026-12-14 — Note:** the `tempC` question above was answered after the fact: keep the value as fetched (option 1). The student's reason: "we need the base features done to pass the task; this kind of polish can wait if there is time left". Justification owed → resolved. Trade-off recorded: under imperial units the field named `tempC` holds °F.

- **TODO:** extract a `SavedLocations` component (removes the `App` line-count warning), then remove + per-item refetch driven by `useEffect` through the `idle → loading → success/error` statuses.

## 2026-12-14 — Per-item refetch driven by the item's own `status`

- **Did:** Chose to trigger the per-item refetch from the item itself: the button sets `status: 'loading'`, and a single `useEffect` in `App` collects every item with `status === 'loading'`, fetches their forecasts in one batch with one `AbortController`, then applies all results in a single `setSaved` (success + fresh `weather`, or `error` + message).
- **Options considered:** (1) drive it from the item's `status` and let one effect watch the collection; (2) keep a separate `refetchId` state and let the effect depend on it. Criterion: what happens when the user refetches two locations in a row, and where the truth about a request's state lives — inside the item or beside the collection.
- **Decision & justification:** Chose 1 (no reason given yet — asked, still owed).
- **Concepts explained:** why updating state inside an effect that depends on that state can loop, and why the guard (`pending.length === 0 → return`) plus a single batched update prevents it; `Promise.allSettled` to keep one failure from killing the batch; aborting once per batch instead of per item.
- **TODO:** finish the refetch UI (status text + "Обновить"), then Feature 5 (`useLocalStorage`), Feature 7 (Error Boundary), Feature 8 (tests), deploy.

## 2026-12-14 — Feature 5: `useLocalStorage`

- **Did:** `src/hooks/useLocalStorage.ts` — lazy `useState` initialiser reads the key once, `try/catch` around `JSON.parse` falls back to the initial value, an effect writes on change, `as const` keeps the returned tuple typed. `App` now stores `saved` under `weather:saved` through it instead of `useState`.
- **Options considered:** where persistence lives — inline in `App` (read on mount + write in an effect) vs. a reusable hook. Feature 5 of `TASK.md` requires the hook, so the choice was fixed by the task; criteria if it had been open: reuse, one place for parse/serialise edge cases, testability.
- **Decision & justification:** Implemented as the task requires (custom hook, not inline). No separate design decision was needed at this point.
- **Concepts explained:** lazy state initialiser (`useState(() => ...)`) vs. computing on every render; why `JSON.parse` needs a guard and what happens with corrupted storage; storage is untyped, so the generic parameter is an assertion; the write side belongs in an effect; an entry left in `loading` after a reload is self-healed by the refetch effect.
- **TODO:** Feature 7 (Error Boundary), then Feature 8 (tests + coverage), then deploy + PR.

## 2026-12-14 — Feature 7: Error Boundary

- **Did:** `ErrorBoundary` (the single class component in the project) shows a `role="alert"` fallback with a "Попробовать снова" button that clears `hasError`; `componentDidCatch` logs the error and its component stack to the console. `DangerButton` throws during render once its flag is set. The boundary wraps everything inside `<main>`; the trigger sits inside it as the last child.
- **Options considered:** (1) boundary around the whole `<main>` content vs. only around the results/list subtree; (2) fallback with a reset button vs. text only; (3) technical details to the console with neutral text on screen vs. showing the error text to the user. Criteria: how much of the UI one failure should take down; whether the user can recover without a reload; what a mentor expects to see logged vs. surfaced.
- **Decision & justification:** Chose 1 — the whole `<main>` content ("всё содержимое main"), with a retry button and console-only technical details, as in the reviewed skeleton.
- **Concepts explained:** error boundaries catch render/lifecycle errors only — not `onClick` or async code, hence the trigger throws during render; why this is the only place a class is allowed; `getDerivedStateFromError` (switch to fallback) vs. `componentDidCatch` (logging); clearing `hasError` remounts the subtree, so the trigger's own state resets; React also prints the error in dev, so a non-empty console here is expected.
- **TODO:** Feature 8 — tests and coverage, then deploy + PR.

## 2026-12-14 — Feature 8: tests and coverage

- **Did:** Seven test files, 27 tests: `api/weather` (response mapping, city not found, bad status), `useLocalStorage` (initial, read, write, corrupted JSON), `SavedLocations` (empty state, content with units, remove, refetch, loading and error states), `SearchBar` (controlled value, typing, submit, units), `ErrorBoundary` (children, fallback and logging, reset), `DangerButton` (renders, throws on click and the boundary catches it), `App` (heading, search → temperature, network error, save → remove, refetch → new temperature). Final coverage: 95.27% statements, 100% lines, 100% functions, 75.8% branches.
- **Options considered:** what to assert and at what level — user-visible behaviour through RTL + `userEvent` with `fetch` stubbed via `vi.stubGlobal`, vs. implementation-level assertions on state and call order. Also whether to test the `useWeather` hook in isolation or cover it through the `App` integration test. Criteria: would the assertion survive a refactor; does it describe what a user can observe; does it run without touching the real network.
- **Decision & justification:** Behaviour-level tests with a stubbed `fetch`; the hook is covered through the `App` integration test rather than a separate `renderHook` test (approved by the student as the shortest path to the coverage bar).
- **Concepts explained:** `vi.stubGlobal` / `vi.unstubAllGlobals`; a partial mock of `Response` via a cast; `findBy*` for async UI vs. `getBy*`; `waitFor` for settled state; `renderHook` + `act` for a hook; silencing `console.error` with `mockRestore` in the boundary test; why accessible names (`getByRole('button', { name: /удалить москва/i })`) are what makes such queries possible.
- **TODO:** layout with a search area and a results area (Feature 2 wording), deploy, PR.
