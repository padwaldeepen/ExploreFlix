import { motion } from 'framer-motion';
import { Menu, Search, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useLibraryStore } from '../../store/useLibraryStore';
import { ThemeToggle } from '../ThemeToggle/ThemeToggle';
import { MobileDrawer } from './MobileDrawer';
import styles from './Navbar.module.css';

interface NavbarProps {
  onOpenSearch: () => void;
}

export const Navbar = ({ onOpenSearch }: NavbarProps) => {
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const boards = useLibraryStore((state) => state.boards);

  const savedCount = new Set(boards.flatMap((b) => b.itemIds)).size;

  useEffect(() => {
    const onScroll = (): void => setScrolled(window.scrollY > 32);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navItems = [
    { to: '/', label: 'Discover' },
    { to: '/movies', label: 'Films' },
    { to: '/series', label: 'Series' },
    { to: '/anime', label: 'Anime' },
    { to: '/boards', label: 'My Boards', count: savedCount },
  ];

  const isRouteActive = (to: string): boolean =>
    to === '/' ? location.pathname === '/' : location.pathname.startsWith(to);

  return (
    <header className={`${styles.wrapper} ${scrolled ? styles.wrapperScrolled : ''}`}>
      <div className={`${styles.bar} ${scrolled ? styles.barScrolled : ''}`}>
        <Link to="/" className={styles.brand} aria-label="ExploreFlix Home">
          <span>ExploreFlix</span>
          <span className={styles.brandDot}>.</span>
        </Link>

        <nav className={styles.nav} aria-label="Primary navigation">
          {navItems.map((item) => {
            const active = isRouteActive(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`${styles.navLink} ${active ? styles.navLinkActive : ''}`}
              >
                {active && (
                  <motion.span
                    layoutId="nav-active-pill"
                    className={styles.activePill}
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  />
                )}
                <span>{item.label}</span>
                {typeof item.count === 'number' && item.count > 0 && (
                  <span className={styles.badge}>{item.count}</span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className={styles.actions}>
          <button
            type="button"
            onClick={onOpenSearch}
            className={styles.searchTrigger}
            aria-label="Open global search (Ctrl+K)"
          >
            <Search size={15} />
            <span className={styles.searchLabel}>Search</span>
            <kbd className={styles.kbd}>⌘K</kbd>
          </button>

          <ThemeToggle />

          <button
            type="button"
            className={styles.menuButton}
            onClick={() => setDrawerOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={drawerOpen}
          >
            {drawerOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      <MobileDrawer
        open={drawerOpen}
        items={navItems}
        currentPath={location.pathname}
        onClose={() => setDrawerOpen(false)}
      />
    </header>
  );
};
