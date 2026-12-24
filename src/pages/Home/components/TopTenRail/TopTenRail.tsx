import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useRef } from 'react';
import { PosterCard } from '../../../../shared/PosterCard/PosterCard';
import { MediaItem } from '../../../../types/media';
import styles from './TopTenRail.module.css';

interface TopTenRailProps {
  items: MediaItem[];
}

export const TopTenRail = ({ items }: TopTenRailProps) => {
  const trackRef = useRef<HTMLDivElement>(null);

  const scrollByAmount = (direction: -1 | 1): void => {
    trackRef.current?.scrollBy({ left: direction * 540, behavior: 'smooth' });
  };

  return (
    <div className={styles.railWrap}>
      <button
        type="button"
        onClick={() => scrollByAmount(-1)}
        className={`${styles.navBtn} ${styles.prevBtn}`}
        aria-label="Scroll top ten left"
      >
        <ChevronLeft size={19} />
      </button>

      <div ref={trackRef} className={styles.track}>
        {items.slice(0, 10).map((item, idx) => (
          <div key={item.id} className={styles.slot}>
            <span className={styles.rank} aria-hidden="true">
              {String(idx + 1).padStart(2, '0')}
            </span>
            <div className={styles.cardBox}>
              <PosterCard item={item} />
            </div>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() => scrollByAmount(1)}
        className={`${styles.navBtn} ${styles.nextBtn}`}
        aria-label="Scroll top ten right"
      >
        <ChevronRight size={19} />
      </button>
    </div>
  );
};
