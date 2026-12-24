export type MediaType = 'movie' | 'series' | 'anime';

export type MediaSource = 'tmdb' | 'kitsu' | 'tvmaze' | 'apple' | 'ghibli';

export type MoodId =
  | 'midnight-noir'
  | 'mind-bending'
  | 'cozy-warm'
  | 'visually-stunning'
  | 'adrenaline'
  | 'heartbreak';

export type TimeBudget = 'quick' | 'feature' | 'epic' | 'binge';

export interface WatchProvider {
  id: string;
  name: string;
  tier: 'free' | 'stream' | 'rent';
  logoUrl?: string;
  linkUrl?: string;
}

export interface CastMember {
  id: string;
  name: string;
  role: string;
  avatarUrl?: string;
}

export interface EpisodeSummary {
  id: string;
  season: number;
  number: number;
  title: string;
  airDate?: string;
  runtimeMinutes?: number;
  summary?: string;
  stillUrl?: string;
}

export interface MediaItem {
  id: string;
  externalId: string;
  source: MediaSource;
  mediaType: MediaType;
  title: string;
  originalTitle?: string;
  tagline?: string;
  overview: string;
  posterUrl: string;
  backdropUrl: string;
  accentHex?: string;
  palette?: string[];
  year: string;
  releaseDate?: string;
  rating: number | null;
  voteCount?: number;
  runtimeMinutes?: number;
  episodesCount?: number;
  seasonsCount?: number;
  status?: string;
  genres: string[];
  moods: MoodId[];
  trailerYoutubeId?: string;
  trailerVideoUrl?: string;
  studioOrDirector?: string;
  stills?: string[];
  providers?: WatchProvider[];
  cast?: CastMember[];
  episodes?: EpisodeSummary[];
}

export interface MediaDetails extends MediaItem {
  recommendations: MediaItem[];
  language?: string;
  homepageUrl?: string;
}

export interface CatalogFilters {
  mediaType: MediaType;
  query: string;
  genre: string;
  sortBy: 'popular' | 'rating' | 'newest';
  freeOnly: boolean;
  page: number;
}

export interface CatalogPageResult {
  items: MediaItem[];
  page: number;
  hasMore: boolean;
  isLiveApi: boolean;
}

export interface MatchmakerCriteria {
  time: TimeBudget;
  mood: MoodId;
  mediaType: MediaType | 'any';
}
