import { MediaItem } from './media';

export type ThemeMode = 'dark' | 'light';

export interface SavedMediaSnapshot {
  id: string;
  mediaType: MediaItem['mediaType'];
  source: MediaItem['source'];
  title: string;
  posterUrl: string;
  backdropUrl: string;
  year: string;
  rating: number | null;
  runtimeMinutes?: number;
  genres: string[];
  accentHex?: string;
  palette?: string[];
  trailerYoutubeId?: string;
  studioOrDirector?: string;
}

export interface MediaBoard {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  itemIds: string[];
}

export interface UserEntryMeta {
  userRating: number;
  watched: boolean;
  note: string;
  updatedAt: string;
}

export type ExportFormat = 'markdown' | 'csv' | 'json';

export interface ToastMessage {
  id: string;
  message: string;
}
