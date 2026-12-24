import styles from './Skeleton.module.css';

export const HeroSkeleton = () => <div className={`${styles.shimmer} ${styles.hero}`} />;

export const PosterGridSkeleton = ({ count = 8 }: { count?: number }) => (
  <div className={styles.grid} aria-busy="true" aria-label="Loading titles">
    {Array.from({ length: count }).map((_, idx) => (
      <div key={idx}>
        <div className={`${styles.shimmer} ${styles.posterCard}`} />
        <div className={`${styles.shimmer} ${styles.line}`} />
        <div className={`${styles.shimmer} ${styles.lineShort}`} />
      </div>
    ))}
  </div>
);
