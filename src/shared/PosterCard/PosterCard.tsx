import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import { Bookmark, Check, Scale, Star } from 'lucide-react';
import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { useLibraryStore } from '../../store/useLibraryStore';
import { useToastStore } from '../../store/useToastStore';
import { MediaItem } from '../../types/media';
import { buildDetailsPath, formatMediaTypeLabel, formatRating } from '../../utils/formatters';
import styles from './PosterCard.module.css';

interface PosterCardProps {
  item: MediaItem;
}

export const PosterCard = ({ item }: PosterCardProps) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);
  const rotateX = useSpring(useTransform(mouseY, [0, 1], [7, -7]), { stiffness: 260, damping: 24 });
  const rotateY = useSpring(useTransform(mouseX, [0, 1], [-7, 7]), { stiffness: 260, damping: 24 });

  const watchlist = useLibraryStore((state) => state.boards.find((b) => b.id === 'watchlist'));
  const compareIds = useLibraryStore((state) => state.compareIds);
  const toggleItemInBoard = useLibraryStore((state) => state.toggleItemInBoard);
  const toggleCompare = useLibraryStore((state) => state.toggleCompare);
  const pushToast = useToastStore((state) => state.pushToast);

  const isSaved = Boolean(watchlist?.itemIds.includes(item.id));
  const isComparing = compareIds.includes(item.id);
  const hasFreeStream = Boolean(item.providers?.some((p) => p.tier === 'free'));

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>): void => {
    if (prefersReduced || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    mouseX.set(px);
    mouseY.set(py);
    cardRef.current.style.setProperty('--glare-x', `${Math.round(px * 100)}%`);
    cardRef.current.style.setProperty('--glare-y', `${Math.round(py * 100)}%`);
  };

  const handleMouseLeave = (): void => {
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  const handleToggleSave = (event: React.MouseEvent): void => {
    event.preventDefault();
    const added = toggleItemInBoard('watchlist', item);
    pushToast(
      added ? `Saved "${item.title}" to Watchlist` : `Removed "${item.title}" from Watchlist`,
    );
  };

  const handleToggleCompare = (event: React.MouseEvent): void => {
    event.preventDefault();
    const outcome = toggleCompare(item);
    if (outcome === 'full') pushToast('Compare tray holds up to 3 titles');
    if (outcome === 'added') pushToast(`Added "${item.title}" to Compare Tray`);
    if (outcome === 'removed') pushToast(`Removed "${item.title}" from Compare Tray`);
  };

  return (
    <div className={styles.perspective}>
      <motion.article
        ref={cardRef}
        className={styles.card}
        style={prefersReduced ? undefined : { rotateX, rotateY }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        <div className={styles.posterFrame}>
          <Link to={buildDetailsPath(item)} aria-label={`Inspect ${item.title}`}>
            <img src={item.posterUrl} alt={item.title} className={styles.poster} loading="lazy" />
          </Link>
          <div className={styles.glare} aria-hidden="true" />

          <div className={styles.topBadges}>
            <span className={styles.typeBadge}>{formatMediaTypeLabel(item.mediaType)}</span>
            {item.rating !== null && (
              <span className={styles.ratingBadge}>
                <Star size={11} fill="currentColor" />
                {formatRating(item.rating)}
              </span>
            )}
          </div>

          <div className={styles.quickDock}>
            <button
              type="button"
              onClick={handleToggleSave}
              className={`${styles.dockBtn} ${isSaved ? styles.dockBtnActive : ''}`}
              aria-label={isSaved ? 'Remove from watchlist' : 'Save to watchlist'}
            >
              {isSaved ? <Check size={13} /> : <Bookmark size={13} />}
              <span>{isSaved ? 'Saved' : 'Save'}</span>
            </button>
            <button
              type="button"
              onClick={handleToggleCompare}
              className={`${styles.dockBtn} ${isComparing ? styles.dockBtnActive : ''}`}
              aria-label={isComparing ? 'Remove from compare' : 'Add to compare'}
            >
              <Scale size={13} />
              <span>{isComparing ? 'Added' : 'Compare'}</span>
            </button>
          </div>
        </div>

        <Link to={buildDetailsPath(item)} className={styles.meta}>
          <h3 className={styles.title}>{item.title}</h3>
          <div className={styles.sub}>
            <span>{item.year || 'TBA'}</span>
            <span>•</span>
            <span>{item.genres[0] ?? 'Cinema'}</span>
            {hasFreeStream && <span className={styles.freeDot}>• Free</span>}
          </div>
        </Link>
      </motion.article>
    </div>
  );
};
