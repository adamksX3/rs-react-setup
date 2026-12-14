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
