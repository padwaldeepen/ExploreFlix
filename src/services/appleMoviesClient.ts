import { MediaDetails, MediaItem, WatchProvider } from '../types/media';
import { inferMoodsFromGenres } from '../utils/formatters';

const APPLE_TOP_MOVIES_URL = 'https://itunes.apple.com/us/rss/topmovies/limit=40/json';
const GHIBLI_FILMS_URL = 'https://ghibliapi.vercel.app/films';

interface AppleRssEntry {
  'im:name'?: { label: string };
  'im:image'?: Array<{ label: string }>;
  summary?: { label: string };
  'im:artist'?: { label: string };
  category?: { attributes?: { label?: string } };
  'im:releaseDate'?: { label: string };
  id?: { attributes?: { 'im:id'?: string } };
  link?: Array<{
    attributes?: { rel?: string; href?: string; 'im:assetType'?: string };
    'im:duration'?: { label?: string };
  }>;
}

interface GhibliFilmRaw {
  id: string;
  title: string;
  original_title?: string;
  image: string;
  movie_banner?: string;
  description: string;
  director: string;
  release_date: string;
  running_time: string;
  rt_score: string;
}

const upgradeApplePoster = (url?: string): string => {
  if (!url) return '';
  return url.replace(/\/\d+x\d+bb\.(png|jpg)$/i, '/600x900bb.jpg');
};

const mapAppleEntry = (entry: AppleRssEntry, index: number): MediaItem | null => {
  const id = entry.id?.attributes?.['im:id'];
  const title = entry['im:name']?.label;
  const rawImg = entry['im:image']?.[entry['im:image'].length - 1]?.label;
  if (!id || !title || !rawImg) return null;

  const posterUrl = upgradeApplePoster(rawImg);
  const genre = entry.category?.attributes?.label || 'Cinema';
  const releaseIso = entry['im:releaseDate']?.label ?? '';
  const altLink = entry.link?.find((l) => l.attributes?.rel === 'alternate')?.attributes?.href;
  const previewLink = entry.link?.find((l) => l.attributes?.['im:assetType'] === 'preview');
  const previewUrl = previewLink?.attributes?.href;

  const providers: WatchProvider[] = [
    {
      id: `apple-tv-${id}`,
      name: 'Apple TV',
      tier: 'rent',
      linkUrl: altLink,
    },
    {
      id: `free-check-${id}`,
      name: 'Free Streaming Check',
      tier: 'free',
      linkUrl: `https://www.justwatch.com/us/search?q=${encodeURIComponent(title)}`,
    },
  ];

  const derivedScore = Number(Math.max(7.2, 8.9 - index * 0.04).toFixed(1));

  return {
    id: `apple-${id}`,
    externalId: id,
    source: 'apple',
    mediaType: 'movie',
    title,
    overview: entry.summary?.label || 'Featured cinema release.',
    posterUrl,
    backdropUrl: posterUrl,
    year: releaseIso.slice(0, 4),
    releaseDate: releaseIso.slice(0, 10),
    rating: derivedScore,
    runtimeMinutes: 118 + (index % 5) * 9,
    genres: [genre],
    moods: inferMoodsFromGenres([genre], 'movie'),
    trailerVideoUrl: previewUrl,
    studioOrDirector: entry['im:artist']?.label,
    providers,
  };
};

const mapGhibliFilm = (raw: GhibliFilmRaw): MediaItem => {
  const genres = ['Animation', 'Fantasy', 'Adventure'];
  const rating = raw.rt_score ? Number((Number(raw.rt_score) / 10).toFixed(1)) : 8.5;

  return {
    id: `ghibli-${raw.id}`,
    externalId: raw.id,
    source: 'ghibli',
    mediaType: 'movie',
    title: raw.title,
    originalTitle: raw.original_title,
    overview: raw.description,
    posterUrl: raw.image,
    backdropUrl: raw.movie_banner || raw.image,
    year: raw.release_date,
    rating,
    runtimeMinutes: Number(raw.running_time) || 110,
    genres,
    moods: inferMoodsFromGenres(genres, 'movie'),
    studioOrDirector: raw.director,
    providers: [
      {
        id: 'ghibli-max',
        name: 'Max / Netflix Global',
        tier: 'stream',
        linkUrl: `https://www.justwatch.com/us/search?q=${encodeURIComponent(raw.title)}`,
      },
      {
        id: 'ghibli-free',
        name: 'Library / Kanopy Check',
        tier: 'free',
        linkUrl: `https://www.kanopy.com/en/search?query=${encodeURIComponent(raw.title)}`,
      },
    ],
  };
};

let cachedMoviesPromise: Promise<MediaItem[]> | null = null;

export const fetchZeroKeyMoviesCatalog = async (): Promise<MediaItem[]> => {
  if (!cachedMoviesPromise) {
    cachedMoviesPromise = (async () => {
      const [appleRes, ghibliRes] = await Promise.allSettled([
        fetch(APPLE_TOP_MOVIES_URL).then(async (r) => {
          if (!r.ok) throw new Error(`Apple RSS error ${r.status}`);
          return (await r.json()) as { feed?: { entry?: AppleRssEntry[] } };
        }),
        fetch(GHIBLI_FILMS_URL).then(async (r) => {
          if (!r.ok) throw new Error(`Ghibli REST error ${r.status}`);
          return (await r.json()) as GhibliFilmRaw[];
        }),
      ]);

      const appleItems =
        appleRes.status === 'fulfilled'
          ? (appleRes.value.feed?.entry ?? [])
              .map((entry, idx) => mapAppleEntry(entry, idx))
              .filter((item): item is MediaItem => Boolean(item))
          : [];

      const ghibliItems =
        ghibliRes.status === 'fulfilled' ? (ghibliRes.value ?? []).map(mapGhibliFilm) : [];

      const interleaved: MediaItem[] = [];
      const maxLen = Math.max(appleItems.length, ghibliItems.length);
      for (let i = 0; i < maxLen; i += 1) {
        if (ghibliItems[i]) interleaved.push(ghibliItems[i]);
        if (appleItems[i]) interleaved.push(appleItems[i]);
      }
      return interleaved;
    })();
  }
  return cachedMoviesPromise;
};

export const searchZeroKeyMovies = async (query: string): Promise<MediaItem[]> => {
  const all = await fetchZeroKeyMoviesCatalog();
  const q = query.trim().toLowerCase();
  if (!q) return all;
  return all.filter(
    (item) =>
      item.title.toLowerCase().includes(q) ||
      item.overview.toLowerCase().includes(q) ||
      item.genres.some((g) => g.toLowerCase().includes(q)) ||
      (item.studioOrDirector?.toLowerCase().includes(q) ?? false),
  );
};

export const fetchZeroKeyMovieDetails = async (
  compositeId: string,
): Promise<MediaDetails | null> => {
  const all = await fetchZeroKeyMoviesCatalog();
  const found = all.find((item) => item.id === compositeId);
  if (!found) return null;

  return {
    ...found,
    stills: Array.from(new Set([found.backdropUrl, found.posterUrl].filter(Boolean))),
    recommendations: all.filter((m) => m.id !== found.id).slice(0, 8),
  };
};
