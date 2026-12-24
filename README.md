# ExploreFlix

> **An editorial, local-first cinema, TV series, and anime discovery workspace — built 100% free with pure REST APIs, Dark & Light modes, tactile animations, and a built-in Creator Reference Toolkit.**

![React 19](https://img.shields.io/badge/React-19-149eca?style=flat-square&logo=react&logoColor=white)
![TypeScript 6](https://img.shields.io/badge/TypeScript-6-3178c6?style=flat-square&logo=typescript&logoColor=white)
![Vite 8](https://img.shields.io/badge/Vite-8-646cff?style=flat-square&logo=vite&logoColor=white)
![Zero GraphQL](https://img.shields.io/badge/APIs-100%25%20Free%20REST-10b981?style=flat-square)
![License: MIT](https://img.shields.io/badge/License-MIT-f5c451?style=flat-square)

<p align="center">
  <img src="docs/exploreflix-demo.gif" alt="ExploreFlix interactive walkthrough — Dark & Light modes, Mood Matchmaker, Cmd+K Search, Catalogs, Side-by-Side Compare, Details, and Boards" width="100%" />
</p>

---

## Why ExploreFlix?

Modern entertainment discovery is fragmented across disconnected apps, noisy autoplay trailers, and 20-minute scroll fatigue. **ExploreFlix** brings **Films, TV Series, and Anime** into one calm, fast, keyboard-first workspace that works completely locally at **\$0 cost**:

- **10-Second Mood & Time Matchmaker**: Pick your available time (`< 30m`, `~90m`, `2h+`, `Binge`) and mood (_Mind-Bending_, _Midnight Noir_, _Visually Stunning_, _Adrenaline_, _Cozy_, _Emotional Drama_) to get 3 tailored picks with a tactile spin-to-shuffle reveal.
- **Unified `Ctrl/⌘ + K` Command Palette**: Search across Films, TV Series, and Anime simultaneously from anywhere using `cmdk` + Radix Dialog.
- **Side-by-Side Quick Compare**: Add up to 3 titles to the floating Compare Dock to evaluate runtime, scores, release year, and genres side-by-side.
- **Creator & Work Toolkit** (on every Details page):
  - **5-Swatch Film Color Palette** with 1-click hex copy for moodboards and visual references.
  - **Archival Cinema Ticket Stub PNG Generator** (100% client-side Canvas export with your personal star stamp, color swatches, and barcode).
  - **High-Res Reference Stills Lightbox**, personal star ratings, and research notes.
- **Local-First Custom Boards & Exports**: Organize watchlists and project moodboards locally in your browser and export them in 1 click to **Markdown**, **CSV**, or **JSON**.
- **Obsidian Cinema (Dark) & Archival Gallery (Light) Modes**: Semantic CSS custom property tokens with a circular View Transition ripple expanding from the theme switch, plus dynamic ambient lighting tied to active artwork.
- **Tactile Motion Craft**: 85vh parallax hero with Ken Burns drift, 3D spring-tilt poster cards with cursor-tracking specular glare, Lenis smooth inertial scrolling, and full `prefers-reduced-motion` support.

---

## Architecture (100% Pure REST JSON — Zero GraphQL)

```mermaid
flowchart LR
    UI["React 19 + CSS Modules + Radix UI + Framer Motion"] --> Query["TanStack Query Cache"]
    Query --> Facade["mediaService.ts (Unified REST Facade)"]
    Facade --> Kitsu["Kitsu REST API (Live Anime — Zero Key)"]
    Facade --> TVMaze["TVMaze REST API (Live TV Series — Zero Key)"]
    Facade --> AppleGhibli["Apple Top Movies & Ghibli REST (Zero-Key Films + HD Previews)"]
    Facade --> TMDB["TMDB v3 REST API (Optional Free .env Key — 4K Backdrops, Trailers, Providers)"]
    UI --> Zustand["Zustand Persisted Stores (Watchlist, Boards, Notes, Compare, Theme)"]
    Zustand --> Exports["Client-Side Canvas Ticket PNG & MD/CSV/JSON Exports"]
```

---

## Quick Start (Runs Locally in Under 60 Seconds)

**Prerequisites**: Node.js `>= 24` (or `>= 20`) and `npm`.

1. **Clone and install dependencies**

   ```bash
   git clone https://github.com/padwaldeepen/ExploreFlix.git
   cd ExploreFlix
   npm install
   ```

2. **Start the local development server**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000). **ExploreFlix works immediately without any API key** using live Kitsu (Anime), TVMaze (TV Series), and Apple Top Movies + Studio Ghibli (Films).

3. **Optional (Recommended — 100% Free): Unlock Full TMDB 4K Backdrops & Streaming Providers**
   - Create a free account at [themoviedb.org/settings/api](https://www.themoviedb.org/settings/api) and copy your **API Read Access Token** (or API Key).
   - Copy the example environment file:
     ```bash
     cp .env.example .env.local
     ```
   - Paste your token into `.env.local`:
     ```env
     VITE_TMDB_READ_TOKEN=your_free_tmdb_read_token_here
     VITE_DEFAULT_REGION=US
     ```
   - Restart `npm run dev`. ExploreFlix automatically switches Movies & TV to TMDB v3 REST with 4K widescreen backdrops, official YouTube trailers, cast rosters, and region-aware "Where to Watch" providers.

---

## Keyboard Shortcuts

| Shortcut             | Action                                                           |
| :------------------- | :--------------------------------------------------------------- |
| `Ctrl + K` / `⌘ + K` | Open / close Global Command Palette                              |
| `↑` / `↓` + `Enter`  | Navigate and jump to search results                              |
| `Esc`                | Close Command Palette, Trailer Modal, Compare Sheet, or Lightbox |

---

## Tech Stack

- **Core**: React 19, TypeScript 6, Vite 8 (Rolldown), React Router 7
- **UI & Styling**: CSS Modules (`*.module.css`), semantic Dark/Light tokens (`src/tokens.css`), Radix UI Dialog, `cmdk`, Lucide Icons, self-hosted `@fontsource` (`Instrument Serif`, `Geist Sans`, `Geist Mono`)
- **Animation**: Framer Motion, Lenis smooth scrolling, View Transitions API
- **Data & State**: TanStack Query v5, Zustand (persisted locally)
- **Code Quality**: ESLint v9 flat config (named exports enforced, zero `any`), Prettier 3

---

## Project Structure

```text
src/
├── pages/          # Per-page folders (Home, Catalog, Details, Boards, NotFound) + page-only components/
├── shared/         # Shared components used by 2+ pages or global shell (each in ComponentName/ folder)
├── services/       # Pure REST JSON clients (kitsuClient, tvmazeClient, appleMoviesClient, tmdbClient, mediaService)
├── store/          # Local persisted Zustand stores (useThemeStore, useLibraryStore, useToastStore)
├── hooks/          # Custom hooks (useAmbientColor, useLenisScroll, useCommandShortcut, useMediaQueries)
├── utils/          # Pure helpers (colorExtractor, ticketGenerator, exportBoard, formatters)
├── types/          # Strict TypeScript contracts (media.ts, library.ts)
├── tokens.css      # Single source of truth for Dark & Light CSS custom properties
└── index.css       # Reset, film-grain layer, ambient canvas, View Transition keyframes
```

---

## Verification & Quality Scripts

```bash
npm run format        # Format all files with Prettier
npm run lint          # ESLint v9 flat config (zero warnings/errors)
npm run typecheck     # Strict TypeScript check (tsc --noEmit)
npm run build         # Production Vite 8 build -> dist/
npm run preview       # Preview the production build locally
```

---

## Data Credits

- Anime metadata, banners & trailers powered by the free [Kitsu REST API](https://kitsu.docs.apiary.io/).
- TV series metadata & episode guides powered by the free [TVMaze REST API](https://www.tvmaze.com/api).
- Zero-key films & HD previews powered by Apple Top Movies RSS JSON and the [Studio Ghibli REST API](https://ghibliapi.vercel.app/).
- Optional movie/TV 4K artwork & streaming availability powered by [TMDB](https://www.themoviedb.org/). This product uses the TMDB API but is not endorsed or certified by TMDB.

---

## License

Free for personal, educational, and commercial work under the [MIT License](LICENSE).
