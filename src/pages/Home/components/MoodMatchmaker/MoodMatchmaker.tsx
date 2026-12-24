import { AnimatePresence, motion } from 'framer-motion';
import { Dices, Star } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { matchMediaByCriteria } from '../../../../services/mediaService';
import { MediaItem, MediaType, MoodId, TimeBudget } from '../../../../types/media';
import {
  buildDetailsPath,
  formatMediaTypeLabel,
  formatRating,
  formatRuntime,
} from '../../../../utils/formatters';
import styles from './MoodMatchmaker.module.css';

interface MoodMatchmakerProps {
  pool: MediaItem[];
}

const TIME_OPTIONS: Array<{ id: TimeBudget; label: string }> = [
  { id: 'quick', label: '< 30m Quick' },
  { id: 'feature', label: '~90m Feature' },
  { id: 'epic', label: '2h+ Epic' },
  { id: 'binge', label: 'Bingeable' },
];

const MOOD_OPTIONS: Array<{ id: MoodId; label: string }> = [
  { id: 'mind-bending', label: 'Mind-Bending' },
  { id: 'visually-stunning', label: 'Visually Stunning' },
  { id: 'midnight-noir', label: 'Midnight Noir' },
  { id: 'adrenaline', label: 'Adrenaline' },
  { id: 'cozy-warm', label: 'Cozy & Warm' },
  { id: 'heartbreak', label: 'Emotional Drama' },
];

const FORMAT_OPTIONS: Array<{ id: MediaType | 'any'; label: string }> = [
  { id: 'any', label: 'Surprise Me' },
  { id: 'movie', label: 'Films' },
  { id: 'series', label: 'Series' },
  { id: 'anime', label: 'Anime' },
];

export const MoodMatchmaker = ({ pool }: MoodMatchmakerProps) => {
  const [time, setTime] = useState<TimeBudget>('feature');
  const [mood, setMood] = useState<MoodId>('visually-stunning');
  const [mediaType, setMediaType] = useState<MediaType | 'any'>('any');
  const [spinCount, setSpinCount] = useState(0);

  const picks = useMemo(
    () => matchMediaByCriteria(pool, { time, mood, mediaType }, spinCount),
    [pool, time, mood, mediaType, spinCount],
  );

  return (
    <div className={styles.panel}>
      <div className={styles.layout}>
        <div className={styles.controls}>
          <div>
            <span className={styles.label}>01 / How much time do you have?</span>
            <div className={styles.chipRow}>
              {TIME_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setTime(opt.id)}
                  className={`${styles.chip} ${time === opt.id ? styles.chipActive : ''}`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className={styles.label}>02 / Pick tonight&rsquo;s vibe</span>
            <div className={styles.chipRow}>
              {MOOD_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setMood(opt.id)}
                  className={`${styles.chip} ${mood === opt.id ? styles.chipActive : ''}`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className={styles.label}>03 / Format</span>
            <div className={styles.chipRow}>
              {FORMAT_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setMediaType(opt.id)}
                  className={`${styles.chip} ${mediaType === opt.id ? styles.chipActive : ''}`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.spinRow}>
            <button
              type="button"
              onClick={() => setSpinCount((prev) => prev + 1)}
              className={styles.spinBtn}
            >
              <Dices size={16} />
              <span>Spin Fresh 3 Picks</span>
            </button>
            <span className={styles.hint}>Beats 20-minute scroll fatigue</span>
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={`${time}-${mood}-${mediaType}-${spinCount}`}
            className={styles.picks}
            initial={{ opacity: 0, rotateX: -12, y: 12 }}
            animate={{ opacity: 1, rotateX: 0, y: 0 }}
            exit={{ opacity: 0, rotateX: 12, y: -10 }}
            transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
          >
            {picks.map((item) => (
              <Link key={item.id} to={buildDetailsPath(item)} className={styles.pickCard}>
                <img
                  src={item.posterUrl}
                  alt={item.title}
                  className={styles.pickPoster}
                  loading="lazy"
                />
                <div className={styles.pickBody}>
                  <p className={styles.pickTitle}>{item.title}</p>
                  <p className={styles.pickMeta}>
                    <Star size={11} fill="currentColor" />
                    <span>{formatRating(item.rating)}</span>
                    <span>•</span>
                    <span>{formatMediaTypeLabel(item.mediaType)}</span>
                    {item.runtimeMinutes && (
                      <>
                        <span>•</span>
                        <span>{formatRuntime(item.runtimeMinutes)}</span>
                      </>
                    )}
                  </p>
                </div>
              </Link>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};
