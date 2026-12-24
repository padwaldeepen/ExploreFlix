import { Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDebounce } from '../../hooks/useDebounce';
import { useCatalogQuery } from '../../hooks/useMediaQueries';
import { PosterCard } from '../../shared/PosterCard/PosterCard';
import { SectionHeader } from '../../shared/SectionHeader/SectionHeader';
import { PosterGridSkeleton } from '../../shared/Skeleton/Skeleton';
import { CatalogFilters, MediaType } from '../../types/media';
import styles from './Catalog.module.css';

interface CatalogProps {
  mediaType: MediaType;
}

const GENRES = ['all', 'Action', 'Sci-Fi', 'Drama', 'Comedy', 'Thriller', 'Fantasy', 'Animation'];

const COPY: Record<MediaType, { eyebrow: string; title: string; subtitle: string }> = {
  movie: {
    eyebrow: 'Feature Films',
    title: 'Cinema Archive & Discovery',
    subtitle:
      'Search, filter by mood/genre, save to project boards, or compare titles side-by-side.',
  },
  series: {
    eyebrow: 'Television',
    title: 'Prestige TV Series Catalog',
    subtitle: 'Live REST catalog with episode breakdowns, cast rosters, and streaming indicators.',
  },
  anime: {
    eyebrow: 'Japanese Animation',
    title: 'Curated Anime Collection',
    subtitle:
      'Powered live by Kitsu REST API with widescreen cover art, official YouTube trailers, and episodes.',
  },
};

export const Catalog = ({ mediaType }: CatalogProps) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [queryInput, setQueryInput] = useState(searchParams.get('q') ?? '');
  const debouncedQuery = useDebounce(queryInput, 320);

  const genre = searchParams.get('genre') ?? 'all';
  const sortBy = (searchParams.get('sort') as CatalogFilters['sortBy']) || 'popular';
  const freeOnly = searchParams.get('free') === '1';
  const page = Math.max(1, Number(searchParams.get('page') ?? '1') || 1);

  useEffect(() => {
    setQueryInput(searchParams.get('q') ?? '');
  }, [mediaType, searchParams]);

  const updateParam = (key: string, value: string): void => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'all' || value === '0') {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    if (key !== 'page') next.delete('page');
    setSearchParams(next, { replace: true });
  };

  const { data, isLoading, isFetching } = useCatalogQuery({
    mediaType,
    query: debouncedQuery,
    genre,
    sortBy,
    freeOnly,
    page,
  });

  const meta = COPY[mediaType];

  return (
    <div className={`container ${styles.page}`}>
      <SectionHeader eyebrow={meta.eyebrow} title={meta.title} subtitle={meta.subtitle} />

      <div className={styles.controls}>
        <div className={styles.searchWrap}>
          <Search size={16} className={styles.searchIcon} />
          <input
            type="search"
            value={queryInput}
            onChange={(e) => {
              setQueryInput(e.target.value);
              updateParam('q', e.target.value);
            }}
            placeholder={`Search ${meta.eyebrow.toLowerCase()}...`}
            className={styles.searchInput}
          />
        </div>

        <select
          value={sortBy}
          onChange={(e) => updateParam('sort', e.target.value)}
          className={styles.select}
          aria-label="Sort catalog"
        >
          <option value="popular">Sort: Featured</option>
          <option value="rating">Sort: Highest Rated</option>
          <option value="newest">Sort: Newest First</option>
        </select>

        <button
          type="button"
          onClick={() => updateParam('free', freeOnly ? '0' : '1')}
          className={`${styles.toggleChip} ${freeOnly ? styles.toggleChipActive : ''}`}
        >
          {freeOnly ? '✓ Free-Tier Filter On' : 'Highlight Free Options'}
        </button>
      </div>

      <div className={styles.genres} role="group" aria-label="Genre filter">
        {GENRES.map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => updateParam('genre', g)}
            className={`${styles.genreChip} ${genre.toLowerCase() === g.toLowerCase() ? styles.genreChipActive : ''}`}
          >
            {g === 'all' ? 'All Genres' : g}
          </button>
        ))}
      </div>

      {isLoading ? (
        <PosterGridSkeleton count={12} />
      ) : data && data.items.length > 0 ? (
        <>
          <div className={styles.grid}>
            {data.items.map((item) => (
              <PosterCard key={item.id} item={item} />
            ))}
          </div>

          <div className={styles.pagination}>
            <button
              type="button"
              disabled={page <= 1 || isFetching}
              onClick={() => updateParam('page', String(page - 1))}
              className={styles.pageBtn}
            >
              Previous
            </button>
            <span className={styles.pageBtn}>Page {page}</span>
            <button
              type="button"
              disabled={!data.hasMore || isFetching}
              onClick={() => updateParam('page', String(page + 1))}
              className={styles.pageBtn}
            >
              Next
            </button>
          </div>
        </>
      ) : (
        <div className={styles.empty}>
          <h3>No matching titles found</h3>
          <p>Try clearing a genre chip, toggling off the free filter, or searching another term.</p>
        </div>
      )}
    </div>
  );
};
