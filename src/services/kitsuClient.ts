import { EpisodeSummary, MediaDetails, MediaItem, WatchProvider } from '../types/media';
import { inferMoodsFromGenres } from '../utils/formatters';

const KITSU_BASE = 'https://kitsu.io/api/edge';

interface KitsuAnimeAttributes {
  slug?: string;
  synopsis?: string | null;
  canonicalTitle?: string;
  titles?: { en?: string; en_jp?: string; ja_jp?: string };
  averageRating?: string | null;
  userCount?: number;
  startDate?: string | null;
  subtype?: string | null;
  status?: string | null;
  episodeCount?: number | null;
  episodeLength?: number | null;
  youtubeVideoId?: string | null;
  posterImage?: { large?: string; medium?: string; original?: string } | null;
  coverImage?: { large?: string; small?: string; original?: string } | null;
}

interface KitsuResource {
  id: string;
  type: string;
  attributes: KitsuAnimeAttributes;
}

interface KitsuIncludedItem {
  id: string;
  type: string;
  attributes: {
    title?: string;
    canonicalTitle?: string;
    seasonNumber?: number;
    number?: number;
    airdate?: string;
    length?: number;
    synopsis?: string;
    thumbnail?: { original?: string } | null;
  };
}

interface KitsuListResponse {
  data: KitsuResource[];
  included?: KitsuIncludedItem[];
  meta?: { count?: number };
  links?: { next?: string };
}

interface KitsuSingleResponse {
  data: KitsuResource;
  included?: KitsuIncludedItem[];
}

const kitsuFetch = async <T>(path: string): Promise<T> => {
  const res = await fetch(`${KITSU_BASE}${path}`, {
    headers: { Accept: 'application/vnd.api+json' },
  });
  if (!res.ok) throw new Error(`Kitsu REST error ${res.status}`);
  return (await res.json()) as T;
};

const mapKitsuAnime = (raw: KitsuResource, genres: string[] = []): MediaItem => {
  const attr = raw.attributes;
  const posterUrl =
    attr.posterImage?.large || attr.posterImage?.medium || attr.posterImage?.original || '';
  const backdropUrl =
    attr.coverImage?.large || attr.coverImage?.original || attr.coverImage?.small || posterUrl;
  const parsedRating = attr.averageRating
    ? Number((Number(attr.averageRating) / 10).toFixed(1))
    : null;
  const effectiveGenres =
    genres.length > 0 ? genres : [attr.subtype === 'movie' ? 'Anime Film' : 'Anime'];

  const providers: WatchProvider[] = [
    {
      id: 'kitsu-crunchyroll',
      name: 'Crunchyroll',
      tier: 'stream',
      linkUrl: `https://www.crunchyroll.com/search?q=${encodeURIComponent(attr.canonicalTitle || '')}`,
    },
    {
      id: 'kitsu-tubi',
      name: 'Free Anime Check',
      tier: 'free',
      linkUrl: `https://www.justwatch.com/us/search?q=${encodeURIComponent(attr.canonicalTitle || '')}`,
    },
  ];

  return {
    id: `kitsu-${raw.id}`,
    externalId: raw.id,
    source: 'kitsu',
    mediaType: 'anime',
    title: attr.titles?.en || attr.canonicalTitle || attr.titles?.en_jp || 'Untitled Anime',
    originalTitle: attr.titles?.ja_jp || attr.canonicalTitle,
    overview: attr.synopsis?.replace(/\(Source:[^)]+\)/gi, '').trim() || 'Synopsis unavailable.',
    posterUrl,
    backdropUrl,
    year: attr.startDate ? attr.startDate.slice(0, 4) : '',
    releaseDate: attr.startDate ?? undefined,
    rating: parsedRating,
    voteCount: attr.userCount,
    runtimeMinutes: attr.episodeLength ?? 24,
    episodesCount: attr.episodeCount ?? undefined,
    status: attr.status ?? undefined,
    genres: effectiveGenres,
    moods: inferMoodsFromGenres(effectiveGenres, 'anime'),
    trailerYoutubeId: attr.youtubeVideoId || undefined,
    studioOrDirector: 'Kitsu Verified Anime',
    providers,
  };
};

