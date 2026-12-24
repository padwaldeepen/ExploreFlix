# Frontend Architecture Rules

## Folder Structure

ExploreFlix follows a **co-located page architecture** with a strict **Rule of Two** for `src/shared/`:

```text
src/
├── pages/
│   ├── Home/
│   │   ├── Home.tsx
│   │   ├── Home.module.css
│   │   └── components/                 # Used ONLY by Home
│   │       ├── BentoMoods/             # BentoMoods.tsx + BentoMoods.module.css
│   │       ├── CinematicHero/          # CinematicHero.tsx + CinematicHero.module.css
│   │       ├── MoodMatchmaker/         # MoodMatchmaker.tsx + MoodMatchmaker.module.css
│   │       └── TopTenRail/             # TopTenRail.tsx + TopTenRail.module.css
│   ├── Details/
│   │   ├── Details.tsx
│   │   ├── Details.module.css
│   │   └── components/                 # Used ONLY by Details
│   │       └── CreatorToolkit/         # CreatorToolkit.tsx + CreatorToolkit.module.css
│   ├── Catalog/                        # Catalog.tsx + Catalog.module.css
│   ├── Boards/                         # Boards.tsx + Boards.module.css
│   └── NotFound/                       # NotFound.tsx + NotFound.module.css
├── shared/                             # ONLY used by 2+ pages or global app shell
│   ├── CommandPalette/
│   ├── CompareDock/
│   ├── Footer/
│   ├── MediaRail/
│   ├── Navbar/
│   ├── PosterCard/
│   ├── Reveal/
│   ├── SectionHeader/
│   ├── Skeleton/
│   ├── ThemeToggle/
│   ├── ToastHost/
│   └── TrailerModal/
├── services/                           # Flat 100% REST JSON clients & adapters
├── store/                              # Flat Zustand persisted stores
├── hooks/                              # Flat custom React hooks (prefixed with use)
├── utils/                              # Flat pure utility functions
├── types/                              # Flat strict TypeScript interfaces/types
├── tokens.css                          # Single source of truth for Dark & Light semantic tokens
├── index.css                           # Minimal base reset, film-grain layer, View Transition keyframes
├── App.tsx                             # Root providers (QueryClient, Lenis, Router, CommandPalette, CompareDock)
└── main.tsx                            # Entry point + self-hosted @fontsource fonts
```

### Component Placement Rules

1. **Page folders**: Every route lives in `src/pages/<PageName>/` containing `<PageName>.tsx` and `<PageName>.module.css`.
2. **Page-private subcomponents**: Any component used by **only one page** lives in `src/pages/<PageName>/components/<SubComponentName>/` with its own `.tsx` and `.module.css`. Only create `components/` when a page has private subcomponents.
3. **Shared components (Rule of Two)**: Put a component in `src/shared/<ComponentName>/` **only** when used by **2 or more pages** or when it belongs to the **global app shell** (`Navbar`, `Footer`, `CommandPalette`, `CompareDock`, `ToastHost`).
4. **One folder per component**: Each component gets a dedicated folder housing `<ComponentName>.tsx` and `<ComponentName>.module.css` (plus private subcomponents/tests if needed).

## Imports & Exports

- **Named Exports Only**: Never use `export default`.
- **No Barrel Files**: Never create `index.ts` re-exports. Import directly via clean relative paths.

## Component Rules

- **Functional Components Only** with React hooks.
- **Size Limits**: Target 100–200 lines (hard max 300 lines) per component file; target 20–40 lines (hard max 60 lines) per function.
- **Strict Typing**: Never use `any`. Strictly type props and external REST payloads.
