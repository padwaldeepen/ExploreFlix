import * as Dialog from '@radix-ui/react-dialog';
import { AnimatePresence, motion } from 'framer-motion';
import { Scale, X } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLibraryStore } from '../../store/useLibraryStore';
import {
  buildDetailsPath,
  formatMediaTypeLabel,
  formatRating,
  formatRuntime,
} from '../../utils/formatters';
import styles from './CompareDock.module.css';

export const CompareDock = () => {
  const [open, setOpen] = useState(false);
  const compareIds = useLibraryStore((state) => state.compareIds);
  const snapshots = useLibraryStore((state) => state.snapshots);
  const clearCompare = useLibraryStore((state) => state.clearCompare);

  const items = compareIds.map((id) => snapshots[id]).filter(Boolean);

  return (
    <>
      <AnimatePresence>
        {items.length > 0 && (
          <motion.div
            className={styles.dock}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className={styles.thumbs}>
              {items.map((item) => (
                <img key={item.id} src={item.posterUrl} alt={item.title} className={styles.thumb} />
              ))}
            </div>
            <span className={styles.count}>{items.length}/3 selected</span>
            <button type="button" onClick={() => setOpen(true)} className={styles.openBtn}>
              <Scale size={14} />
              <span>Compare</span>
            </button>
            <button
              type="button"
              onClick={clearCompare}
              className={styles.clearBtn}
              aria-label="Clear compare tray"
            >
              <X size={16} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className={styles.overlay}>
            <Dialog.Content className={styles.modal} aria-describedby={undefined}>
              <div className={styles.modalHeader}>
                <Dialog.Title className={styles.modalTitle}>Side-by-Side Comparison</Dialog.Title>
                <Dialog.Close className={styles.clearBtn} aria-label="Close comparison">
                  <X size={20} />
                </Dialog.Close>
              </div>

              <div className={styles.grid}>
                {items.map((item) => (
                  <div key={item.id} className={styles.col}>
                    <img
                      src={item.backdropUrl || item.posterUrl}
                      alt={item.title}
                      className={styles.colPoster}
                    />
                    <h3 className={styles.colTitle}>{item.title}</h3>
                    <div className={styles.row}>
                      <span className={styles.rowKey}>Format</span>
                      <span className={styles.rowVal}>{formatMediaTypeLabel(item.mediaType)}</span>
                    </div>
                    <div className={styles.row}>
                      <span className={styles.rowKey}>Score</span>
                      <span className={styles.rowVal}>★ {formatRating(item.rating)}</span>
                    </div>
                    <div className={styles.row}>
                      <span className={styles.rowKey}>Year</span>
                      <span className={styles.rowVal}>{item.year || 'TBA'}</span>
                    </div>
                    <div className={styles.row}>
                      <span className={styles.rowKey}>Runtime</span>
                      <span className={styles.rowVal}>{formatRuntime(item.runtimeMinutes)}</span>
                    </div>
                    <div className={styles.row}>
                      <span className={styles.rowKey}>Genres</span>
                      <span className={styles.rowVal}>{item.genres.slice(0, 2).join(', ')}</span>
                    </div>
                    <div className={styles.colActions}>
                      <Link
                        to={buildDetailsPath(item)}
                        onClick={() => setOpen(false)}
                        className={styles.inspectLink}
                      >
                        Open Details
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </Dialog.Content>
          </Dialog.Overlay>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
};
