import { CastMember, MediaDetails, MediaItem, MediaType, WatchProvider } from '../types/media';
import { inferMoodsFromGenres } from '../utils/formatters';

const TMDB_BASE = 'https://api.themoviedb.org/3';
const TMDB_IMG_POSTER = 'https://image.tmdb.org/t/p/w500';
const TMDB_IMG_BACKDROP = 'https://image.tmdb.org/t/p/w1280';
const TMDB_IMG_PROFILE = 'https://image.tmdb.org/t/p/w185';

const GENRE_MAP: Record<number, string> = {
  28: 'Action',
  12: 'Adventure',
  16: 'Animation',
  35: 'Comedy',
  80: 'Crime',
  99: 'Documentary',
  18: 'Drama',
  10751: 'Family',
  14: 'Fantasy',
  36: 'History',
  27: 'Horror',
  10402: 'Music',
  9648: 'Mystery',
  10749: 'Romance',
  878: 'Sci-Fi',
  53: 'Thriller',
  10752: 'War',
  10759: 'Action & Adventure',
  10765: 'Sci-Fi & Fantasy',
};

interface TmdbItemRaw {
  id: number;
  title?: string;
  name?: string;
  original_title?: string;
  original_name?: string;
  tagline?: string;
  overview?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  release_date?: string;
  first_air_date?: string;
  vote_average?: number;
  vote_count?: number;
  runtime?: number;
  episode_run_time?: number[];
  number_of_episodes?: number;
  number_of_seasons?: number;
  status?: string;
  genre_ids?: number[];
  genres?: Array<{ id: number; name: string }>;
  original_language?: string;
  homepage?: string;
  videos?: { results?: Array<{ key: string; site: string; type: string }> };
  credits?: {
    cast?: Array<{ id: number; name: string; character: string; profile_path?: string | null }>;
    crew?: Array<{ name: string; job: string }>;
  };
  images?: { backdrops?: Array<{ file_path: string }> };
  recommendations?: { results?: TmdbItemRaw[] };
  'watch/providers'?: {
    results?: Record<
      string,
      {
        link?: string;
        free?: Array<{ provider_id: number; provider_name: string; logo_path?: string }>;
        ads?: Array<{ provider_id: number; provider_name: string; logo_path?: string }>;
        flatrate?: Array<{ provider_id: number; provider_name: string; logo_path?: string }>;
        rent?: Array<{ provider_id: number; provider_name: string; logo_path?: string }>;
      }
    >;
  };
}

export const hasTmdbConfig = (): boolean =>
  Boolean(import.meta.env.VITE_TMDB_READ_TOKEN || import.meta.env.VITE_TMDB_API_KEY);

const tmdbFetch = async <T>(path: string): Promise<T> => {
  const token = import.meta.env.VITE_TMDB_READ_TOKEN as string | undefined;
  const apiKey = import.meta.env.VITE_TMDB_API_KEY as string | undefined;
  const separator = path.includes('?') ? '&' : '?';
  const url = token ? `${TMDB_BASE}${path}` : `${TMDB_BASE}${path}${separator}api_key=${apiKey}`;

  const res = await fetch(url, {
    headers: token ? { Authorization: `Bearer ${token}`, Accept: 'application/json' } : undefined,
  });
  if (!res.ok) throw new Error(`TMDB REST error ${res.status}`);
  return (await res.json()) as T;
};

const mapTmdbItem = (raw: TmdbItemRaw, mediaType: MediaType): MediaItem => {
  const genres =
    raw.genres?.map((g) => g.name) ??
    (raw.genre_ids ?? []).map((id) => GENRE_MAP[id]).filter(Boolean);
  const date = raw.release_date || raw.first_air_date || '';
  const posterUrl = raw.poster_path ? `${TMDB_IMG_POSTER}${raw.poster_path}` : '';
  const backdropUrl = raw.backdrop_path ? `${TMDB_IMG_BACKDROP}${raw.backdrop_path}` : posterUrl;

  return {
    id: `tmdb-${mediaType}-${raw.id}`,
    externalId: String(raw.id),
    source: 'tmdb',
    mediaType,
    title: raw.title || raw.name || 'Untitled',
    originalTitle: raw.original_title || raw.original_name,
    tagline: raw.tagline || undefined,
    overview: raw.overview || 'Overview unavailable.',
    posterUrl,
    backdropUrl,
    year: date.slice(0, 4),
    releaseDate: date || undefined,
    rating: raw.vote_average ? Number(raw.vote_average.toFixed(1)) : null,
    voteCount: raw.vote_count,
    runtimeMinutes: raw.runtime ?? raw.episode_run_time?.[0],
    episodesCount: raw.number_of_episodes,
    seasonsCount: raw.number_of_seasons,
    status: raw.status,
    genres: genres.length > 0 ? genres : ['Cinema'],
    moods: inferMoodsFromGenres(genres, mediaType),
  };
};

