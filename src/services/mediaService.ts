import {
  CatalogFilters,
  CatalogPageResult,
  MatchmakerCriteria,
  MediaDetails,
  MediaItem,
  MediaType,
} from '../types/media';
import {
  fetchZeroKeyMovieDetails,
  fetchZeroKeyMoviesCatalog,
  searchZeroKeyMovies,
} from './appleMoviesClient';
import {
  fetchKitsuDetails,
  fetchPopularAnime,
  fetchTrendingAnime,
  searchKitsuAnime,
} from './kitsuClient';
import { fetchTmdbDetails, fetchTmdbTrending, hasTmdbConfig, searchTmdb } from './tmdbClient';
import { fetchPopularSeries, fetchTvMazeDetails, searchTvMazeSeries } from './tvmazeClient';

export interface HomeFeedData {
  heroItems: MediaItem[];
  topTen: MediaItem[];
  movies: MediaItem[];
  series: MediaItem[];
  airingAnime: MediaItem[];
  allPool: MediaItem[];
  isTmdbEnabled: boolean;
}

const dedupeById = (items: MediaItem[]): MediaItem[] => {
  const seen = new Map<string, MediaItem>();
  items.forEach((item) => {
    if (item.posterUrl && !seen.has(item.id)) {
      seen.set(item.id, item);
    }
  });
  return Array.from(seen.values());
};

export const fetchHomeFeed = async (): Promise<HomeFeedData> => {
  const tmdbEnabled = hasTmdbConfig();

  const [moviesRes, seriesRes, animeRes] = await Promise.allSettled([
    tmdbEnabled ? fetchTmdbTrending('movie', 1).then((r) => r.items) : fetchZeroKeyMoviesCatalog(),
    tmdbEnabled
      ? fetchTmdbTrending('tv', 1).then((r) => r.items)
      : fetchPopularSeries(1, 14).then((r) => r.items),
    fetchTrendingAnime(14),
  ]);

  const movies = dedupeById(moviesRes.status === 'fulfilled' ? moviesRes.value : []).slice(0, 16);
  const series = dedupeById(seriesRes.status === 'fulfilled' ? seriesRes.value : []).slice(0, 14);
  const airingAnime = dedupeById(animeRes.status === 'fulfilled' ? animeRes.value : []).slice(
    0,
    14,
  );

  const heroCandidates = dedupeById([
    ...movies.slice(0, 2),
    ...airingAnime.slice(0, 2),
    ...series.slice(0, 1),
  ]);

  const topTen = dedupeById([
    ...movies.slice(0, 5),
    ...airingAnime.slice(0, 5),
    ...series.slice(0, 5),
  ])
    .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))
    .slice(0, 10);

  return {
    heroItems: heroCandidates.slice(0, 5),
    topTen,
    movies,
    series,
    airingAnime,
    allPool: dedupeById([...movies, ...airingAnime, ...series]),
    isTmdbEnabled: tmdbEnabled,
  };
};

export const fetchCatalogPage = async (filters: CatalogFilters): Promise<CatalogPageResult> => {
  const tmdbEnabled = hasTmdbConfig();
  let items: MediaItem[] = [];
  let hasMore = false;

  if (filters.mediaType === 'anime') {
    const res = filters.query.trim()
      ? await searchKitsuAnime(filters.query.trim(), filters.page, 18)
      : await fetchPopularAnime(filters.page, 18);
    items = res.items;
    hasMore = res.hasMore;
  } else if (filters.mediaType === 'series') {
    if (tmdbEnabled) {
      const res = filters.query.trim()
        ? await searchTmdb('tv', filters.query.trim(), filters.page)
        : await fetchTmdbTrending('tv', filters.page);
      items = res.items;
      hasMore = res.hasMore;
    } else if (filters.query.trim()) {
      items = await searchTvMazeSeries(filters.query.trim());
      hasMore = false;
    } else {
      const res = await fetchPopularSeries(filters.page, 18);
      items = res.items;
      hasMore = res.hasMore;
    }
  } else if (tmdbEnabled) {
    const res = filters.query.trim()
      ? await searchTmdb('movie', filters.query.trim(), filters.page)
      : await fetchTmdbTrending('movie', filters.page);
    items = res.items;
    hasMore = res.hasMore;
  } else {
    const allMovies = filters.query.trim()
      ? await searchZeroKeyMovies(filters.query.trim())
      : await fetchZeroKeyMoviesCatalog();
    const pageSize = 18;
    const offset = (filters.page - 1) * pageSize;
    items = allMovies.slice(offset, offset + pageSize);
    hasMore = offset + pageSize < allMovies.length;
  }

  let filtered = items;
  if (filters.genre && filters.genre !== 'all') {
    const target = filters.genre.toLowerCase();
    filtered = filtered.filter((item) => item.genres.some((g) => g.toLowerCase().includes(target)));
  }
  if (filters.freeOnly) {
    filtered = filtered.filter((item) => item.providers?.some((p) => p.tier === 'free'));
  }

  const sorted = [...filtered].sort((a, b) => {
    if (filters.sortBy === 'rating') return (b.rating ?? 0) - (a.rating ?? 0);
    if (filters.sortBy === 'newest') return (b.year || '').localeCompare(a.year || '');
    return 0;
  });

  return { items: sorted, page: filters.page, hasMore, isLiveApi: true };
};

