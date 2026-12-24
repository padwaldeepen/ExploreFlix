import { MediaItem, MediaType, MoodId } from '../types/media';

export const formatRuntime = (minutes?: number): string => {
  if (!minutes || minutes <= 0) return '—';
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs === 0) return `${mins}m`;
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${mins}m`;
};

export const formatRating = (rating: number | null): string => {
  if (rating === null || Number.isNaN(rating) || rating <= 0) return 'NR';
  return rating.toFixed(1);
};

export const formatMediaTypeLabel = (type: MediaType): string => {
  if (type === 'movie') return 'Film';
  if (type === 'series') return 'Series';
  return 'Anime';
};

export const stripHtmlTags = (html?: string | null): string => {
  if (!html) return '';
  return html
    .replace(/<[^>]*>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
};

export const inferMoodsFromGenres = (genres: string[], mediaType: MediaType): MoodId[] => {
  const lower = genres.map((g) => g.toLowerCase());
  const moods = new Set<MoodId>();

  if (
    lower.some(
      (g) =>
        g.includes('thriller') ||
        g.includes('crime') ||
        g.includes('mystery') ||
        g.includes('noir'),
    )
  ) {
    moods.add('midnight-noir');
  }
  if (
    lower.some(
      (g) =>
        g.includes('sci-fi') ||
        g.includes('science fiction') ||
        g.includes('psychological') ||
        g.includes('suspense'),
    )
  ) {
    moods.add('mind-bending');
  }
  if (
    lower.some(
      (g) =>
        g.includes('comedy') ||
        g.includes('slice of life') ||
        g.includes('family') ||
        g.includes('adventure'),
    )
  ) {
    moods.add('cozy-warm');
  }
  if (
    lower.some(
      (g) =>
        g.includes('animation') ||
        g.includes('fantasy') ||
        g.includes('sci-fi') ||
        mediaType === 'anime',
    )
  ) {
    moods.add('visually-stunning');
  }
  if (
    lower.some(
      (g) =>
        g.includes('action') ||
        g.includes('war') ||
        g.includes('sport') ||
        g.includes('supernatural'),
    )
  ) {
    moods.add('adrenaline');
  }
  if (lower.some((g) => g.includes('drama') || g.includes('romance') || g.includes('music'))) {
    moods.add('heartbreak');
  }

  if (moods.size === 0) {
    moods.add('visually-stunning');
  }
  return Array.from(moods);
};

export const hexToRgbTriplet = (hex?: string): string => {
  if (!hex || !/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(hex)) {
    return '245, 196, 81';
  }
  const clean = hex.slice(1);
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((ch) => ch + ch)
          .join('')
      : clean;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return `${r}, ${g}, ${b}`;
};

export const buildDetailsPath = (item: Pick<MediaItem, 'mediaType' | 'id'>): string =>
  `/details/${item.mediaType}/${encodeURIComponent(item.id)}`;