export const fetchTmdbTrending = async (
  kind: 'movie' | 'tv',
  page = 1,
): Promise<{ items: MediaItem[]; hasMore: boolean }> => {
  const payload = await tmdbFetch<{ results: TmdbItemRaw[]; total_pages: number }>(
    `/trending/${kind}/week?page=${page}`,
  );
  const mediaType: MediaType = kind === 'movie' ? 'movie' : 'series';
  return {
    items: (payload.results ?? [])
      .filter((r) => Boolean(r.poster_path))
      .map((r) => mapTmdbItem(r, mediaType)),
    hasMore: page < (payload.total_pages ?? 1),
  };
};

export const searchTmdb = async (
  kind: 'movie' | 'tv',
  query: string,
  page = 1,
): Promise<{ items: MediaItem[]; hasMore: boolean }> => {
  const payload = await tmdbFetch<{ results: TmdbItemRaw[]; total_pages: number }>(
    `/search/${kind}?query=${encodeURIComponent(query)}&page=${page}&include_adult=false`,
  );
  const mediaType: MediaType = kind === 'movie' ? 'movie' : 'series';
  return {
    items: (payload.results ?? [])
      .filter((r) => Boolean(r.poster_path))
      .map((r) => mapTmdbItem(r, mediaType)),
    hasMore: page < (payload.total_pages ?? 1),
  };
};

export const fetchTmdbDetails = async (
  kind: 'movie' | 'tv',
  externalId: string,
): Promise<MediaDetails> => {
  const raw = await tmdbFetch<TmdbItemRaw>(
    `/${kind}/${externalId}?append_to_response=videos,credits,images,watch/providers,recommendations`,
  );
  const mediaType: MediaType = kind === 'movie' ? 'movie' : 'series';
  const base = mapTmdbItem(raw, mediaType);

  const trailer = raw.videos?.results?.find(
    (v) => v.site === 'YouTube' && (v.type === 'Trailer' || v.type === 'Teaser'),
  );
  const director = raw.credits?.crew?.find((c) => c.job === 'Director')?.name;

  const region = (import.meta.env.VITE_DEFAULT_REGION as string | undefined) || 'US';
  const regionData = raw['watch/providers']?.results?.[region];
  const providers: WatchProvider[] = [];
  const pushProviders = (
    list: Array<{ provider_id: number; provider_name: string; logo_path?: string }> | undefined,
    tier: WatchProvider['tier'],
  ) => {
    list?.forEach((p) => {
      if (!providers.some((existing) => existing.name === p.provider_name)) {
        providers.push({
          id: `tmdb-prov-${p.provider_id}`,
          name: p.provider_name,
          tier,
          logoUrl: p.logo_path ? `${TMDB_IMG_PROFILE}${p.logo_path}` : undefined,
          linkUrl: regionData?.link,
        });
      }
    });
  };
  pushProviders(regionData?.free, 'free');
  pushProviders(regionData?.ads, 'free');
  pushProviders(regionData?.flatrate, 'stream');
  pushProviders(regionData?.rent, 'rent');

  const cast: CastMember[] = (raw.credits?.cast ?? []).slice(0, 12).map((c) => ({
    id: `tmdb-cast-${c.id}`,
    name: c.name,
    role: c.character,
    avatarUrl: c.profile_path ? `${TMDB_IMG_PROFILE}${c.profile_path}` : undefined,
  }));

  const stills = (raw.images?.backdrops ?? [])
    .slice(0, 8)
    .map((img) => `${TMDB_IMG_BACKDROP}${img.file_path}`);

  const recommendations = (raw.recommendations?.results ?? [])
    .filter((r) => Boolean(r.poster_path))
    .slice(0, 8)
    .map((r) => mapTmdbItem(r, mediaType));

  return {
    ...base,
    trailerYoutubeId: trailer?.key,
    studioOrDirector: director,
    providers,
    cast,
    stills: stills.length > 0 ? stills : [base.backdropUrl].filter(Boolean),
    recommendations,
    language: raw.original_language?.toUpperCase(),
    homepageUrl: raw.homepage || undefined,
  };
};
