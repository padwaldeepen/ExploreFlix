import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowUpRight, Bookmark, Check, Pause, Play, Star } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAmbientColor } from '../../../../hooks/useAmbientColor';
import { TrailerModal } from '../../../../shared/TrailerModal/TrailerModal';
import { useLibraryStore } from '../../../../store/useLibraryStore';
import { useToastStore } from '../../../../store/useToastStore';
import { MediaItem } from '../../../../types/media';
import {
  buildDetailsPath,
  formatMediaTypeLabel,
  formatRating,
  formatRuntime,
} from '../../../../utils/formatters';
import styles from './CinematicHero.module.css';

interface CinematicHeroProps {
  items: MediaItem[];
}

export const CinematicHero = ({ items }: CinematicHeroProps) => {
  const heroRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [trailerOpen, setTrailerOpen] = useState(false);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const parallaxY = useTransform(scrollYProgress, [0, 1], ['0%', '18%']);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.3]);

  const activeItem = items[activeIndex % Math.max(1, items.length)];
  useAmbientColor(activeItem?.backdropUrl, activeItem?.accentHex, activeItem?.id);

  const watchlist = useLibraryStore((state) => state.boards.find((b) => b.id === 'watchlist'));
  const toggleItemInBoard = useLibraryStore((state) => state.toggleItemInBoard);
  const pushToast = useToastStore((state) => state.pushToast);

  useEffect(() => {
    if (paused || trailerOpen || items.length <= 1 || prefersReduced) return undefined;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % items.length);
    }, 6800);
    return () => window.clearInterval(timer);
  }, [paused, trailerOpen, items.length, prefersReduced]);

  if (!activeItem) return null;

  const isSaved = Boolean(watchlist?.itemIds.includes(activeItem.id));

  const handleSave = (): void => {
    const added = toggleItemInBoard('watchlist', activeItem);
    pushToast(added ? `Saved "${activeItem.title}" to Watchlist` : `Removed "${activeItem.title}"`);
  };

  return (
    <section ref={heroRef} className={styles.hero} aria-label="Featured spotlight">
      <motion.div
        className={styles.backdropWrap}
        style={prefersReduced ? undefined : { y: parallaxY, opacity: heroOpacity }}
      >
        <AnimatePresence mode="wait">
          <motion.img
            key={activeItem.id}
            src={activeItem.backdropUrl}
            alt=""
            className={styles.backdrop}
            initial={{ opacity: 0, scale: 1.06 }}
            animate={{ opacity: 1, scale: 1.02 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          />
        </AnimatePresence>
      </motion.div>

      <div className={styles.scrimLeft} aria-hidden="true" />
      <div className={styles.scrimBottom} aria-hidden="true" />

      <div className={`container ${styles.content}`}>
        <div className={styles.grid}>
          <AnimatePresence mode="wait">
            <motion.div
              key={activeItem.id}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className={styles.eyebrowRow}>
                <span className={styles.pill}>{formatMediaTypeLabel(activeItem.mediaType)}</span>
                {activeItem.rating !== null && (
                  <span className={`${styles.pill} ${styles.ratingPill}`}>
                    <Star size={12} fill="currentColor" />
                    {formatRating(activeItem.rating)}
                  </span>
                )}
                {activeItem.year && <span className={styles.pill}>{activeItem.year}</span>}
                {activeItem.runtimeMinutes && (
                  <span className={styles.pill}>{formatRuntime(activeItem.runtimeMinutes)}</span>
                )}
              </div>

              <h1 className={styles.title}>{activeItem.title}</h1>
              <p className={styles.overview}>{activeItem.overview}</p>

              <div className={styles.actions}>
                <button
                  type="button"
                  onClick={() => setTrailerOpen(true)}
                  className={styles.primaryBtn}
                >
                  <Play size={16} fill="currentColor" />
                  <span>Watch Trailer</span>
                </button>
                <Link to={buildDetailsPath(activeItem)} className={styles.glassBtn}>
                  <span>Inspect & Toolkit</span>
                  <ArrowUpRight size={16} />
                </Link>
                <button type="button" onClick={handleSave} className={styles.glassBtn}>
                  {isSaved ? <Check size={16} /> : <Bookmark size={16} />}
                  <span>{isSaved ? 'In Watchlist' : 'Save'}</span>
                </button>
              </div>
            </motion.div>
          </AnimatePresence>

          <div className={styles.rail} aria-label="Spotlight selector">
            <div className={styles.railHeader}>
              <span>Spotlight Reel</span>
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                aria-label={paused ? 'Resume reel' : 'Pause reel'}
              >
                {paused ? <Play size={13} /> : <Pause size={13} />}
              </button>
            </div>
            {items.map((item, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`${styles.railItem} ${active ? styles.railItemActive : ''}`}
                >
                  <img src={item.posterUrl} alt="" className={styles.railThumb} loading="lazy" />
                  <div className={styles.railMeta}>
                    <p className={styles.railTitle}>{item.title}</p>
                    <p className={styles.railSub}>
                      {formatMediaTypeLabel(item.mediaType)} • {item.year || 'TBA'}
                    </p>
                  </div>
                  {active && !paused && !prefersReduced && (
                    <span className={styles.progressTrack} aria-hidden="true">
                      <motion.span
                        key={`${activeItem.id}-progress`}
                        className={styles.progressFill}
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: 6.8, ease: 'linear' }}
                        style={{ display: 'block' }}
                      />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <TrailerModal
        open={trailerOpen}
        onOpenChange={setTrailerOpen}
        title={activeItem.title}
        youtubeId={activeItem.trailerYoutubeId}
        videoUrl={activeItem.trailerVideoUrl}
      />
    </section>
  );
};
