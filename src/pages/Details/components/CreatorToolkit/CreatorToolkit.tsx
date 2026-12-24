import * as Dialog from '@radix-ui/react-dialog';
import { Bookmark, Check, Download, NotebookPen, Palette, Star, Ticket } from 'lucide-react';
import { useState } from 'react';
import { useLibraryStore } from '../../../../store/useLibraryStore';
import { useToastStore } from '../../../../store/useToastStore';
import { MediaDetails } from '../../../../types/media';
import { downloadCinemaTicketPng } from '../../../../utils/ticketGenerator';
import styles from './CreatorToolkit.module.css';

interface CreatorToolkitProps {
  details: MediaDetails;
  palette: string[];
}

export const CreatorToolkit = ({ details, palette }: CreatorToolkitProps) => {
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const boards = useLibraryStore((state) => state.boards);
  const meta = useLibraryStore((state) => state.metaById[details.id]);
  const toggleItemInBoard = useLibraryStore((state) => state.toggleItemInBoard);
  const setUserRating = useLibraryStore((state) => state.setUserRating);
  const setUserNote = useLibraryStore((state) => state.setUserNote);
  const pushToast = useToastStore((state) => state.pushToast);

  const effectivePalette =
    palette.length >= 4 ? palette : ['#18181F', '#3A3248', '#8C5E3C', '#D99B4E', '#F4E8D1'];

  const copyHex = (hex: string): void => {
    navigator.clipboard.writeText(hex).then(() => pushToast(`Copied ${hex} to clipboard`));
  };

  const handleDownloadTicket = (): void => {
    downloadCinemaTicketPng({
      item: details,
      palette: effectivePalette,
      userRating: meta?.userRating ?? 0,
      note: meta?.note,
    });
    pushToast('Downloaded archival Cinema Ticket Stub PNG');
  };

  return (
    <div>
      <div className={styles.grid}>
        <div className={styles.card}>
          <span className={styles.cardLabel}>
            <Palette size={14} />
            Extracted Film Color Palette
          </span>
          <div className={styles.swatches}>
            {effectivePalette.slice(0, 5).map((hex) => (
              <button
                key={hex}
                type="button"
                onClick={() => copyHex(hex)}
                className={styles.swatchBtn}
                title={`Copy ${hex}`}
              >
                <span className={styles.swatchChip} style={{ backgroundColor: hex }} />
                <span className={styles.swatchHex}>{hex}</span>
              </button>
            ))}
          </div>

          <button type="button" onClick={handleDownloadTicket} className={styles.ticketBtn}>
            <Ticket size={16} />
            <span>Download Cinema Ticket Stub (PNG)</span>
            <Download size={14} />
          </button>
        </div>

        <div className={styles.card}>
          <span className={styles.cardLabel}>
            <NotebookPen size={14} />
            Personal Diary, Stamp & Research Notes
          </span>

          <div className={styles.stars} role="group" aria-label="Personal star rating">
            {[1, 2, 3, 4, 5].map((score) => {
              const active = (meta?.userRating ?? 0) >= score;
              return (
                <button
                  key={score}
                  type="button"
                  onClick={() => {
                    setUserRating(details, score);
                    pushToast(`Stamped ${score}/5 on "${details.title}"`);
                  }}
                  className={`${styles.starBtn} ${active ? styles.starActive : ''}`}
                  aria-label={`Rate ${score} out of 5`}
                >
                  <Star size={16} fill={active ? 'currentColor' : 'none'} />
                </button>
              );
            })}
          </div>

          <textarea
            value={meta?.note ?? ''}
            onChange={(e) => setUserNote(details, e.target.value)}
            placeholder="Save cinematography notes, timestamps, lighting references, or review thoughts locally..."
            className={styles.textarea}
          />

          <div className={styles.boardChips}>
            {boards.map((board) => {
              const saved = board.itemIds.includes(details.id);
              return (
                <button
                  key={board.id}
                  type="button"
                  onClick={() => {
                    const added = toggleItemInBoard(board.id, details);
                    pushToast(added ? `Added to "${board.name}"` : `Removed from "${board.name}"`);
                  }}
                  className={`${styles.boardChip} ${saved ? styles.boardChipActive : ''}`}
                >
                  {saved ? <Check size={13} /> : <Bookmark size={13} />}
                  <span>{board.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {details.stills && details.stills.length > 0 && (
        <div className={styles.stills}>
          {details.stills.map((url, idx) => (
            <button key={`${url}-${idx}`} type="button" onClick={() => setLightboxUrl(url)}>
              <img
                src={url}
                alt={`${details.title} still ${idx + 1}`}
                className={styles.stillThumb}
                loading="lazy"
              />
            </button>
          ))}
        </div>
      )}

      <Dialog.Root open={Boolean(lightboxUrl)} onOpenChange={(v) => !v && setLightboxUrl(null)}>
        <Dialog.Portal>
          <Dialog.Overlay className={styles.lightboxOverlay} onClick={() => setLightboxUrl(null)}>
            <Dialog.Content aria-describedby={undefined}>
              <Dialog.Title className={styles.srOnly}>Reference Still Lightbox</Dialog.Title>
              {lightboxUrl && (
                <img src={lightboxUrl} alt={details.title} className={styles.lightboxImg} />
              )}
            </Dialog.Content>
          </Dialog.Overlay>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
};
