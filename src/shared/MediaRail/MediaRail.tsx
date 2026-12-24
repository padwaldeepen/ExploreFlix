import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useRef } from 'react';
import { MediaItem } from '../../types/media';
import { PosterCard } from '../PosterCard/PosterCard';
import styles from './MediaRail.module.css';

interface MediaRailProps {
  items: MediaItem[];
}

export const MediaRail = ({ items }: MediaRailProps) => {
  const trackRef = useRef<HTMLDivElement>(null);

  const scrollTrack = (direction: -1 | 1): void => {
    trackRef.current?.scrollBy({ left: direction * 520, behavior: 'smooth' });
  };

  return (
    <div className={styles.railWrap}>
      <button
        type="button"
        onClick={() => scrollTrack(-1)}
        className={`${styles.navBtn} ${styles.prevBtn}`}
        aria-label="Scroll rail left"
      >
        <ChevronLeft size={18} />
      </button>

      <div ref={trackRef} className={styles.track}>
        {items.map((item) => (
          <div key={item.id} className={styles.slot}>
            <PosterCard item={item} />
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() => scrollTrack(1)}
        className={`${styles.navBtn} ${styles.nextBtn}`}
        aria-label="Scroll rail right"
      >
        <ChevronRight size={18} />
      </button>
    </div>
  );
};
