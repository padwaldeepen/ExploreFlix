import * as Dialog from '@radix-ui/react-dialog';
import { ExternalLink, X } from 'lucide-react';
import styles from './TrailerModal.module.css';

interface TrailerModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  youtubeId?: string;
  videoUrl?: string;
}

export const TrailerModal = ({
  open,
  onOpenChange,
  title,
  youtubeId,
  videoUrl,
}: TrailerModalProps) => (
  <Dialog.Root open={open} onOpenChange={onOpenChange}>
    <Dialog.Portal>
      <Dialog.Overlay className={styles.overlay}>
        <Dialog.Content className={styles.content} aria-describedby={undefined}>
          <div className={styles.header}>
            <Dialog.Title className={styles.title}>{title} — Official Trailer</Dialog.Title>
            <Dialog.Close className={styles.closeBtn} aria-label="Close trailer">
              <X size={18} />
            </Dialog.Close>
          </div>
          <div className={styles.frameWrap}>
            {youtubeId ? (
              <iframe
                className={styles.iframe}
                src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(youtubeId)}?autoplay=1&rel=0`}
                title={`${title} trailer`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : videoUrl ? (
              <video className={styles.iframe} src={videoUrl} controls autoPlay playsInline />
            ) : (
              <div className={styles.fallback}>
                <p>No direct embed stream returned by the REST API for this title.</p>
                <a
                  href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`${title} official trailer`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.extLink}
                >
                  <span>Watch Official Trailer on YouTube</span>
                  <ExternalLink size={16} />
                </a>
              </div>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Overlay>
    </Dialog.Portal>
  </Dialog.Root>
);
