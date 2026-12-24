import { Link } from 'react-router-dom';
import styles from './Footer.module.css';

export const Footer = () => (
  <footer className={styles.footer}>
    <div className="container">
      <div className={styles.inner}>
        <div>
          <p className={styles.brand}>
            ExploreFlix<span className={styles.brandAccent}>.</span>
          </p>
          <p className={styles.copy}>
            An open, zero-cost editorial workspace for discovering cinema, TV series, and anime —
            crafted with local-first boards, color palettes, ticket stubs, and pure REST APIs.
          </p>
        </div>

        <div>
          <h3 className={styles.colTitle}>Explore</h3>
          <nav className={styles.links} aria-label="Footer navigation">
            <Link to="/">Discover</Link>
            <Link to="/movies">Films</Link>
            <Link to="/series">TV Series</Link>
            <Link to="/anime">Anime</Link>
            <Link to="/boards">My Boards & Export</Link>
          </nav>
        </div>

        <div>
          <h3 className={styles.colTitle}>Free REST Data Credits</h3>
          <div className={styles.links}>
            <a href="https://kitsu.docs.apiary.io" target="_blank" rel="noopener noreferrer">
              Kitsu REST API (Anime)
            </a>
            <a href="https://www.tvmaze.com/api" target="_blank" rel="noopener noreferrer">
              TVMaze REST API (TV Series)
            </a>
            <a href="https://ghibliapi.vercel.app" target="_blank" rel="noopener noreferrer">
              Apple Top Movies & Ghibli REST (Films)
            </a>
            <a href="https://www.themoviedb.org" target="_blank" rel="noopener noreferrer">
              TMDB REST API (Optional Free Key)
            </a>
          </div>
        </div>
      </div>

      <div className={styles.bottom}>
        <span>100% Free & Local-First • Press Ctrl/⌘ + K anywhere to search</span>
        <span>Built with React 19, TypeScript, CSS Modules, Radix UI, Framer Motion & Lenis</span>
      </div>
    </div>
  </footer>
);