export const fetchTrendingAnime = async (limit = 14): Promise<MediaItem[]> => {
  const payload = await kitsuFetch<KitsuListResponse>(`/trending/anime?limit=${limit}`);
  return (payload.data ?? [])
    .filter((item) =>
      Boolean(item.attributes.posterImage?.large || item.attributes.posterImage?.medium),
    )
    .map((item) => mapKitsuAnime(item));
};

export const fetchPopularAnime = async (
  page = 1,
  limit = 18,
): Promise<{ items: MediaItem[]; hasMore: boolean }> => {
  const offset = (page - 1) * limit;
  const payload = await kitsuFetch<KitsuListResponse>(
    `/anime?sort=popularityRank&page[limit]=${limit}&page[offset]=${offset}`,
  );
  const items = (payload.data ?? [])
    .filter((item) =>
      Boolean(item.attributes.posterImage?.large || item.attributes.posterImage?.medium),
    )
    .map((item) => mapKitsuAnime(item));

  return { items, hasMore: Boolean(payload.links?.next) };
};

export const searchKitsuAnime = async (
  query: string,
  page = 1,
  limit = 18,
): Promise<{ items: MediaItem[]; hasMore: boolean }> => {
  const offset = (page - 1) * limit;
  const payload = await kitsuFetch<KitsuListResponse>(
    `/anime?filter[text]=${encodeURIComponent(query)}&page[limit]=${limit}&page[offset]=${offset}`,
  );
  const items = (payload.data ?? [])
    .filter((item) =>
      Boolean(item.attributes.posterImage?.large || item.attributes.posterImage?.medium),
    )
    .map((item) => mapKitsuAnime(item));

  return { items, hasMore: Boolean(payload.links?.next) };
};

export const fetchKitsuDetails = async (kitsuId: string): Promise<MediaDetails> => {
  const [detailPayload, trendingRes] = await Promise.all([
    kitsuFetch<KitsuSingleResponse>(
      `/anime/${encodeURIComponent(kitsuId)}?include=categories,episodes`,
    ),
    fetchTrendingAnime(10).catch(() => [] as MediaItem[]),
  ]);

  const included = detailPayload.included ?? [];
  const categories = included
    .filter((inc) => inc.type === 'categories')
    .map((inc) => inc.attributes.title || '')
    .filter(Boolean)
    .slice(0, 6);

  const episodes: EpisodeSummary[] = included
    .filter((inc) => inc.type === 'episodes')
    .slice(0, 12)
    .map((ep) => ({
      id: `kitsu-ep-${ep.id}`,
      season: ep.attributes.seasonNumber ?? 1,
      number: ep.attributes.number ?? 1,
      title: ep.attributes.canonicalTitle || `Episode ${ep.attributes.number ?? ''}`,
      airDate: ep.attributes.airdate,
      runtimeMinutes: ep.attributes.length,
      summary: ep.attributes.synopsis,
      stillUrl: ep.attributes.thumbnail?.original,
    }));

  const base = mapKitsuAnime(detailPayload.data, categories);
  const stills = [
    detailPayload.data.attributes.coverImage?.original,
    detailPayload.data.attributes.coverImage?.large,
    ...episodes.map((e) => e.stillUrl),
  ].filter((url): url is string => Boolean(url));

  return {
    ...base,
    episodes,
    stills: Array.from(new Set(stills)).slice(0, 8),
    recommendations: trendingRes.filter((item) => item.id !== base.id).slice(0, 8),
    homepageUrl: detailPayload.data.attributes.slug
      ? `https://kitsu.app/anime/${detailPayload.data.attributes.slug}`
      : undefined,
  };
};
