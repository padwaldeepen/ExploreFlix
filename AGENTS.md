# AGENTS.md

Cross-agent instructions for **ExploreFlix**. Read the detailed rule files in `.ai/rules/` before modifying code:

- [.ai/rules/frontend.md](.ai/rules/frontend.md) — folder structure, named exports, component size limits, strict typing
- [.ai/rules/styling.md](.ai/rules/styling.md) — semantic design tokens, CSS Modules, Dark/Light themes, responsive & motion rules
- [.ai/rules/refactor.md](.ai/rules/refactor.md) — DRY thresholds, complexity limits, verification checklist

---

## Commands

Run verification in this exact order after any code change:

```bash
npm run dev          # Local dev server (http://localhost:3000)
npm run format       # Prettier write across repo
npm run lint         # ESLint v9 flat config (zero warnings/errors)
npm run typecheck    # tsc --noEmit (strict TypeScript)
npm run build        # Vite 8 (Rolldown) production build -> dist/
npm audit            # Dependency vulnerability check (when deps change)
```

---

## Stack & Version Guardrails

- **Core**: React 19 + TypeScript + Vite 8 (Rolldown `codeSplitting`).
- **UI & Styling**: Radix UI headless primitives + `cmdk` + **CSS Modules (`*.module.css`)** backed by semantic Dark & Light tokens in `src/tokens.css`.
- **Animation**: Framer Motion + Lenis smooth scroll + View Transitions API ripple theme switch, all respecting `prefers-reduced-motion`.
- **Data**: 100% pure **REST JSON APIs** (Kitsu + Apple Top Movies + Studio Ghibli + TVMaze + optional free TMDB v3 via `.env.local`) managed with TanStack Query. **Zero GraphQL.**
- **Persistence**: Local-first Zustand (`localStorage`) for Watchlist, Custom Boards, Notes, Ratings, Compare Tray, and Services — zero paid backend required.
- **Layout**: Each page owns a folder in `src/pages/<Page>/` (`<Page>.tsx` + `<Page>.module.css`) with a `components/<SubComponent>/` subfolder for single-page-only subcomponents; `src/shared/<Component>/` holds ONLY components shared across **2+ pages** or the global app shell; flat `src/services/`, `src/store/`, `src/hooks/`, `src/utils/`, `src/types/`.

---

## Hard Constraints (Never Do This)

- **Never commit or push**: Leave changes in the working tree for manual review.
- **No default exports**: Always use named exports (enforced by ESLint).
- **No barrel files**: Never create `index.ts` re-export files; import directly via relative paths.
- **No `any` types**: Strictly type all props, adapters, and API responses in `src/types/`.
- **No GraphQL**: Use pure REST JSON only.
- **No hardcoded colors in components**: Always reference semantic CSS variables from `src/tokens.css`.
- **No Tailwind, SCSS, or MUI**: Use CSS Modules (`*.module.css`) + Radix UI headless primitives.
- **No secrets in source**: Never commit API keys; read optional keys from `import.meta.env.VITE_*`.
