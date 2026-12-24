import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { lazy, Suspense, useCallback, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { useCommandShortcut } from './hooks/useCommandShortcut';
import { useLenisScroll } from './hooks/useLenisScroll';
import { CommandPalette } from './shared/CommandPalette/CommandPalette';
import { CompareDock } from './shared/CompareDock/CompareDock';
import { Footer } from './shared/Footer/Footer';
import { Navbar } from './shared/Navbar/Navbar';
import { HeroSkeleton } from './shared/Skeleton/Skeleton';
import { ToastHost } from './shared/ToastHost/ToastHost';

const Home = lazy(() => import('./pages/Home/Home').then((m) => ({ default: m.Home })));
const Catalog = lazy(() => import('./pages/Catalog/Catalog').then((m) => ({ default: m.Catalog })));
const Details = lazy(() => import('./pages/Details/Details').then((m) => ({ default: m.Details })));
const Boards = lazy(() => import('./pages/Boards/Boards').then((m) => ({ default: m.Boards })));
const NotFound = lazy(() =>
  import('./pages/NotFound/NotFound').then((m) => ({ default: m.NotFound })),
);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

const AppShell = () => {
  const [searchOpen, setSearchOpen] = useState(false);
  useLenisScroll();

  const toggleSearch = useCallback(() => {
    setSearchOpen((prev) => !prev);
  }, []);

  useCommandShortcut(toggleSearch);

  return (
    <>
      <div className="ambient-canvas" aria-hidden="true" />
      <Navbar onOpenSearch={() => setSearchOpen(true)} />
      <main>
        <Suspense fallback={<HeroSkeleton />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/movies" element={<Catalog mediaType="movie" />} />
            <Route path="/series" element={<Catalog mediaType="series" />} />
            <Route path="/anime" element={<Catalog mediaType="anime" />} />
            <Route path="/boards" element={<Boards />} />
            <Route path="/details/:type/:id" element={<Details />} />
            <Route path="/browse/movies" element={<Navigate to="/movies" replace />} />
            <Route path="/browse/series" element={<Navigate to="/series" replace />} />
            <Route path="/browse/anime" element={<Navigate to="/anime" replace />} />
            <Route path="/search" element={<Navigate to="/movies" replace />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
      <CommandPalette open={searchOpen} onOpenChange={setSearchOpen} />
      <CompareDock />
      <ToastHost />
    </>
  );
};

export const App = () => (
  <QueryClientProvider client={queryClient}>
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  </QueryClientProvider>
);
