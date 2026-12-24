import * as Dialog from '@radix-ui/react-dialog';
import { Command } from 'cmdk';
import { Clock, Compass, Film, Layers, Loader2, Search, Sparkles, Tv } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDebounce } from '../../hooks/useDebounce';
import { useGlobalSearchQuery } from '../../hooks/useMediaQueries';
import { useLibraryStore } from '../../store/useLibraryStore';
import { MediaItem } from '../../types/media';
import { buildDetailsPath, formatMediaTypeLabel, formatRating } from '../../utils/formatters';
import styles from './CommandPalette.module.css';

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const CommandPalette = ({ open, onOpenChange }: CommandPaletteProps) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 280);
  const { data: results = [], isFetching } = useGlobalSearchQuery(debouncedQuery);
  const recentSearches = useLibraryStore((state) => state.recentSearches);
  const addRecentSearch = useLibraryStore((state) => state.addRecentSearch);

  const handleSelectMedia = (item: MediaItem): void => {
    if (query.trim()) addRecentSearch(query.trim());
    onOpenChange(false);
    setQuery('');
    navigate(buildDetailsPath(item));
  };

  const handleNavigate = (path: string): void => {
    onOpenChange(false);
    navigate(path);
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className={styles.overlay}>
          <Dialog.Content className={styles.dialog} aria-describedby={undefined}>
            <Dialog.Title className={styles.srOnly}>Global Search Command Palette</Dialog.Title>
            <Command shouldFilter={false}>
              <div className={styles.inputRow}>
                {isFetching ? (
                  <Loader2 size={18} className={styles.inputIcon} />
                ) : (
                  <Search size={18} className={styles.inputIcon} />
                )}
                <Command.Input
                  value={query}
                  onValueChange={setQuery}
                  placeholder="Search films, TV series, and anime across all REST APIs..."
                  className={styles.input}
                />
                <span className={styles.escTag}>ESC</span>
              </div>

              <Command.List className={styles.list}>
                {debouncedQuery.trim().length >= 2 && results.length > 0 && (
                  <Command.Group heading={<div className={styles.groupHeading}>Live Results</div>}>
                    {results.map((item) => (
                      <Command.Item
                        key={item.id}
                        value={item.id}
                        onSelect={() => handleSelectMedia(item)}
                        className={styles.item}
                      >
                        <img src={item.posterUrl} alt="" className={styles.thumb} loading="lazy" />
                        <div className={styles.itemBody}>
                          <p className={styles.itemTitle}>{item.title}</p>
                          <p className={styles.itemMeta}>
                            {item.year || 'TBA'} • ★ {formatRating(item.rating)} •{' '}
                            {item.genres.slice(0, 2).join(', ')}
                          </p>
                        </div>
                        <span className={styles.typePill}>
                          {formatMediaTypeLabel(item.mediaType)}
                        </span>
                      </Command.Item>
                    ))}
                  </Command.Group>
                )}

                {debouncedQuery.trim().length >= 2 && !isFetching && results.length === 0 && (
                  <div className={styles.empty}>
                    No matches found for &ldquo;{debouncedQuery}&rdquo;. Try another title.
                  </div>
                )}

                {debouncedQuery.trim().length < 2 && recentSearches.length > 0 && (
                  <Command.Group
                    heading={<div className={styles.groupHeading}>Recent Searches</div>}
                  >
                    {recentSearches.map((term) => (
                      <Command.Item
                        key={term}
                        value={`recent-${term}`}
                        onSelect={() => setQuery(term)}
                        className={styles.item}
                      >
                        <Clock size={15} className={styles.inputIcon} />
                        <span className={styles.itemTitle}>{term}</span>
                      </Command.Item>
                    ))}
                  </Command.Group>
                )}

                {debouncedQuery.trim().length < 2 && (
                  <Command.Group
                    heading={<div className={styles.groupHeading}>Jump to Section</div>}
                  >
                    <Command.Item onSelect={() => handleNavigate('/')} className={styles.item}>
                      <Compass size={16} className={styles.inputIcon} />
                      <span className={styles.itemTitle}>Discover Editorial Home</span>
                    </Command.Item>
                    <Command.Item
                      onSelect={() => handleNavigate('/movies')}
                      className={styles.item}
                    >
                      <Film size={16} className={styles.inputIcon} />
                      <span className={styles.itemTitle}>Browse Films Catalog</span>
                    </Command.Item>
                    <Command.Item
                      onSelect={() => handleNavigate('/series')}
                      className={styles.item}
                    >
                      <Tv size={16} className={styles.inputIcon} />
                      <span className={styles.itemTitle}>Browse TV Series Catalog</span>
                    </Command.Item>
                    <Command.Item onSelect={() => handleNavigate('/anime')} className={styles.item}>
                      <Sparkles size={16} className={styles.inputIcon} />
                      <span className={styles.itemTitle}>Browse Anime Catalog</span>
                    </Command.Item>
                    <Command.Item
                      onSelect={() => handleNavigate('/boards')}
                      className={styles.item}
                    >
                      <Layers size={16} className={styles.inputIcon} />
                      <span className={styles.itemTitle}>My Boards, Diary & Export</span>
                    </Command.Item>
                  </Command.Group>
                )}
              </Command.List>

              <div className={styles.footer}>
                <span>↑↓ Navigate • ↵ Open</span>
                <span>Unified REST Search (Films + Series + Anime)</span>
              </div>
            </Command>
          </Dialog.Content>
        </Dialog.Overlay>
      </Dialog.Portal>
    </Dialog.Root>
  );
};
