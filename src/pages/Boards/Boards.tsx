import { Download, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Reveal } from '../../shared/Reveal/Reveal';
import { SectionHeader } from '../../shared/SectionHeader/SectionHeader';
import { useLibraryStore } from '../../store/useLibraryStore';
import { useToastStore } from '../../store/useToastStore';
import { ExportFormat } from '../../types/library';
import { downloadBoardExport } from '../../utils/exportBoard';
import { buildDetailsPath, formatMediaTypeLabel, formatRating } from '../../utils/formatters';
import styles from './Boards.module.css';

const SERVICES = [
  'Free Streaming',
  'Netflix',
  'Apple TV+',
  'Prime Video',
  'Crunchyroll',
  'MUBI',
  'Max',
];

export const Boards = () => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const boards = useLibraryStore((state) => state.boards);
  const snapshots = useLibraryStore((state) => state.snapshots);
  const metaById = useLibraryStore((state) => state.metaById);
  const myServices = useLibraryStore((state) => state.myServices);
  const createBoard = useLibraryStore((state) => state.createBoard);
  const deleteBoard = useLibraryStore((state) => state.deleteBoard);
  const toggleService = useLibraryStore((state) => state.toggleService);
  const pushToast = useToastStore((state) => state.pushToast);

  const handleCreate = (event: React.FormEvent): void => {
    event.preventDefault();
    if (!name.trim()) return;
    createBoard(name, description);
    pushToast(`Created board "${name.trim()}"`);
    setName('');
    setDescription('');
  };

  const handleExport = (boardId: string, format: ExportFormat): void => {
    const board = boards.find((b) => b.id === boardId);
    if (!board) return;
    const items = board.itemIds.map((id) => snapshots[id]).filter(Boolean);
    downloadBoardExport({ board, items, metaById }, format);
    pushToast(`Exported "${board.name}" as ${format.toUpperCase()}`);
  };

  return (
    <div className={`container ${styles.page}`}>
      <SectionHeader
        eyebrow="Local-First Workspace"
        title="My Boards, Diary & Exports"
        subtitle="Everything is stored locally in your browser at $0 cost — create custom project moodboards and export clean Markdown, CSV, or JSON for work."
      />

      <div className={styles.topBar}>
        <div className={styles.card}>
          <p className={styles.cardTitle}>Create Custom Board</p>
          <form onSubmit={handleCreate} className={styles.form}>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Cyberpunk Lighting Refs"
              className={styles.input}
            />
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short description (optional)"
              className={styles.input}
            />
            <button type="submit" className={styles.createBtn}>
              <Plus size={15} />
              <span>Create</span>
            </button>
          </form>
        </div>

        <div className={styles.card}>
          <p className={styles.cardTitle}>My Streaming Services (Free-First)</p>
          <div className={styles.services}>
            {SERVICES.map((service) => {
              const active = myServices.includes(service);
              return (
                <button
                  key={service}
                  type="button"
                  onClick={() => toggleService(service)}
                  className={`${styles.serviceChip} ${active ? styles.serviceActive : ''}`}
                >
                  {active ? `✓ ${service}` : service}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {boards.map((board) => {
        const items = board.itemIds.map((id) => snapshots[id]).filter(Boolean);
        return (
          <Reveal key={board.id} className={styles.boardSection}>
            <div className={styles.boardHead}>
              <div>
                <h2 className={styles.boardName}>
                  {board.name} ({items.length})
                </h2>
                {board.description && <p className={styles.boardDesc}>{board.description}</p>}
              </div>

              <div className={styles.exportGroup}>
                {(['markdown', 'csv', 'json'] as ExportFormat[]).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => handleExport(board.id, fmt)}
                    className={styles.exportBtn}
                  >
                    <Download size={12} />
                    <span>{fmt.toUpperCase()}</span>
                  </button>
                ))}
                {board.id !== 'watchlist' && (
                  <button
                    type="button"
                    onClick={() => {
                      deleteBoard(board.id);
                      pushToast(`Deleted board "${board.name}"`);
                    }}
                    className={styles.exportBtn}
                    aria-label={`Delete ${board.name}`}
                  >
                    <Trash2 size={13} />
                  </button>
                )}
              </div>
            </div>

            {items.length > 0 ? (
              <div className={styles.itemGrid}>
                {items.map((item) => {
                  const meta = metaById[item.id];
                  return (
                    <Link key={item.id} to={buildDetailsPath(item)} className={styles.savedCard}>
                      <img
                        src={item.backdropUrl || item.posterUrl}
                        alt={item.title}
                        className={styles.savedPoster}
                        loading="lazy"
                      />
                      <div className={styles.savedBody}>
                        <span className={styles.savedTitle}>{item.title}</span>
                        <span className={styles.savedMeta}>
                          {formatMediaTypeLabel(item.mediaType)} • {item.year || 'TBA'} • ★{' '}
                          {formatRating(item.rating)}
                          {meta?.userRating ? ` • You: ${meta.userRating}/5` : ''}
                        </span>
                        {meta?.note && (
                          <p className={styles.savedNote}>&ldquo;{meta.note}&rdquo;</p>
                        )}
                      </div>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <div className={styles.emptyBoard}>
                No titles in this board yet. Hover any poster card or open a Details page to add
                titles here.
              </div>
            )}
          </Reveal>
        );
      })}
    </div>
  );
};
