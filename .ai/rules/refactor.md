# Refactor Rules

## DRY (Don't Repeat Yourself)

- Extract duplicated logic or UI into `src/shared/`, `src/hooks/`, or `src/utils/` after 2 occurrences; extract immediately on 3 occurrences.

## Size & Complexity Limits

- **Component file**: Target 100–200 lines; hard maximum 300 lines. Split private subcomponents into the component folder when exceeded.
- **Function**: Target 20–40 lines; hard maximum 60 lines.
- Avoid deeply nested conditionals; use early guard clauses.
- Clean up every `useEffect` listener, timer, `AbortController`, and Lenis instance.

## Mandatory Verification Checklist

1. `npm run format`
2. `npm run lint` (zero warnings, zero errors)
3. `npm run typecheck` (`tsc --noEmit`)
4. `npm run build` (clean Vite production build)
5. Verify both **Dark** and **Light** themes, responsive layouts, keyboard shortcuts (`⌘K`, `Esc`), reduced motion, and zero console errors in the browser.
6. Confirm named exports only, no barrel files, and no unused code.
