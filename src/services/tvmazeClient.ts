import { CastMember, EpisodeSummary, MediaDetails, MediaItem, WatchProvider } from '../types/media';
import { inferMoodsFromGenres, stripHtmlTags } from '../utils/formatters';

const TVMAZE_BASE = 'https://api.tvmaze.com';

interface TvMazeShowRaw {
  id: number;
  name: string;
  summary?: string | null;
  image?: { medium?: string; original?: string } | null;
  premiered?: string | null;
  rating?: { average?: number | null };
  averageRuntime?: number | null;
  runtime?: number | null;
  status?: string | null;
  genres?: string[];
  language?: string | null;
  officialSite?: string | null;
  network?: { name: string } | null;
  webChannel?: { name: string } | null;
  _embedded?: {
    cast?: Array<{
      person: { id: number; name: string; image?: { medium?: string } | null };
      character: { name: string };
    }>;
    episodes?: Array<{
      id: number;
      season: number;
      number: number;
      name: string;
      airdate?: string;
      runtime?: number;
      summary?: string | null;
      image?: { medium?: string; original?: string } | null;
    }>;
    images?: Array<{
      type?: string;
      resolutions?: { original?: { url?: string } };
    }>;
  };
}

const mapTvMazeShow = (raw: TvMazeShowRaw): MediaItem => {
  const genres = raw.genres && raw.genres.length > 0 ? raw.genres : ['Drama'];
  const posterUrl = raw.image?.original || raw.image?.medium || '';
  const backgroundImg = raw._embedded?.images?.find((img) => img.type === 'background')?.resolutions
    ?.original?.url;
  const backdropUrl = backgroundImg || posterUrl;
  const channelName = raw.webChannel?.name || raw.network?.name;

  const providers: WatchProvider[] = channelName
    ? [
        {
          id: `tvmaze-${channelName.toLowerCase().replace(/\s+/g, '-')}`,
          name: channelName,
          tier: ['youtube', 'tubi', 'pluto', 'the cw', 'pbs'].some((f) =>
            channelName.toLowerCase().includes(f),
          )
            ? 'free'
            : 'stream',
          linkUrl: raw.officialSite ?? undefined,
        },
      ]
    : [];

  return {
    id: `tvmaze-${raw.id}`,
    externalId: String(raw.id),
    source: 'tvmaze',
    mediaType: 'series',
    title: raw.name,
    overview: stripHtmlTags(raw.summary) || 'Series synopsis unavailable.',
    posterUrl,
    backdropUrl,
    year: raw.premiered ? raw.premiered.slice(0, 4) : '',
    releaseDate: raw.premiered ?? undefined,
    rating: raw.rating?.average ?? null,
    runtimeMinutes: raw.averageRuntime ?? raw.runtime ?? 45,
    status: raw.status ?? undefined,
    genres,
    moods: inferMoodsFromGenres(genres, 'series'),
    studioOrDirector: channelName,
    providers,
  };
};

export const fetchPopularSeries = async (
  page = 1,
  limit = 16,
): Promise<{ items: MediaItem[]; hasMore: boolean }> => {
  const apiPage = Math.max(0, Math.floor((page - 1) / 4));
  const res = await fetch(`${TVMAZE_BASE}/shows?page=${apiPage}`);
  if (!res.ok) throw new Error(`TVMaze REST error ${res.status}`);
  const shows = (await res.json()) as TvMazeShowRaw[];

  const ranked = shows
    .filter((s) => Boolean(s.image?.original || s.image?.medium))
    .sort((a, b) => (b.rating?.average ?? 0) - (a.rating?.average ?? 0));

  const offset = ((page - 1) % 4) * limit;
  const slice = ranked.slice(offset, offset + limit);
  return {
    items: slice.map(mapTvMazeShow),
    hasMore: offset + limit < ranked.length,
  };
};

export const searchTvMazeSeries = async (query: string): Promise<MediaItem[]> => {
  const res = await fetch(`${TVMAZE_BASE}/search/shows?q=${encodeURIComponent(query)}`);
  if (!res.ok) throw new Error(`TVMaze search error ${res.status}`);
  const payload = (await res.json()) as Array<{ show: TvMazeShowRaw }>;
  return payload
    .map((entry) => entry.show)
    .filter((s) => Boolean(s.image?.medium || s.image?.original))
    .slice(0, 16)
    .map(mapTvMazeShow);
};

export const fetchTvMazeDetails = async (showId: string): Promise<MediaDetails> => {
  const res = await fetch(
    `${TVMAZE_BASE}/shows/${showId}?embed[]=cast&embed[]=episodes&embed[]=images`,
  );
  if (!res.ok) throw new Error(`TVMaze detail error ${res.status}`);
  const raw = (await res.json()) as TvMazeShowRaw;
  const base = mapTvMazeShow(raw);

  const cast: CastMember[] = (raw._embedded?.cast ?? []).slice(0, 12).map((c) => ({
    id: `tvmaze-person-${c.person.id}`,
    name: c.person.name,
    role: c.character.name,
    avatarUrl: c.person.image?.medium,
  }));

  const episodes: EpisodeSummary[] = (raw._embedded?.episodes ?? []).slice(0, 24).map((ep) => ({
    id: `ep-${ep.id}`,
    season: ep.season,
    number: ep.number,
    title: ep.name,
    airDate: ep.airdate,
    runtimeMinutes: ep.runtime,
    summary: stripHtmlTags(ep.summary),
    stillUrl: ep.image?.original || ep.image?.medium,
  }));

  const stills = (raw._embedded?.images ?? [])
    .map((img) => img.resolutions?.original?.url ?? '')
    .filter(Boolean)
    .slice(0, 8);

  const seasons = new Set(episodes.map((e) => e.season)).size;

  return {
    ...base,
    cast,
    episodes,
    episodesCount: raw._embedded?.episodes?.length,
    seasonsCount: seasons > 0 ? seasons : undefined,
    stills: stills.length > 0 ? stills : [base.backdropUrl, base.posterUrl].filter(Boolean),
    recommendations: [],
    language: raw.language ?? undefined,
    homepageUrl: raw.officialSite ?? undefined,
  };
};
