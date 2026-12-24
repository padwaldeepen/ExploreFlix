import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import styles from './SectionHeader.module.css';

interface SectionHeaderProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
  actionLabel?: string;
  actionTo?: string;
}

export const SectionHeader = ({
  eyebrow,
  title,
  subtitle,
  actionLabel,
  actionTo,
}: SectionHeaderProps) => (
  <div className={styles.header}>
    <div>
      <span className={styles.eyebrow}>
        <span className={styles.eyebrowDot} aria-hidden="true" />
        {eyebrow}
      </span>
      <h2 className={styles.title}>{title}</h2>
      {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
    </div>
    {actionLabel && actionTo && (
      <Link to={actionTo} className={styles.action}>
        <span>{actionLabel}</span>
        <ArrowUpRight size={15} />
      </Link>
    )}
  </div>
);
