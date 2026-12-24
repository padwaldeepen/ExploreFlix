import { AnimatePresence, motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import styles from './Navbar.module.css';

interface NavEntry {
  to: string;
  label: string;
  count?: number;
}

interface MobileDrawerProps {
  open: boolean;
  items: NavEntry[];
  currentPath: string;
  onClose: () => void;
}

export const MobileDrawer = ({ open, items, currentPath, onClose }: MobileDrawerProps) => (
  <AnimatePresence>
    {open && (
      <motion.nav
        className={styles.drawer}
        aria-label="Mobile navigation"
        initial={{ opacity: 0, y: -12, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -10, scale: 0.98 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      >
        {items.map((item) => {
          const active = item.to === '/' ? currentPath === '/' : currentPath.startsWith(item.to);
          return (
            <Link
              key={item.to}
              to={item.to}
              onClick={onClose}
              className={`${styles.drawerLink} ${active ? styles.drawerLinkActive : ''}`}
            >
              <span>{item.label}</span>
              {typeof item.count === 'number' && item.count > 0 && (
                <span className={styles.badge}>{item.count}</span>
              )}
            </Link>
          );
        })}
      </motion.nav>
    )}
  </AnimatePresence>
);