export const searchAllMedia = async (query: string): Promise<MediaItem[]> => {
  const trimmed = query.trim();
  if (!trimmed) return [];
  const tmdbEnabled = hasTmdbConfig();

  const [moviesRes, animeRes, seriesRes] = await Promise.allSettled([
    tmdbEnabled
      ? searchTmdb('movie', trimmed, 1).then((r) => r.items)
      : searchZeroKeyMovies(trimmed),
    searchKitsuAnime(trimmed, 1, 8).then((r) => r.items),
    tmdbEnabled ? searchTmdb('tv', trimmed, 1).then((r) => r.items) : searchTvMazeSeries(trimmed),
  ]);

  return dedupeById([
    ...(moviesRes.status === 'fulfilled' ? moviesRes.value.slice(0, 6) : []),
    ...(animeRes.status === 'fulfilled' ? animeRes.value.slice(0, 6) : []),
    ...(seriesRes.status === 'fulfilled' ? seriesRes.value.slice(0, 6) : []),
  ]);
};

export const fetchMediaDetailsById = async (
  _mediaType: MediaType,
  compositeId: string,
): Promise<MediaDetails> => {
  const decoded = decodeURIComponent(compositeId);

  if (decoded.startsWith('tmdb-movie-')) {
    return fetchTmdbDetails('movie', decoded.replace('tmdb-movie-', ''));
  }
  if (decoded.startsWith('tmdb-series-')) {
    return fetchTmdbDetails('tv', decoded.replace('tmdb-series-', ''));
  }
  if (decoded.startsWith('kitsu-')) {
    return fetchKitsuDetails(decoded.replace('kitsu-', ''));
  }
  if (decoded.startsWith('tvmaze-')) {
    return fetchTvMazeDetails(decoded.replace('tvmaze-', ''));
  }
  if (decoded.startsWith('apple-') || decoded.startsWith('ghibli-')) {
    const movie = await fetchZeroKeyMovieDetails(decoded);
    if (movie) return movie;
  }

  throw new Error('Title could not be loaded from the REST API.');
};

export const matchMediaByCriteria = (
  pool: MediaItem[],
  criteria: MatchmakerCriteria,
  seedOffset = 0,
): MediaItem[] => {
  const scored = pool.map((item) => {
    let score = (item.rating ?? 7) * 2;
    if (criteria.mediaType !== 'any' && item.mediaType === criteria.mediaType) score += 16;
    if (item.moods.includes(criteria.mood)) score += 14;

    const mins =
      item.runtimeMinutes ??
      (item.mediaType === 'anime' ? 24 : item.mediaType === 'series' ? 48 : 115);
    if (criteria.time === 'quick' && mins <= 35) score += 10;
    if (criteria.time === 'feature' && mins > 70 && mins <= 125) score += 10;
    if (criteria.time === 'epic' && mins > 125) score += 10;
    if (criteria.time === 'binge' && (item.mediaType === 'series' || item.mediaType === 'anime')) {
      score += 10;
    }

    return { item, score };
  });

  const sorted = scored.sort((a, b) => b.score - a.score).map((entry) => entry.item);
  if (sorted.length <= 3) return sorted;

  const start = (seedOffset * 3) % Math.max(1, sorted.length - 2);
  const picked = sorted.slice(start, start + 3);
  return picked.length === 3 ? picked : [...picked, ...sorted.slice(0, 3 - picked.length)];
};
